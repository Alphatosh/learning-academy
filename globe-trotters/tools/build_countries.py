"""Builds globe-trotters/countries/countriesmap.js: the maps for 🗺️ Countries of the World.
Usage: python3 -I build_countries.py <ne_50m_admin_0_countries.geojson> <ne_110m_admin_0_countries.geojson>
                                     <ne_50m_admin_0_breakaway_disputed_areas.geojson> <out.js>
Source: Natural Earth 1:50m and 1:110m Admin 0 Countries and 1:50m Breakaway and Disputed Areas, v5.1, in the public domain
(naturalearthdata.com/about/terms-of-use).

Five maps:
- four regions, one per level (the Americas, Europe, Africa, Asia and Oceania), from the 1:50m file. The countries the level
  teaches are shapes you can tap; every other country is drawn in grey under them, and disputed places with a dashed
  outline. The Americas, Europe and Africa use a Lambert azimuthal equal-area projection centred on the region, so shapes
  look the way they do in an atlas; Asia and Oceania, which reach from Russia's far east to New Zealand, use Equal Earth
  (as 🌍 Continents & Oceans does) centred on 110°E.
- the whole world from the 1:110m file, every country you can tap, for level 5's free map (Equal Earth, centred on 0°).

Crimea is drawn as part of Ukraine, as Canada and the United Nations General Assembly recognise it. Natural Earth's
default files draw it inside Russia as a separate shape, so this script moves that shape to Ukraine (the check script
tests a point in Crimea). Names are Natural Earth's short names with the fixes in NAME below, the short English names in
common use in Canada (the check script compares them with its own list)."""
import json, math, sys

# ---------- projections ----------
def laea(lon0,lat0):
    l0,p0=math.radians(lon0),math.radians(lat0)
    def f(lon,lat):
        l,p=math.radians(lon),math.radians(lat)
        c=1+math.sin(p0)*math.sin(p)+math.cos(p0)*math.cos(p)*math.cos(l-l0)
        k=math.sqrt(2/max(c,1e-9))
        return k*math.cos(p)*math.sin(l-l0), k*(math.cos(p0)*math.sin(p)-math.sin(p0)*math.cos(p)*math.cos(l-l0))
    return f
A1,A2,A3,A4=1.340264,-0.081106,0.000893,0.003796
MM=math.sqrt(3)/2
def eqearth(lon0):
    def f(lon,lat):
        d=lon-lon0
        while d>180: d-=360
        while d<-180: d+=360
        l=math.radians(d); p=math.radians(lat)
        t=math.asin(MM*math.sin(p)); t2=t*t; t6=t2**3
        return l*math.cos(t)/(MM*(A1+3*A2*t2+t6*(7*A3+9*A4*t2))), t*(A1+A2*t2+t6*(A3+A4*t2))
    return f
def dist(lon0,lat0,lon,lat):
    a,b,c,d=map(math.radians,(lon0,lat0,lon,lat))
    return math.degrees(math.acos(max(-1,min(1,math.sin(b)*math.sin(d)+math.cos(b)*math.cos(d)*math.cos(c-a)))))

# ---------- shapes ----------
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
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
def dense(r,step=1.0):
    out=[]
    for i in range(len(r)):
        a=r[i]; b=r[(i+1)%len(r)]; out.append(a)
        n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))/step)
        for j in range(1,n): t=j/n; out.append([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
    return out
def clip(r,x0,y0,x1,y1):
    """Sutherland-Hodgman: the part of ring r inside the rectangle (grey land outside the view is cut away to keep the file small)."""
    def cut(pts,inn,cross):
        out=[]
        for i in range(len(pts)):
            a,b=pts[i-1],pts[i]
            if inn(b):
                if not inn(a): out.append(cross(a,b))
                out.append(b)
            elif inn(a): out.append(cross(a,b))
        return out
    def X(xv): return lambda a,b:(xv,a[1]+(b[1]-a[1])*(xv-a[0])/(b[0]-a[0]))
    def Y(yv): return lambda a,b:(a[0]+(b[0]-a[0])*(yv-a[1])/(b[1]-a[1]),yv)
    for inn,cr in ((lambda p:p[0]>=x0,X(x0)),(lambda p:p[0]<=x1,X(x1)),(lambda p:p[1]>=y0,Y(y0)),(lambda p:p[1]<=y1,Y(y1))):
        r=cut(r,inn,cr)
        if not r: return []
    return [(round(x,1),round(y,1)) for x,y in r]
def inside(pt,r):
    x,y=pt; c=False
    for i in range(len(r)):
        (x1,y1),(x2,y2)=r[i],r[i-1]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
def segdist(p,a,b):
    (px,py),(ax,ay),(bx,by)=p,a,b; dx,dy=bx-ax,by-ay; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((px-ax)*dx+(py-ay)*dy)/L))
    return math.hypot(px-ax-t*dx,py-ay-t*dy)
