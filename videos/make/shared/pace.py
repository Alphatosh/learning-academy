"""How fast each sentence is said, in words a minute. From a film's folder: python3 ../shared/pace.py [limit]"""
import sys,os,scipy.io.wavfile as W
sys.path[:0]=[os.getcwd()]
import film
lim=float(sys.argv[1]) if len(sys.argv)>1 else 0
for i,w,_,ps in film.LINES:
    for n,p in enumerate(ps):
        t=p[0] if isinstance(p,tuple) else p;f=f'p_{i}_{n}.wav';k=len(t.replace('|','').split())
        if os.path.exists(f):
            d=len(W.read(f)[1])/24000-film.PHRASE*t.count('|');v=k/d*60
            if k>3 and v>lim:print(f'{i}_{n}',round(v),t)
