/* Turtle Art check. Run from the repo root:   node code-quest/tests/turtle.js   (add --quick to skip the slow proofs)
   For every puzzle and Learn picture it:
   - runs the draw code (the target picture) and checks it stays on the 12 × 12 paper;
   - solves the puzzle with its own search (Turtle.solve: fewest blocks, using the level's move, turn and repeat menus)
     and checks that the draw code is no longer than what the search found, because the draw code is the answer Bolt
     shows in "Watch me" and the number of blocks for the extra star;
   - checks the draw code only uses blocks and menu numbers the child has on that level, and that it really draws the
     picture when it is run like a child's program;
   - checks the level's new idea is needed: without repeat (or nesting, or pen up, or make) no program is as short, or
     the picture can't be drawn at all;
   - checks Learn programs: demos draw their picture, compare tabs have the right winner, and "N blocks" in the words is true;
   - checks sizes: practice at most 9 blocks (10 with make), play at most 13;
   Searches are time-limited (6 s each; --deep allows 2 minutes). Each extra block makes the search about 10 times
   slower, so big boards are proved up to a number of blocks, which the table shows ("none ≤ 6": nothing of 6 blocks or
   fewer works). On typed levels children can type any number, so the search uses the level's menus there too.
   - checks the typed-code reader: every program reads back the same after toText, and kind messages for mistakes. */
const T=require('../turtle/turtle.js'),LEVELS=require('../turtle/puzzles.js');
const QUICK=process.argv.includes('--quick'),DEEP=process.argv.includes('--deep');
const MS=DEEP?120000:6000; /* each search's time limit. The search tries 1 block, then 2, and so on, so when time runs out it
   has still proved that nothing shorter than where it got to works; the table says how far each proof got. */
const fails=[],table=[];let checked=0;const bad=(id,m)=>fails.push(`${id}: ${m}`);const ids=new Set();
const MAXB=24; /* the workspace holds at most this many blocks (turtle/index.html uses the same number) */

/* The same program with every made block written out where it is used (to show that making it saves blocks). */
function inline(pr){const defs={};pr.forEach(c=>{if(c.c==='make')defs[c.name]=c});
  const sub=(list,env)=>list.flatMap(c=>{const v=x=>typeof x==='string'&&env&&x in env?env[x]:x;
    if(c.c==='make')return[];if(c.c==='call'){const d=defs[c.name];return sub(d.body,d.input?{[d.input]:v(c.n)}:{})}
    const o={...c};if('n' in o)o.n=v(o.n);if(c.body)o.body=sub(c.body,env);return[o]});return sub(pr,null)}
const prog=(id,text)=>{const r=T.parse(text);if(r.err){bad(id,`code doesn't read: ${r.err.msg}\n${text}`);return null}return r.prog};
const vocab=(L,o={})=>({moves:L.moves,angles:L.angles,counts:o.noRepeat?[]:L.counts,nest:o.noRepeat?0:o.flat?1:(L.nest||1),pen:o.noPen?false:!!L.pen,cap:o.cap||14,ms:o.ms||MS});
/* Every number the draw code uses must be in the level's menus, and every command one of the level's blocks. */
function allowed(id,L,pr){const kinds=new Set(['move','right','left']);if(L.mode==='type'){if(L.pen){kinds.add('up');kinds.add('down')}kinds.add('repeat');if(L.make){kinds.add('make');kinds.add('call')}}
  else{(L.blocks||[]).forEach(b=>{if(b==='up'){kinds.add('up');kinds.add('down')}else if(b==='make'){kinds.add('make');kinds.add('call')}else kinds.add(b)})}
  const walk=(list,inMake)=>list.forEach(c=>{if(!kinds.has(c.c))bad(id,`uses “${c.c}”, which level ${L.n} doesn't have`);
    if(L.mode==='blocks'){const v=c.n;if(typeof v==='number'){
      if((c.c==='move'||c.c==='call')&&!L.moves.includes(v))bad(id,`${c.c} ${v}: not in the level's number menu`);
      if((c.c==='right'||c.c==='left')&&!L.angles.includes(v))bad(id,`turn ${v}: not in the level's angle menu`);
      if(c.c==='repeat'&&!L.counts.includes(v))bad(id,`repeat ${v}: not in the level's repeat menu`)}}
    if(c.c==='repeat'&&!L.nest&&c.body.some(d=>d.c==='repeat'))bad(id,`a repeat inside a repeat, but level ${L.n} doesn't allow it`);
    if(c.c==='make'&&inMake)bad(id,'make inside make');if(c.body)walk(c.body,inMake||c.c==='make')});walk(pr,false)}
