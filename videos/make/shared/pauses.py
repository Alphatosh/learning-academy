"""Measure the real silences in the finished voice track (voice.wav), line by line, and hold them against the script.
Usage, from the film's folder: python3 ../shared/pauses.py     Fails if a break in the script is shorter than it asks for."""
import json,sys,os,re,numpy as np,scipy.io.wavfile as W
sys.path[:0]=[os.getcwd()]
import film
SR,a=W.read('voice.wav');a=a/32768;T=json.loads(open('timeline.js').read()[9:-1]);C={c['id']:c for c in T['cues']};n=SR//200;bad=0;PH=getattr(film,'PHRASE',0)
def runs(x,least=.03):
    e=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x)-n,n)]);q=e<e.max()*.02;out=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]:j+=1
        if j>i and i>0 and j<len(q) and (j-i)*.005>=least:out.append((round(i*.005,2),round((j-i)*.005,2)))
        i=max(i+1,j)
    return out
for id,w,c,ps in film.LINES:
    q=C[id];x=a[int(q['a']*SR):int(q['b']*SR)];r=runs(x);want=[]
    for k,p in enumerate(ps):
        t,g=p if isinstance(p,tuple) else (p,0);want+=[PH]*t.count('|')+([g] if k<len(ps)-1 else [])
    need=len(re.findall(r'[.!?,] ',c))
    got=sorted(sorted(r,key=lambda z:-z[1])[:max(need,len(want))]);ok=len(got)>=len(want) and all(g[1]>=v-.03 for g,v in zip(got,want)) and len([g for g in r if g[1]>=.15])>=need
    bad+=not ok;print('ok ' if ok else 'BAD',f'{id:7}',c,'| breaks in the text:',need,'| silences:',[z[1] for z in got],'| asked:',want)
print('all pauses are there' if not bad else f'{bad} lines have a pause that is missing or too short')