def spot(rings):
    """A good place for a name: the point inside the biggest ring that is farthest from its edges (a grid search)."""
    r=max(rings,key=area); xs=[p[0] for p in r]; ys=[p[1] for p in r]
    best,bp=-1,None
    for it in range(3):
        x0,x1,y0,y1=(min(xs),max(xs),min(ys),max(ys)) if it==0 else (bp[0]-sx,bp[0]+sx,bp[1]-sy,bp[1]+sy)
        sx,sy=(x1-x0)/24,(y1-y0)/24
        for i in range(25):
            for j in range(25):
                p=(x0+i*sx,y0+j*sy)
                if not inside(p,r): continue
                d=min(segdist(p,r[k],r[k-1]) for k in range(len(r)))
                if d>best: best,bp=d,p
    return [round(bp[0],1),round(bp[1],1)]

def load(fn):
    d=json.load(open(fn)); F={}
    for f in d['features']: F[f['properties']['ADM0_A3']]=f
    # Crimea: move Natural Earth's separate Crimea shape from Russia to Ukraine
    rus=polys(F['RUS']['geometry']); ukr=polys(F['UKR']['geometry'])
    cr=[p for p in rus if 32<min(c[0] for c in p[0])<33.5 and 36<max(c[0] for c in p[0])<37 and 44<min(c[1] for c in p[0])<44.6]
    assert len(cr)==1, 'expected one Crimea shape in Russia, found %d' % len(cr)
    F['RUS']['geometry']={'type':'MultiPolygon','coordinates':[p for p in rus if p is not cr[0]]}
    F['UKR']['geometry']={'type':'MultiPolygon','coordinates':ukr+cr}
    return F

# disputed places: drawn with a dashed grey outline, never a quiz answer, named only by their own name
DASH={'SAH','KOS','TWN','CYN','SOL','KAS','FLK','IOT'}
# disputed areas inside countries' shapes (from Natural Earth's breakaway and disputed areas): drawn in grey with a dashed
# outline over the countries, so no side is shown as owning them. Kashmir (the parts India, Pakistan and China each hold)
# and the Golan Heights, as the plan lists. Crimea is not one of them: it is drawn as part of Ukraine.
DISPUTED={'Jammu and Kashmir','Aksai Chin','Gilgit-Baltistan','Siachen Glacier','Shaksam Valley','Golan Heights'}
def disputed(fn):
    out=[]
    for f in json.load(open(fn))['features']:
        if f['properties'].get('BRK_NAME') in DISPUTED: out+=polys(f['geometry'])
    names={f['properties'].get('BRK_NAME') for f in json.load(open(fn))['features']}
    assert DISPUTED<=names, DISPUTED-names
    return out
# overseas parts split from their country on the world map, so a "which continent" question lights up only the mainland
# and the free map names them: (country, test on a shape's middle (lon, lat), new id, name)
SPLIT=[('FRA',lambda lon,lat:lon<-40,'GUF','French Guiana'),('USA',lambda lon,lat:lon<-150 and lat<30,'HAW','Hawaii')]