function onPaper(id,p,pr){const x=T.exec(p,pr,{free:true});if(x.stop)bad(id,`draw code stops: ${x.stop.reason}`);
  for(const st of x.steps)for(const q of[st.from,st.to])if(q.x<-1e-6||q.y<-1e-6||q.x>T.W+1e-6||q.y>T.H+1e-6){bad(id,`goes off the paper at (${q.x.toFixed(2)}, ${q.y.toFixed(2)})`);return}
  if(!x.steps.some(s=>s.seg))bad(id,'draws nothing')}
function roundTrip(id,pr){const t=T.toText(pr),again=T.parse(t);if(again.err||JSON.stringify(T.clean(again.prog))!==JSON.stringify(T.clean(pr)))bad(id,'toText → parse does not give the same program')}

function puzzle(L,p,kind){const id=p.id||`L${L.n}-${kind}`;if(p.id){if(ids.has(p.id))bad(p.id,'duplicate id');ids.add(p.id)}checked++;
  const pr=prog(id,p.draw);if(!pr)return;onPaper(id,p,pr);roundTrip(id,pr);allowed(id,L,pr);
  const best=T.size(pr),r=T.run(p,pr);if(!r.ok)bad(id,`its own draw code doesn't pass the check (${r.reason})`);
  if(best>MAXB)bad(id,`${best} blocks is more than the workspace holds (${MAXB})`);
  if(kind==='practice'&&best>(L.make?10:9))bad(id,`practice board needs ${best} blocks; keep practice at 9 or fewer (10 with make)`);
  if(kind==='play'&&best>13)bad(id,`play board needs ${best} blocks; keep play at 13 or fewer`);
  const need=p.need||L.need,row={id,best,search:'',need:need||''};table.push(row);
  if(L.make){ /* The draw code uses make, and no program without make is as short. */
    if(kind!=='demo'&&!T.uses.make(pr))bad(id,'a make level picture should be drawn with a made block');
    if(T.uses.make(pr)){const inl=T.size(inline(pr));if(inl<=best)bad(id,`writing the made block out each time is ${inl} blocks, not more than ${best}`);
      const s=QUICK?null:T.solve(p,vocab(L,{cap:best}));
      if(s&&!s.timeout)bad(id,`make doesn't save blocks here: ${s.blocks} blocks without make:\n${T.toText(s.prog)}`);
      row.search=QUICK?'skipped':`no make: none ≤ ${s?s.limit-1:best} (written out: ${inl})`}
    return}
  if(QUICK)return;
  const s=T.solve(p,vocab(L));
  if(s&&s.timeout){row.search=s.limit>best?`${best}?`:`none ≤ ${s.limit-1}`}
  else if(!s)return bad(id,'the search found no program at all (bigger than 14 blocks?)');
  else{row.search=s.blocks===best?`${best} fewest ✓`:s.blocks;if(s.blocks<best)bad(id,`the draw code is ${best} blocks, but ${s.blocks} work:\n${T.toText(s.prog)}`)}
  /* The level's new idea really helps: without it, nothing is as short. */
  if(kind!=='demo'&&need&&need!=='make'){const o=need==='repeat'?{noRepeat:true}:need==='nest'?{flat:true}:{noPen:true};
    if(need==='repeat'&&!T.uses.repeat(pr))bad(id,'needs repeat, but the draw code has none');
    if(need==='nest'&&!T.uses.nest(pr))bad(id,'needs a repeat inside a repeat, but the draw code has none');
    if(need==='pen'&&!T.uses.pen(pr))bad(id,'needs pen up, but the draw code has none');
    const w=T.solve(p,vocab(L,{...o,cap:best}));if(w&&!w.timeout)bad(id,`doesn't need ${need}: ${w.blocks} blocks without it:\n${T.toText(w.prog)}`);
    row.need+=w&&w.timeout?` (without: none ≤ ${w.limit-1})`:' (without: none ≤ '+best+')'}}

