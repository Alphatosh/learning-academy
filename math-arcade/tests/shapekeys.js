/* Shape Lab answer keys. Run from the repo root:   node math-arcade/tests/shapekeys.js [rounds]
   Makes many questions of every kind and works out the right answers again from facts written out here, separately
   from shapes.js, so a mistake in the room's own tables shows up as a question with no right answer or two.
   Every question must have exactly one right choice, and it must be the one the room marks as right. */
const S=require('../shapes/shapes.js'),ROUNDS=+(process.argv[2]||4000);
let fails=0,count=0;const bad=(q,m)=>{if(fails<25)console.log(`  ✗ ${q.type}: ${m}\n    ${q.ask} [${q.choices.map(o=>o.w).join(' | ')}]`);fails++};

/* the facts, written out again */
const CORNERS={circle:0,triangle:3,square:4,rectangle:4};
const IS=(k,want)=>k===want||(want==='rectangle'&&k==='square');          // a square is a rectangle too
const ROLLS={ball:1,orange:1,can:1,hat:1,box:0,block:0,tent:0};
const FLATTOP={ball:0,orange:0,can:1,hat:0,box:1,block:1,tent:0};
const SHAPED={ball:'sphere',orange:'sphere',can:'cylinder',hat:'cone',block:'cube',tent:'pyramid',box:'box'};
const FACES={cube:['square'],sphere:[],cone:['circle'],cylinder:['circle'],pyramid:['square','triangle'],box:['rectangle']};
const THINGFACE={can:{bottom:'circle'},hat:{bottom:'circle'},box:{front:'rectangle'},block:{front:'square'},tent:{side:'triangle'}};
const PARTS={house:'square triangle',icecream:'circle triangle',boat:'rectangle triangle',robot:'rectangle square',tree:'rectangle triangle',
  car:'circle circle rectangle',snowman:'circle circle triangle',rocket:'circle rectangle triangle'};
const stands=ks=>ks.slice(0,-1).every(k=>FLATTOP[k]);
/* the rules a group follows: every kind all of them are (all squares are rectangles too), their colour, their size */
const sharedRules=g=>[...Object.keys(CORNERS).filter(v=>g.every(it=>IS(it.k,v))).map(v=>['k',v]),['c',g[0].c],['s',g[0].s]].filter(([f,v])=>g.every(it=>f==='k'?IS(it.k,v):it[f]===v));
const families=g=>new Set(sharedRules(g).map(r=>r[0])).size;

function right(q){const C=q.choices;switch(q.type){
  case'find':return C.filter(o=>IS(o.item.k,q.want));
  case'same':return C.filter(o=>IS(o.item.k,q.T.item.k)||IS(q.T.item.k,o.item.k));
  case'corners':return C.filter(o=>CORNERS[o.item.k]===q.want);
  case'rolls':return C.filter(o=>ROLLS[o.k]);
  case'stacks':return C.filter(o=>FLATTOP[o.k]);
  case'not':return C.filter(o=>!(q.attr==='rolls'?ROLLS:FLATTOP)[o.k]);
  case'tower':return C.filter(o=>stands(o.ks));
  case'rule':{if(families(q.group)!==1)bad(q,'the group shares more than one kind of thing');
    return C.filter(o=>q.group.every(it=>o.f.fam==='k'?IS(it.k,o.f.val):it[o.f.fam]===o.f.val))}
  case'belongs':{const sr=sharedRules(q.group);if(families(q.group)!==1)bad(q,'the group shares more than one kind of thing');
    /* a choice belongs if it follows any rule the group follows (a rectangle would belong with squares under "all rectangles") */
    return C.filter(o=>sr.some(([f,v])=>f==='k'?IS(o.item.k,v):o.item[f]===v))}
  /* a choice is right if it names the picture's shapes, a square named as a rectangle included (a square is a rectangle too) */
  case'copy':{const cnt=a=>{const c={circle:0,triangle:0,square:0,rectangle:0};a.forEach(k=>c[k]++);return c},p=cnt(PARTS[q.T.id].split(' '));
    return C.filter(o=>{const c=cnt(o.ks);return c.circle===p.circle&&c.triangle===p.triangle&&c.square<=p.square&&c.rectangle===p.rectangle+(p.square-c.square)})}
  case'sort3d':return C.filter(o=>q.things.every(k=>(o.f.at==='rolls'?ROLLS:FLATTOP)[k]===(o.f.v?1:0)));
  case'copytower':return C.filter(o=>o.ks.join()===q.model.join());
  case'face':{const want=THINGFACE[q.thing][q.part];if(!want)bad(q,'no such face');
    if(C.some(o=>o.item.k!==want&&IS(want,o.item.k)))bad(q,'a choice is also a right name for that face');
    return C.filter(o=>o.item.k===want)}
  case'solid':return C.filter(o=>o.k===q.ask.match(/Tap the (\w+)/)[1]);
  case'like':return C.filter(o=>o.k===SHAPED[q.T.k]);
  case'turned':return C.filter(o=>IS(o.item.k,q.want));
  case'stamp':return C.filter(o=>FACES[q.solid].includes(o.k));
  case'stampback':return C.filter(o=>FACES[o.k].includes(q.printK))}}

for(const L of S.LEVELS)for(const type of L.types){const seen=new Set();
  for(let i=0;i<ROUNDS;i++){const q=S.question({type,n:L.nCh});count++;seen.add(q.key);
    if(q.choices.length!==L.nCh)bad(q,`${q.choices.length} choices, wanted ${L.nCh}`);
    const ids=new Set(q.choices.map(o=>o.id)),ws=new Set(q.choices.map(o=>o.w));
    if(ids.size!==q.choices.length)bad(q,'two choices share an id');
    if(ws.size!==q.choices.length&&!['find','corners','turned','stamp'].includes(type))bad(q,'two choices have the same words');
    const r=right(q);if(r.length!==1)bad(q,`${r.length} right choices`);else if(r[0].id!==q.ans)bad(q,'the room marks another choice as right');
    for(const o of q.choices)if(!S.pic(o).startsWith('<svg')&&o.pic!=='none')bad(q,'a choice has no picture');
    if(q.T&&!S.pic(q.T).startsWith('<svg'))bad(q,'the target has no picture');
    if(!q.explain||!q.explainSay||!S.SKILLS[q.skill])bad(q,'no explanation or an unknown skill');}
  console.log(`  ${L.n}. ${type}: ${seen.size} different questions`)}

/* the pictures: every flat shape, solid, thing, picture and castle stage draws */
for(const k of [...S.FKINDS,'oval','opentri','curvytri','opensq','quad','trap','opencircle','curvyrect'])if(!S.flat({k,c:'red'}).includes('<'))fails++;
for(let k=0;k<=S.GOAL;k++)if(!S.castle(k).startsWith('<svg'))fails++;
/* stars: one slip is still mastered; 2 or 3 slips is getting there */
if(S.starsFor(0)!==3||S.starsFor(1)!==3||S.starsFor(2)!==2||S.starsFor(3)!==2||S.starsFor(4)!==1){console.log('  ✗ stars');fails++}

console.log(`${count} questions checked`);
if(fails){console.log(`${fails} problem(s)`);process.exit(1)}
console.log('✓ every Shape Lab question has exactly one right answer');