# ---------- the four regions ----------
# quiz: the countries the level teaches; keep(iso, lon, lat): which of a quiz country's shapes to draw (overseas parts
# and far islands are left out); view: extra points (lon, lat) the view must include; ctr: the projection's centre.
REG={
 'am':{'proj':laea(-80,12),'ctr':(-80,12),'quiz':['CAN','USA','MEX','CUB','COL','VEN','PER','BRA','ARG','CHL'],
       'view':[(-168,66),(-55,82),(-30,-8),(-75,-56),(-125,40)],
       'drop':lambda iso,lon,lat:(iso=='USA' and lon<-150 and lat<30) or (iso=='CHL' and lon<-100) or lon>0,
       'water':{'Pacific Ocean':(-118,8),'Atlantic Ocean':(-42,22),'Arctic Ocean':(-150,75),'Gulf of Mexico':(-89.5,26.2),'Caribbean Sea':(-75,15)}},
 'eu':{'proj':laea(12,54),'ctr':(12,54),'quiz':['GBR','IRL','FRA','ESP','PRT','DEU','ITA','POL','UKR','NOR','SWE','GRC'],
       'view':[(-24,64),(30,71),(40,52),(28,35),(-10,36)],
       'drop':lambda iso,lon,lat:lat<34 or lat>72 or lon<-30 or lon>60,
       'water':{'Atlantic Ocean':(-17,47),'North Sea':(3.5,56),'Mediterranean Sea':(16,36),'Black Sea':(34,43.3),'Baltic Sea':(20.5,55.6)}},
 'af':{'proj':laea(18,4),'ctr':(18,4),'quiz':['EGY','MAR','DZA','NGA','ETH','KEN','COD','ZAF','MDG','TZA'],
       'view':[(-18,28),(-12,36),(33,33),(52,12),(51,-26),(18,-35)],
       'drop':lambda iso,lon,lat:lat>38 or lon>60 or lon<-30,
       'water':{'Atlantic Ocean':(0,-12),'Indian Ocean':(46,-6),'Mediterranean Sea':(19,35.5),'Red Sea':(39,20)}},
 'as':{'proj':eqearth(110),'ctr':None,'quiz':['RUS','CHN','IND','JPN','KOR','SAU','IRN','IDN','AUS','NZL','PNG'],
       'view':[(30,70),(180,70),(180,-48),(110,-45),(35,12)],
       'drop':lambda iso,lon,lat:False,
       'water':{'Pacific Ocean':(160,22),'Indian Ocean':(78,-15),'Arctic Ocean':(120,80)}}}
# capital cities (longitude, latitude), for 🧳 Globe Quest's dots; the check script tests each lands in its own country.
# South Africa has three (Pretoria, Cape Town, Bloemfontein) and Indonesia is moving its capital, so neither is here.
CAPS={'CAN':(-75.70,45.42),'USA':(-77.04,38.91),'MEX':(-99.13,19.43),'CUB':(-82.37,23.11),'COL':(-74.07,4.71),'VEN':(-66.90,10.49),'PER':(-77.04,-12.05),
 'BRA':(-47.88,-15.79),'ARG':(-58.38,-34.60),'CHL':(-70.65,-33.45),'GBR':(-0.13,51.51),'IRL':(-6.26,53.35),'FRA':(2.35,48.86),'ESP':(-3.70,40.42),'PRT':(-9.14,38.72),
 'DEU':(13.40,52.52),'ITA':(12.50,41.90),'POL':(21.01,52.23),'UKR':(30.52,50.45),'NOR':(10.75,59.91),'SWE':(18.07,59.33),'GRC':(23.73,37.98),'EGY':(31.24,30.04),
 'MAR':(-6.85,34.02),'DZA':(3.06,36.75),'NGA':(7.49,9.06),'ETH':(38.75,9.03),'KEN':(36.82,-1.29),'COD':(15.27,-4.44),'MDG':(47.52,-18.88),'TZA':(35.75,-6.17),
 'RUS':(37.62,55.76),'CHN':(116.41,39.90),'IND':(77.21,28.61),'JPN':(139.69,35.69),'KOR':(126.98,37.57),'SAU':(46.68,24.71),'IRN':(51.39,35.69),
 'AUS':(149.13,-35.28),'NZL':(174.78,-41.29),'PNG':(147.18,-9.44)}
# a capital on a coast can fall just off the simplified coastline: move its dot in a little, toward the country's name spot
def in_rings(pt,rs):
    x,y=pt; c=False
    for r in rs:
        j=len(r)-1
        for i in range(len(r)):
            (xi,yi),(xj,yj)=r[i],r[j]
            if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: c=not c
            j=i
    return c
def cap_dot(pt,rs,toward):
    x,y=pt; tx,ty=toward
    for k in range(0,41):
        q=(round(x+(tx-x)*k/40,1),round(y+(ty-y)*k/40,1))
        if in_rings(q,rs):
            if k==0: return list(q)
            k2=min(k+1,40); return [round(x+(tx-x)*k2/40,1),round(y+(ty-y)*k2/40,1)] if in_rings((x+(tx-x)*k2/40,y+(ty-y)*k2/40),rs) else list(q)
    return list(toward)
