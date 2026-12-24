/* 🍁 Canada answer-key check. Run from the repo root: node globe-trotters/tests/canadakeys.js
   1. The map: all 13 provinces and territories have a shape; each capital city (and Ottawa) lands inside its own one.
   2. The facts: capitals, neighbours, sizes and coasts agree with tables written out separately here, from an atlas.
   3. The questions: thousands of each kind, for Rookies and Pros, each with exactly one right answer, no repeats in a row,
      no wrong choice that could also be called right, and a Learn card for every skill the coach's pick can choose. */
const path=require('path');
const X=require(path.join(__dirname,'../canada/canada.js'));
const CM=require(path.join(__dirname,'../canada/canadamap.js')).MAP;
let bad=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};

/* ---------- 1. The map ---------- */
const rings=d=>d.split('Z').filter(s=>s.trim()).map(s=>s.replace('M','').split(' L').map(pt=>pt.trim().split(' ').map(Number)));
const SH={};for(const [k,d] of Object.entries(CM.prov))SH[k]=rings(d);
const inRing=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const inShape=(pt,k)=>SH[k].reduce((c,r)=>inRing(pt,r)?!c:c,false);
const where=pt=>Object.keys(SH).filter(k=>inShape(pt,k));
if(Object.keys(CM.prov).sort().join()!==X.IDS.slice().sort().join())fail('the map and the game must have the same 13 places');
/* capitals, from an atlas, written out again here */
const CAP={BC:'Victoria',AB:'Edmonton',SK:'Regina',MB:'Winnipeg',ON:'Toronto',QC:'Québec City',NB:'Fredericton',NS:'Halifax',
  PE:'Charlottetown',NL:"St. John's",YT:'Whitehorse',NT:'Yellowknife',NU:'Iqaluit'};
for(const p of X.PROVS){
  if(p.cap!==CAP[p.id])fail(`${p.w}'s capital is ${CAP[p.id]}, not ${p.cap}`);
  const ll=CM.capsll[p.id];if(!ll||Math.abs(ll[0]-p.at[0])>0.01||Math.abs(ll[1]-p.at[1])>0.01)fail(`${p.cap}: the map and the game disagree on where it is`);
  /* a capital on the coast can sit a hair off the simplified shoreline, so try the spot and a few steps around it */
  const [x,y]=CM.caps[p.id],near=[[0,0],[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,3],[3,-3],[-3,-3]].some(([dx,dy])=>{const w=where([x+dx,y+dy]);return w.length===1&&w[0]===p.id});
  if(!near)fail(`${p.cap} is not inside ${p.w} on the map (found ${where([x,y]).join(', ')||'nothing'})`);
  const lw=where(CM.label[p.id]);if(lw.length!==1||lw[0]!==p.id)fail(`${p.w}'s name spot lands in ${lw.join(', ')||'nothing'}`);
  const lab=CM.outside[p.id]||CM.label[p.id],half=p.w.length*8/2;
  if(lab[0]-half<0||lab[0]+half>CM.w||lab[1]<14||lab[1]>CM.h-14)fail(`the name ${p.w} runs off the map`)}
{const w=where(CM.ottawa);if(w.length!==1||w[0]!=='ON')fail('Ottawa must be inside Ontario on the map')}
for(const t of Object.keys(CM.water))if(where(CM.water[t]).length)fail(`the words "${t}" sit on land`);

/* ---------- 2. The facts, against tables written out here ---------- */
/* shared land borders, from an atlas */
const BORDERS=[['BC','YT'],['BC','NT'],['BC','AB'],['AB','NT'],['AB','SK'],['SK','NT'],['SK','MB'],['MB','NU'],['MB','ON'],['ON','QC'],
  ['QC','NB'],['QC','NL'],['NB','NS'],['YT','NT'],['NT','NU']];
const nb=(a,b)=>BORDERS.some(([x,y])=>x===a&&y===b||x===b&&y===a);
for(const a of X.IDS)for(const b of X.IDS)if(a!==b){const g=X.NEXT[a].includes(b);if(g!==nb(a,b))fail(`${a} and ${b}: the game says neighbours ${g}, the atlas says ${nb(a,b)}`)}
for(const [a,b] of X.CORNER)if(nb(a,b))fail(`${a} and ${b} are listed as a corner but share a border`);
const TERR=['YT','NT','NU'];
for(const p of X.PROVS)if(!!p.terr!==TERR.includes(p.id))fail(p.w+': province or territory?');
const TRUE={'count-prov':['10'],'count-terr':['3'],terr:TERR,biggest:['NU'],'biggest-prov':['QC'],smallest:['PE'],'most-people':['ON'],
  'farthest-west':['BC'],'farthest-east':['NL'],pacific:['BC'],island:['PE'],'no-coast':['AB','SK'],hudson:['MB','ON','QC'],
  prairie:['AB','SK','MB'],maritime:['NB','NS','PE','NL'],ottawa:['ON'],french:['QC']};
