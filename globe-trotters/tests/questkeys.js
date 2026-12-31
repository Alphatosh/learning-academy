/* 🧳 Globe Quest answer-key check. Run from the repo root: node globe-trotters/tests/questkeys.js
   1. The capitals: every capital agrees with a table written out separately here (from an atlas), every country but South
      Africa and Indonesia has one, and every capital's dot on the maps lands inside its own country.
   2. The clues: no clue names its own country or capital, and no clue names another country of the same map.
   3. The questions and clue cards: thousands of each kind, for Rookies and Pros, each with exactly one right answer, no
      wrong choice that could also be called right, no repeats in a row, and a Learn card for every skill the coach's pick
      can choose. */
const path=require('path');
const Q=require(path.join(__dirname,'../quest/quest.js'));
const K=require(path.join(__dirname,'../countries/countries.js')),FL=require(path.join(__dirname,'../flags/flags.js')),CA=require(path.join(__dirname,'../canada/canada.js'));
const MAPS=require(path.join(__dirname,'../countries/countriesmap.js')).MAPS;
let bad=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};

/* ---------- 1. The capitals ---------- */
const ATLAS='CAN Ottawa|USA Washington, D.C.|MEX Mexico City|CUB Havana|COL Bogotá|VEN Caracas|PER Lima|BRA Brasília|ARG Buenos Aires|CHL Santiago|GBR London|IRL Dublin|FRA Paris|ESP Madrid|PRT Lisbon|DEU Berlin|ITA Rome|POL Warsaw|UKR Kyiv|NOR Oslo|SWE Stockholm|GRC Athens|EGY Cairo|MAR Rabat|DZA Algiers|NGA Abuja|ETH Addis Ababa|KEN Nairobi|COD Kinshasa|MDG Antananarivo|TZA Dodoma|RUS Moscow|CHN Beijing|IND New Delhi|JPN Tokyo|KOR Seoul|SAU Riyadh|IRN Tehran|AUS Canberra|NZL Wellington|PNG Port Moresby'
  .split('|').map(s=>[s.slice(0,3),s.slice(4)]);
const T=Object.fromEntries(ATLAS);
for(const id of K.IDS){if(id==='ZAF'||id==='IDN'){if(Q.CAP[id])fail(`${id} should have no capital asked about`);continue}
  if(Q.CAP[id]!==T[id])fail(`${K.C[id].w}: the capital should be ${T[id]}, not ${Q.CAP[id]}`)}
if(Object.keys(Q.CAP).length!==ATLAS.length)fail('the capitals and the table must have the same countries');
const rings=d=>d.split('Z').filter(s=>s.trim()).map(s=>s.replace('M','').split(' L').map(pt=>pt.trim().split(' ').map(Number)));
const inRing=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const inPath=(pt,rs)=>rs.reduce((c,r)=>inRing(pt,r)?!c:c,false);
for(const key of ['am','eu','af','as','world']){const M=MAPS[key];if(!M.caps){fail(`${key}: no capital dots`);continue}
  const ids=key==='world'?Q.CAP_IDS:Q.CAP_IDS.filter(id=>K.C[id].map===key);
  for(const id of ids){const pt=M.caps[id];if(!pt){fail(`${key}: no dot for ${Q.CAP[id]}`);continue}
    if(!inPath(pt,rings(M.ctry[id])))fail(`${key}: the dot for ${Q.CAP[id]} is not inside ${K.C[id].w}`)}}
/* a note says a capital isn't the biggest city; it must name that capital */
for(const [id,t] of Object.entries(Q.NOTE))if(id!=='TRI'&&!t.includes(Q.CAP[id]))fail(`${id}: its note must name ${Q.CAP[id]}`);

/* ---------- 2. The clues ---------- */
/* a clue may name a neighbour to say where the country is, as long as the neighbour isn't the answer */
const OK={SWE:['NOR'],USA:['CAN'],MEX:['USA'],POL:['DEU','UKR'],MAR:['ESP'],GBR:['IRL'],IRL:['GBR'],KOR:['JPN'],NZL:['AUS']};
const named=(t,id)=>[K.C[id].w,...(K.C[id].also||[])].some(w=>new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t));
for(const id of K.IDS){const t=Q.CLUE[id];if(!t){fail(`${K.C[id].w} has no clue`);continue}
  if(named(t,id))fail(`${K.C[id].w}: its clue names the country`);if(Q.CAP[id]&&t.includes(Q.CAP[id]))fail(`${K.C[id].w}: its clue names the capital`);
  for(const o of K.IDS)if(o!==id&&K.C[o].map===K.C[id].map&&named(t,o)&&!(OK[id]||[]).includes(o))
    fail(`${K.C[id].w}: its clue names ${K.C[o].w}, a country on the same map`)}

