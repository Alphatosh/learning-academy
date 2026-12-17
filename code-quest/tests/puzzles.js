/* Puzzle check for Code Quest. Run from the repo root:
     node code-quest/tests/puzzles.js           check every puzzle
     node code-quest/tests/puzzles.js --write   also write each puzzle's best length into robot-path/puzzles.js and loop-land/puzzles.js
   For every Robot Path puzzle it: reads the map, solves it (breadth-first search over every program), checks that the
   solution really works when run, checks the saved best length, the size for the age band and the program limit.
   Bug-hunt programs must fail and be fixable with one change. Learn demos must do what their words say.
   Loop Land counts TILES, not steps: it finds the fewest tiles with 🔁 repeat tiles, checks that a loop really makes the
   program shorter, and that no program that overshoots the charger inside a loop needs fewer tiles.
   Binary Bulbs: every number has exactly one set of bulbs, and every question has exactly one right answer. */
const fs=require('fs'),path=require('path');
const R=require('../shared/runner.js');
const FILE=path.join(__dirname,'../robot-path/puzzles.js');
const LEVELS=require(FILE);
const B=require('../binary/bulbs.js');
const WRITE=process.argv.includes('--write');
const MAX_TILES=16; /* the program strip holds at most this many tiles (robot-path/index.html uses the same number) */
const fails=[],table=[];let checked=0;
const bad=(id,msg)=>fails.push(`${id}: ${msg}`);
const ids=new Set();let src=fs.readFileSync(FILE,'utf8');
const ARROWS=['up','down','left','right'];

/* Every program one change away: replace a step, delete a step, or add a step at the end. */
function oneEdits(prog){const out=[];
  prog.forEach((c,i)=>{ARROWS.forEach(a=>{if(a!==c)out.push(prog.slice(0,i).concat(a,prog.slice(i+1)))});out.push(prog.slice(0,i).concat(prog.slice(i+1)))});
  ARROWS.forEach(a=>out.push(prog.concat(a)));return out}

for(const L of LEVELS){
  const groups=[['practice',L.practice,{maxW:4,maxH:4,count:5}],['play',L.play,{maxW:6,maxH:6,count:3}]];
  for(const [kind,list,lim] of groups){
    if(list.length!==lim.count)bad(`level ${L.n}`,`${kind} should have ${lim.count} puzzles, has ${list.length}`);
    for(const p of list){checked++;
      if(ids.has(p.id))bad(p.id,'id used twice');ids.add(p.id);
      let g;try{g=R.grid(p)}catch(e){bad(p.id,e.message);continue}
      if(g.w>lim.maxW||g.h>lim.maxH)bad(p.id,`${g.w}×${g.h} is too big for ${kind} (most ${lim.maxW}×${lim.maxH})`);
      if(kind==='play'&&!g.gems.length)bad(p.id,'Play puzzles have gems to collect');
      if(L.n===4&&g.gems.length<1)bad(p.id,'Gem hunt puzzles need gems');
      const s=R.solve(p);if(!s){bad(p.id,'cannot be solved');continue}
      const res=R.run(p,s.prog);if(!res.ok||res.len!==s.len||res.extra)bad(p.id,'the solver’s program does not work when run');
      if(s.len>MAX_TILES)bad(p.id,`best is ${s.len} steps, more than the ${MAX_TILES} tiles the strip holds`);
      if(s.len<2)bad(p.id,'too easy (one step)');
      /* Sized for ages 5–7: Gem quest boards get a little longer level by level. */
      const most=kind==='practice'?(L.n<4?7:10):[0,8,9,11,12][L.n]||12;if(s.len>most)bad(p.id,`best is ${s.len} steps; level ${L.n} ${kind} boards should take at most ${most}`);
      if(p.start&&p.start.length>11)bad(p.id,'bug-hunt programs should be at most 11 steps');
      if(L.n===3&&!p.start)bad(p.id,'every Bug hunt board starts with a buggy program');
      if(p.best!==s.len){if(WRITE){const re=new RegExp(`(id:'${p.id}'[^\\n]*?best:)\\d+`);if(!re.test(src))bad(p.id,'could not write best');src=src.replace(re,`$1${s.len}`)}
        else bad(p.id,`best is saved as ${p.best} but the fewest steps is ${s.len} (run with --write)`)}
      /* Nothing shorter than best can work: check every program of length best−1 for small puzzles. */
      if(s.len<=9){let found=false;const n=s.len-1,tiles=g.tiles;const idx=new Array(n).fill(0);
        for(let t=0;t<Math.pow(tiles.length,n)&&!found;t++){let v=t;const prog=idx.map(()=>{const c=tiles[v%tiles.length];v=Math.floor(v/tiles.length);return c});if(R.run(p,prog).ok)found=true}
        if(found)bad(p.id,'a shorter program than best works')}
      if(p.start){const r0=R.run(p,p.start);if(r0.ok)bad(p.id,'the bug-hunt program already works');
        if(p.start.length>MAX_TILES)bad(p.id,'start program too long');
        if(!oneEdits(p.start).some(q=>R.run(p,q).ok))bad(p.id,'the bug can’t be fixed with one change');
        if(r0.firstOff==null&&r0.reason!=='short')bad(p.id,'no step to point at for the hint')}
      table.push(`${p.id.padEnd(6)} ${String(g.w+'×'+g.h).padEnd(4)} gems ${g.gems.length}  best ${String(s.len).padStart(2)}  ${s.prog.map(c=>({up:'↑',down:'↓',left:'←',right:'→'})[c]).join('')}${p.start?'   (starts with a bug)':''}`)}}
  for(const t of L.learn){checked++;const id=`level ${L.n} learn "${t.id}"`;let g;try{g=R.grid(t)}catch(e){bad(id,e.message);continue}
    if(!R.solve(t))bad(id,'board cannot be solved');
    if(t.demo){const r=R.run(t,t.demo);
      if(/bump/i.test(t.text)!==(r.reason==='bump'))bad(id,`the words and the demo disagree (demo: ${r.ok?'works':r.reason})`);
      if(!/bump/i.test(t.text)&&!r.ok)bad(id,'demo should work')}
    if(t.compare){const [a,b]=t.compare.map(q=>R.run(t,q));
      if(t.id==='order'&&!(a.ok!==b.ok&&[...t.compare[0]].sort().join()===[...t.compare[1]].sort().join()))bad(id,'order demo: same arrows, one works and one doesn’t');
      if(t.id==='short'&&!(a.ok&&b.ok&&a.len!==b.len&&Math.min(a.len,b.len)===R.solve(t).len))bad(id,'short demo: both work, and the shorter one is the best');}
    if(t.bug){const r=R.run(t,t.bug);if(r.ok||r.firstOff==null)bad(id,'bug demo needs a wrong step');
      else{const fix=ARROWS.filter(a=>{const q=t.bug.slice();q[r.firstOff]=a;return R.run(t,q).ok});if(!fix.length)bad(id,'changing the wrong step should fix it')}}
    if(t.start&&!oneEdits(t.start).some(q=>R.run(t,q).ok))bad(id,'fix-it program needs a one-change fix')}}

