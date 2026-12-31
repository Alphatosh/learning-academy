"""Record the sentences of a film, each one on its own. From the film's folder:

    python3 ../shared/say.py              every sentence that has no recording yet
    python3 ../shared/say.py open_1 ha_0  these sentences again (delete the old p_<line>_<n>.wav first)
    SLOW=.86 python3 ../shared/say.py …   say them more slowly
    PART=0/4 python3 ../shared/say.py     the first of four shares, to run four at once

The voice (Kokoro) adds stray sounds to a word or two said alone, and runs sentences together when it says several. So each
sentence is said between two neighbours and cut out, and a take is kept only if both cuts, and any breath inside it (written | in
film.py), fall in real silence. A speech checker reads the best takes back. LOOK marks a sentence that needs another go: a cut
louder than -34 dB, or words it heard differently. Writes p_<line>_<n>.wav, 24 kHz.

KOKORO_DIR (default /tmp/voices) holds kokoro.onnx, voices.bin and asr/ (see ../README.md); dnsmos.onnx there is used if present."""
import sys,os,re,glob,numpy as np,scipy.signal as S,scipy.io.wavfile as W,onnxruntime as o
from difflib import SequenceMatcher
MODELS=os.environ.get('KOKORO_DIR','/tmp/voices');HERE=os.path.dirname(os.path.abspath(__file__));SR=24000
_make=o.InferenceSession
def _one(path,opts=None,**k):                       # one thread each, so several recordings can run side by side
    opts=opts or o.SessionOptions();opts.intra_op_num_threads=opts.inter_op_num_threads=1;opts.add_session_config_entry('session.intra_op.allow_spinning','0');k.setdefault('providers',['CPUExecutionProvider']);return _make(path,opts,**k)
o.InferenceSession=_one
sys.path[:0]=[os.getcwd(),os.path.join(HERE,'../../../shared/voice-make')]
import film,speak as m

# ---- the speech checker ----
def fb():
    f=lambda h:np.where(h<1000,h*3/200,15+np.log(np.maximum(h,1)/1000)/(np.log(6.4)/27))
    g=lambda q:np.where(q<15,q*200/3,1000*np.exp((np.log(6.4)/27)*(q-15)))
    p=g(np.linspace(0,f(np.array(8000.)),82));k=np.fft.rfftfreq(512,1/16000)
    return np.stack([np.maximum(0,np.minimum((k-p[i])/(p[i+1]-p[i]),(p[i+2]-k)/(p[i+2]-p[i+1])))*2/(p[i+2]-p[i]) for i in range(80)])
_a=None
def hear(a):
    global _a
    if _a is None:
        d=glob.glob(MODELS+'/asr/*/')[0];_a=(fb(),o.InferenceSession(d+'model.onnx'),[l.rsplit(' ',1)[0] for l in open(d+'tokens.txt')])
    M,ses,tok=_a;x=S.resample_poly(a,2,3);x=np.pad(x,4000);x=np.append(x[0],x[1:]-.97*x[:-1]);x=np.pad(x,256)
    n=(len(x)-512)//160+1;w=np.pad(np.hanning(400),56);F=np.stack([x[i*160:i*160+512]*w for i in range(n)])
    q=np.log(M@(abs(np.fft.rfft(F))**2).T+2**-24);q=(q-q.mean(1,keepdims=True))/(q.std(1,keepdims=True)+1e-5);n_=[i.name for i in ses.get_inputs()]
    r=ses.run(None,{n_[0]:q[None].astype(np.float32),n_[1]:np.array([q.shape[1]],np.int64)})[0][0].argmax(-1);out='';p=-1
    for i in r:
        if i!=p and i<len(tok)-1:out+=tok[i]
        p=i
    return out.replace('▁',' ').strip()
_q=o.InferenceSession(MODELS+'/dnsmos.onnx') if os.path.exists(MODELS+'/dnsmos.onnx') else None
def clean(a):                                       # how clean it sounds, 1 to 5 (Microsoft's DNSMOS), 0 without the model
    if not _q:return 0
    x=np.pad(S.resample_poly(a,16000,SR),(4000,4000));n=int(9.01*16000)
    while len(x)<n:x=np.append(x,x)
    return float(np.polyval([-0.06766283,1.11546468,0.04602535],_q.run(None,{_q.get_inputs()[0].name:x[:n][None].astype(np.float32)})[0][0][2]))
def lively(a):                                      # how far the pitch moves, in semitones
    x=S.resample_poly(a,16000,SR);p=[]
    for i in range(0,len(x)-800,160):
        f=x[i:i+800]
        if np.sqrt(np.mean(f**2))<.03:continue
        f=f-f.mean();c=np.correlate(f,f,'full')[799:];c/=c[0]+1e-9;k=np.argmax(c[32:200])+32
        if c[k]>.55:p.append(16000/k)
    if len(p)<6:return 0
    p=12*np.log2(np.array(p)/np.median(p));return float(np.percentile(p,95)-np.percentile(p,5))
norm=lambda s:re.sub(r"[^a-z' ]",'',s.lower().replace('two','too').replace('hmm','')).split()

