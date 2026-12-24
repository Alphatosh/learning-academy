"""Builds globe-trotters/canada/canadamap.js: a map of Canada's 10 provinces and 3 territories.
Usage: python3 -I build_canada.py <ne_50m_admin_1_states_provinces.geojson> <ne_50m_admin_0_countries.geojson> <ne_50m_lakes.geojson> <out.js>
Source: Natural Earth 1:50m Cultural (Admin 1, Admin 0) and Physical (lakes) vectors, v5.1, in the public domain.
Projection: Lambert conformal conic with standard parallels 49°N and 77°N, centred on 91°52'W and 63°23'N, the one
Statistics Canada uses for maps of the whole country, so Canada looks the way it does on Canadian wall maps."""
import json, math, sys
P1,P2=math.radians(49),math.radians(77); L0=math.radians(-91.866667); F0=math.radians(63.390675)
n=math.log(math.cos(P1)/math.cos(P2))/math.log(math.tan(math.pi/4+P2/2)/math.tan(math.pi/4+P1/2))
Fc=math.cos(P1)*math.tan(math.pi/4+P1/2)**n/n
rho=lambda f:Fc/math.tan(math.pi/4+f/2)**n
R0=rho(F0)
def lcc(lon,lat):
    r=rho(math.radians(lat)); t=n*(math.radians(lon)-L0)
    return r*math.sin(t), R0-r*math.cos(t)
# the view: all of Canada with a little room around it
pts=[lcc(lo,la) for lo,la in [(-141,60),(-141,69.6),(-123.3,48.2),(-95,49),(-82.5,41.6),(-67,44.5),(-52.6,46.6),(-55.6,52),(-64.5,60.4),(-62,83.1),(-95,83.1),(-120,77),(-50,43),(-136,50)]]
X0=min(p[0] for p in pts); X1=max(p[0] for p in pts); Y0=min(p[1] for p in pts); Y1=max(p[1] for p in pts)
padx=(X1-X0)*0.03; pady=(Y1-Y0)*0.03; X0-=padx; X1+=padx; Y0-=pady; Y1+=pady
W=1000.0; S=W/(X1-X0); H=round((Y1-Y0)*S,1)
def P(lon,lat):
    x,y=lcc(lon,lat); return (round((x-X0)*S,1), round(H-(y-Y0)*S,1))
def dp(pts,tol):
    if len(pts)<3: return pts
    keep=[False]*len(pts); keep[0]=keep[-1]=True; st=[(0,len(pts)-1)]
    while st:
        a,b=st.pop(); ax,ay=pts[a]; bx,by=pts[b]; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy) or 1e-9
        best,bi=-1,-1
        for i in range(a+1,b):
            px,py=pts[i]; d=abs(dy*(px-ax)-dx*(py-ay))/L if (dx or dy) else math.hypot(px-ax,py-ay)
            if d>best: best,bi=d,i
        if best>tol: keep[bi]=True; st+=[(a,bi),(bi,b)]
    return [p for p,k in zip(pts,keep) if k]
def area(r): return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2
def ringpath(r,tol,minarea):
    pts=dp([P(*c[:2]) for c in r],tol); out=[]
    for p in pts:
        if not out or p!=out[-1]: out.append(p)
    if len(out)<3 or area(out)<minarea: return ''
    return 'M'+' L'.join(f'{x:g} {y:g}' for x,y in out)+'Z'
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
def path(ps,tol,minarea): return ''.join(ringpath(r,tol,minarea) for poly in ps for r in poly)
CODE={'BC','AB','SK','MB','ON','QC','NB','NS','PE','NL','YT','NT','NU'}
prov={}
for f in json.load(open(sys.argv[1]))['features']:
    p=f['properties']
    if p.get('adm0_a3')=='CAN':
        assert p['postal'] in CODE, p['postal']; prov[p['postal']]=path(polys(f['geometry']),0.5,1.5)
