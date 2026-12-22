/* Answer-key and science checks for ⚙️ Simple Machines. Run from the repo root:
     node physics-lab/tests/machinekeys.js
   It loads machines/machines.js (the same file the page uses) and checks that:
   - every experiment's answer key is what its own model shows, is one of the choices, and isn't too close to call;
   - the numbers in each question and result are the ones its picture uses, and the right "why" is the one written out again here;
   - the models keep the facts in plans/physics-lab-plan.md true, worked out again here in a different way (turning effects for levers, sharing
     a load between ropes and the length of rope they give up for pulleys, slopes for ramps, the distance round a rim for wheels):
     moving the pivot closer to the load needs less pull, more supporting ropes need less pull and more rope, and pull × distance is
     always load × height, so less force always costs more distance;
   - every step of every "try each one" in Learn shows a difference;
   - every Lift It! round can be won, isn't won at the start, has exactly one setup with the least rope, has a trap (a setup that's too weak
     to lift), and following Newt's advice always gets the load up; his Spark Token gives two setups, one of them the best;
   - no text says a machine makes work free or saves work, or that it's easier without the cost.
   Exits with code 1 if anything fails. */
const M=require('../machines/machines.js');
const fs=require('fs'),path=require('path');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};
const near=(a,b,e=1e-6)=>Math.abs(a-b)<e;

/* ---------- The models again, from scratch: [pull, metres of rope] for a load lifted 1 m ---------- */
const again={
  /* turning effects balance: load × its distance = pull × its distance. The board turns, so each end moves in proportion to its distance. */
  lever(s){let pull=0;const la=s.p,ra=s.tie==='half'?(12-s.p)/2:12-s.p;let lo=0,hi=1000;for(let i=0;i<80;i++){pull=(lo+hi)/2;if(pull*ra<s.load*la)lo=pull;else hi=pull}
    const turn=Math.asin(.5/la);return[pull,2*ra*Math.sin(turn)]},
  /* the ropes share the load; each of them gets 1 m shorter */
  pulley(s){let rope=0;for(let i=0;i<s.n;i++)rope+=1;return[s.load/s.n,rope]},
  /* the part of the weight that points down the slope */
  ramp(s){return[s.load*Math.sin(Math.atan2(1,Math.sqrt(s.len**2-1))),Math.hypot(1,Math.sqrt(s.len**2-1))]},
  /* one turn winds up the axle's rim and unwinds the wheel's rim */
  wheel(s){const axle=.1,turns=1/(2*Math.PI*axle);return[s.load*axle/(axle*s.k),turns*2*Math.PI*axle*s.k]}};
const ALL=[];for(const load of [1,4,6,8,9,10,12]){for(let p=1;p<=11;p+=.5)for(const tie of ['end','half'])ALL.push(['lever',{load,p,tie}]);
  for(let n=1;n<=6;n++)ALL.push(['pulley',{load,n}]);for(let l=1;l<=8;l+=.5)ALL.push(['ramp',{load,len:l}]);for(let k=1;k<=6;k++)ALL.push(['wheel',{load,k}])}
console.log('Models');
for(const [kind,s] of ALL){const m=M.run(kind,s),[f,d]=again[kind](s),w=`${kind} ${JSON.stringify(s)}`;
  ok(near(m.need,f,1e-5),`${w}: pull ${m.need}, worked out again ${f}`);ok(near(m.rope,d,1e-5),`${w}: rope ${m.rope}, worked out again ${d}`);
  ok(near(m.need*m.rope,s.load)&&near(m.work,s.load),`${w}: pull × rope isn't load × height`);
  ok(m.need>=s.load-1e-9||m.rope>1,`${w}: less force without more distance`);ok(near(m.at(m.end).u,1),`${w}: doesn't reach the top`);
  const weak=M.run(kind,{...s,pull:m.need*.99});ok(!weak.ok&&weak.at(weak.end).u===0&&[...Array(50)].every((_,i)=>weak.at(weak.end*i/50).u<.03),`${w}: a pull that's too weak still lifts it`);
  ok(M.run(kind,{...s,pull:m.need}).ok,`${w}: just enough pull doesn't lift it`)}
