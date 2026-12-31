"""A timeline before the voices are made, each sentence's length guessed from its words, so the drawing can be checked early.
From a film's folder: python3 ../shared/plan.py   (sound.py replaces it with the real one)"""
import sys,os,json,math,scipy.io.wavfile as W
sys.path[:0]=[os.getcwd()]
import film as F
t=F.LEAD;cues=[]
for id,who,txt,ps in F.LINES:
    p=[];q=[]
    for n,s in enumerate(ps):
        x,g=s if isinstance(s,tuple) else (s,0);f=f'p_{id}_{n}.wav'
        d=len(W.read(f)[1])/24000 if os.path.exists(f) else .22+len(x.replace('|',''))*.062+F.PHRASE*x.count('|')
        p.append(round(t,3));q.append(round(t+d,3));t+=d+(g if n<len(ps)-1 else 0)
    cues.append(dict(id=id,who=who,text=txt,a=p[0],b=q[-1],p=p,q=q,**({'nocap':1} if id in F.NOCAP else {})));t=q[-1]+F.GAP[id]
D=round(t*12)/12;E=F.events({c['id']:c for c in cues},D);F.fx(E)
amp=[round(.06+.1*abs(math.sin(i*1.3)),3) if any(c['a']<=i/12<c['b'] for c in cues) else 0 for i in range(int(D*12))]
open('timeline.js','w').write('const TL='+json.dumps(dict(dur=D,cues=cues,ev={k:round(v,3) for k,v in E.items()},amp=amp))+';')
print(D,{c['id']:(c['a'],c['b']) for c in cues},{k:round(v,1) for k,v in E.items()})
