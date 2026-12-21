/* Game Maker check: node code-quest/tests/game.js (from the repo root). Prints "No problems" or a list.
   For every challenge it:
   - checks the stage (sprites on it, no two visible sprites on one square, known costumes, unique ids);
   - runs the solution's tests with many seeds (random jumps differ each time) and fails if any test fails;
   - checks the starting program and an empty program both FAIL a test (so a child has something to do);
   - takes each block of the solution away in turn (and unwraps each if) and checks a test then fails, so every
     block is needed and the tests really check the goal (scripts given in `start` are skipped);
   - checks the solution only uses the level's blocks, its sprite names exist, and Blockly JSON round-trips;
   - checks Learn demos, the engine's rules, and the own-game checklist. */
const path=require('path');
const G=require('../game-maker/game.js'),{LEVELS,MINE}=require('../game-maker/challenges.js');
const bad=[];const err=(id,m)=>bad.push(`${id}: ${m}`);
const J=x=>JSON.stringify(x);
const eq=(a,b)=>J(a)===J(b);

/* ---------- Engine rules ---------- */
{const g={sprites:[{id:'bolt',x:0,y:0},{id:'star',x:2,y:0}]};
  const w=G.world(g,{bolt:[{when:'key',key:'right',do:[{c:'move',n:3}]},{when:'key',key:'left',do:[{c:'turn',d:'around'},{c:'move',n:1}]}]});G.start(w);
  G.key(w,'right');if(G.sprite(w,'bolt').x!==3)err('engine','move 3 from x 0 should reach x 3');
  G.key(w,'right');G.key(w,'right');if(G.sprite(w,'bolt').x!==8)err('engine','moving stops at the right edge (x 8)');
  G.key(w,'left');const b=G.sprite(w,'bolt');if(b.x!==7||b.dir!=='left')err('engine','turn around then move 1');
  const w2=G.world(g,{star:[{when:'tick',every:1,do:[{c:'change',n:1}]},{when:'tick',every:0.5,do:[{c:'change',n:10}]}]});G.start(w2);for(let i=0;i<4;i++)G.tick(w2);
  if(w2.score!==42)err('engine',`every 1 s fires 2 times and every ½ s 4 times in 2 seconds (score ${w2.score}, want 42)`);
  const w3=G.world({sprites:[{id:'bolt',x:1,y:1},{id:'gem',x:1,y:1,hidden:true}]},{bolt:[{when:'start',do:[{c:'if',test:'touch',who:'gem',do:[{c:'set',n:9}]}]}]});G.start(w3);
  if(w3.score===9)err('engine','a hidden sprite is never touching');
  const w4=G.world({sprites:[{id:'bolt',x:0,y:0},{id:'star',x:5,y:5}]},{star:[{when:'click',do:[{c:'win'},{c:'set',n:5}]}]});G.start(w4);G.click(w4,'star');
  if(w4.state!=='won'||w4.score!==0)err('engine','win stops the game at once');G.click(w4,'star');
  for(let s=1;s<200;s++){const w5=G.world({sprites:[{id:'bolt',x:0,y:0},{id:'star',x:5,y:5}]},{star:[{when:'start',do:[{c:'jump'}]}]},{seed:s});G.start(w5);const st=G.sprite(w5,'star');
    if((st.x===0&&st.y===0)||(st.x===5&&st.y===5)){err('engine','jump must land on an empty square, never its own');break}}
  if(!G.problems({bolt:[{when:'start',do:[{c:'if',test:'edge',do:[]}]}]},g.sprites).length)err('engine','an empty if is a problem');}

/* ---------- Stage and program checks ---------- */
function stageOk(id,sprites){const ids=new Set(),cells=new Set();
  for(const s of sprites){if(ids.has(s.id))err(id,`two sprites are called ${s.id}`);ids.add(s.id);
    if(!G.KINDS[G.kindOf(s)])err(id,`unknown costume ${s.id}`);if(s.x<0||s.y<0||s.x>=G.W||s.y>=G.H)err(id,`${s.id} is off the stage`);
    if(!G.ORDER.includes(s.dir||'right'))err(id,`${s.id} faces ${s.dir}`);
    if(!s.hidden){const k=s.x+','+s.y;if(cells.has(k))err(id,`two sprites start on square ${k}`);cells.add(k)}}}