# names placed by hand (longitude, latitude), where the spot found by the script would crowd a neighbour's name
LABEL={'JPN':(142.8,43.4)}
W=1000.0
def region(F,key,cfg):
    proj=cfg['proj']
    def lonfix(lon): return lon+360 if key=='as' and lon<-100 else lon
    def ok_poly(p):
        if cfg['ctr'] is None: return all(c[0]>=15 or c[0]<=-150 for c in p[0])   # Asia and Oceania: leave out the Americas, which would wrap round
        return all(dist(*cfg['ctr'],c[0],c[1])<100 for c in p[0][::5])
    # the view
    pts=[]
    for iso in cfg['quiz']:
        for p in polys(F[iso]['geometry']):
            lon=sum(c[0] for c in p[0])/len(p[0]); lat=sum(c[1] for c in p[0])/len(p[0])
            if cfg['drop'](iso,lon,lat): continue
            pts+=[proj(lonfix(c[0]),c[1]) for c in p[0]]
    pts+=[proj(*v) for v in cfg['view']]
    X0,X1=min(p[0] for p in pts),max(p[0] for p in pts); Y0,Y1=min(p[1] for p in pts),max(p[1] for p in pts)
    px,py=(X1-X0)*0.025,(Y1-Y0)*0.025; X0-=px; X1+=px; Y0-=py; Y1+=py
    S=W/(X1-X0); H=round((Y1-Y0)*S,1)
    def P(lon,lat):
        x,y=proj(lonfix(lon),lat); return (round((x-X0)*S,1), round(H-(y-Y0)*S,1))
    def ring(r,tol,minarea,step,cut=False):
        q=[P(*c[:2]) for c in (dense(r,step) if step else r)]
        if cut: q=clip(q,-12,-12,W+12,H+12)
        q=dp(q,tol); out=[]
        for p in q:
            if not out or p!=out[-1]: out.append(p)
        if len(out)<3 or area(out)<minarea: return None
        if max(p[0] for p in out)<-20 or min(p[0] for p in out)>W+20 or max(p[1] for p in out)<-20 or min(p[1] for p in out)>H+20: return None
        return out
    path=lambda rs:''.join('M'+' L'.join(f'{x:g} {y:g}' for x,y in r)+'Z' for r in rs)
    ctry={}; label={}; RS={}
    for iso in cfg['quiz']:
        rs=[]
        for p in polys(F[iso]['geometry']):
            lon=sum(c[0] for c in p[0])/len(p[0]); lat=sum(c[1] for c in p[0])/len(p[0])
            if cfg['drop'](iso,lon,lat): continue
            for r in p:
                q=ring(r,0.7,1.5,1.0 if key=='as' else 0)
                if q: rs.append(q)
        ctry[iso]=path(rs); label[iso]=list(P(*LABEL[iso])) if iso in LABEL else spot(rs); RS[iso]=rs
    ctx=[]; dash=[]
    for iso,f in F.items():
        if iso in cfg['quiz'] or iso=='ATA': continue
        for p in polys(f['geometry']):
            if not ok_poly(p): continue
            for r in p:
                q=ring(r,1.0,6,1.0 if key=='as' else 0,True)
                if q: (dash if iso in DASH else ctx).append(q)
    dsp=[]
    for p in DSP:
        if not ok_poly(p): continue
        for r in p:
            q=ring(r,0.7,1.5,0,True)
            if q: dsp.append(q)
    out={'w':W,'h':H,'ctry':ctry,'label':label,'ctx':path(ctx),'dash':path(dash),'disp':path(dsp),
            'water':{k:P(*v) for k,v in cfg['water'].items()}}
    out['caps']={k:cap_dot(P(*v),RS[k],label[k]) for k,v in CAPS.items() if k in cfg['quiz']}
    if key=='eu': out['probe']={'Crimea':P(34.1,45.3),'Kyiv':P(30.5,50.45),'Moscow':P(37.6,55.75)}   # for the check script
    return out

# ---------- the whole world (level 5's free map) ----------
NAME={'USA':'United States','COD':'Democratic Republic of the Congo','COG':'Republic of the Congo','CAF':'Central African Republic',
 'DOM':'Dominican Republic','GNQ':'Equatorial Guinea','SWZ':'Eswatini','BIH':'Bosnia and Herzegovina','SDS':'South Sudan',
 'SLB':'Solomon Islands','TUR':'Türkiye','SAH':'Western Sahara','FLK':'Falkland Islands','ATF':'French Southern and Antarctic Lands',
 'CYN':'Northern Cyprus','PSX':'Palestine','KOS':'Kosovo','SOL':'Somaliland','TWN':'Taiwan','MMR':'Myanmar','CZE':'Czechia',
 'MKD':'North Macedonia','CIV':"Côte d'Ivoire",'TLS':'Timor-Leste','BHS':'The Bahamas','GMB':'The Gambia'}
