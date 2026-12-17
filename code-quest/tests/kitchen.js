/* Algorithm Kitchen check. Run from the repo root:
     node code-quest/tests/kitchen.js           check every recipe and sorting puzzle
     node code-quest/tests/kitchen.js --write   also write each sorting puzzle's fewest swaps into kitchen/kitchen.js
   Recipes: the right number of steps for the level, no two cards alike, a "why" for every step after the first, short
   sentences, every recipe used once per level, and shuffled cards never start in order.
   Sorting: every puzzle is a mix-up of 1…n (not already sorted), its best is the true fewest swaps (checked by trying
   every swap, breadth-first), "smallest first" always uses exactly that many, and the lessons' numbers match. */
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'../kitchen/kitchen.js');
const K=require(FILE);const WRITE=process.argv.includes('--write');
let src=fs.readFileSync(FILE,'utf8');const fails=[],table=[];let checked=0;
const bad=(id,m)=>fails.push(`${id}: ${m}`);

/* The fewest swaps by brute force: breadth-first over every swap of two cards. */
function bfs(a){const goal=[...a].sort((x,y)=>x-y).join(),seen=new Set([a.join()]);let f=[a],d=0;
  while(f.length){const n=[];for(const b of f){if(b.join()===goal)return d;
      for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const c=K.swap(b,i,j),k=c.join();if(!seen.has(k)){seen.add(k);n.push(c)}}}
    f=n;d++}return-1}

const ids=new Set(),used={};
for(const L of K.LEVELS){
  if(!['recipe','sort'].includes(L.kind))bad(`level ${L.n}`,'kind is recipe or sort');
  if(L.skill!==`code.kitchen.${L.n}`)bad(`level ${L.n}`,'skill id');
  if((L.practice||[]).length!==5)bad(`level ${L.n}`,'practice has 5');if((L.play||[]).length!==3)bad(`level ${L.n}`,'play has 3');
  if(L.kind==='recipe'){const sizes=L.n===1?[3]:[4,5];
    const names=[...L.practice,...L.play,...L.learn.map(t=>t.recipe)];
    for(const name of [...L.practice,...L.play]){if(used[name])bad(name,`used in level ${used[name]} and level ${L.n}`);used[name]=L.n}
    if(new Set([...L.practice,...L.play]).size!==8)bad(`level ${L.n}`,'a recipe is used twice');
    for(const name of names){checked++;const r=K.RECIPES[name];if(!r){bad(name,'no such recipe');continue}
      if(!sizes.includes(r.steps.length))bad(name,`level ${L.n} recipes have ${sizes.join(' or ')} steps`);
      if(new Set(r.steps.map(s=>s.t)).size!==r.steps.length)bad(name,'two steps say the same thing');
      if(new Set(r.steps.map(s=>s.e)).size!==r.steps.length)bad(name,'two steps have the same picture');
      r.steps.forEach((s,i)=>{const w=s.t.split(/\s+/).length;if(w>10)bad(name,`step ${i+1} is ${w} words (at most 10)`);
        if(!/[.!?]$/.test(s.t))bad(name,`step ${i+1} should end with a full stop`);
        if(i>0&&!(s.why&&s.why.length>10))bad(name,`step ${i+1} needs a why`);if(i===0&&s.why)bad(name,'the first step has no why');
        if(s.why&&s.why.split(/\s+/).length>18)bad(name,`step ${i+1}'s why is long`);
        if(/knife|\bcuts?\b|oven|\bbakes?\b|\bhot\b|stove|\bblends?\b/i.test(s.t)&&!/grown-up/i.test(s.t))bad(name,`step ${i+1} needs a grown-up`)});
      for(let k=0;k<300;k++){const o=K.shuffleOrder(r.steps.length);if(o.every((v,i)=>v===i))bad(name,'shuffle came out in order');
        if([...o].sort().join()!==[...r.steps.keys()].join())bad(name,'shuffle lost a card')}
      table.push(`${name.padEnd(9)} ${r.steps.length} steps  ${r.steps.map(s=>s.e).join(' ')}`)}
    for(const t of L.learn)if(t.wrong){const w=t.wrong;if(w.length!==K.RECIPES[t.recipe].steps.length||w.every((v,i)=>v===i))bad(`level ${L.n} learn ${t.id}`,'the wrong order must be a real mix-up')}}
  if(L.kind==='sort'){const sizes=L.n===3?[4]:[5,6];
    for(const [kind,list] of [['practice',L.practice],['play',L.play]])for(const p of list){checked++;
      if(ids.has(p.id))bad(p.id,'id used twice');ids.add(p.id);
      if(!sizes.includes(p.items.length))bad(p.id,`level ${L.n} has ${sizes.join(' or ')} cards`);
      if([...p.items].sort((a,b)=>a-b).join()!==[...p.items.keys()].map(i=>i+1).join())bad(p.id,'items are 1 to n, each once');
      if(K.sorted(p.items))bad(p.id,'already sorted');
      const m=K.minSwaps(p.items),b=bfs(p.items);if(m!==b)bad(p.id,`minSwaps says ${m}, trying every swap says ${b}`);
      const pl=K.plan(p.items);let a=p.items;pl.forEach(s=>a=K.swap(a,...s));if(!K.sorted(a)||pl.length!==b)bad(p.id,'"smallest first" does not sort it in the fewest swaps');
      if(b>5)bad(p.id,'more than 5 swaps is too many for ages 6–9');
      if(p.best!==b){if(WRITE){const re=new RegExp(`(id:'${p.id}'[^}]*?best:)\\d+`);if(!re.test(src))bad(p.id,'could not write best');src=src.replace(re,`$1${b}`)}
        else bad(p.id,`best is saved as ${p.best}, the fewest swaps is ${b} (run with --write)`)}
      table.push(`${p.id.padEnd(6)} ${p.items.join(' ')}  fewest swaps ${b}  (next-door swaps ${K.bubble(p.items).length})`)}
    for(const t of L.learn){const id=`level ${L.n} learn ${t.id}`;checked++;
      if(K.sorted(t.items))bad(id,'already sorted');
      if(t.compare){const a=K.bubble(t.items).length,b=K.minSwaps(t.items);const m=t.text.match(/takes (\d+) swaps.*just (\d+) swap/);
        if(!m||+m[1]!==a||+m[2]!==b)bad(id,`words and swaps disagree (next-door ${a}, fewest ${b})`)}
      const m=t.text.match(/in just (\d+) swap/);if(m&&!t.compare&&+m[1]!==K.minSwaps(t.items))bad(id,'the words say the wrong number of swaps')}}}

/* Random mix-ups: minSwaps and "smallest first" always agree with brute force. */
for(let n=2;n<=6;n++)for(let k=0;k<300;k++){checked++;const a=[...Array(n).keys()].map(i=>i+1).sort(()=>Math.random()-.5);
  const b=bfs(a);if(K.minSwaps(a)!==b||K.plan(a).length!==b)bad('random '+a.join(''),'fewest swaps')}

if(WRITE)fs.writeFileSync(FILE,src);
console.log(table.join('\n'));
console.log(`\n${checked} recipes, puzzles and mix-ups checked. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}${WRITE?'\nFewest swaps written to kitchen/kitchen.js.':''}`);
process.exit(fails.length?1:0);
