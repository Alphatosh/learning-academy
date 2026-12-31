/* 🚩 Flags answer-key check. Run from the repo root: node globe-trotters/tests/flagkeys.js
   1. The flag files: one for every flag, an SVG with a viewBox (so it scales), nothing that runs or loads from elsewhere,
      in its official proportions (from a table written out here).
   2. The words: each flag's look sentence names the colours in a table written out separately here, from each country's
      or province's own description; Canada's own facts agree with Canada's.
   3. The questions: thousands of each kind and of the Flag Parade, for Rookies and Pros, each with exactly one right answer,
      no wrong choice that could also be called right, and a Learn card for every skill the coach's pick can choose. */
const fs=require('fs'),path=require('path');
const X=require(path.join(__dirname,'../flags/flags.js'));
let bad=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};
const DIR=path.join(__dirname,'../flags/svg');

/* ---------- 1. The files ---------- */
/* official width : height */
const RATIO={CAN:2,USA:1.9,MEX:7/4,CUB:2,COL:1.5,VEN:1.5,PER:1.5,BRA:10/7,ARG:1.6,CHL:1.5,GBR:2,IRL:2,FRA:1.5,ESP:1.5,PRT:1.5,DEU:5/3,ITA:1.5,POL:1.6,UKR:1.5,
 NOR:22/16,SWE:1.6,GRC:1.5,EGY:1.5,MAR:1.5,DZA:1.5,NGA:2,ETH:2,KEN:1.5,COD:4/3,ZAF:1.5,MDG:1.5,TZA:1.5,RUS:1.5,CHN:1.5,IND:1.5,JPN:1.5,KOR:1.5,SAU:1.5,IRN:7/4,IDN:1.5,
 AUS:2,NZL:2,PNG:4/3,BC:5/3,AB:2,SK:2,MB:2,ON:2,QC:1.5,NB:1.6,NS:2,PE:1.5,NL:2,YT:2,NT:2,NU:16/9};