def world(F):
    proj=eqearth(0); XMAX=abs(proj(179.9999,0)[0]); YMAX=proj(0,90)[1]; S=W/(2*XMAX); H=round(2*YMAX*S,1)
    def P(lon,lat):
        x,y=proj(lon,lat); return (round(W/2+x*S,1), round(H/2-y*S,1))
    ctry={}; label={}; info={}; RS={}
    parts={}
    for iso,f in F.items():
        ps=polys(f['geometry'])
        for (k,test,nid,nm) in SPLIT:
            if k!=iso: continue
            mid=lambda p:(sum(c[0] for c in p[0])/len(p[0]),sum(c[1] for c in p[0])/len(p[0]))
            got=[p for p in ps if test(*mid(p))]; ps=[p for p in ps if not test(*mid(p))]
            if got: parts[nid]=(got,nm,f['properties'])
        parts[iso]=(ps,None,f['properties'])
    for iso,(ps,nm,pr) in parts.items():
        rs=[]
        for p in ps:
            for r in p:
                q=[]
                for pt in dp([P(*c[:2]) for c in dense(r)],0.35):
                    if not q or pt!=q[-1]: q.append(pt)
                if len(q)>=3: rs.append(q)
        ctry[iso]=''.join('M'+' L'.join(f'{x:g} {y:g}' for x,y in r)+'Z' for r in rs); label[iso]=spot(rs); RS[iso]=rs
        info[iso]={'name':nm or NAME.get(iso,pr['NAME']),'cont':pr['CONTINENT'] if not nm else '','type':pr['TYPE'] if not nm else 'Part','sov':pr['SOV_A3']}
    dsp=[]
    for p in DSP:
        for r in p:
            q=[]
            for pt in dp([P(*c[:2]) for c in r],0.35):
                if not q or pt!=q[-1]: q.append(pt)
            if len(q)>=3: dsp.append(q)
    return {'w':W,'h':H,'ctry':ctry,'label':label,'info':info,'dash':sorted(DASH&set(F)),'sphere':sphere(P),
            'disp':''.join('M'+' L'.join(f'{x:g} {y:g}' for x,y in r)+'Z' for r in dsp),
            'caps':{k:cap_dot(P(*v),RS[k],label[k]) for k,v in CAPS.items()},'capsll':CAPS,
            'probe':{'Crimea':P(34.1,45.3),'Kyiv':P(30.5,50.45),'Moscow':P(37.6,55.75)}}
def sphere(P):
    pts=[P(-180,la) for la in range(-90,91,2)]+[P(180,la) for la in range(90,-91,-2)]
    return 'M'+' L'.join(f'{x:g} {y:g}' for x,y in pts)+'Z'

F50=load(sys.argv[1]); F110=load(sys.argv[2]); DSP=disputed(sys.argv[3])
OUT={k:region(F50,k,c) for k,c in REG.items()}; OUT['world']=world(F110)
js=('/* Maps for 🗺️ Countries of the World. MADE BY A SCRIPT (globe-trotters/tools/build_countries.py): do not edit by hand.\n'
    '   Source: Natural Earth 1:50m and 1:110m Admin 0 Countries and 1:50m Breakaway and Disputed Areas, v5.1, in the public domain\n'
    '   (naturalearthdata.com/about/terms-of-use).\n'
    '   Crimea is drawn as part of Ukraine. Regions: Lambert azimuthal equal-area (Asia and Oceania: Equal Earth); world: Equal Earth. */\n'
    '(function(W){W.MAPS='+json.dumps(OUT,separators=(',',':'),ensure_ascii=False)+'})'
    "(typeof window!=='undefined'?(window.CountriesMap=window.CountriesMap||{}):module.exports);\n")
open(sys.argv[4],'w').write(js)
print('bytes',len(js),{k:(OUT[k]['h'],sum(len(v) for v in OUT[k]['ctry'].values()),len(OUT[k]['ctx'])) for k in REG},'world',OUT['world']['h'],len(OUT['world']['ctry']))
