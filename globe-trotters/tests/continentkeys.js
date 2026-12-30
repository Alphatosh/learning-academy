/* 🌍 Continents & Oceans answer-key check. Run from the repo root: node globe-trotters/tests/continentkeys.js
   1. The map: every continent and ocean has a shape, and known places (cities, seas, the poles) land in the right one.
   2. The facts: each fact's answer agrees with a table written out separately here, from an atlas.
   3. The questions: thousands of each kind, for Rookies and Pros, each with exactly one right answer, no repeats in a row,
      no wrong choice that could also be called right, and every skill has a Learn card to send the coach's pick to. */
const path=require('path');
const X=require(path.join(__dirname,'../continents/continents.js'));
const M=require(path.join(__dirname,'../continents/worldmap.js')).MAP;
const G=require(path.join(__dirname,'../shared/skye.js'));
let bad=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};

/* ---------- 1. The map ---------- */
const A1=1.340264,A2=-0.081106,A3=0.000893,A4=0.003796,MM=Math.sqrt(3)/2;
function ee(lon,lat){const l=lon*Math.PI/180,p=lat*Math.PI/180,t=Math.asin(MM*Math.sin(p)),t2=t*t,t6=t2**3;
  return[l*Math.cos(t)/(MM*(A1+3*A2*t2+t6*(7*A3+9*A4*t2))),t*(A1+A2*t2+t6*(A3+A4*t2))]}
const XMAX=ee(180,0)[0],S=M.w/(2*XMAX);
const P=(lon,lat)=>{const [x,y]=ee(lon,lat);return[M.w/2+x*S,M.h/2-y*S]};
const rings=d=>d.split('Z').filter(s=>s.trim()).map(s=>s.replace('M','').split(' L').map(pt=>pt.trim().split(' ').map(Number)));
const SH={};for(const [k,d] of Object.entries({...M.cont,...M.ocean}))SH[k]=rings(d);
const inRing=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const inShape=(pt,k)=>SH[k].reduce((c,r)=>inRing(pt,r)?!c:c,false);
/* land is drawn over the sea, so a spot on land belongs to its continent; a spot at sea to its ocean */
const where=pt=>{const land=Object.keys(M.cont).filter(k=>inShape(pt,k));return land.length?land:Object.keys(M.ocean).filter(k=>inShape(pt,k))};
for(const c of X.CONTS)if(!M.cont[c.id])fail('no map shape for '+c.w);
for(const o of X.OCEANS)if(!M.ocean[o.id])fail('no map shape for the '+o.w);
for(const k of [...Object.keys(M.cont),...Object.keys(M.ocean)])if(!X.PLACE[k])fail('map shape with no place: '+k);
/* known places, from an atlas: [name, longitude, latitude, the continent or ocean it must be in] */
const KNOWN=[
 ['Ottawa',-75.7,45.4,'na'],['Regina',-104.6,50.4,'na'],['Mexico City',-99.1,19.4,'na'],['Greenland, middle',-41,72,'na'],['Iqaluit',-68.5,63.7,'na'],
 ['Brasília',-47.9,-15.8,'sa'],['Lima',-77,-12,'sa'],['Cayenne, French Guiana',-52.3,4.9,'sa'],['Buenos Aires',-60,-34,'sa'],
 ['Paris',2.35,48.86,'eu'],['Moscow',37.6,55.75,'eu'],['Madrid',-3.7,40.4,'eu'],['Warsaw',21,52.2,'eu'],['Kyiv',30.5,50.45,'eu'],
 ['Nairobi',36.8,-1.3,'af'],['Cairo',31.2,30,'af'],['Lagos',3.4,6.5,'af'],['Cape Town',18.6,-33.9,'af'],
 ['Chukotka, across 180°',-176,66,'as'],['Beijing',116.4,39.9,'as'],['New Delhi',77.2,28.6,'as'],['Novosibirsk',82.9,55,'as'],['Tokyo, Honshu',139,36,'as'],['Riyadh',46.7,24.7,'as'],['Jakarta, Java',107,-6.6,'as'],
 ['Alice Springs',133.9,-23.7,'oc'],['Western New Guinea (Indonesia)',138,-4,'oc'],['Honolulu, Hawaii',-157.9,21.4,'oc'],['Sydney',150.9,-33.8,'oc'],['New Zealand, North Island',175.5,-38.5,'oc'],['Port Moresby, Papua New Guinea',147.5,-9,'oc'],
 ['South Pole',0,-89,'an'],['Vostok Station',106.8,-78.5,'an'],
 ['Middle of the Pacific',-150,0,'pacific'],['West Pacific, near Japan',150,30,'pacific'],['Off British Columbia',-135,50,'pacific'],['Coral Sea',155,-15,'pacific'],
 ['Middle of the Atlantic',-30,0,'atlantic'],['Off Nova Scotia',-60,42,'atlantic'],['Caribbean Sea',-75,15,'atlantic'],['Mediterranean Sea',18,34,'atlantic'],['Gulf of Mexico',-90,25,'atlantic'],
 ['Middle of the Indian Ocean',75,-20,'indian'],['Bay of Bengal',88,15,'indian'],['Arabian Sea',63,15,'indian'],
 ['Off Antarctica',0,-65,'southern'],['Ross Sea',-175,-74,'southern'],['Drake Passage',-63,-60.5,'southern'],
 ['Black Sea',34,43,'atlantic'],['Baltic Sea',19,57,'atlantic'],['Gulf of Bothnia',20.5,63,'atlantic'],['Gulf of St. Lawrence',-62,48,'atlantic'],
 ['Bering Sea',-178,58,'pacific'],['Sea of Okhotsk',150,55,'pacific'],['Red Sea',38,20,'indian'],['Persian Gulf',51,27,'indian'],
 ['Norwegian Sea',2,68,'arctic'],['James Bay',-80.5,53,'arctic'],['North Pole',0,89,'arctic'],['Beaufort Sea',-140,72,'arctic'],['Hudson Bay',-85,60,'arctic'],['Barents Sea',38,74,'arctic']];
