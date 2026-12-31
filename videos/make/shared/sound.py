"""Lay a film's voice lines on a timeline, then add plucked strings and sound effects.
Usage, from the film's folder: python3 ../shared/sound.py   (writes mix.wav and timeline.js)"""
import json,sys,os,numpy as np,scipy.io.wavfile as W,scipy.signal as S
sys.path[:0]=[os.getcwd()]
import film as F
SR=24000;D=json.load(open('durs.json')) if os.path.exists('durs.json') else {};PIECES=json.load(open('pieces.json')) if os.path.exists('pieces.json') else {};t=F.LEAD;cues=[]
for id,who,txt,say in F.LINES:
    if isinstance(say,list):                                   # said in pieces: join them, with the pause each one asks for
        t0=t;starts,ends=[],[]
        for n,(d,p) in enumerate(zip(PIECES[id],say)):
            starts.append(round(t,3));ends.append(round(t+d,3));t+=d+(p[1] if isinstance(p,tuple) else 0)
        cues.append(dict(id=id,who=who,text=txt,a=round(t0,3),b=ends[-1],p=starts,q=ends,**({'nocap':1} if id in F.NOCAP else {})));t=ends[-1]+F.GAP[id];continue
    cues.append(dict(id=id,who=who,text=txt,a=round(t,3),b=round(t+D[id],3),**({'nocap':1} if id in F.NOCAP else {})));t+=D[id]+F.GAP[id]
DUR=round(t*12)/12;C={c['id']:c for c in cues};N=int(DUR*SR);rng=np.random.default_rng(4);E=F.events(C,DUR)
voice=np.zeros(N)
for c in cues:
    for at,f in [(s,f"p_{c['id']}_{n}.wav") for n,s in enumerate(c['p'])] if 'p' in c else [(c['a'],f"v_{c['id']}.wav")]:
        a=W.read(f)[1]/32768;i=int(at*SR);voice[i:i+len(a)]+=a[:N-i]
W.write('voice.wav',SR,(np.clip(voice,-1,1)*32767).astype(np.int16))   # the voices alone, for shared/pauses.py
fx=np.zeros(N);mus=np.zeros(N)
def put(b,at,s,g):
    i=int(at*SR);n=min(len(s),N-i)
    if n>0:b[i:i+n]+=s[:n]*g
tt=lambda d:np.arange(int(d*SR))/SR
band=lambda x,a,b:S.sosfilt(S.butter(2,[a,b],'band',fs=SR,output='sos'),x)
noise=lambda x:rng.normal(size=len(x))
def chop():x=tt(.22);return np.sin(2*np.pi*(150-200*x)*x)*np.exp(-28*x)+.5*band(noise(x),900,4500)*np.exp(-60*x)
def slide(d=.55):x=tt(d);return band(noise(x),1200,5000)*np.sin(np.pi*x/d)**2*.35
def pop(f=380):x=tt(.12);return np.sin(2*np.pi*(f+1800*x)*x)*np.exp(-30*x)
def munch():x=tt(.2);return band(noise(x),500,3000)*np.exp(-18*x)*(.6+.4*np.sin(2*np.pi*45*x))
def tock():x=tt(.09);return (np.sin(2*np.pi*620*x)+.4*band(noise(x),800,3000))*np.exp(-55*x)
def pluck(f,d=1.3):
    n=int(SR/f);b=S.lfilter([.5,.5],[1],rng.uniform(-1,1,n));a=np.zeros(n+2);a[0]=1;a[n]=a[n+1]=-.4975
    return S.lfilter([1],a,np.r_[b,np.zeros(int(d*SR)-n)])
def splash():x=tt(.7);return band(noise(x),350,4200)*np.minimum(1,x*60)*np.exp(-7*x)*1.1+.5*np.sin(2*np.pi*(260-190*x)*x)*np.exp(-14*x)
def drop():x=tt(.08);return np.sin(2*np.pi*(900+5200*x)*x)*np.exp(-55*x)
KIND=dict(splash=(splash,.38),drop=(drop,.09),chop=(chop,.5),slide=(slide,.35),pop=(pop,.22),munch=(munch,.6),tock=(tock,.3))
for kind,at in F.fx(E):put(fx,at,KIND[kind][0](),KIND[kind][1])
n=lambda m:440*2**((m-69)/12);bars=F.CHORDS;pat=[0,None,2,3,None,2,1,2];k=0;p=.15
while p<DUR-2.5:
    s=pat[k%8]
    if s is not None and not(E['ask']<p<E['askEnd']):put(mus,p+rng.uniform(0,.012),pluck(n(bars[(k//8)%len(bars)][s])),.30 if s else .42)
    p+=F.BEAT;k+=1
for j in range(int((E['askEnd']-E['ask']-.6)/.9)):put(fx,E['ask']+.6+j*.9,band(chop(),700,1400),.45)   # soft ticks while you think
for i,m in enumerate(bars[0]):put(mus,DUR-2.3+i*.05,pluck(n(m+12*(i==0)),2.2),.35)
env=S.sosfiltfilt(S.butter(1,3,fs=SR,output='sos'),(abs(voice)>.02).astype(float));mus*=1-.68*np.clip(env*1.6,0,1)
mix=voice*1.5+fx+mus*.5;mix*=np.minimum(1,(DUR-np.arange(N)/SR)/.6)
if getattr(F,'CLEAN',0):                                        # turn loud moments down smoothly, so the voice is never squashed
    pk=S.sosfiltfilt(S.butter(1,12,fs=SR,output='sos'),np.maximum(1,__import__('scipy.ndimage',fromlist=['x']).maximum_filter1d(abs(mix),int(.02*SR))/.8));mix/=np.maximum(1,pk);mix*=.89/max(.89,abs(mix).max())
else:mix=np.tanh(mix);mix*=.89/abs(mix).max()
W.write('mix.wav',SR,(mix*32767).astype(np.int16))
hop=SR//12;amp=[round(float(np.sqrt(np.mean(voice[i*hop:(i+1)*hop]**2))),3) for i in range(int(DUR*12))]
open('timeline.js','w').write('const TL='+json.dumps(dict(dur=DUR,cues=cues,ev={k:round(v,3) for k,v in E.items()},amp=amp))+';')
print('length',DUR,'  pauseAt',round(E['ask']+1.4,1),' resumeAt',round(E['askEnd'],1))
for c in cues:
    w=len(c['text'].split())/(c['b']-c['a'])*60
    if w>185 and len(c['text'].split())>4:print('  fast:',round(w),c['text'])
print({k:round(v,1) for k,v in E.items()})