/* places that could also be called right, so they must never be a wrong choice */
const ALSO={'farthest-west':['YT'],'biggest-prov':['NU','NT'],island:['NL'],hudson:['NU']};
for(const f of X.FACTS){const t=TRUE[f.id];if(!t){fail('fact not in the table: '+f.id);continue}
  const ans=X.GROUP[f.ans]||[f.ans];if(ans.slice().sort().join()!==t.slice().sort().join())fail(`${f.id}: the game's answers ${ans}, the table's ${t}`);
  for(const a of ALSO[f.id]||[])if(!(f.not||[]).includes(a)&&!f.pool.every(x=>x!==a))fail(`${f.id} must never offer ${a} as a wrong answer`)}
for(const [x,y,ans] of X.BETWEEN){if(!nb(ans,x)||!nb(ans,y))fail(`${ans} must touch both ${x} and ${y}`);
  const others=X.IDS.filter(z=>z!==ans&&z!==x&&z!==y&&nb(z,x)&&nb(z,y));if(others.length)fail(`${others} also touches both ${x} and ${y}`)}
if(X.PROVS.length!==13||X.PROVS.filter(p=>!p.terr).length!==10)fail('10 provinces and 3 territories');

/* ---------- 3. The questions ---------- */
const TYPES=['tapProv','nameProv','capOf','capWhere','tapCap','next','between','fact'];let made=0;const seen={};
const touch=(a,b)=>nb(a,b)||X.corner(a,b);
for(const band of ['rookie','pro'])for(const type of TYPES){let last=null;
  for(let i=0;i<3000;i++){const q=X.question({type,n:4,last,band});made++;seen[q.key]=1;
    if(q.key===last)fail(`${type}: the same question twice in a row (${q.key})`);last=q.key;
    if(!q.ask||!q.say||!q.explain||!q.skill)fail(`${type}: missing words (${q.key})`);
    if(!X.SKILLS[q.skill])fail('no Learn card for skill '+q.skill);
    if(q.mode==='tap'){if(!X.PROV[q.ans])fail(q.key+': tap answer is not on the map');continue}
    const ids=q.choices.map(c=>c.id),words=q.choices.map(c=>c.w);
    if(ids.length!==4)fail(`${q.key}: ${ids.length} choices`);
    if(new Set(ids).size!==ids.length||new Set(words).size!==words.length)fail(`${q.key}: a choice twice`);
    if(ids.filter(id=>id===q.ans).length!==1)fail(`${q.key}: the answer must be offered exactly once`);
    if(type==='capOf'&&q.choices.some(c=>c.w!==CAP[c.id]))fail(q.key+': a capital choice with the wrong city');
    if(type==='nameProv'&&(q.hl.length!==1||q.hl[0]!==q.ans))fail(q.key+': the lit place must be the answer');
    if(type==='next'){const id=q.key.split(':')[1];if(!nb(id,q.ans))fail(q.key+': the answer is not a neighbour');
      for(const c of ids)if(c!==q.ans&&touch(id,c))fail(`${q.key}: ${c} also touches ${id}`)}
    if(type==='between'){const [x,y]=q.hl;for(const c of ids)if(c!==q.ans&&touch(c,x)&&touch(c,y))fail(`${q.key}: ${c} also touches both`)}
    if(type==='fact'){const f=X.FACT[q.key.split(':')[1]],t=TRUE[f.id];
      if(f.pro&&band==='rookie')fail(`${f.id} is for Pros only`);
      if(!t.includes(q.ans))fail(`${f.id}: answer ${q.ans} is not in the table`);
      for(const c of ids)if(c!==q.ans&&(t.includes(c)||(ALSO[f.id]||[]).includes(c)))fail(`${f.id}: offers ${c}, which could also be right`)}}}
for(const p of X.PROVS)for(const t of ['tapProv','nameProv','capOf','capWhere','tapCap'])if(!seen[t+':'+p.id])fail(`never asked ${t} about ${p.w}`);
for(const f of X.FACTS)if(!seen['fact:'+f.id])fail('never asked: '+f.id);
/* the coach's pick, per band, always lands on a Learn card that band sees */
for(const band of ['rookie','pro'])for(const k of Object.keys(X.SKILLS)){const s=X.SKILLS[k],pick=X.coachPick({[k]:2},band);
  if(s.pro&&band==='rookie'){if(pick)fail(`coach's pick offers the Pros-only ${k} to a Rookie`);continue}
  if(pick!==k){fail(`coach's pick skips ${k} for ${band}`);continue}
  if(!X.levelOf(s.level).learn.find(c=>c.id===s.card))fail(`${band}: no Learn card ${s.card} for ${k}`)}
for(const L of X.LEVELS)for(const c of L.learn){for(const id of c.hl)if(!X.PROV[id])fail(`Learn card ${c.id} lights up ${id}`);
  const t=X.cardSay(c,'rookie');if(!c.caps&&(t.split(/[.!?] /).length>2||t.split(/\s+/).length>26))fail(`Rookie words for ${c.id} are too long`)}
for(const p of X.PROVS)if(!p.easy||p.easy.split(/[.!?] /).length>2)fail(`${p.w} needs one or two short sentences`);

console.log(bad?`${bad} problem(s)`:`OK: 13 places and 14 cities on the map, ${X.FACTS.length} facts, ${BORDERS.length} borders, ${made} questions checked`);
process.exit(bad?1:0);
