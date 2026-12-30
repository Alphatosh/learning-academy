"""Builds globe-trotters/continents/worldmap.js from Natural Earth 1:110m data (public domain).
Usage: python3 -I build_map.py <countries.geojson> <marine.geojson> <out.js>
Projection: Equal Earth (Savric, Jenny, Patterson 2018), central meridian 0."""
import json, math, sys
A1,A2,A3,A4=1.340264,-0.081106,0.000893,0.003796
M=math.sqrt(3)/2
def ee(lon,lat):
    l=math.radians(lon); p=math.radians(lat)
    t=math.asin(M*math.sin(p)); t2=t*t; t6=t2**3
    x=l*math.cos(t)/(M*(A1+3*A2*t2+t6*(7*A3+9*A4*t2)))
    y=t*(A1+A2*t2+t6*(A3+A4*t2))
    return x,y
XMAX=ee(180,0)[0]; YMAX=ee(0,90)[1]
W=1000.0; S=W/(2*XMAX); H=round(2*YMAX*S,1)
def P(lon,lat):
    x,y=ee(lon,lat); return (round(W/2+x*S,1), round(H/2-y*S,1))
def dp(pts,tol):
    if len(pts)<3 or tol<=0: return pts
    keep=[False]*len(pts); keep[0]=keep[-1]=True; st=[(0,len(pts)-1)]
    while st:
        a,b=st.pop(); ax,ay=pts[a]; bx,by=pts[b]; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy) or 1e-9
        best,bi=-1,-1
        for i in range(a+1,b):
            px,py=pts[i]; d=abs(dy*(px-ax)-dx*(py-ay))/L if (dx or dy) else math.hypot(px-ax,py-ay)
            if d>best: best,bi=d,i
        if best>tol: keep[bi]=True; st+=[(a,bi),(bi,b)]
    return [p for p,k in zip(pts,keep) if k]
