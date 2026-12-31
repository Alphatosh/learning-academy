/* 🗺️ Countries of the World answer-key check. Run from the repo root: node globe-trotters/tests/countrykeys.js
   1. The maps: each region map has a shape for exactly the countries its level teaches, each name spot lands inside its
      own country, no two names overlap, the sea names sit on the sea, Crimea is inside Ukraine (on the region map and on
      the world map), and the world map's names are the ones used in Canada.
   2. The facts: names, continents, the biggest countries and the countries with the most people agree with tables
      written out separately here, from an atlas and the United Nations' figures.
   3. The questions: thousands of each kind, for Rookies and Pros, each with exactly one right answer, no repeats in a row,
      no wrong choice that could also be called right, and a Learn card for every skill the coach's pick can choose. */
const path=require('path');
const X=require(path.join(__dirname,'../countries/countries.js'));
const MAPS=require(path.join(__dirname,'../countries/countriesmap.js')).MAPS;
let bad=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};

/* ---------- 1. The maps ---------- */
const rings=d=>d.split('Z').filter(s=>s.trim()).map(s=>s.replace('M','').split(' L').map(pt=>pt.trim().split(' ').map(Number)));
const inRing=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const inPath=(pt,rs)=>rs.reduce((c,r)=>inRing(pt,r)?!c:c,false);
const box=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2];
for(const L of X.LEVELS.filter(L=>L.map!=='world')){const M=MAPS[L.map],want=X.IDS.filter(id=>X.C[id].map===L.map);
  if(Object.keys(M.ctry).sort().join()!==want.slice().sort().join())fail(`${L.map}: the map and level ${L.n} must have the same countries`);
  const SH=Object.fromEntries(Object.entries(M.ctry).map(([k,d])=>[k,rings(d)])),where=pt=>Object.keys(SH).filter(k=>inPath(pt,SH[k]));
  for(const id of want){const w=where(M.label[id]);if(w.length!==1||w[0]!==id)fail(`${X.C[id].w}'s name spot lands in ${w.join(', ')||'nothing'}`)}
  const land=[...Object.values(SH),rings(M.ctx),rings(M.dash)];
  for(const [t,pt] of Object.entries(M.water))if(land.some(rs=>inPath(pt,rs)))fail(`${L.map}: the words "${t}" sit on land`);
  /* names (22 units high, about 11 a letter) are all on the map together once a puzzle is done, so none may overlap
     each other or the sea names (21 high, about 9.5 a letter), and none may run off the map */
  const B=[...want.map(id=>[X.C[id].w,box(...M.label[id],X.C[id].w.length*11,22)]),...Object.entries(M.water).map(([t,[x,y]])=>[t,box(x,y,t.length*9.5,21)])];
  for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const [a,P]=B[i],[b,Q]=B[j];if(P[0]<Q[2]&&Q[0]<P[2]&&P[1]<Q[3]&&Q[1]<P[3])fail(`${L.map}: the names ${a} and ${b} overlap`)}
  for(const [n,[x0,y0,x1,y1]] of B)if(x0<0||x1>M.w||y0<0||y1>M.h)fail(`${L.map}: the name ${n} runs off the map`)}
/* Crimea is drawn as part of Ukraine (the script moves Natural Earth's Crimea shape from Russia) */
for(const [key,M] of [['eu',MAPS.eu],['world',MAPS.world]]){const has=(id,pt)=>M.ctry[id]&&inPath(pt,rings(M.ctry[id]));
  if(!has('UKR',M.probe.Crimea))fail(`${key}: Crimea must be inside Ukraine`);
  if(MAPS.world.ctry.RUS&&key==='world'&&has('RUS',M.probe.Crimea))fail('world: Crimea must not be inside Russia');
  if(!has('UKR',M.probe.Kyiv))fail(`${key}: Kyiv must be inside Ukraine`)}
{const M=MAPS.world;if(!inPath(M.probe.Moscow,rings(M.ctry.RUS)))fail('world: Moscow must be inside Russia')}
/* the world map: names used in Canada, and the disputed places drawn dashed */
const W=MAPS.world.info;
const NAMES={TUR:'Türkiye',CZE:'Czechia',SWZ:'Eswatini',MKD:'North Macedonia',CIV:"Côte d'Ivoire",MMR:'Myanmar',USA:'United States',
  COD:'Democratic Republic of the Congo',COG:'Republic of the Congo',CAF:'Central African Republic',SDS:'South Sudan',TLS:'Timor-Leste',
  BIH:'Bosnia and Herzegovina',GNQ:'Equatorial Guinea',DOM:'Dominican Republic',SLB:'Solomon Islands',GBR:'United Kingdom',KOR:'South Korea',PRK:'North Korea'};