/* The runner's rules, on tiny boards. */
const T={id:'rules',map:['B*#','..G']};
const rr=R.run(T,['right','right']);if(rr.reason!=='bump'||rr.stopAt!==1||rr.firstOff!==1||rr.steps[0].gem!==0)bad('rules','bump into a rock stops the run at that step');
if(R.run(T,['left']).reason!=='bump')bad('rules','stepping off the board is a bump');
const rg=R.run({id:'g',map:['B.G*']},['right','right']);if(rg.ok||rg.reason!=='gems')bad('rules','the charger needs every gem first');
const rx=R.run({id:'x',map:['BG.']},['right','right']);if(!rx.ok||rx.extra!==1)bad('rules','stops on the charger; extra steps are counted');
if(R.run({id:'s',map:['B.G']},['right']).reason!=='short')bad('rules','too few steps is "short"');
if(R.run({id:'l',map:['.B.G']},['left','right','right']).firstOff!==0)bad('rules','the first step away is the one to look at');
const rep=R.flatten([{repeat:3,body:['right']},'down']);if(rep.length!==4||rep[2].src.join()!=='0,0'||rep[3].src.join()!=='1')bad('rules','repeat runs its body n times');
if(R.flatten([{repeat:999,body:[{repeat:999,body:['up']}]}]).length!==R.CAP)bad('rules','runs are capped');
const tu=R.run({id:'t',map:['B.','.G'],tiles:['fwd','turnL','turnR']},['fwd','turnR','fwd']);if(!tu.ok)bad('rules','turtle commands: forward and turn');
if(R.solve({id:'t2',map:['B.','.G'],tiles:['fwd','turnL','turnR']}).len!==3)bad('rules','turtle solver');