TOL=0.0
def dense(r,step=1.0):
    # split long edges so they follow the projection's curves (edges along the 180th meridian are curved on this map)
    out=[]
    for i in range(len(r)):
        a=r[i]; b=r[(i+1)%len(r)]; out.append(a)
        n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))/step)
        for j in range(1,n): t=j/n; out.append([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
    return out
def ringpath(r):
    pts=dp([P(*c[:2]) for c in dense(r)],TOL)
    out=[]; last=None
    for p in pts:
        if p!=last: out.append(p); last=p
    if len(out)<3: return ''
    s='M'+' L'.join(f'{x:g} {y:g}' for x,y in out)+'Z'
    return s
def clip(ring,keep):  # Sutherland-Hodgman against lon=60; keep(lon) says which side
    out=[]; n=len(ring)
    for i in range(n):
        a=ring[i]; b=ring[(i+1)%n]
        ia=keep(a[0]); ib=keep(b[0])
        if ia: out.append(a)
        if ia!=ib:
            t=(60-a[0])/(b[0]-a[0]); out.append([60,a[1]+t*(b[1]-a[1])])
    return out
CONT={'North America':'na','South America':'sa','Europe':'eu','Africa':'af','Asia':'as','Oceania':'oc','Antarctica':'an'}
def area(r):
    return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2
countries=json.load(open(sys.argv[1]))['features']
parts={k:[] for k in CONT.values()}
for f in countries:
    p=f['properties']; g=f['geometry']; name=p['ADMIN']; c=p['CONTINENT']
    if c not in CONT: continue  # French Southern and Antarctic Lands (tiny islands, no continent)
    polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for poly in polys:
        outer=poly[0]
        lons=[q[0] for q in outer]; lats=[q[1] for q in outer]; clon=sum(lons)/len(lons); clat=sum(lats)/len(lats)
        k=CONT[c]
        if name=='France' and clon<-30: k='sa'          # French Guiana is in South America
        if name=='Turkey' and clon<29.5 and clat>40: k='eu' # Thrace (east of the Bosphorus is Asia)
        if name=='United States of America' and clat<23: k='oc'  # Hawaii is in the Pacific (Oceania)
        if name=='Indonesia' and clon>133: k='oc'          # western New Guinea and the Aru Islands: the whole island of New Guinea is Oceania
        if name=='Russia':
            if min(lons)>=60 or max(lons)<0: k='as'   # east of 60°E, and Chukotka, which crosses 180° (negative longitudes)
            elif max(lons)<=60: k='eu'
            else:
                for kk,keep in (('eu',lambda x:x<60),('as',lambda x:x>=60)):
                    r=clip(outer,keep)
                    if len(r)>2: parts[kk].append([r])
                continue
        parts[k].append(poly)
# The five oceans, drawn under the land as simple shapes in longitude and latitude. Where two oceans meet out at sea the line
# roughly follows the International Hydrographic Organization's Limits of Oceans and Seas (S-23), simplified: the Southern Ocean is
# south of 60°S; the Atlantic and Pacific meet at Cape Horn (67°W); the Atlantic and Indian at Cape Agulhas (20°E); the
# Indian and Pacific through Sumatra, Java and Timor and south of Tasmania (147°E); the Arctic takes Hudson Bay, Baffin Bay
# (north of 70°N), the Greenland and Norwegian seas (north of Iceland, the Faroes and Shetland), the Barents and White seas,
# and the seas north of Siberia, Alaska and the Bering Strait. Every other corner of these lines is inland, under the land.
# Choices a teacher may question: Davis Strait and the Labrador Sea are Atlantic (Baffin Bay is Arctic only north of 70°N);
# the Black Sea, Baltic and Mediterranean are Atlantic; the Java Sea, Arafura Sea and Gulf of Carpentaria are Pacific; the
# Great Australian Bight is Indian (Australia calls the water south of it the Southern Ocean). No question asks about these.
AMERICAS=[(-67,-60),(-67.3,-56),(-68.5,-54),(-71,-45),(-68,-20),(-75,0),(-76,6),(-79.5,9.1),(-85,12),(-94.5,17),(-100,22),(-103,30),(-105,40),(-115,50),(-125,58),(-140,64)]
ARCTIC_S=[(-180,67.5),(-170,66.2),(-169.7,66.08),(-167.6,65.6),(-160,66),(-140,64),(-100,60),(-96,55),(-84,49),(-78,49),(-75,56),(-66,57),(-64.4,59.5),(-64.6,60.3),
  (-64.6,61.6),(-68,66),(-70,69.5),(-50,70),(-29.5,68.2),(-22.4,66.4),(-14.5,66.4),(-13.5,65.1),(-6.6,62.4),(-1,60.8),(4.9,60.7),(10,61),(18,67.5),(29,68.5),
  (32,64),(40,62),(60,62),(130,62),(150,66),(170,67),(180,67.5)]
AFRICA_ASIA=[(20,-60),(20,-30),(30,-10),(33,5),(32.5,29.5),(35,30)]
IND_PAC=[(98.9,10),(101,6),(103,2),(103.9,1.5),(103,-1),(104.5,-4),(105.8,-6),(107,-7),(110,-7.5),(114,-8),(115,-8.5),(125,-9),(127,-8.5),(131,-11.3),(135,-25),(145,-37),(146.5,-39),(146.9,-43.6),(146.9,-60)]
def seg(a,b): return ARCTIC_S[ARCTIC_S.index(a):ARCTIC_S.index(b)+1]
OCEAN_SHAPES={
 'arctic':[ARCTIC_S+[(180,90),(-180,90)]],
 'southern':[[(-180,-60),(180,-60),(180,-90),(-180,-90)]],
 'atlantic':[AFRICA_ASIA+[(36,32),(40,37),(45,42),(50,50)]+seg((-140,64),(60,62))[::-1]+AMERICAS[::-1][1:]],
 'pacific':[[(-180,-60)]+AMERICAS+seg((-180,67.5),(-140,64))[::-1][1:]+[(-180,67.5)],
            seg((130,62),(180,67.5))[::-1]+[(110,45),(100,25)]+IND_PAC+[(180,-60)]]}
OCEAN_SHAPES['indian']=[AFRICA_ASIA+[(48,31),(70,30),(90,27),(97,22)]+IND_PAC]
oparts={k:[[[list(p) for p in ring]] for ring in v] for k,v in OCEAN_SHAPES.items()}
marine=json.load(open(sys.argv[2]))['features']
lake=[]
for f in marine:
    if f['properties']['name']=='Caspian Sea':
        g=f['geometry']; lake+=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
assert lake
def multipath(polys,minarea=0.0):
    return ''.join(ringpath(r) for poly in polys for r in poly if area(r)>=minarea)
def mp(polys,minarea,tol):
    global TOL; TOL=tol; return multipath(polys,minarea)
outline=[P(180,la) for la in range(-90,91,2)]+[P(-180,la) for la in range(90,-91,-2)]
OUT={'w':W,'h':H,
 'sphere':'M'+' L'.join(f'{x:g} {y:g}' for x,y in outline)+'Z',
 'cont':{k:mp(v,0.05,0.35) for k,v in parts.items()},
 'ocean':{k:mp(v,0,0) for k,v in oparts.items()},  # not simplified, so neighbouring oceans meet exactly
 'lake':mp(lake,0,0.5)}
# label points (lon, lat), placed by hand in open land or water
LAB={'na':(-102,48),'sa':(-60,-12),'eu':(18,52),'af':(20,6),'as':(92,46),'oc':(134,-25),'an':(85,-73),
     'pacific':(-140,-5),'pacific2':(150,14),'atlantic':(-35,25),'indian':(78,-22),'southern':(-20,-64),'arctic':(-5,68)}
OUT['label']={k:P(*v) for k,v in LAB.items()}
js=('/* World map for 🌍 Continents & Oceans. MADE BY A SCRIPT (globe-trotters/tools/build_map.py): do not edit by hand.\n'
    '   Source: Natural Earth 1:110m Admin 0 Countries (and its Caspian Sea), v5.1, in the public domain\n'
    '   (naturalearthdata.com/about/terms-of-use). Equal Earth projection, central meridian 0.\n'
    '   Countries are joined into the 7 continents with no borders drawn. Changes from Natural Earth\'s own continent field:\n'
    '   Russia is split at 60°E (a simple line for the Ural Mountains: Europe to the west, Asia to the east); French Guiana is\n'
    '   South America; the part of Turkey west of the Bosphorus is Europe; Hawaii and the whole island of New Guinea are Oceania.\n'
    '   The oceans are simple shapes drawn under the land, with the lines between them roughly following the IHO\'s Limits of\n'
    '   Oceans and Seas (see the script for the choices); the Caspian Sea is a lake. */\n'
    '(function(W){W.MAP='+json.dumps(OUT,separators=(',',':'),ensure_ascii=False)+'})'
    "(typeof window!=='undefined'?(window.GeoMap=window.GeoMap||{}):module.exports);\n")
open(sys.argv[3],'w').write(js)
print('h',H,'bytes',len(js),{k:len(v) for k,v in OUT['cont'].items()},{k:len(v) for k,v in OUT['ocean'].items()})
