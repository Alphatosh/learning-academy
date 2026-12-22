"""Lay the voice lines on a timeline, then add plucked strings, chops, slides and munches."""
import json,numpy as np,scipy.io.wavfile as W,scipy.signal as S
from lines import LINES
SR=24000;D=json.load(open('durs.json'))
GAP=dict(open=.6,watch=1.5,two=.6,hang=.3,think=5.2,line=1.5,same=.9,but=.35,small=.6,quart=1.2,again=1.7,four=.5,eight=.7,crumb=1.7,yum=.8,moral=1.3,turn=3.4)
t=1.3;cues=[]
for id,who,txt,_ in LINES:cues.append(dict(id=id,who=who,text=txt,a=round(t,3),b=round(t+D[id],3)));t+=D[id]+GAP[id]
DUR=round(t*12)/12;C={c['id']:c for c in cues};N=int(DUR*SR);rng=np.random.default_rng(4)
voice=np.zeros(N)
for c in cues:
    a=W.read(f"v_{c['id']}.wav")[1]/32768;i=int(c['a']*SR);voice[i:i+len(a)]+=a*(1 if c['who']=='pip' else .9)
fx=np.zeros(N)
def put(b,at,s,g):
    i=int(at*SR);n=min(len(s),N-i);b[i:i+n]+=s[:n]*g
def tt(d):return np.arange(int(d*SR))/SR
def chop():
    x=tt(.22);return np.sin(2*np.pi*(150-200*x)*x)*np.exp(-28*x)+.5*S.lfilter(*S.butter(2,[900,4500],'band',fs=SR),rng.normal(size=len(x)))*np.exp(-60*x)
def slide(d=.55):
    x=tt(d);return S.lfilter(*S.butter(2,[1200,5000],'band',fs=SR),rng.normal(size=len(x)))*np.sin(np.pi*x/d)**2*.35
def pop():
    x=tt(.12);return np.sin(2*np.pi*(380+1800*x)*x)*np.exp(-30*x)
def munch():
    x=tt(.2);return S.lfilter(*S.butter(2,[500,3000],'band',fs=SR),rng.normal(size=len(x)))*np.exp(-18*x)*(.6+.4*np.sin(2*np.pi*45*x))
def pluck(f,d=1.3):
    n=int(SR/f);b=S.lfilter([.5,.5],[1],rng.uniform(-1,1,n));out=np.empty(int(d*SR))
    a=np.zeros(n+2);a[0]=1;a[n]=-.4975;a[n+1]=-.4975
    return S.lfilter([1],a,np.r_[b,np.zeros(len(out)-n)])
E=dict(cut1=C['open']['a']+D['open']*.36,part=C['open']['b']-.75,cut2=C['watch']['b']+.45,ask=C['think']['b']+.1,askEnd=C['line']['a']-.35,
 line=C['line']['a']+.35,mark=C['same']['a']+.55,ghost=C['small']['a']+1.5,q2=C['quart']['a']+.45,h1=C['quart']['a']+1.75,eq=C['quart']['b']-1.0,
 cut3=C['again']['b']+.3,cut4=C['again']['b']+.8,close=C['eight']['a']+.05,e8=C['eight']['a']+.3,crumb=C['crumb']['a']-.1,munch=C['crumb']['b']+.15,end=C['turn']['a']-.45,third=C['turn']['b']-.5)
for k in('cut1','cut2','cut3','cut4'):put(fx,E[k],chop(),.5)
for k in('part','line','close','end'):put(fx,E[k],slide(),.35)
for k in('ask','mark','ghost','q2','h1','eq','e8','third'):put(fx,E[k],pop(),.22)
for k in range(4):put(fx,E['munch']+k*.3,munch(),.6)
mus=np.zeros(N);n=lambda m:440*2**((m-69)/12)
bars=[[48,64,67,72],[45,64,69,72],[41,65,69,72],[43,62,67,71]];b=.46;k=0;p=.15
pat=[0,None,2,3,None,2,1,2]
while p<DUR-2.5:
    ch=bars[(k//8)%4];s=pat[k%8]
    if s is not None and not(E['ask']<p<E['askEnd']):put(mus,p+rng.uniform(0,.012),pluck(n(ch[s])),.30 if s else .42)
    p+=b/1.0*(1 if k%2 else 1);k+=1
# waiting: one soft wood tick a second
for j in range(5):put(fx,E['ask']+.6+j*.9,S.sosfilt(S.butter(2,[700,1400],'band',fs=SR,output='sos'),chop()),.45)
for m in(60,64,67,72):put(mus,DUR-2.3+(m-60)*.012,pluck(n(m),2.2),.35)
env=S.sosfiltfilt(S.butter(1,3,fs=SR,output='sos'),(abs(voice)>.02).astype(float));mus*=1-.62*np.clip(env*1.6,0,1)
mix=voice*.95+fx+mus*.55;mix*=np.minimum(1,(DUR-np.arange(N)/SR)/.6);mix=np.tanh(mix*1.05);mix*=.89/abs(mix).max()
W.write('mix.wav',SR,(mix*32767).astype(np.int16))
hop=SR//12;amp=[round(float(np.sqrt(np.mean(voice[i*hop:(i+1)*hop]**2))),3) for i in range(int(DUR*12))]
open('timeline.js','w').write('const TL='+json.dumps(dict(dur=DUR,cues=cues,ev={k:round(v,3) for k,v in E.items()},amp=amp))+';')
print(DUR,{k:round(v,2) for k,v in E.items()})