/* less force always costs more distance, between any two machines with the same load */
for(let i=0;i<ALL.length;i+=3)for(let j=i%7;j<ALL.length;j+=5)if(ALL[i][1].load===ALL[j][1].load){const a=M.run(...ALL[i]),b=M.run(...ALL[j]);ok(near(a.need,b.need)?near(a.rope,b.rope):(a.need<b.need)===(a.rope>b.rope),'less force without more distance')}
for(let p=1;p<11;p++)ok(M.run('lever',{load:6,p}).need<M.run('lever',{load:6,p:p+1}).need,`pivot ${p} m from the load isn't easier than ${p+1} m`);
for(let n=1;n<6;n++){const a=M.run('pulley',{load:6,n}),b=M.run('pulley',{load:6,n:n+1});ok(b.need<a.need&&b.rope>a.rope,`${n+1} ropes isn't less pull and more rope than ${n}`)}
ok(M.run('pulley',{load:6,n:1}).need===6,'one fixed pulley should only change the direction');ok(M.run('lever',{load:6,p:6}).need===6,'a pivot in the middle should need a pull as big as the load');

/* ---------- The six machines ---------- */
const IS={claw:'lever',seesaw:'lever',flag:'pulley',crane:'pulley',wramp:'ramp',slide:'ramp',knob:'wheel',steer:'wheel',stop:'wedge',axe:'wedge',bolt:'screw',jar:'screw'};
ok(Object.keys(M.THINGS).sort().join()===Object.keys(IS).sort().join(),'the list of things has changed: agree the new ones here');
for(const id in IS)ok(M.THINGS[id].m===IS[id],`${id} should be a ${IS[id]}`);
ok(Object.keys(M.KIND).sort().join()==='lever,pulley,ramp,screw,wedge,wheel','there should be six simple machines');
ok(M.num(2.5)==='2½'&&M.num(10/3)==='3⅓'&&M.num(.5)==='½'&&M.num(3)==='3'&&M.num(9/5)==='1⅘'&&M.blocks(1)==='1 block'&&M.metres(.5)==='½ metre'&&M.metres(2)==='2 metres','numbers are written wrong');

/* ---------- Experiments ---------- */
const WHY=[['stiff bar that turns on a pivot','held up part of the weight','thicker part pushes the wood apart','longer way round a big wheel','swapped for a big force'],
  ['longer than the load’s side','as big as the load','3 times as long','As far from the pivot','shorter than the load’s side'],
  ['Only one rope holds up','share the weight','1 metre shorter','4 supporting ropes','Share the load equally'],
  ['for 3 times the distance','a quarter of 8','couldn’t lift by hand','twice the distance','How heavy the load is']];
