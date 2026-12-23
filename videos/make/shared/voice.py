"""Say every line of a film, save it as v_<id>.wav, then transcribe it back to check it is clear.
Usage, from the film's folder: python3 ../shared/voice.py"""
import sys,os,json,glob,numpy as np,scipy.signal as S,scipy.io.wavfile as W,onnxruntime as o
sys.path[:0]=[os.getcwd()]
from kok import say,MODELS
import film
from film import LINES
SR=24000
# Calm enough for a 6 to 8 year old: aim for about 150 words a minute
WHO={'pip':('af_heart',.76,1.0),'hop':('am_puck',.66,1.18)}   # voice, speed, how much higher (Hoppy is a small frog)
def trim(s,t=.012):
    i=np.where(abs(s)>t)[0];return s[max(0,i[0]-1400):i[-1]+1500]
def make(who,ph,k=1):
    v,sp,up=WHO[who];a=trim(say(ph,v,sp*k));a=S.resample_poly(a,100,round(100*up)) if up!=1 else a
    loud=a[abs(a)>.02];return np.clip(a*.115/np.sqrt(np.mean(loud**2)),-.95,.95)   # every line equally loud
def fb():
    f=lambda h:np.where(h<1000,h*3/200,15+np.log(np.maximum(h,1)/1000)/(np.log(6.4)/27))
    g=lambda m:np.where(m<15,m*200/3,1000*np.exp((np.log(6.4)/27)*(m-15)))
    p=g(np.linspace(0,f(np.array(8000.)),82));k=np.fft.rfftfreq(512,1/16000)
    return np.stack([np.maximum(0,np.minimum((k-p[i])/(p[i+1]-p[i]),(p[i+2]-k)/(p[i+2]-p[i+1])))*2/(p[i+2]-p[i]) for i in range(80)])
_a=None
def hear(a):
    global _a
    if _a is None:
        d=glob.glob(MODELS+'/asr/*/')[0];_a=(fb(),o.InferenceSession(d+'model.onnx'),[l.rsplit(' ',1)[0] for l in open(d+'tokens.txt')])
    M,ses,tok=_a;x=S.resample_poly(a,2,3);x=np.pad(x,4000);x=np.append(x[0],x[1:]-.97*x[:-1]);x=np.pad(x,256)
    n=(len(x)-512)//160+1;w=np.pad(np.hanning(400),56);F=np.stack([x[i*160:i*160+512]*w for i in range(n)])
    m=np.log(M@(abs(np.fft.rfft(F))**2).T+2**-24);m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-5);n_=[i.name for i in ses.get_inputs()]
    r=ses.run(None,{n_[0]:m[None].astype(np.float32),n_[1]:np.array([m.shape[1]],np.int64)})[0][0].argmax(-1);out='';p=-1
    for i in r:
        if i!=p and i<len(tok)-1:out+=tok[i]
        p=i
    return out.replace('▁',' ').strip()
if __name__=='__main__':
    meta={}
    for id,who,t,ph in LINES:
        a=make(who,ph,getattr(film,'SLOW',{}).get(id,1));W.write(f'v_{id}.wav',SR,(a*32767).astype(np.int16));meta[id]=len(a)/SR
        print(f'{id:7}{meta[id]:5.2f}s {len(t.split())/meta[id]*60:4.0f}wpm  {t}\n                      heard: {hear(a)}')
    json.dump(meta,open('durs.json','w'))