for(const [k,n] of Object.entries(NAMES))if(!W[k]||W[k].name!==n)fail(`the world map should call ${k} "${n}", not "${W[k]&&W[k].name}"`);
for(const [k,i] of Object.entries(W))if(/\.|^eS|Rep\b|Is\b/.test(i.name))fail(`a short form on the world map: ${k} "${i.name}"`);
for(const k of ['SAH','KOS','TWN','CYN','SOL','FLK'])if(!MAPS.world.dash.includes(k))fail(`${k} must be drawn as disputed on the world map`);
/* overseas parts are their own places on the world map, so "Which continent is France in?" lights up only France in Europe */
for(const [k,n] of [['GUF','French Guiana'],['HAW','Hawaii']])if(!MAPS.world.ctry[k]||W[k].name!==n)fail(`${n} must be its own place on the world map`);
{const xs=MAPS.world.ctry.FRA.match(/-?[\d.]+/g).map(Number).filter((_,i)=>i%2===0);if(Math.min(...xs)<400)fail('France on the world map must not reach South America')}
/* disputed areas inside countries (Kashmir, the Golan Heights) are drawn over the maps that show them */
if(!MAPS.as.disp||!MAPS.world.disp)fail('Kashmir must be drawn as disputed on the Asia map and the world map');
for(const id of X.IDS){if(!MAPS.world.ctry[id])fail(`${X.C[id].w} must be on the world map`);if(W[id]&&W[id].name!==X.C[id].w)fail(`${id}: the world map says ${W[id].name}, the room says ${X.C[id].w}`)}

/* ---------- 2. The facts ---------- */
/* each country's short English name, as used in Canada, and its continent (null: in two continents, never asked) */
const T={CAN:['Canada','North America'],USA:['United States','North America'],MEX:['Mexico','North America'],CUB:['Cuba','North America'],
 COL:['Colombia','South America'],VEN:['Venezuela','South America'],PER:['Peru','South America'],BRA:['Brazil','South America'],ARG:['Argentina','South America'],CHL:['Chile','South America'],
 GBR:['United Kingdom','Europe'],IRL:['Ireland','Europe'],FRA:['France','Europe'],ESP:['Spain','Europe'],PRT:['Portugal','Europe'],DEU:['Germany','Europe'],
 ITA:['Italy','Europe'],POL:['Poland','Europe'],UKR:['Ukraine','Europe'],NOR:['Norway','Europe'],SWE:['Sweden','Europe'],GRC:['Greece','Europe'],
 EGY:['Egypt',null],MAR:['Morocco','Africa'],DZA:['Algeria','Africa'],NGA:['Nigeria','Africa'],ETH:['Ethiopia','Africa'],KEN:['Kenya','Africa'],
 COD:['Democratic Republic of the Congo','Africa'],ZAF:['South Africa','Africa'],MDG:['Madagascar','Africa'],TZA:['Tanzania','Africa'],
 RUS:['Russia',null],CHN:['China','Asia'],IND:['India','Asia'],JPN:['Japan','Asia'],KOR:['South Korea','Asia'],SAU:['Saudi Arabia','Asia'],IRN:['Iran','Asia'],
 IDN:['Indonesia',null],AUS:['Australia','Australia and Oceania'],NZL:['New Zealand','Australia and Oceania'],PNG:['Papua New Guinea','Australia and Oceania']};
if(Object.keys(T).sort().join()!==X.IDS.slice().sort().join())fail('the table and the room must have the same countries');
for(const id of X.IDS){const [n,c]=T[id]||[];if(X.C[id].w!==n)fail(`${id} is called ${n}, not ${X.C[id].w}`);if((X.C[id].cont||null)!==c)fail(`${n} is in ${c}, not ${X.C[id].cont}`)}
/* area in thousands of km² (UN Statistics Division) and people in millions (UN World Population Prospects 2024, rounded) */
const AREA={RUS:17098,CAN:9985,USA:9834,CHN:9597,BRA:8516,AUS:7741,IND:3287,ARG:2780,DZA:2382,COD:2345,SAU:2150,MEX:1964,IDN:1911,IRN:1629,PER:1285,
 ETH:1104,COL:1142,ZAF:1221,EGY:1002,TZA:947,NGA:924,VEN:912,CHL:756,UKR:604,MDG:587,KEN:580,FRA:552,ESP:506,SWE:450,MAR:447,PNG:463,JPN:378,DEU:357,NOR:385,
 POL:313,ITA:302,NZL:268,GBR:244,GRC:132,CUB:110,KOR:100,PRT:92,IRL:70};
const POP={IND:1451,CHN:1419,USA:345,IDN:283,NGA:233,BRA:212,RUS:144,MEX:131,JPN:124,ETH:132,EGY:117,COD:110,IRN:91,DEU:84,TZA:69,FRA:66,GBR:69,ZAF:64,ITA:59,KEN:56,
 COL:53,KOR:52,ARG:45,DZA:47,POL:39,UKR:38,CAN:40,MAR:38,SAU:34,PER:34,MDG:32,VEN:28,AUS:27,CHL:20,SWE:11,PNG:10,PRT:10,GRC:10,CUB:11,NOR:6,NZL:5,IRL:5};
