/* Python Path check. Run from the repo root:
     node code-quest/tests/python.js           check everything (about a minute; needs python3)
     node code-quest/tests/python.js --write   also write python/kidpy.js (from kidpy.py) and python/demos.js (Learn runs)
     node code-quest/tests/python.js --quick   skip the shorter-program searches
   It runs every puzzle's solution with real Python (python3 runs python/kidpy.py, the same file the page runs in
   Pyodide), turns what Python did into runs with python/pyrun.js, and checks them with shared/runner.js (Bolt puzzles)
   or Turtle Art's line comparison (drawings). For every puzzle it checks:
   - the solution solves it, best is its number of lines of code, and it uses the level's idea (need)
   - start code (a bug to fix) doesn't solve it
   - nothing shorter exists: Block Builder's search (Bolt) or Turtle Art's search (drawings) finds no shorter program,
     and no program without the level's new idea is as short (so the idea really saves lines)
   - sizes for the age band, and that the drawing stays on the paper
   - the Snake Hint gives the start of the answer, never the whole of it
   It also checks that Python's board and the runner agree on 600 random programs (moves, turns, loops, ifs), that the
   kind error messages point at the right line for the mistakes children make (and that code can't reach past Bolt), and that Learn tabs do what they say. */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const R=require('../shared/runner.js'),TU=require('../turtle/turtle.js'),PP=require('../python/pyrun.js'),LEVELS=require('../python/puzzles.js');
const DIR=path.join(__dirname,'../python'),WRITE=process.argv.includes('--write'),QUICK=process.argv.includes('--quick');
const fails=[],notes=[];const bad=(id,m)=>fails.push(`${id}: ${m}`);
const LIM={practice:{bolt:{w:6,h:6,stmts:8},turtle:{stmts:8}},play:{bolt:{w:6,h:6,stmts:9},turtle:{stmts:9}}};

