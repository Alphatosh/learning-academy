/* Answer-key and science checks for 🧲 Magnets. Run from the repo root:
     node physics-lab/tests/magnetkeys.js
   It loads magnets/magnets.js (the same file the page uses) and checks that:
   - every experiment's answer key is what its own model shows, is one of the choices, and wins clearly (clips differ by at
     least 2, or are exactly the same; only one thing sticks, or only one is left behind);
   - the models keep the facts in plans/physics-lab-plan.md true: the same poles repel and different poles attract, either pole
     attracts steel, only iron, steel and nickel are magnetic (the list is written out again here), no coins and no stainless
     steel anywhere, paper, card, wood and plastic don't block a magnet (only distance matters), closer is always stronger,
     and a compass needle's N end points north however the case is turned, unless a magnet is close by;
   - every Junk Sort heap has things that stick and things that don't, and every maze can be solved, without a single slip,
     from the start; can still be solved from every position a child can reach (no dead ends); and isn't won at the start;
   - each maze teaches its level: the pole mazes need the right pole, the push-only maze needs a push, the thick-card mazes have a
     tempting shortcut that the small magnet can't take, the last one needs the strong magnet, and each compass clue fits exactly one cup.
   Exits with code 1 if anything fails. */
const M=require('../magnets/magnets.js');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};

/* ---------- Experiments ---------- */
for(const L of M.LEVELS){
  console.log(`Level ${L.n}: ${L.name}`);
  ok(L.skill.startsWith('phys.'),`level ${L.n}: skill ID ${L.skill} should start with phys.`);
  ok(L.practice.length===5,`level ${L.n}: has ${L.practice.length} experiments, not 5`);
  ok(L.learn.length>=3,`level ${L.n}: needs 3 Learn tabs`);
  L.practice.forEach((it,k)=>{const w=`level ${L.n} experiment ${k+1}`,got=M.outcome(it),ch=M.choices(it);
    ok(got===it.key,`${w}: key says ${it.key}, the model shows ${got}`);
    ok(ch.filter(c=>c.id===it.key).length===1,`${w}: the key ${it.key} isn't one of the choices`);
    ok(ch.length>=3&&new Set(ch.map(c=>c.label)).size===ch.length,`${w}: needs 3 or 4 different choices`);
    ok(it.why&&it.why.opts.length===3&&it.why.a>=0&&it.why.a<3&&new Set(it.why.opts).size===3,`${w}: needs 3 different why choices and a right one`);
    ok(it.ask&&it.result,`${w}: needs a question and a result`);
    if(it.kind==='pull'){const a=M.pull(it.a).clips,b=M.pull(it.b).clips;ok(it.key==='same'?a===b:Math.abs(a-b)>=2,`${w}: ${a} clips and ${b} clips, too close to call`);ok(a>0&&b>0,`${w}: a magnet holds no clips, so "it still pulls through" isn't shown`)}
    if(it.kind==='stick')ok(it.a.items.length===3,`${w}: needs 3 things`)});
}
ok(new Set(M.LEVELS.map(L=>L.skill)).size===M.LEVELS.length,'two levels share a skill ID, so Coach\'s pick would send a child to the wrong one');

/* ---------- The facts we keep true ---------- */
console.log('Facts');
for(const a of ['NS','SN'])for(const b of ['NS','SN'])ok(M.poles({a,b}).does===(a[1]===b[0]?'apart':'together'),`poles ${a} ${b}`);
for(const a of ['NS','SN'])ok(M.poles({a,b:'Fe'}).does==='together',`the ${a[1]} pole should attract steel`);
for(const a of ['NS','SN'])for(const does of ['together','apart'])ok(M.mystery({a,does}).answers.length===1,`mystery ${a} ${does}: more than one answer`);
const STICKS=['iron','steel','nickel'],NOT=['aluminium','copper','brass','wood','plastic','glass','rubber','wool'];
for(const m of STICKS)ok(M.MATERIAL[m]&&M.MATERIAL[m].mag===true,`${m} should be magnetic`);
for(const m of NOT)ok(M.MATERIAL[m]&&M.MATERIAL[m].mag===false,`${m} should not be magnetic`);
ok(Object.keys(M.MATERIAL).every(m=>STICKS.includes(m)||NOT.includes(m)),'a material this script doesn\'t know: add it to its list');
for(const [id,it] of Object.entries(M.ITEMS)){ok(M.magnetic(id)===STICKS.includes(it.mat),`${id}: wrong about ${it.mat}`);
  const word=it.mat==='wood'?'wooden':it.mat;ok(it.name.toLowerCase().includes(word),`${id}: "${it.name}" should say it's ${it.mat}`)}