/* ---------- Binary Bulbs ---------- */
for(const lv of B.LEVELS){const vals=B.values(lv.bulbs),max=B.max(lv.bulbs);
  if(vals.join()!==[...Array(lv.bulbs)].map((_,i)=>Math.pow(2,lv.bulbs-1-i)).join())bad('bulbs '+lv.n,'bulb values must be …8,4,2,1');
  for(let n=0;n<=max;n++){checked++;const on=B.bitsOf(n,lv.bulbs);
    if(B.valueOf(on)!==n)bad('bulbs '+lv.n,`${n} → bulbs → ${B.valueOf(on)}`);
    if(B.code(on)!==n.toString(2).padStart(lv.bulbs,'0'))bad('bulbs '+lv.n,`code for ${n}`);
    let ways=0;for(let m=0;m<=max;m++)if(B.valueOf(B.bitsOf(m,lv.bulbs))===n)ways++;if(ways!==1)bad('bulbs '+lv.n,`${n} has ${ways} ways`);
    const sum=B.sumWords(on);if(n&&eval(sum.replace(/[^\d+]/g,''))!==n)bad('bulbs '+lv.n,`the sum "${sum}" isn't ${n}`)}
  for(const type of [...new Set([...lv.order,...lv.playTypes])])for(let i=0;i<3000;i++){checked++;const q=B.question(lv,type,null);
    if(q.n<lv.min||q.n>max)bad('bulbs '+lv.n,`${type}: ${q.n} out of range`);
    if(q.answer==='bulbs'){if(B.valueOf(q.target)!==q.n)bad('bulbs '+lv.n,'make: target bulbs')}
    else{const vs=q.choices;if(new Set(vs).size!==vs.length)bad('bulbs '+lv.n,`${type}: two choices the same`);
      if(vs.filter(v=>v===q.ans).length!==1)bad('bulbs '+lv.n,`${type}: answer not exactly once`);
      if(vs.length!==4)bad('bulbs '+lv.n,`${type}: 4 choices`);
      if(vs.some(v=>v<0||v>max))bad('bulbs '+lv.n,`${type}: a choice is out of range`);
      if(type==='read'&&q.ans!==B.valueOf(q.on))bad('bulbs '+lv.n,'read: answer');
      if(type==='code'&&(q.ans!==parseInt(q.code,2)||q.code.length!==lv.bulbs))bad('bulbs '+lv.n,'code: answer');
      if(type==='next'&&q.ans!==B.valueOf(q.on)+1)bad('bulbs '+lv.n,'next: answer')}}}