/* ---------- kidpy.js is a copy of kidpy.py inside a String.raw ---------- */
const PYSRC=fs.readFileSync(path.join(DIR,'kidpy.py'),'utf8');
if(/`|\$\{/.test(PYSRC))bad('kidpy.py','has a backtick or ${, which would break its copy in kidpy.js');
const JSSRC=`/* Made from python/kidpy.py by  node code-quest/tests/python.js --write  (don't edit this copy). The page runs it in Pyodide. */
(function(root){const KIDPY=String.raw\`${PYSRC}\`;
root.KIDPY=KIDPY;if(typeof module!=='undefined'&&module.exports)module.exports=KIDPY;
})(typeof window!=='undefined'?window:globalThis);
`;
const jsFile=path.join(DIR,'kidpy.js');
if(WRITE)fs.writeFileSync(jsFile,JSSRC);else if(!fs.existsSync(jsFile)||fs.readFileSync(jsFile,'utf8')!==JSSRC)bad('kidpy.js','is not the same as kidpy.py: run with --write');

/* ---------- Python ---------- */
function python(jobs){const r=cp.spawnSync('python3',['-I',path.join(__dirname,'pycheck.py')],{input:JSON.stringify(jobs),maxBuffer:1<<28});
  if(r.error||r.status){console.log('python3 failed:',r.error?r.error.message:r.stderr.toString());process.exit(2)}
  return JSON.parse(r.stdout.toString())}
const pzOf=(lv,p)=>lv.kind==='bolt'?{kind:'bolt',map:p.map,dir:p.dir}:{kind:'turtle'};

/* ---------- Gather every program to run ---------- */
const jobs=[],want=[];
const add=(job,then)=>{jobs.push(job);want.push(then)};
const ids=new Set();
for(const L of LEVELS){
  const groups=[['practice',L.practice,5],['play',L.play,3]];
  for(const [kind,list,count] of groups){if(list.length!==count)bad(`level ${L.n}`,`${kind} should have ${count} puzzles, has ${list.length}`);
    for(const p of list){if(ids.has(p.id))bad(p.id,'id used twice');ids.add(p.id);p._group=kind;p._lv=L}}
  for(const t of L.learn){t._lv=L;t._group='learn'}
}
const puzzles=LEVELS.flatMap(L=>[...L.practice,...L.play,...L.learn.filter(t=>t.try)]);
for(const p of puzzles){const L=p._lv,pz=pzOf(L,p);
  if(!p.sol){bad(p.id||p.title,'no sol');continue}
  add({op:'run',src:p.sol,pz},r=>p._sol=r);
  if(p.start)add({op:'run',src:p.start,pz},r=>p._start=r);
  add({op:'hint',src:p.sol,budget:Math.max(2,Math.ceil(p.best/2))},h=>p._hint=h)}
for(const L of LEVELS)for(const t of L.learn){const pz=pzOf(L,t);
  if(t.demo)add({op:'run',src:t.demo,pz},r=>t._runs=[r]);
  if(t.oops)add({op:'run',src:t.oops,pz},r=>t._runs=[r]);
  if(t.compare){t._runs=[];t.compare.forEach((c,k)=>add({op:'run',src:c,pz},r=>t._runs[k]=r))}
  if(t.start)add({op:'run',src:t.start,pz},r=>t._start=r)}

/* Mistakes children make, and where the explanation must point. [kind, code, line, words the text must have] */
const b=s=>'import bolt\n'+s,t=s=>'import turtle\n'+s;
const MISTAKES=[
 ['bolt',b('bolt.foward()'),2,'bolt.forward()'],['bolt',b('Bolt.forward()'),2,'small letters'],['bolt',b('forward()'),2,'bolt.forward'],
 ['bolt','bolt.forward()',1,'import bolt'],['bolt',b('bolt.forward(3)'),2,'for i in range(3)'],['bolt',b('bolt.forward'),2,'brackets'],
 ['bolt',b('bolt.forward('),2,'never closed'],['bolt',b('bolt.forward())'),2,'closing bracket'],['bolt',b('bolt.right(90)'),2,'nothing inside'],
 ['bolt',b('for i in range(3)\n    bolt.forward()'),2,'colon'],['bolt',b('for i in range(3):\nbolt.forward()'),3,'4 spaces'],
 ['bolt',b('bolt.forward()\n    bolt.left()'),3,'line it up'],['bolt',b('for i in range(3):\n    bolt.forward()\n  bolt.left()'),4,'line up'],
 ['bolt',b('for i in 3:\n    bolt.forward()'),2,'range(3)'],['bolt',b('for i in range(3):\n    if bolt.rock_ahead:\n        bolt.left()'),3,'rock_ahead()'],
 ['bolt',b('if bolt.rock_ahead()\n    bolt.left()'),2,'colon'],['bolt',b('if bolt.rock_ahead():\nbolt.left()'),3,'the if on line 2'],
 ['bolt',b('bolt.rockahead()'),2,'rock_ahead'],['bolt',b('bolt.turn_left()'),2,'bolt.left()'],['bolt',b('while True:\n    bolt.left()'),3,'very long time'],
 ['bolt',b('while True:\n    pass'),3,'very long time'],['bolt','import turtle',1,'import bolt'],['bolt','import os',1,'can only use'],
 ['bolt',b('For i in range(3):\n    bolt.forward()'),2,'small letters'],['bolt','Import bolt',1,'small letters'],
 ['bolt',b('for i in range(9):\n    bolt.forward()\n    if bolt.rock_ahead():\n    bolt.left()'),5,'8 spaces'],
 ['bolt',b('while True:\n    try:\n        pass\n    except:\n        pass'),3,'try isn’t used'],['bolt',b('print(().__class__)'),2,'isn’t used'],
 ['bolt','import random\nprint(random._os)',2,'isn’t used'],['bolt',b('print(bolt.forward.__globals__)'),2,'isn’t used'],
 ['turtle',t('x = 9 ** 9 ** 9'),2,'too big'],['turtle',t('x = [0] * 10 ** 8'),2,'very long'],['turtle',t('size == 3'),2,'one ='],
 ['turtle',t('print size'),2,'print(size)'],['turtle',t('turtle.forward 3'),2,'turtle.forward(3)'],
 ['turtle',t('for i in range(2):\n    turtle.forward(1)\n     turtle.right(90)'),4,'line it up'],['bolt',b('for i in range(3):\n    bolt.forward()\nelse bolt.left()'),4,''],
 ['bolt',b('bolt.forward()\nprint(input())'),3,'can’t ask'],
 ['turtle',t('turtle.forward("3")'),2,'quote marks'],['turtle',t('turtle.fowrad(3)'),2,'turtle.forward()'],['turtle',t('turtle.forward()'),2,'needs a number'],
 ['turtle',t('turtle.forward(3'),2,'never closed'],['turtle',t('turtle.right'),2,'turtle.right(90)'],['turtle',t('size = 3\nturtle.forward(sise)'),3,'size'],
 ['turtle',t('turtle.forward(size)\nsize = 3'),2,'used before'],['turtle',t('turtle.forward(side)'),2,'side = 3'],
 ['turtle',t('def square(size):\n    turtle.forward(size)\nsquare()'),4,'square(3)'],['turtle',t('def square(size):\n    turtle.forward(size)\nsquare(2, 3)'),4,'given 2'],
 ['turtle',t('def square(size)\n    turtle.forward(size)'),2,'colon'],['turtle',t('turtle.right(360 / 0)'),2,'zero'],['turtle',t('size = "3"\nturtle.forward(size + 1)'),3,'words and numbers'],
 ['turtle',t('if size = 3:\n    pass'),2,'=='],['turtle',t('def f(n):\n    f(n)\nf(2)'),3,'keeps using itself'],['turtle',t('print("hi)'),2,'quote mark'],
 ['turtle','import bolt',1,'import turtle'],['turtle',t('turtle.forward(3) turtle.right(90)'),2,'']];
MISTAKES.forEach(([kind,src,line,words])=>add({op:'run',src,pz:kind==='bolt'?{kind,map:['B...#','.....','....G'],dir:'right'}:{kind}},r=>{
  const w=JSON.stringify(src);if(!r.err)return bad('mistake '+w,'gave no error');
  if(r.err.line!==line)bad('mistake '+w,`points at line ${r.err.line}, not line ${line}`);
  if(words&&!r.err.text.toLowerCase().includes(words.toLowerCase()))bad('mistake '+w,`explanation “${r.err.text}” doesn't say “${words}”`);
  if(!/^Line \d+: |^Your program/.test(r.err.text))bad('mistake '+w,'explanation should start with its line');
  if(/undefined|null|\[object/.test(r.err.text))bad('mistake '+w,'explanation has a broken word: '+r.err.text);
  if(r.err.text.length>260)bad('mistake '+w,'explanation is long for a child: '+r.err.text.length+' letters')}));

/* Python's board and the runner agree: random programs on a few boards. */
const BOARDS=[{map:['B...#','.#..*','..*.G'],dir:'right'},{map:['#...B','#.###','#..G#','#####'],dir:'left'},{map:['B.#..','.....','#.*.G','.....'],dir:'down'}];
let seed=7;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n};
function randProg(d=0){const n=1+rnd(4),out=[];for(let i=0;i<n;i++){const k=rnd(d?5:8);
    if(k<3)out.push(['fwd','turnL','turnR'][k]);else if(k===3)out.push('fwd');else if(k===4)out.push('turnL');
    else if(k<7&&d<2)out.push({repeat:2+rnd(4),body:randProg(d+1)});else if(d<2)out.push({if:'rock',then:randProg(d+1),else:rnd(2)?[]:randProg(d+1)})}return out}
const toPy=(prog,ind='')=>prog.map(c=>typeof c==='string'?ind+{fwd:'bolt.forward()',turnL:'bolt.left()',turnR:'bolt.right()'}[c]:
  c.repeat?`${ind}for i in range(${c.repeat}):\n${toPy(c.body,ind+'    ')}`:`${ind}if bolt.rock_ahead():\n${toPy(c.then,ind+'    ')}${c.else.length?`\n${ind}else:\n${toPy(c.else,ind+'    ')}`:''}`).join('\n');
for(let k=0;k<600;k++){const bd=BOARDS[k%3],prog=randProg(),src='import bolt\n'+toPy(prog)+'\n';
  add({op:'run',src,pz:{kind:'bolt',...bd}},r=>{const p={id:'fuzz',...bd},want=R.run(p,prog),got=PP.run(p,'bolt',r);
    if(r.err){if(r.err.title!=='On and on')bad('fuzz',`Python error on ${JSON.stringify(src)}: ${r.err.text}`);return}
    const sig=res=>res.steps.map(s=>s.cmd+(s.cmd==='check'?(s.yes?'+':'-'):'')+(s.bump?'!':'')+`@${s.to.x},${s.to.y}`).join(' ');
    if(sig(want)!==sig(got)||want.ok!==got.ok)bad('fuzz',`Python and the runner disagree on\n${src}runner: ${sig(want)} ${want.ok}\npython: ${sig(got)} ${got.ok}`);
    const looks=r.trace.filter(x=>x.c==='check').map(x=>x.yes),rl=got.steps.filter(s=>s.cmd==='check').map(s=>s.yes);
    if(JSON.stringify(looks)!==JSON.stringify(rl))bad('fuzz','a look disagrees on '+JSON.stringify(src));
    if(want.ok!==(r.stop==='goal'))bad('fuzz','Python says '+r.stop+' but the runner says ok='+want.ok+' on '+JSON.stringify(src))})}
/* The buttons' snippets are Python. */
for(const [kind,list] of Object.entries(LEVELS.CHIPS))list.forEach(([label,snip])=>add({op:'check',src:(kind==='bolt'?'import bolt\n':'import turtle\nsize = 1\n')+snip.replace('¦','')+(snip.endsWith('    ')?'pass':'')},
  r=>{if(r.err)bad('button '+label,'is not Python: '+r.err.text)}));

console.log(`Running ${jobs.length} programs with python3…`);
python(jobs).forEach((r,i)=>want[i](r));

/* ---------- Puzzles ---------- */
const table=[];
function proofBolt(p,L){const o=L.opts,s=R.solveBlocks(p,o);if(!s)return bad(p.id,'Block Builder’s search found no solution');
  if(s.blocks<p.best)bad(p.id,`a shorter program exists (${s.blocks} lines): ${JSON.stringify(s.prog)}`);
  if(s.blocks>p.best)notes.push(`${p.id}: the answer (${p.best}) is shorter than Block Builder's search (${s.blocks}); fine, it uses Python's extras`);
  const need=p.need!==undefined?p.need:L.need;
  if(need==='for'||need==='if'){const w=R.solveBlocks(p,need==='for'?{counts:[]}:{counts:o.counts});if(w&&w.blocks<=p.best)bad(p.id,`without ${need} it also takes ${w.blocks} lines, so ${need} doesn't save lines`)}
  return s.blocks}
function proofTurtle(p,L){if(QUICK)return'skipped';const o=L.opts,need=p.need!==undefined?p.need:L.need,cap=need==='var'||need==='def'?p.best:p.best-1;
  if(cap<1)return'none shorter';
  const r=TU.solve(p,{moves:o.moves,angles:o.angles,counts:o.counts,nest:o.nest,pen:o.pen,cap,ms:6000});
  if(r&&r.timeout)return`none ≤ ${r.limit-1}`;
  if(r&&r.prog){if(need==='var'||need==='def'){if(p.start&&(p._start&&p._start.uses&&p._start.uses[need]))return`${need} costs a line here (${r.blocks} without)`;
      return bad(p.id,`without ${need === 'var'?'a variable':'a function'} it can be drawn in ${r.blocks} lines: ${TU.toText(r.prog).replace(/\n/g,' / ')}`)}
    return bad(p.id,`a shorter program exists (${r.blocks} lines): ${TU.toText(r.prog).replace(/\n/g,' / ')}`)}
  return need==='var'||need==='def'?`none ≤ ${cap} without ${need}`:'none shorter'}
for(const p of puzzles){const L=p._lv,id=p.id||`level ${L.n} ${p.title}`,need=p.need!==undefined?p.need:L.need,r=p._sol;if(!r)continue;
  if(r.err){bad(id,'sol gives an error: '+r.err.text);continue}
  if(r.stmts!==p.best)bad(id,`best is ${p.best} but sol has ${r.stmts} lines of code`);
  if(need&&!r.uses[need])bad(id,`sol doesn't use ${need}`);
  let res;
  if(L.kind==='bolt'){let g;try{g=R.grid(p)}catch(e){bad(id,e.message);continue}
    const lim=LIM[p._group==='play'?'play':'practice'].bolt;if(g.w>lim.w||g.h>lim.h)bad(id,`${g.w}×${g.h} is too big`);
    if(p._group==='play'&&!g.gems.length)bad(id,'play boards have gems');
    res=PP.run(p,'bolt',r);if(!res.ok)bad(id,'sol does not solve it: '+res.reason);if(r.stop!=='goal')bad(id,'Python did not stop on the charger');}
  else{res=PP.run(p,'turtle',r);if(!res.ok)bad(id,'sol does not draw the picture: '+res.reason+(res.msg?' '+res.msg:''));
    if(p._group==='play'&&!p.alt)bad(id,'play pictures need alt words')}
  const lim=LIM[p._group==='play'?'play':'practice'][L.kind];if(p.best>lim.stmts)bad(id,`${p.best} lines is a lot for ${p._group}`);
  if(p.start){const s=p._start;if(!s)bad(id,'start did not run');else{const sr=s.err?{ok:false}:PP.run(p,L.kind,s);if(sr.ok&&(!need||s.uses[need]))bad(id,'start code already solves it')}}
  if(p._group==='play'){const h=p._hint;if(!h)bad(id,'the Snake Hint has nothing to give');
    else{const hs=h.split('\n').filter(x=>x.trim()&&!/^import /.test(x)).length;if(hs>=p.best)bad(id,'the Snake Hint gives the whole answer');}}
  let proof='';if(p._group!=='learn')proof=L.kind==='bolt'?proofBolt(p,L):proofTurtle(p,L);
  table.push(`${id.padEnd(8)} ${String(p.best).padStart(2)} lines  ${L.kind==='bolt'?'fewest '+proof:proof||''}`)}

/* ---------- Learn ---------- */
const demos={};
for(const L of LEVELS)for(const tab of L.learn){const id=`${L.n}:${tab.id}`,runs=tab._runs;
  if(!tab.text||!tab.say||!tab.title)bad(id,'needs title, text and say');
  if(tab.try){if(tab._start&&!tab._start.err){const sr=PP.run(tab,L.kind,tab._start);if(sr.ok)bad(id,'try start already solves it')}continue}
  if(!runs){bad(id,'has no demo, compare, oops or try');continue}
  const res=runs.map(r=>r.err?null:PP.run(tab,L.kind,r));
  if(tab.demo&&(!res[0]||!res[0].ok))bad(id,'demo does not work');
  if(tab.oops&&!runs[0].err)bad(id,'oops code has no error');
  if(tab.compare){res.forEach((x,k)=>{const ok=!!(x&&x.ok);if(ok!==(k===tab.right))bad(id,`program ${'AB'[k]} ${ok?'works':'doesn’t work'}, but right is ${'AB'[tab.right]}`)})}
  const nums=[...tab.text.matchAll(/(\d+) lines? instead of (\d+)/g)];for(const m of nums){if(runs[0].stmts!==+m[1])bad(id,`text says ${m[1]} lines, the code has ${runs[0].stmts}`)}
  if(/Why is it (\d+)/.test(tab.text)){const n=/Why is it (\d+)/.exec(tab.text)[1];if((runs[0].out||'').trim()!==n)bad(id,`text asks why it prints ${n}; it prints ${runs[0].out}`)}
  if(/3 lines/.test(tab.title)&&res[tab.right||0]&&runs[tab.right||0].stmts!==3)bad(id,'title says 3 lines');
  demos[id]=runs.map(r=>({trace:r.trace,err:r.err,out:r.out,stmts:r.stmts,stop:r.stop,warn:r.warn}))}
const demoJS=`/* Learn runs for Python Path, written by  node code-quest/tests/python.js --write  (don't edit by hand).
   Each Learn tab's code was run with real Python, so Learn works before Pyodide has downloaded. Key: "<level>:<tab id>". */
(function(root){const PyDemos=${JSON.stringify(demos)};
root.PyDemos=PyDemos;if(typeof module!=='undefined'&&module.exports)module.exports=PyDemos;
})(typeof window!=='undefined'?window:globalThis);
`;
const demoFile=path.join(DIR,'demos.js');
if(WRITE)fs.writeFileSync(demoFile,demoJS);else if(!fs.existsSync(demoFile)||fs.readFileSync(demoFile,'utf8')!==demoJS)bad('demos.js','is out of date: run with --write');

console.log(table.join('\n'));
if(notes.length)console.log('\nNotes:\n'+notes.join('\n'));
if(fails.length){console.log(`\n${fails.length} problem${fails.length>1?'s':''}:\n`+fails.join('\n'));process.exit(1)}
console.log(`\nNo problems: ${puzzles.length} puzzles, ${MISTAKES.length} mistakes, 600 random programs.`);