const files=fs.readdirSync(DIR).filter(f=>f.endsWith('.svg')).map(f=>f.slice(0,-4));
if(files.sort().join()!==X.IDS.slice().sort().join())fail('there must be one flag file for each flag, and no others');
for(const id of X.IDS){const p=path.join(DIR,id+'.svg');if(!fs.existsSync(p))continue;const s=fs.readFileSync(p,'utf8');
  if(/<script|\bon[a-z]+=|href="(https?:|\/\/)|<image|<foreignObject/i.test(s))fail(`${id}.svg holds something that runs or loads from elsewhere`);
  const vb=(s.match(/<svg[^>]*viewBox="([^"]+)"/)||[])[1];if(!vb){fail(`${id}.svg has no viewBox`);continue}
  const [,,w,h]=vb.split(/[\s,]+/).map(Number),r=w/h;if(Math.abs(r-RATIO[id])/RATIO[id]>0.02)fail(`${id}.svg is ${r.toFixed(3)} wide for 1 high, the official shape is ${RATIO[id].toFixed(3)}`)}

/* ---------- 2. The words ---------- */
const COL={CAN:'red white',USA:'red white blue',MEX:'green white red',CUB:'blue white red',COL:'yellow blue red',VEN:'yellow blue red white',PER:'red white',
 BRA:'green yellow blue',ARG:'blue white',CHL:'white red blue',GBR:'red white blue',IRL:'green white orange',FRA:'blue white red',ESP:'red yellow',PRT:'green red',
 DEU:'black red gold',ITA:'green white red',POL:'white red',UKR:'blue yellow',NOR:'red blue white',SWE:'blue yellow',GRC:'blue white',EGY:'red white black',
 MAR:'red green',DZA:'green white red',NGA:'green white',ETH:'green yellow red blue',KEN:'black red green white',COD:'blue red yellow',ZAF:'green',MDG:'white red green',
 TZA:'green blue black yellow',RUS:'white blue red',CHN:'red yellow',IND:'saffron white green blue',JPN:'white red',KOR:'white red blue black',SAU:'green white',
 IRN:'green white red',IDN:'red white',AUS:'blue white',NZL:'blue red white',PNG:'red black yellow white',BC:'blue white',AB:'blue',SK:'green gold red',MB:'red',
 ON:'red',QC:'blue white',NB:'gold red',NS:'white blue',PE:'gold red white',NL:'white blue red gold',YT:'green white blue',NT:'blue white',NU:'gold white red blue'};
for(const id of X.IDS){const f=X.F[id];for(const c of COL[id].split(' '))if(!new RegExp('\\b'+c+'\\b').test(f.look))fail(`${f.w}: the look sentence should name ${c}`);
  if(!f.look.startsWith(X.pos(id)))fail(`${f.w}: the look sentence should start with "${X.pos(id)}"`)}
const CA={points:'11',colours:'red and white',birthday:'February 15, 1965'};
for(const [k,v] of Object.entries(CA))if(X.FACT[k].ans!==v)fail(`Canada's flag: ${k} should be ${v}`);
/* every look question's answer is on its own level */
for(const f of X.FACTS)if(X.F[f.ans]&&X.F[f.ans].lv!==f.lv)fail(`${f.id}: its answer must be on level ${f.lv}`);

/* ---------- 3. The questions ---------- */
/* flags that also fit a look question: never offered as a wrong answer (checked again here from the descriptions) */
const ALSO={'blue-yellow':['SWE'],'green-orange':['ITA'],'red-circle':['KOR'],'southern-cross':['NZL'],'red-stars':['AUS'],'five-stars':['PNG'],'green-star':['ETH'],'blue-white-red':['GBR','NOR'],'green-white-green':['DZA']};
for(const L of X.LEVELS)for(const band of ['rookie','pro']){const ids=X.idsOf(L.n,band);
  if(band==='rookie'&&ids.length!==6)fail(`level ${L.n}: Rookies should get 6 flags`);
  for(const type of L.types){let last=null;for(let i=0;i<3000;i++){const q=X.question({type,lv:L.n,band,n:4,last});
    if(q.key===last)fail(`${L.n} ${type}: the same question twice in a row`);last=q.key;
    if(!X.SKILLS[q.skill])fail(`${q.skill} is not a skill`);if(band==='rookie'&&X.SKILLS[q.skill].pro)fail(`Rookies asked a Pros question: ${q.ask}`);
    const c=q.choices.map(x=>x.id);if(new Set(c).size!==c.length||c.filter(x=>x===q.ans).length!==1||c.length<3)fail(`${q.ask}: bad choices ${c}`);
    if(type==='fact'){const f=X.FACT[q.key.slice(5)];for(const x of c)if(x!==q.ans&&((f.not||[]).includes(x)||(ALSO[f.id]||[]).includes(x)))fail(`${q.ask}: ${x} could also be called right`)}
    for(const x of c)if(X.F[x]&&!ids.includes(x))fail(`${q.ask}: ${x} isn't on this band's list`)}}
  for(let i=0;i<2000;i++){const q=X.parade({lv:L.n,band});const c=q.choices.map(x=>x.id);if(c.filter(x=>x===q.ans).length!==1||new Set(c).size!==c.length)fail(`parade: bad choices ${c}`)}}
for(const [f,also] of Object.entries(ALSO))for(const x of also)if(X.F[x].lv===X.FACT[f].lv&&!(X.FACT[f].not||[]).includes(x))fail(`${f}: ${x} must be in its not list`);
for(const [k,s] of Object.entries(X.SKILLS)){const L=X.levelOf(s.level);if(!L.learn.some(c=>c.id===s.card))fail(`${k}: no Learn card ${s.card}`)}

if(bad){console.log(`${bad} problem(s)`);process.exit(1)}
console.log(`OK: ${X.IDS.length} flags, ${X.FACTS.length} facts, questions checked`);