assert set(prov)==CODE, set(prov)^CODE
# the land around Canada (the United States, Greenland), drawn in grey and never tapped
ctx=''
for f in json.load(open(sys.argv[2]))['features']:
    if f['properties']['ADM0_A3'] in ('USA','GRL'):
        ps=[poly for poly in polys(f['geometry']) if max(c[1] for c in poly[0])>40 and min(c[0] for c in poly[0])<-40 and min(c[0] for c in poly[0])>-180]
        ctx+=path(ps,0.8,4)
lakes=''
for f in json.load(open(sys.argv[3]))['features']:
    ps=[poly for poly in polys(f['geometry']) if min(c[1] for c in poly[0])>41 and -142<min(c[0] for c in poly[0])<-50]
    lakes+=path(ps,0.5,3)
# name spots (longitude, latitude), placed by hand inside each province or territory; small ones get a pointer from the water
LAB={'BC':(-124,54.5),'AB':(-114.5,55),'SK':(-105.8,52.5),'MB':(-97.5,57),'ON':(-86,50.5),'QC':(-72,54),
     'NB':(-66.2,46.6),'NS':(-63.3,45.1),'PE':(-63.2,46.4),'NL':(-60.5,53.5),'YT':(-135.5,63.5),'NT':(-119,65),'NU':(-92,67.5)}
# where a name sits when the place is too small to hold it, and the water labels
OUTSIDE={'NB':(-68,43.3),'NS':(-61.3,42.9),'PE':(-62.6,48.9)}
WATER={'Pacific Ocean':(-129.5,49.2),'Arctic Ocean':(-128,74.5),'Atlantic Ocean':(-62.5,38.8),'Hudson Bay':(-86,59.5)}
# capital cities (longitude, latitude), the same as `at` in canada/canada.js (the check script compares them)
CAPS={'BC':(-123.37,48.43),'AB':(-113.49,53.55),'SK':(-104.62,50.45),'MB':(-97.14,49.9),'ON':(-79.38,43.65),'QC':(-71.21,46.81),
      'NB':(-66.64,45.96),'NS':(-63.57,44.65),'PE':(-63.13,46.24),'NL':(-52.71,47.56),'YT':(-135.06,60.72),'NT':(-114.37,62.45),'NU':(-68.52,63.75)}
OTTAWA=(-75.7,45.42)
# where each capital's name sits beside its dot: [text anchor, x step, y step]; the rest sit up and to the right
CITY={'QC':['end',-9,-8],'NS':['start',9,18],'NL':['end',-9,-8],'ON':['end',-9,18],'OTTAWA':['end',-10,-12]}
OUT={'w':W,'h':H,'prov':prov,'caps':{k:P(*v) for k,v in CAPS.items()},'ottawa':P(*OTTAWA),'capsll':CAPS,'city':CITY,'ctx':ctx,'lakes':lakes,
     'label':{k:P(*v) for k,v in LAB.items()},'outside':{k:P(*v) for k,v in OUTSIDE.items()},
     'water':{k:P(*v) for k,v in WATER.items()}}
js=('/* Map of Canada for 🍁 Canada. MADE BY A SCRIPT (globe-trotters/tools/build_canada.py): do not edit by hand.\n'
    '   Source: Natural Earth 1:50m Admin 1 States and Provinces, Admin 0 Countries and Lakes, v5.1, in the public domain\n'
    '   (naturalearthdata.com/about/terms-of-use). Lambert conformal conic, standard parallels 49°N and 77°N, as Statistics Canada uses. */\n'
    '(function(W){W.MAP='+json.dumps(OUT,separators=(',',':'),ensure_ascii=False)+'})'
    "(typeof window!=='undefined'?(window.CanadaMap=window.CanadaMap||{}):module.exports);\n")
open(sys.argv[4],'w').write(js)
print('h',H,'bytes',len(js),{k:len(v) for k,v in prov.items()},'ctx',len(ctx),'lakes',len(lakes))