const SKILLS=['phys.machines','phys.lever','phys.pulley','phys.trade'];
ok(M.LEVELS.length===4,'there should be 4 levels');
M.LEVELS.forEach((V,i)=>{console.log(`Level ${V.n}: ${V.name}`);ok(V.skill===SKILLS[i],`level ${V.n}: skill ${V.skill}`);
  ok(V.practice.length===5&&V.play.length===4&&V.learn.length>=3&&M.GAMES[V.game],`level ${V.n}: needs 5 experiments, 4 rounds, 3 Learn tabs and a game`);
  const keys=V.practice.map(p=>p.key);ok(new Set(keys).size>=2,`level ${V.n}: every answer is the same`);
  V.practice.forEach((it,k)=>{const w=`level ${V.n} experiment ${k+1}`,got=M.outcome(it),ch=M.choices(it),said=it.ask+' '+it.result;
    ok(got===it.key,`${w}: key says ${it.key}, the model shows ${got}`);ok(ch.length===3&&new Set(ch.map(c=>c.label)).size===3&&ch.filter(c=>c.id===it.key).length===1,`${w}: needs 3 different choices, one of them the key`);
    ok(it.why.opts.length===3&&new Set(it.why.opts).size===3,`${w}: needs 3 different reasons`);
    const hit=it.why.opts.map((o,x)=>o.includes(WHY[i][k])?x:-1).filter(x=>x>=0);ok(hit.length===1&&hit[0]===it.why.a,`${w}: the right "why" isn't the one agreed here`);
    if(it.kind==='spot'){it.a.things.forEach(id=>ok(M.THINGS[id].name.toLowerCase().split(' ').every(x=>it.ask.toLowerCase().includes(x)),`${w}: the question doesn't name ${M.THINGS[id].name}`));ok(IS[it.key]===it.what,`${w}: ${it.key} isn't a ${it.what}`);
      ok(new Set(it.a.things.map(id=>IS[id])).size===3,`${w}: two of the things are the same machine`);return}
    const sets=[it.a,it.b].filter(Boolean),R=sets.map(s=>M.run(it.kind,s));
    sets.forEach((s,x)=>{const a=again[s.kind||it.kind](s);ok(near(a[0],R[x].need,1e-5),`${w}: the picture's pull is wrong`);if(s.pull!=null)ok(it.ask.includes(`${s.pull} block`),`${w}: the question doesn't say Newt's pull`)});
    sets.forEach(s=>ok(new RegExp(`\\b${s.load} blocks`).test(said)||/the same load/.test(it.ask),`${w}: the load of ${s.load} blocks isn't said`));
    if(it.b&&it.key!=='same'){const f={force:'need',dist:'rope',work:'work'}[it.what];ok(Math.max(R[0][f],R[1][f])>=1.4*Math.min(R[0][f],R[1][f]),`${w}: too close to call`)}
    if(it.what==='lifts')ok(Math.abs(R[0].need-R[0].limit)>=1,`${w}: too close to call`);
    if(it.b&&it.what!=='work')ok(sets[0].load===sets[1].load||it.key==='same',`${w}: the loads aren't the same`);
    /* sharing sums, and pull × distance said in words */
    for(const m of it.result.matchAll(/(\d+)(?: blocks)? shared by (\d+)(?: ropes)? is (\d+)/g))ok(+m[1]/+m[2]===+m[3],`${w}: ${m[0]}?`);
    for(const m of it.result.matchAll(/(\d+) blocks? for (\d+) metres?/g))ok(R.some(r=>near(r.need,+m[1])&&near(r.rope,+m[2])),`${w}: no picture shows ${m[0]}`);
    /* every "a pull of N blocks", "N metres of rope" and "N squares" in the result is one of the picture's */
    for(const [re,f] of [[/pull of (?:only )?(\d+) block/g,'need'],[/(\d+) metres? of rope/g,'rope'],[/(\d+) squares/g,'work']])for(const m of it.result.matchAll(re))ok(R.some(r=>near(r[f],+m[1])),`${w}: the result says ${m[0]}, and no picture shows that`)})});

/* ---------- Learn: each step of each setting shows a difference ---------- */
const O=M.OPTIONS,steps={pivot:O.p.map(p=>['lever',{load:6,p}]),tie:O.tie.map(tie=>['lever',{load:6,p:4,tie}]),ropes:O.n.map(n=>['pulley',{load:6,n}]),ramp:O.len.map(len=>['ramp',{load:6,len}]),wheel:O.k.map(k=>['wheel',{load:6,k}]),ways:Object.values(M.WAYS).map(x=>[x.kind,{load:6,...x}])};
for(const n in steps){const r=steps[n].map(x=>M.run(...x));ok(new Set(r.map(x=>x.need.toFixed(3))).size===r.length&&new Set(r.map(x=>x.rope.toFixed(3))).size===r.length,`Learn ${n}: two settings look the same`);ok(r.every(x=>near(x.work,6)),`Learn ${n}: the work changes`)}
ok(steps.ways.every(x=>{const r=M.run(...x);return Number.isInteger(+r.need.toFixed(6))&&Number.isInteger(+r.rope.toFixed(6))}),'the squares in level 4 should be whole');