for(const L of LEVELS){
  for(const k of['skill','name','sub','mode','learn','practice','play'])if(L[k]==null)bad(`Level ${L.n}`,`missing ${k}`);
  if(L.practice.length!==5)bad(`Level ${L.n}`,'practice should have 5 boards');if(L.play.length!==3)bad(`Level ${L.n}`,'play should have 3 boards');
  L.practice.forEach(p=>puzzle(L,p,'practice'));L.play.forEach(p=>puzzle(L,p,'play'));
  L.play.forEach(p=>{if(!p.alt)bad(p.id,'play boards need alt words for screen readers')});
  for(const t of L.learn){const id=`L${L.n} learn ${t.id}`;if(!t.text||!t.say||!t.title)bad(id,'needs title, text and say');
    if(t.try){puzzle(L,{...t,id:undefined},'try');continue}
    const pr0=prog(id,t.draw);if(pr0)onPaper(id,t,pr0);
    const progs=t.demo?[t.demo]:t.compare||[];if(!progs.length&&!t.math)bad(id,'a Learn tab needs demo, compare or try');
    const sizes=progs.map((c,j)=>{const pr=prog(id,c);if(!pr)return 0;const r=T.run(t,pr),want=t.demo?true:t.right==='both'||t.right===j;
      if(r.ok!==want)bad(id,`program ${j+1} ${r.ok?'draws':'does not draw'} the picture, but the words say it ${want?'should':'shouldn’t'}`);allowed(id,L,pr);return T.size(pr)});
    for(const m of t.text.matchAll(/(\d+) blocks/g))if(!sizes.includes(+m[1]))bad(id,`the words say ${m[1]} blocks, but the programs have ${sizes.join(' and ')}`);
    for(const m of t.text.matchAll(/360 ÷ (\d+) = (\d+)/g))if(360/+m[1]!==+m[2])bad(id,`360 ÷ ${m[1]} is not ${m[2]}`);
    if(/144/.test(t.text)&&!/5 turns of 144 is 720/.test(t.text))bad(id,'star words changed: check the maths');
    if(t.compare&&t.right==null)bad(id,'compare needs right: 0, 1 or "both"')}}

/* The typed-code reader. */
const says=(code,want)=>{const r=T.parse(code);checked++;if(!r.err)return bad('reader',`“${code}” should be a mistake (${want})`);if(!r.err.msg.includes(want))bad('reader',`“${code}”: said “${r.err.msg}”, wanted “${want}”`)};
const same=(a,b)=>{const x=T.parse(a),y=T.parse(b);checked++;if(x.err||y.err||JSON.stringify(T.clean(x.prog))!==JSON.stringify(T.clean(y.prog)))bad('reader',`“${a}” should read the same as “${b}”`)};
same('Repeat 4 times: [forward(3) turn right 90]','repeat 4\nmove 3\nright 90\nend');
same('MOVE 3 # a note\npen up\nmove 1\npen down','move 3\npenup\nmove 1\npendown');
same('square 2\nmake square size\nrepeat 4\nmove size\nrt 90\nend\nend','square 2\nmake square size\nrepeat 4\nmove size\nright 90\nend\nend');
says('mvoe 3','Did you mean move');says('move','needs a number');says('repeat 4\nmove 3','needs an “end”');says('end','no repeat or make');
says('move size','needs a number');says('make sq size\nmove size\nend\nsq','sq” needs a number');says('right 400','from 1 to 360');says('move 2.5','whole number');
says('3','needs a command before it');says('repeat 3\nend','empty');says('repeat 2\nmake a size\nmove size\nend\nend','at the top');
says('make move size\nend','can’t be a block’s name');says('make sq size\nmove 1\nend\nmake sq size\nmove 2\nend','already a block called');
says('make sq size\nmove sise\nend\nsq 2','Did you mean size');
{const r=T.run({at:[2,10,0],draw:'move 1'},T.parse('make loop size\nloop size\nend\nloop 1').prog);checked++;if(r.reason!=='error'||!/can’t use itself/.test(r.msg))bad('runner','a block that uses itself should stop kindly')}
{const r=T.run({at:[2,10,0],draw:'move 1'},T.parse('move 20').prog);checked++;if(r.reason!=='edge')bad('runner','walking off the paper should stop the run')}
{const r=T.run({at:[2,10,0],draw:'move 3'},T.parse('move 1\nmove 2').prog);checked++;if(!r.ok)bad('runner','move 1 + move 2 should match move 3')}
{const r=T.run({at:[2,10,0],draw:'move 3'},T.parse('move 3\nright 180\nmove 3\nright 180\nmove 3').prog);checked++;if(!r.ok)bad('runner','drawing over a line again should be fine')}
{const r=T.run({at:[2,10,0],draw:'move 3'},T.parse('repeat 30\nrepeat 30\nrepeat 30\nright 1\nend\nend\nend').prog);checked++;if(r.reason!=='long')bad('runner','a very long program should stop')}

console.log('Turtle Art puzzles (blocks in the draw code / what the search proved / the new idea it needs):');
console.log(table.map(r=>`  ${String(r.id).padEnd(10)} ${String(r.best).padStart(3)}  ${String(r.search).padEnd(36)} ${r.need}`).join('\n'));
if(fails.length){console.log(`\n${fails.length} problem${fails.length>1?'s':''}:\n- `+fails.join('\n- '));process.exit(1)}
const part=table.filter(r=>/none ≤/.test(String(r.search))&&!/fewest/.test(String(r.search))).length;
console.log(`\nNo problems. ${checked} checks${QUICK?' (quick: the slow proofs were skipped)':part?`. ${part} pictures were proved only up to the number shown (time limit); run with --deep to go further`:''}.`);