/* Everything a child can read in the module's files */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../magnets');
const words=fs.readdirSync(dir).filter(f=>fs.statSync(path.join(dir,f)).isFile()).map(f=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'')).join('\n').replace(/Grown-ups:[\s\S]*?<\/p>/g,'');
ok(!/\bcoins?\b|penny|pennies/i.test(words),'a coin is mentioned (it depends on the country)');
ok(!/stainless/i.test(words),'stainless steel is mentioned to children (some of it isn\'t magnetic)');
ok(!/all metals are magnetic/i.test(words),'says all metals are magnetic');
ok(!/(earth.{0,20}(north|south) (magnetic )?pole|magnetic north pole)/i.test(words),'goes into the Earth\'s magnetic poles');
for(const mag of Object.keys(M.MAG)){
  for(let d=0;d<40;d++)ok(M.force(mag,d+1)<M.force(mag,d),`${mag} magnet: farther isn't weaker at ${d} mm`);
  for(const mm of [1,4,6,10,20])for(const mat of Object.keys(M.GAP))ok(M.pull({mag,mat,mm}).clips===M.pull({mag,mat:'air',mm}).clips,`${mat} blocks a magnet at ${mm} mm`);
  for(const mat of Object.keys(M.GAP))for(let i=1;i<M.OPTIONS.n.length;i++)ok(M.pull({mag,mat,n:M.OPTIONS.n[i]}).clips<=M.pull({mag,mat,n:M.OPTIONS.n[i-1]}).clips,`more ${mat} held more clips`);
  /* the lesson says "add layers and see": every step must show a difference */
  const c=M.OPTIONS.n.map(n=>M.pull({mag,mat:'card',n}).clips);ok(c.every((x,i)=>!i||x<c[i-1]),`${mag} magnet through more card: ${c.join(', ')} clips, so a step shows no change`)}
for(const mm of [0,5,20,30])ok(M.force('strong',mm)>M.force('small',mm),'the strong magnet should be stronger');
for(let t=0;t<360;t+=15)ok(M.compass({turn:t}).needle===0,`the needle moved when the case turned ${t}°`);
const off=(a,b)=>Math.abs((((a-b)%360)+540)%360-180);
for(const side of ['E','W'])for(const pole of ['N','S']){const want=M.dirDeg(side)+(pole==='S'?0:180);ok(off(M.compass({turn:0,mag:{side,pole}}).needle,want)<15,`a magnet's ${pole} pole on the ${side} side turned the needle the wrong way`)}
[['N',0],['E',90],['S',180],['W',270]].forEach(([d,a])=>{ok(M.face({turn:a}).dir===d,`turning ${a}° right from north should face ${d}`);ok(M.face({rel:(360-a)%360}).dir===d,`red end ${360-a}° clockwise from ahead should mean facing ${d}`)});

/* ---------- Junk Sort ---------- */
console.log('Junk Sort');
const J=M.LEVELS.find(L=>L.game==='junk');
J.play.forEach(ch=>{const s=ch.items.filter(M.magnetic);ok(ch.items.length===6&&new Set(ch.items).size===6,`${ch.id}: needs 6 different things`);ok(ch.items.every(i=>M.ITEMS[i]),`${ch.id}: unknown thing`);
  ok(s.length>=2&&s.length<=4,`${ch.id}: ${s.length} things stick`);console.log(`  ${ch.id}: ${s.join(', ')} stick`)});
for(const need of ['wood','plastic','aluminium','copper','iron','steel','nickel'])ok(J.play.some(ch=>ch.items.some(i=>M.ITEMS[i].mat===need)),`no ${need} in any heap`);
ok(M.junkStars(0)===3&&M.junkStars(1)===2&&M.junkStars(6)===1,'Junk Sort stars');