for(const [n,lon,lat,want] of KNOWN){const w=where(P(lon,lat));if(w.length!==1||w[0]!==want)fail(`${n} should be in ${X.PLACE[want].w}, found ${w.join(', ')||'nothing'}`)}
/* a place's name and Skye sit inside its own shape */
for(const k of [...X.CONTS.map(c=>c.id),...X.OCEANS.map(o=>o.id),'pacific2']){const id=k==='pacific2'?'pacific':k,pt=M.label[k];
  if(!pt){fail('no label spot for '+k);continue}const w=where(pt);if(w.length!==1||w[0]!==id)fail(`label for ${k} lands in ${w.join(', ')||'nothing'}`)}
/* every name fits on the map (about 9 map units a letter at the default size), and Skye's spots stay inside it */
for(const [k,pt] of Object.entries(M.label)){const id=k==='pacific2'?'pacific':k,half=X.PLACE[id].w.length*9/2+4;
  if(pt[0]-half<0||pt[0]+half>M.w||pt[1]-15<0||pt[1]+15>M.h)fail(`the name ${X.PLACE[id].w} at ${pt} runs off the map`);
  const sy=pt[1]-44<30?pt[1]+44:pt[1]-44;if(sy<20||sy>M.h-20)fail(`Skye flies off the map at ${k}`)}
const svg=G.map(M,X.PLACE,{hl:['af'],labels:['pacific'],tap:true});
if((svg.match(/role="button"/g)||[]).length!==12)fail('a tap map should have 12 buttons');
if((svg.match(/<text/g)||[]).length!==2)fail('the Pacific is named on both edges');

/* ---------- 2. The facts, against a table written out here ---------- */
const TRUE={'biggest-cont':'as','smallest-cont':'oc','coldest':'an','south-pole':'an','canada-cont':'na','most-countries':'af','most-people':'as',
 'biggest-ocean':'pacific','smallest-ocean':'arctic','north-pole':'arctic','around-antarctica':'southern',
 'canada-west':'pacific','canada-east':'atlantic','canada-north':'arctic','na-eu':'atlantic','sa-af':'atlantic','as-na':'pacific','af-oc':'indian',
 'count-cont':'7','count-ocean':'5'};
/* places that could also be called right, so they must never be a wrong choice */
const ALSO={'na-eu':['arctic'],'as-na':['arctic'],'sa-af':['southern'],'af-oc':['southern']};
for(const f of X.FACTS){if(!(f.id in TRUE))fail('fact not in the table: '+f.id);else if(TRUE[f.id]!==f.ans)fail(`fact ${f.id}: answer ${f.ans}, table says ${TRUE[f.id]}`);
  for(const a of ALSO[f.id]||[])if(!(f.not||[]).includes(a))fail(`fact ${f.id} must never offer ${a} as a wrong answer`)}
for(const id in TRUE)if(!X.FACT[id])fail('table fact missing from the game: '+id);
if(X.CONTS.length!==7||X.OCEANS.length!==5)fail('7 continents and 5 oceans');
const counts={'count-cont':String(X.CONTS.length),'count-ocean':String(X.OCEANS.length)};for(const k in counts)if(X.FACT[k].ans!==counts[k])fail(k+' does not match the map');