/* ---------- Lift It! ---------- */
const ids=new Set();
for(const V of M.LEVELS)for(const ch of V.play){const w=`Lift It! ${ch.id}`,all=M.all(ch),st=c=>M.setup(ch,c),win=all.filter(c=>again[c.kind](st(c))[0]<=ch.pull+1e-5),rope=c=>again[c.kind](st(c))[1];
  ok(!ids.has(ch.id),`${w}: used twice`);ids.add(ch.id);ok(ch.pull<ch.load,`${w}: Newt's pull isn't weaker than the load`);
  ok(win.length>0,`${w}: can't be won`);ok(win.length<all.length,`${w}: everything works, so there's nothing to think about`);
  ok(win.length===M.wins(ch).length&&win.every(c=>M.tryIt(ch,c).ok),`${w}: the game and this check disagree about what lifts`);
  if(!win.length)continue;
  const min=Math.min(...win.map(rope)),top=win.filter(c=>near(rope(c),min,1e-5));ok(top.length===1&&M.same(top[0],M.best(ch))&&M.least(ch,top[0]),`${w}: needs exactly one setup with the least rope`);
  all.filter(c=>!M.same(c,top[0])).forEach(c=>ok(!M.least(ch,c),`${w}: ${JSON.stringify(c)} gets the extra star by mistake`));
  ok(all.some(c=>M.same(c,ch.start)),`${w}: the start isn't one of the choices`);ok(!M.tryIt(ch,ch.start).ok,`${w}: won at the start`);
  /* advice: from every setup that fails, doing what Newt says ends in a lift */
  all.filter(c=>!M.tryIt(ch,c).ok).forEach(c=>{let x=c,n=0;while(x&&!M.tryIt(ch,x).ok&&n++<12)x=M.softer(ch,x).c;ok(x&&M.tryIt(ch,x).ok,`${w}: Newt's advice from ${JSON.stringify(c)} leads nowhere`);
    const y=M.softer(ch,c).c;ok(y&&M.tryIt(ch,y).need<M.tryIt(ch,c).need,`${w}: the advice doesn't make the pull weaker`);
    if(y.kind===c.kind){const nearer=y.v!==c.v,words=nearer?{lever:/closer to the load/,pulley:/more supporting ropes/,ramp:/longer ramp|Try a ramp/,wheel:/bigger wheel/}[c.kind]:/far end/;ok(words.test(M.softer(ch,c).text),`${w}: from ${JSON.stringify(c)} Newt's words don't match a weaker pull`);if(nearer)ok(c.kind==='lever'?y.v<c.v:y.v>c.v,`${w}: the advice goes the wrong way`)}else ok(/different machine/.test(M.softer(ch,c).text),`${w}: should say to change machine`);
    const t=M.missText(ch,c);ok(t.includes(`a pull of ${M.blocks(M.tryIt(ch,c).need)}`)&&t.includes(`is ${M.blocks(ch.pull)}`)&&!/undefined/.test(t),`${w}: "${t}"`)});
  win.filter(c=>!M.least(ch,c)).forEach(c=>{const t=M.moreText(ch,c);ok(t.includes(M.metres(rope(c)))&&!/undefined/.test(t),`${w}: "${t}"`);
    /* the way back to less rope has to be the way he says */
    const b=top[0];if(!ch.tie&&b.kind===c.kind){ok(M.tryIt(ch,b).need>M.tryIt(ch,c).need,`${w}: a harder pull doesn't mean less rope`);ok({lever:/farther from the load/,pulley:/fewer supporting ropes/,ramp:/shorter ramp/,wheel:/smaller wheel/}[c.kind].test(t),`${w}: "${t}" points the wrong way`)}
    if(b.kind!==c.kind)ok(/different machine/.test(t),`${w}: should say to change machine`)});
  const h=M.help(ch);ok(h.length===2&&h.every(Boolean)&&!M.same(h[0],h[1])&&h.filter(c=>M.same(c,top[0])).length===1,`${w}: the Spark Token's two setups are wrong`)}
