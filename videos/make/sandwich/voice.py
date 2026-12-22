"""Say every line of lines.py, save it as v_<id>.wav, then transcribe it back to check it is clear."""
import numpy as np,scipy.signal as S,scipy.io.wavfile as W,json,onnxruntime as o,glob
from kok import say,MODELS
from lines import LINES
SR=24000
def trim(s,t=.012):
    i=np.where(abs(s)>t)[0];return s[max(0,i[0]-300):i[-1]+1500]
def make(who,ph):
    if who=='pip':return trim(say(ph,'af_heart',.92))
    a=trim(say(ph,'am_puck',.77));return S.resample_poly(a,100,118)   # small frog: pitch up ~3 semitones
def fb():
    f=lambda h:np.where(h<1000,h*3/200,15+np.log(np.maximum(h,1)/1000)/(np.log(6.4)/27))
    g=lambda m:np.where(m<15,m*200/3,1000*np.exp((np.log(6.4)/27)*(m-15)))
    p=g(np.linspace(0,f(np.array(8000.)),82));k=np.fft.rfftfreq(512,1/16000)
    r=np.stack([np.maximum(0,np.minimum((k-p[i])/(p[i+1]-p[i]),(p[i+2]-k)/(p[i+2]-p[i+1])))*2/(p[i+2]-p[i]) for i in range(80)]);return r
M=fb();d=glob.glob(MODELS+'/asr/*/')[0];ses=o.InferenceSession(d+'model.onnx');tok=[l.rsplit(' ',1)[0] for l in open(d+'tokens.txt')]
def hear(a):
    x=S.resample_poly(a,2,3);x=np.pad(x,4000);x=np.append(x[0],x[1:]-.97*x[:-1]);x=np.pad(x,256)
    n=(len(x)-512)//160+1;w=np.pad(np.hanning(400),56);F=np.stack([x[i*160:i*160+512]*w for i in range(n)])
    m=np.log(M@(abs(np.fft.rfft(F))**2).T+2**-24);m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-5)
    n_=[i.name for i in ses.get_inputs()]
    r=ses.run(None,{n_[0]:m[None].astype(np.float32),n_[1]:np.array([m.shape[1]],np.int64)})[0][0].argmax(-1)
    out='';p=-1
    for i in r:
        if i!=p and i<len(tok)-1:out+=tok[i]
        p=i
    return out.replace('▁',' ')
if __name__=='__main__':
    meta={}
    for id,who,t,ph in LINES:
        a=make(who,ph);a=a/abs(a).max()*.8;W.write(f'v_{id}.wav',SR,(a*32767).astype(np.int16));meta[id]=len(a)/SR
        print(f'{id:6}{meta[id]:5.2f}s  {t}\n             heard:{hear(a)}')
    json.dump(meta,open('durs.json','w'));print(sum(meta.values()))