/* ---------- 3. The questions and the clue cards ---------- */
for(const L of Q.LEVELS)for(const band of ['rookie','pro'])for(const type of L.types){let last=null;
  for(let i=0;i<1500;i++){const q=Q.question({type,map:L.map,band,n:4,last});
    if(q.key===last)fail(`${L.n} ${type}: the same question twice in a row`);last=q.key;
    if(!q.skill||!Q.SKILLS[q.skill])fail(`${L.n} ${type}: unknown skill ${q.skill}`);
    if(q.mode==='tap'){if(!Q.idsOf(L.map,band).includes(q.ans))fail(`${L.n} ${type}: ${q.ans} is not on the ${band} map`);continue}
    const ids=q.choices.map(c=>c.id),ws=q.choices.map(c=>c.w);
    if(ids.filter(x=>x===q.ans).length!==1)fail(`${L.n} ${type}: the answer must be in the choices exactly once`);
    if(new Set(ws).size!==ws.length)fail(`${L.n} ${type}: two choices say the same thing: ${ws}`);
    if(type==='capOf'||type==='capWhere'){for(const c of ids)if(!Q.CAP[c])fail(`${type}: ${c} has no capital`)}
    if(type==='cont'){const right=K.C[ids.includes(q.ans)?q.hl[0]:''].cont;if(right!==q.ans)fail(`cont: ${q.hl[0]} is in ${right}`)}
    if(type==='canCap'&&CA.PROV[q.ans].cap!==q.choices.find(c=>c.id===q.ans).w)fail(`canCap: the capital of ${q.ans}`);
    if(type==='flagOf'&&q.flag!==q.ans)fail('flagOf: the flag shown must be the answer');
    const rk=type==='flagOf'?c=>FL.F[c].rk:c=>K.C[c].rk;
    if(band==='rookie'&&type!=='cont'&&type!=='canCap'&&ids.some(c=>!rk(c)))fail(`${L.n} ${type}: a Rookie choice ${ids} is not on the Rookie list`)}}
for(const L of Q.LEVELS)for(const band of ['rookie','pro']){let last=null;const pool=Q.cardPool(L.map,band);
  for(let i=0;i<800;i++){const c=Q.clueCard({map:L.map,band,last});if(pool.length>1&&c.key===last)fail(`${L.n}: the same clue card twice in a row`);last=c.key;
    if(!pool.includes(c.ans))fail(`${L.n}: card ${c.ans} is not on the map`);
    if(L.map!=='world'&&!MAPS[L.map].ctry[c.ans])fail(`${L.n}: card ${c.ans} has no shape to tap`);
    if(L.map==='world'&&!MAPS.world.ctry[c.ans])fail(`${L.n}: card ${c.ans} has no shape on the world map`);
    for(const x of c.clues)if(!x.t.startsWith("Its capital city is")&&named(x.t,c.ans))fail(`${L.n}: a clue on ${c.ans}'s card names the country: ${x.t}`);
    if(c.clues.length<2||!c.clues.at(-1).flag||!FL.F[c.clues.at(-1).flag])fail(`${L.n}: card ${c.ans} must end with its flag`);
    if(!Q.SKILLS[c.skill])fail(`${L.n}: card ${c.ans} has unknown skill ${c.skill}`)}}
for(const [k,s] of Object.entries(Q.SKILLS)){if(!s.card)continue;const L=Q.levelOf(s.level);if(!L.learn.some(c=>c.id===s.card))fail(`${k}: no Learn card ${s.card}`)}

if(bad){console.log(`${bad} problem(s)`);process.exit(1)}
console.log(`OK: ${Q.CAP_IDS.length} capitals, ${Object.keys(Q.CLUE).length} clues, questions and clue cards checked`);