/* ---------- Loop Land: tiles, not steps ---------- */
const LFILE=path.join(__dirname,'../loop-land/puzzles.js'),LOOPS=require(LFILE);let lsrc=fs.readFileSync(LFILE,'utf8');
const LOOP_MAX=12,LOOP_BODY=4; /* loop-land/index.html: the strip holds 12 tiles, a loop holds 4 arrows */
const ltxt=x=>x.map(c=>typeof c==='string'?({up:'↑',down:'↓',left:'←',right:'→'})[c]:`🔁${c.repeat}(${ltxt(c.body)})`).join(' ');
const lprog=prog=>Array.isArray(prog)&&prog.every(c=>typeof c==='string'?ARROWS.includes(c):c&&Number.isInteger(c.repeat)&&c.repeat>=2&&c.repeat<=5&&Array.isArray(c.body)&&c.body.length>=1&&c.body.length<=LOOP_BODY&&c.body.every(b=>ARROWS.includes(b)));
if(R.tiles([{repeat:3,body:['right']},'down'])!==3||R.tiles(['up','up'])!==2||!R.hasLoop([{repeat:2,body:['up']}]))bad('loop rules','tile counting');
{const t=R.solveTiles({id:'lt',map:['B..G']},{counts:[3]});if(!t||t.tiles!==2||t.steps!==3)bad('loop rules','a straight line of 3 is 2 tiles with a loop')}
for(const L of LOOPS){const counts=L.counts;
  if(L.n<=2&&counts.join()!=='3')bad(`loop level ${L.n}`,'levels 1 and 2 only repeat 3 times');
  if(!counts.every(n=>n>=2&&n<=5))bad(`loop level ${L.n}`,'counts are 2 to 5');
  for(const [kind,list,lim] of [['practice',L.practice,{maxW:6,maxH:6,count:5,most:6}],['play',L.play,{maxW:6,maxH:6,count:3,most:L.n<4?9:10}]]){
    if(list.length!==lim.count)bad(`loop level ${L.n}`,`${kind} should have ${lim.count} puzzles, has ${list.length}`);
    for(const p of list){checked++;
      if(ids.has(p.id))bad(p.id,'id used twice');ids.add(p.id);
      let g;try{g=R.grid(p)}catch(e){bad(p.id,e.message);continue}
      if(g.w>lim.maxW||g.h>lim.maxH)bad(p.id,`${g.w}×${g.h} is too big for ${kind}`);
      if(kind==='play'&&!g.gems.length)bad(p.id,'Play puzzles have gems to collect');
      const t=R.solveTiles(p,{counts,maxBody:LOOP_BODY}),a=R.solve(p);if(!t||!a){bad(p.id,'cannot be solved');continue}
      const r=R.run(p,t.prog);if(!r.ok||r.extra||R.tiles(t.prog)!==t.tiles)bad(p.id,'the fewest-tiles program does not work when run');
      if(!lprog(t.prog))bad(p.id,'the solution uses something the tiles can’t build');
      const e=R.solveTiles(p,{counts,maxBody:LOOP_BODY,early:true});if(e.tiles<t.tiles)bad(p.id,`a loop that overshoots the charger needs only ${e.tiles} tiles (${ltxt(e.prog)}); change the board`);
      if(!R.hasLoop(t.prog))bad(p.id,'the fewest-tiles program has no loop: a loop should make it shorter');
      if(t.tiles>=a.len)bad(p.id,`a loop doesn’t save any tiles (${t.tiles} tiles, ${a.len} steps)`);
      if(t.tiles>lim.most)bad(p.id,`best is ${t.tiles} tiles; ${kind} boards should take at most ${lim.most}`);
      if(t.tiles>LOOP_MAX)bad(p.id,`best is more than the ${LOOP_MAX} tiles the strip holds`);
      if(a.len>R.CAP)bad(p.id,'too many steps');
      if(L.n===1&&t.prog.some(c=>typeof c==='object'&&c.body.length>1))bad(p.id,'level 1 loops hold one arrow; this board is best with a longer pattern');
      if(L.n===2&&!t.prog.some(c=>typeof c==='object'&&c.body.length>1))bad(p.id,'level 2 is about patterns: the best program should loop two or more arrows');
      if(p.best!==t.tiles){if(WRITE){const re=new RegExp(`(id:'${p.id}'[^\\n]*?best:)\\d+`);if(!re.test(lsrc))bad(p.id,'could not write best');lsrc=lsrc.replace(re,`$1${t.tiles}`)}
        else bad(p.id,`best is saved as ${p.best} tiles but the fewest is ${t.tiles} (run with --write)`)}
      table.push(`${p.id.padEnd(6)} ${String(g.w+'×'+g.h).padEnd(4)} gems ${g.gems.length}  tiles ${String(t.tiles).padStart(2)} (steps ${String(a.len).padStart(2)})  ${ltxt(t.prog)}`)}}
  if(L.n===3&&![...L.practice,...L.play].some(p=>{const t=R.solveTiles(p,{counts});return t&&t.prog.some(c=>typeof c==='object'&&c.repeat!==3)}))bad(`loop level ${L.n}`,'some boards should need a number other than 3');
  for(const t of L.learn){checked++;const id=`loop level ${L.n} learn "${t.id}"`;try{R.grid(t)}catch(e){bad(id,e.message);continue}
    if(!R.solve(t))bad(id,'board cannot be solved');
    for(const prog of [t.demo,...(t.compare||[])].filter(Boolean)){if(!lprog(prog))bad(id,'a program uses something the tiles can’t build');
      if(prog.some(c=>typeof c==='object'&&!counts.includes(c.repeat)))bad(id,'a loop number this level doesn’t offer')}
    if(t.demo){const r=R.run(t,t.demo);if(!r.ok||r.extra)bad(id,'demo should work')}
    if(t.compare){const [a,b]=t.compare.map(q=>R.run(t,q));if(!a.ok||!b.ok||a.extra||b.extra)bad(id,'both programs should work');
      const [ta,tb]=t.compare.map(R.tiles);if(!(tb<ta))bad(id,'program B (with a loop) should have fewer tiles');
      for(const m of t.text.matchAll(/(\d+) tiles instead of (\d+)/g))if(+m[1]!==tb||+m[2]!==ta)bad(id,`words say ${m[1]} tiles instead of ${m[2]}, programs have ${tb} and ${ta}`);
      const m=t.text.match(/A has (\d+), B has only (\d+)/);if(m&&(+m[1]!==ta||+m[2]!==tb))bad(id,'tile counts in the words')}
    if(t.try){const s=R.solveTiles(t,{counts});const m=t.text.match(/in (\d+) tiles/);if(m&&s.tiles!==+m[1])bad(id,`words say ${m[1]} tiles, the fewest is ${s.tiles}`)}}}
if(WRITE)fs.writeFileSync(LFILE,lsrc);

if(WRITE)fs.writeFileSync(FILE,src);
console.log(table.join('\n'));
console.log(`\n${checked} puzzles, boards and numbers checked. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}${WRITE?'\nBest lengths written to robot-path/puzzles.js and loop-land/puzzles.js.':''}`);
process.exit(fails.length?1:0);