# ---- one sentence, between two others ----
def loud(x):return float(np.sqrt(np.mean(x[abs(x)>.02]**2)+1e-9))
def level(a):
    a=np.asarray(a,np.float32);a=a*.115/loud(a);p=abs(a).max();return a*(.95/p) if p>.95 else a
def take(sp,parts,lead,after,speed,mark):
    """Says lead, the sentence's parts and after in one go, and cuts the parts out. Returns them and how loud the worst cut is."""
    m.SPEED=speed;T=[t if t[-1] in '.!?,' else t+mark for t in parts]
    ph=[sp.sounds(lead)]+[sp.sounds(t.rstrip(' ,—…'))+(t[-1] if sp.sounds(t)[-1]!=t[-1] else '') if t[-1] in ',—…' else sp.sounds(t) for t in T]+[sp.sounds(after)]
    a,spans,ends=sp._say(ph);h=120
    quiet=lambda at,b,c:min(range(max(0,at-int(b*SR)),min(len(a)-240,at+int(c*SR)),h),key=lambda i:m.rms(a,i,i+240))+h
    cuts=[quiet(spans[n][0],.14,.07) for n in range(1,len(spans))];X=[];worst=-90
    for n in range(len(parts)):
        x=a[cuts[n]:cuts[n+1]]
        if len(x)<SR*.08:return None
        top=max(m.rms(x,i,i+240) for i in range(0,len(x)-240,240));worst=max(worst,*[m.db(m.rms(a,c-h,c+h))-m.db(top) for c in cuts[n:n+2]])
        s,e,c=ends[n+1];l0=loud(x);y=m.finish(x,s-cuts[n],e-cuts[n],c);X.append(y*(l0/loud(y)))
    l=[loud(x) for x in X];mid=np.median(l);return [x*np.clip(mid/v,.8,1.35) for x,v in zip(X,l)],worst      # keeps the stress, loses nothing

VOICES={'wick':{'af_heart':1},'hop':{'am_fenrir':.4,'af_sarah':.6}}
LEADS={'wick':['Let me show you.','Here we go.','Look at this.','Well, look.'],'hop':['Look at me!','Here we go.','Look at that!','Hey, wait a minute!']}
def gather(sp,bits,leads,speed,again):
    """Takes of one sentence, the quietest cuts first: [(loudest cut in dB, its parts)]."""
    T=[];most=8 if again else 5
    for lead in leads:
        for mark in (',','…') if len(bits)>1 else ('',):
            for v in (1,.93,1.06) if again else (1,):
                for after in ('Look at that.','Can you see?','That is it.') if again else ('Then we go on.','That is it.'):
                    if sum(r[0]<-38 for r in T)>=most or len(T)>=16:break
                    R=take(sp,bits,lead,after,speed*v,mark)
                    if R:T.append((R[1],R[0]))
    return sorted(T,key=lambda r:r[0])
def pick(T,t):
    """The take that reads back right, sounds clean and moves, from the ones with quiet cuts."""
    best=None;gap=np.zeros(int(getattr(film,'PHRASE',.22)*SR))
    for cut,X in [r for r in T if r[0]<-34][:5] or T[:3]:
        x=level(np.concatenate([np.concatenate([x,gap]) if i<len(X)-1 else x for i,x in enumerate(X)]))
        h=hear(np.pad(x,(3000,3000)));right=SequenceMatcher(None,norm(t),norm(h)).ratio();sc=clean(x)+.03*min(lively(x),14)-2*(1-right)-max(0,cut+36)*.05
        if best is None or sc>best[0]:best=(sc,x,right,cut,h,X)
    return best
def main():
    sp=m.Speaker(MODELS,1);style={w:sum(k*sp.k.get_voice_style(n) for n,k in v.items()) for w,v in VOICES.items()}
    only=sys.argv[1:];slow=float(os.environ.get('SLOW',1));part,parts=map(int,os.environ.get('PART','0/1').split('/'))
    jobs=[(f'{id}_{n}',id,w,p[0] if isinstance(p,tuple) else p) for id,w,_,ps in film.LINES for n,p in enumerate(ps)]
    jobs=[j for j in jobs if not os.path.exists(f'p_{j[0]}.wav') and (not only or j[0] in only)][part::parts]
    for key,id,w,t in jobs:
        sp.style=style[w];bits=[z.strip() for z in t.split('|')];words=len(t.replace('|','').split())
        leads=(['Oh dear.','Oh, no.'] if id in getattr(film,'SAD',()) else ['That was so good.'] if id in getattr(film,'EATEN',()) else [])+LEADS[w]
        speed=(.8 if w=='wick' else .82)*(.9 if 3<=words<=4 else 1)*slow      # calm enough for a six-year-old
        T=gather(sp,bits,leads[:2] if len(bits)>1 else leads,speed,only and len(bits)==1)
        if len(bits)>1 and T[0][0]>-34:                                       # the breath falls inside a sound: say the parts one by one
            P=[pick(gather(sp,[b],leads,speed,only),b) for b in bits];T=[(max(q[3] for q in P),[q[1] for q in P])]
        sc,x,right,cut,h,_=pick(T,t);W.write(f'p_{key}.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
        print('    ' if right==1 and cut<-34 else 'LOOK',key,f'{len(x)/SR:.2f} s, cut {cut:.0f} dB, heard: {h} | {t}',flush=True)
if __name__=='__main__':main()