function progOk(id,progs,sprites,blocks){const ids=new Set(sprites.map(s=>s.id));
  for(const [sid,list] of Object.entries(progs||{})){if(!ids.has(sid))err(id,`scripts for ${sid}, which isn’t on the stage`);
    G.each(list,c=>{if(c.when==='key'&&!G.KEYS.includes(c.key))err(id,`key ${c.key}`);if(c.when==='tick'&&!G.EVERY.includes(c.every))err(id,`every ${c.every}`);
      if(c.c==='move'&&!G.MOVES.includes(c.n))err(id,`move ${c.n} isn’t in the menu`);if(c.c==='set'&&!G.SETS.includes(c.n))err(id,`set ${c.n} isn’t in the menu`);
      if(c.c==='change'&&!G.CHANGES.includes(c.n))err(id,`change ${c.n} isn’t in the menu`);if(c.c==='say'&&!G.SAYS.includes(c.t))err(id,`say ${c.t} isn’t in the menu`);
      if(c.c==='if'&&c.test==='score'&&!G.SCORES.includes(c.n))err(id,`score ${c.n} isn’t in the menu`);
      if(c.c==='if'&&c.test==='touch'&&(!ids.has(c.who)||c.who===sid))err(id,`${sid} checks touching ${c.who}`)})
    const back=G.fromState(G.toState(list)).prog;if(!eq(back,G.clean({x:list}).x))err(id,`Blockly JSON round trip changed ${sid}’s scripts`)}
  const used=G.kindsUsed(progs);for(const k of used)if(!blocks.includes(k))err(id,`uses a “${k}” block, which level isn’t offering`);
  const pb=G.problems(progs,sprites);if(pb.length)err(id,pb[0].msg)}

/* Every block's place, so each can be taken away (and each if unwrapped) in turn. */
function places(progs,start){const out=[];
  for(const [sid,list] of Object.entries(progs))list.forEach((sc,k)=>{if((start[sid]||[]).some(s=>eq(G.clean({a:s}),G.clean({a:sc}))))return;
    out.push({sid,path:[k],what:G.hatWords(sc)});G.each(sc.do,(c,p)=>out.push({sid,path:[k,...p],what:G.words(c),iff:c.c==='if'}))});return out}
function without(progs,pl,unwrap){const p=JSON.parse(J(progs)),list=p[pl.sid];
  if(pl.path.length===1){list.splice(pl.path[0],1);return p}
  let arr=list[pl.path[0]].do;for(const i of pl.path.slice(1,-1))arr=arr[i].do;const i=pl.path[pl.path.length-1],c=arr[i];
  arr.splice(i,1,...(unwrap?c.do:[]));return p}
const SEEDS=[1,2,3,4];
let n=0,blocks=0;const table=[];
for(const lv of LEVELS){
  if(!/^code\.game\.\d$/.test(lv.skill))err('L'+lv.n,'skill id');
  for(const t of lv.learn){const id=`L${lv.n} learn ${t.id}`;if(!t.text||!t.say||!t.title)err(id,'needs title, text and say');
    if(t.sprites){stageOk(id,t.sprites);progOk(id,t.progs,t.sprites,lv.blocks)}}
  for(const ch of [...lv.practice,...lv.play].filter(c=>c.tests)){n++;const id=ch.id;
    if(!ch.title||!ch.goal||!ch.hint||!ch.hint.text)err(id,'needs a title, goal and hint');
    if(ch.hint&&!ch.sprites.some(s=>s.id===ch.hint.sprite))err(id,`hint sprite ${ch.hint.sprite}`);
    stageOk(id,ch.sprites);progOk(id,ch.sol,ch.sprites,lv.blocks);progOk(id+' start',ch.start,ch.sprites,lv.blocks);
    for(const t of ch.tests)if(!t.name||!t.fail)err(id,'every test needs a name and a fail message');
    for(const sd of SEEDS)for(const t of ch.tests){const r=G.runTest(ch,ch.sol,t,sd);if(!r.ok){err(id,`solution fails “${t.name}” (seed ${r.seed}: ${r.bad.join(', ')})`);break}}
    if(G.passes(ch,ch.start||{}))err(id,'the starting program already passes');
    if(G.passes(ch,{}))err(id,'an empty program passes');
    for(const pl of places(ch.sol,ch.start||{})){
      if(G.passes(ch,without(ch.sol,pl,false)))err(id,`without ${pl.sid}’s “${pl.what}” (at ${pl.path.join('.')}) it still passes, so that block isn’t needed or the tests miss it`);
      if(pl.iff&&G.passes(ch,without(ch.sol,pl,true)))err(id,`with ${pl.sid}’s “${pl.what}” unwrapped (no if) it still passes`)}
    const size=G.sizeAll(ch.sol),own=size-G.sizeAll(ch.start||{});blocks+=own;
    if(own>(lv.practice.includes(ch)?10:16))err(id,`${own} blocks to add is too many for ${lv.practice.includes(ch)?'practice':'a game jam'}`);
    table.push(`${id.padEnd(6)} ${String(size).padStart(3)} blocks (${own} to add)  ${ch.title}`)}}

/* ---------- Your own game ---------- */
stageOk('own game',MINE.sprites);
{const r=G.recipe(MINE,MINE.progs);if(r.some(x=>x.ok))err('own game','an empty game ticks a checklist item');
  const ch=LEVELS[3].play[0],full=G.recipe(ch,ch.sol);if(!full.every(x=>x.ok))err('own game','the Star chase solution should tick every checklist item')}

if(process.argv.includes('--table'))console.log(table.join('\n'));
console.log(`${n} challenges, ${blocks} blocks for children to add.`);
if(bad.length){console.log(bad.join('\n'));process.exitCode=1}else console.log('No problems');