ok(ids.size===16,`${ids.size} rounds, not 16`);
ok(M.LEVELS[1].play.every(c=>c.sets.lever)&&M.LEVELS[2].play.every(c=>c.sets.pulley)&&M.LEVELS[3].play.every(c=>c.sets.lever&&c.sets.pulley&&c.sets.ramp),'levers, pulleys and all of them should each have their level');
ok(M.stars(1,true)===3&&M.stars(2,true)===3&&M.stars(3,true)===2&&M.stars(2,false)===2&&M.stars(9,false)===1,'the stars are wrong');

/* ---------- The pulley picture: as many ropes hold up the load as the model says, plus the one Newt pulls ---------- */
global.Machines=M;global.window=global;global.Phys={esc:String,Newt:{inner:()=>''},Sfx:{roll(){}}};global.Sim={};require('../machines/scenes.js');
for(let n=1;n<=4;n++){const parts={},el={querySelector:c=>c==='svg.scene'?el:parts[c]=parts[c]||{}};Scenes.make('pulley',{load:6,n}).mount(el);
  const ropes=[...parts['.mv'].innerHTML.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="#d99a1c"/g)].filter(m=>m[1]===m[3]&&Math.min(m[2],m[4])<76&&Math.max(m[2],m[4])>76);
  ok(new Set(ropes.map(m=>m[1])).size===n+1&&ropes.length===n+1,`the pulley picture for ${n} supporting ropes shows ${ropes.length-1}`)}
ok(M.spoken('1⅕ blocks, ½ metre')==='1 and a fifth blocks, a half metre','fractions are read aloud wrong');

/* ---------- Words: never free, never less work ---------- */
const dir=path.join(__dirname,'..'),files=['machines/machines.js','machines/index.html','machines/scenes.js','machines/games.js'];
const strip=t=>t.replace(/\/\*[\s\S]*?\*\//g,'').replace(/<[^>]+>/g,'');
const BAD=[/\bwork(?:s|ing)? (?:is |be |for )?free\b/i,/\bfree (?:work|lift|force)\b/i,/\bsaves? (?:you )?(?:work|energy)\b/i,/\bmakes? (?:the )?work easier\b/i,/\b(?:doing|do|does|did|with) less work\b/i,/\bwithout (?:any )?(?:work|effort)\b/i,/\bno work\b/i];
for(const f of files){const t=strip(fs.readFileSync(path.join(dir,f),'utf8'));for(const re of BAD)ok(!re.test(t),`${f}: says "${(t.match(re)||[])[0]}"`)}
const hubText=fs.readFileSync(path.join(dir,'shared/physics.js'),'utf8');ok(!/make work easier/.test(hubText)&&/machines\/index\.html/.test(hubText),'the hub card');
const page=fs.readFileSync(path.join(dir,'machines/index.html'),'utf8');
ok(/No machine gives you work for nothing/.test(page)&&/Less force always costs more distance/.test(page),'the page should say that no machine gives work for nothing');
ok(/Half the pull costs twice the distance\. A third of the pull costs 3 times the distance/.test(page),'the big swap is said wrong');
ok(/stay away from window blind cords/.test(page)&&!/try the window blinds/.test(page),'the blind cord warning is missing');
ok(/lift only small, light things/.test(page)&&/Don’t touch them/.test(page),'the safety note is missing');
for(const V of M.LEVELS)for(const id of V.learn)ok(new RegExp(`\\n  ${id}:\\{label:`).test(page),`Learn tab ${id} isn't on the page`);

console.log(`${checks} checks, ${fails} failed.`);process.exit(fails?1:0);