/* ---------- 3. The questions ---------- */
const TYPES=['tapCont','nameCont','tapOcean','nameOcean','fact'];let made=0;const seen={};
for(const band of ['rookie','pro'])for(const type of TYPES){let last=null;
  for(let i=0;i<4000;i++){const q=X.question({type,n:4,last,band});made++;seen[q.key]=1;
    if(q.key===last)fail(`${type}: the same question twice in a row (${q.key})`);last=q.key;
    if(!q.ask||!q.say||!q.explain||!q.skill)fail(`${type}: missing words (${q.key})`);
    if(!X.SKILLS[q.skill])fail('no Learn card for skill '+q.skill);
    if(!q.show||!q.show.length||q.show.some(id=>!X.PLACE[id]))fail(`${q.key}: nothing to light up when explained`);
    if(q.mode==='tap'){if(!X.PLACE[q.ans])fail(`${q.key}: tap answer is not on the map`);if(type==='tapCont'&&!X.isCont(q.ans)||type==='tapOcean'&&!X.isOcean(q.ans))fail(q.key+': wrong kind of place');continue}
    const ids=q.choices.map(c=>c.id);
    if(ids.length!==4)fail(`${q.key}: ${ids.length} choices`);
    if(new Set(ids).size!==ids.length)fail(`${q.key}: a choice twice`);
    if(ids.filter(id=>id===q.ans).length!==1)fail(`${q.key}: the answer must be offered exactly once`);
    if(type==='nameCont'&&ids.some(id=>!X.isCont(id))||type==='nameOcean'&&ids.some(id=>!X.isOcean(id)))fail(q.key+': a choice of the wrong kind');
    if(type.startsWith('name')&&(q.hl.length!==1||q.hl[0]!==q.ans))fail(q.key+': the lit place must be the answer');
    if(type==='fact'){const f=X.FACT[q.key.split(':')[1]];
      if(f.pro&&band==='rookie')fail(`${f.id} is for Pros only`);
      if(ids.some(id=>id!==TRUE[f.id]&&(ALSO[f.id]||[]).includes(id)))fail(`${f.id}: offers a wrong choice that could also be right`);
      if(q.ans!==TRUE[f.id])fail(f.id+': answer');}
    for(const c of q.choices)if(!c.w||!c.say)fail(q.key+': a choice with no words')}}
for(const f of X.FACTS)if(!seen['fact:'+f.id])fail('never asked: '+f.id);
for(const c of X.CONTS)if(!seen['tapCont:'+c.id]||!seen['nameCont:'+c.id])fail('never asked about '+c.w);
for(const o of X.OCEANS)if(!seen['tapOcean:'+o.id]||!seen['nameOcean:'+o.id])fail('never asked about the '+o.w);
/* every Learn card the coach's pick points to exists */
for(const [k,s] of Object.entries(X.SKILLS)){const L=X.levelOf(s.level);if(!L||!L.learn.find(c=>c.id===s.card))fail(`coach's pick for ${k} has no Learn card`)}
for(const L of X.LEVELS)for(const c of L.learn)for(const id of c.hl)if(!X.PLACE[id])fail(`Learn card ${c.id} lights up an unknown place`);
/* per band: every skill the coach's pick can choose has a Learn card that this band sees, and Rookies get short Learn words */
for(const band of ['rookie','pro']){
  for(const k of Object.keys(X.SKILLS)){const s=X.SKILLS[k],pick=X.coachPick({[k]:2},band);
    if(s.pro&&band==='rookie'){if(pick)fail(`coach's pick offers the Pros-only ${k} to a Rookie`);continue}
    if(pick!==k){fail(`coach's pick skips ${k} for ${band}`);continue}
    const cards=X.levelOf(s.level).learn.filter(c=>!c.pro||band==='pro');if(!cards.find(c=>c.id===s.card))fail(`${band}: no Learn card ${s.card} for ${k}`)}
  for(const L of X.LEVELS)for(const c of L.learn){const t=X.cardSay(c,band);if(!t)fail(`${c.id}: no words for ${band}`);
    if(band==='rookie'){const n=t.split(/[.!?] /).length,w=t.split(/\s+/).length;if(!c.pro&&(n>2||w>26))fail(`Rookie Learn words for ${c.id} are too long (${n} sentences, ${w} words)`)}}}
for(const p of Object.values(X.PLACE))if(!p.easy)fail('no short Rookie words for '+p.w);
if(X.coachPick({'geo.old.skill':9,'geo.cont.af':1},'rookie')!=='geo.cont.af')fail("coach's pick must ignore skills that no longer exist");

console.log(bad?`${bad} problem(s)`:`OK: ${KNOWN.length} known places on the map, ${X.FACTS.length} facts, ${made} questions checked`);
process.exit(bad?1:0);