/* ---------- Magnet Maze ---------- */
console.log('Magnet Maze');
const play=(mz,mvs,s=M.begin(mz))=>{let slips=0,ev='',seen=[];for(const mv of mvs){const r=M.step(mz,s,mv);s=r.s;ev=r.event;seen.push(ev);if(r.slip)slips++}return{s,ev,slips,seen}};
const ids=new Set();
for(const L of M.LEVELS){ok(M.GAMES[L.game],`level ${L.n}: unknown game ${L.game}`);ok(L.play.length===4,`level ${L.n}: ${L.play.length} rounds, not 4`);
  L.play.forEach(ch=>{ok(!ids.has(ch.id),`${ch.id} is used twice`);ids.add(ch.id)});if(L.game!=='maze')continue;
  L.play.forEach((mz,k)=>{const w=`${mz.id}`,wide=mz.rows[0].length,all=mz.rows.join('');
    ok(mz.rows.every(r=>r.length===wide)&&wide<=7&&mz.rows.length<=7,`${w}: rows must be the same length, 7 by 7 at most (so squares stay big on a phone)`);
    ok(/^[.#SGTFABCD]+$/.test(all)&&all.split('S').length===2,`${w}: unknown square or not one start`);
    ok(M.goalAt(mz),`${w}: no goal`);
    const s0=M.begin(mz),sol=M.solve(mz),clean=M.solve(mz,s0,{clean:true});
    ok(sol,`${w}: can't be solved`);ok(clean,`${w}: can't be solved without a slip`);if(!sol||!clean)return;
    ok(play(mz,clean).ev==='win'&&play(mz,clean).slips===0,`${w}: the clean solution doesn't win cleanly when played`);
    ok(sol.length>=6,`${w}: too short (${sol.length} moves)`);
    /* every reachable position can still be won */
    const seen=new Map([[M.stateKey(s0),s0]]),q=[s0],back=new Map(),won=[];
    while(q.length){const s=q.pop();for(const mv of M.movesFor(mz)){const r=M.step(mz,s,mv),kk=M.stateKey(r.s);if(!back.has(kk))back.set(kk,[]);back.get(kk).push(M.stateKey(s));
      ok(M.cell(mz,...r.s.b)!=='#',`${w}: the ball ended up in a wall`);
      if(r.event==='win'){won.push(kk);continue}if(!seen.has(kk)){seen.set(kk,r.s);q.push(r.s)}}}
    const live=new Set(won),q2=[...won];while(q2.length)for(const p of back.get(q2.pop())||[])if(!live.has(p)){live.add(p);q2.push(p)}
    const dead=[...seen.keys()].filter(x=>!live.has(x));ok(!dead.length,`${w}: ${dead.length} position(s) can't be won from, e.g. ${dead[0]}`);
    let note='';
    if(mz.what==='car'){
      if(mz.locked){ok(s0.car===s0.pole,`${w}: push-only, so the poles should be the same`);ok(!clean.includes('flip'),`${w}: a locked magnet was flipped`);note='push only'}
      else{const pads=(all.match(/F/g)||[]).length,fl=clean.filter(m=>m==='flip').length;ok(fl>=1,`${w}: can be won without flipping the magnet, so poles don't matter`);note=`${fl} flip(s), ${pads} pad(s)`}}
    if(L.n===3){ok(all.includes('T'),`${w}: no thick patch`);
      if(mz.swap){ok(!M.solve(mz,s0,{small:true}),`${w}: the small magnet can do it, so there's no need for the strong one`);note='needs the strong magnet'}
      else{const thin=M.solve({...mz,rows:mz.rows.map(r=>r.replace(/T/g,'.'))});ok(thin&&thin.length<sol.length,`${w}: the thick patches don't block a shortcut`);note=`${thin?thin.length:'?'} moves if the card were thin`}}
    if(mz.dir){for(const x of ['A','B','C','D'])ok(M.cupDir(mz,x),`${w}: cup ${x} isn't in a clear direction from the start`);
      const c=M.cupsThatWay(mz,mz.dir);ok(c.length===1&&c[0]===mz.goal,`${w}: ${mz.dir} fits ${c.join(',')||'no cup'}, but the goal is ${mz.goal}`);
      ok(['A','B','C','D'].every(x=>all.includes(x)),`${w}: needs 4 cups`);note=`${mz.dir} is cup ${mz.goal}, north is ${mz.north}`}
    console.log(`  ${w}: ${clean.length} moves (${note}), ${seen.size} positions`)})}
ok(new Set(M.LEVELS[3].play.map(m=>m.north)).size===4,'the compass mazes should each have north on a different side');
/* The pull rule in the maze is the same one the clips use */
const flat={what:'ball',rows:['S......','......G']},S=(b,m,mag='small')=>({b,m,mag,pole:'N',car:null});
ok(M.holds(flat,S([0,0],[1,1]))&&!M.holds(flat,S([0,0],[2,0])),'the small magnet should hold one square away and not two');
ok(M.holds(flat,S([0,0],[2,0],'strong'))&&!M.holds(flat,S([0,0],[3,0],'strong')),'the strong magnet should hold two squares away and not three');
const patch={what:'ball',rows:['ST....G']};ok(!M.holds(patch,S([0,0],[1,0]))&&M.holds(patch,S([0,0],[1,0],'strong')),'a thick patch should beat the small magnet and not the strong one');

console.log(fails?`\n${fails} of ${checks} checks failed.`:`\nAll ${checks} checks passed.`);
process.exit(fails?1:0);