const best=(ids,t)=>ids.reduce((a,b)=>t[b]>t[a]?b:a);
const inCont=c=>X.IDS.filter(id=>T[id][1]===c);
const CHECK={biggest:best(X.IDS,AREA),'biggest-sa':best(inCont('South America'),AREA),'biggest-af':best(inCont('Africa').concat('EGY'),AREA),
 'most-people':best(X.IDS,POP),'people-af':best(inCont('Africa').concat('EGY'),POP),'biggest-eu':best(inCont('Europe'),AREA)};
for(const [f,ans] of Object.entries(CHECK))if(X.FACT[f].ans!==ans)fail(`${f}: the tables say ${ans}, the room says ${X.FACT[f].ans}`);
if(best(X.IDS.filter(id=>id!=='RUS'),AREA)!=='CAN')fail('Canada is the second biggest country');
/* facts the room states about a country's place, from an atlas */
const PLACE={'canada-south':'USA','south-of-usa':'MEX',caribbean:'CUB','long-thin':'CHL',boot:'ITA',eiffel:'FRA',fjords:'NOR','farthest-west':'PRT',
 'island-ireland':'IRL',nile:'EGY','island-af':'MDG',kilimanjaro:'TZA','southern-tip':'ZAF','across-spain':'MAR','great-wall':'CHN',fuji:'JPN',
 kangaroos:'AUS',kiwi:'NZL',arabia:'SAU','thousand-islands':'IDN',amazon:'BRA',angel:'VEN','greek-islands':'GRC'};
for(const f of X.FACTS){const want=CHECK[f.id]||PLACE[f.id];if(!want)fail(`fact ${f.id} has no check here`);else if(f.ans!==want)fail(`${f.id}: should be ${want}`);
  if(!X.C[f.ans]||X.C[f.ans].map!==f.map)fail(`${f.id}: its answer must be on its own level's map`)}

/* ---------- 3. The questions ---------- */
for(const L of X.LEVELS)for(const band of ['rookie','pro'])for(const type of X.typesFor(L,band)){let last=null;const seen=new Set();
  for(let i=0;i<4000;i++){const q=X.question({type,map:L.map,band,n:4,last});
    if(q.key===last)fail(`${L.n} ${type}: the same question twice in a row`);last=q.key;seen.add(q.key);
    if(!X.SKILLS[q.skill])fail(`${q.skill} is not a skill`);
    if(band==='rookie'&&X.SKILLS[q.skill].pro)fail(`Rookies were asked a Pros question: ${q.ask}`);
    if(q.mode==='tap'){if(!X.idsOf(L.map,band).includes(q.ans))fail(`${q.ask}: the answer isn't a shape on the ${band}s' map`);continue}
    const ids=q.choices.map(c=>c.id);if(new Set(ids).size!==ids.length)fail(`${q.ask}: a choice is there twice`);
    if(ids.filter(x=>x===q.ans).length!==1)fail(`${q.ask}: the answer must be offered once`);
    if(q.choices.length<3)fail(`${q.ask}: too few choices`);
    if(type==='fact'){const f=X.FACT[q.key.slice(5)];for(const x of ids)if(x!==q.ans&&(f.not||[]).includes(x))fail(`${q.ask}: ${x} could also be called right`)}
    if(type==='cont'){const id=q.key.slice(5);if(!X.C[id].cont)fail(`${X.C[id].w} is in two continents and must never be asked about`);if(q.ans!==T[id][1])fail(`${q.ask} should be ${T[id][1]}`)}
    if(band==='rookie'&&type!=='cont'&&type!=='fact')for(const x of ids)if(!X.C[x].rk)fail(`a Rookie choice off their list: ${x}`)}
  if(type==='fact'&&seen.size<2)fail(`${L.n} ${band}: too few facts`)}
/* every skill the coach's pick can choose has a Learn card on its level */
for(const [k,s] of Object.entries(X.SKILLS)){if(!s.card)continue;const L=X.levelOf(s.level);if(!L.learn.some(c=>c.id===s.card))fail(`${k}: no Learn card ${s.card}`)}
/* every Rookie card has a country on it, and each map gives Rookies six */
for(const L of X.LEVELS.filter(L=>L.map!=='world'))if(X.idsOf(L.map,'rookie').length!==6)fail(`${L.name}: Rookies should get 6 countries`);
/* the free map says something about every place */
for(const [k,i] of Object.entries(W)){const t=X.freeLine(k,i);if(!t||/undefined/.test(t))fail(`free map: nothing to say about ${k}`)}
/* level 5 asks which continent: the free map says it for every country it asks about, and so does a Learn card */
for(const id of X.CONT_IDS){if(!X.freeLine(id,W[id]).includes(X.C[id].cont))fail(`the free map doesn't say which continent ${X.C[id].w} is in`);
  const L=X.LEVELS.find(L=>L.map===X.C[id].map),c=L.learn.find(c=>c.hl.includes(id));if(!(c.title+' '+c.say).includes(X.C[id].cont.split(' ')[0]))fail(`${X.C[id].w}'s Learn card doesn't say its continent`)}

if(bad){console.log(`${bad} problem(s)`);process.exit(1)}
console.log(`OK: ${X.IDS.length} countries on ${X.LEVELS.length-1} maps and the world (${Object.keys(W).length} places), ${X.FACTS.length} facts, questions checked`);
