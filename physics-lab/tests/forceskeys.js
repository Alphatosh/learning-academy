/* Answer-key and science checks for 🛝 Ramps & Forces. Run from the repo root:
     node physics-lab/tests/forceskeys.js
   It loads forces/forces.js (the same file the page uses) and checks that:
   - every experiment's answer key is what its own model shows when it runs, and that "about the same" really is the same
     while every other answer wins clearly (by at least 15%), so a careful child can't be marked wrong by a close call;
   - every experiment has 3 "why" choices with one right answer, and its prediction choices include the key;
   - the models keep the facts in plans/physics-lab-plan.md true: mass doesn't change how a cart rolls down a ramp, a higher
     ramp always goes farther, a rougher floor always stops sooner, a bigger push goes farther, more mass with the same push
     goes less far, a push smaller than friction doesn't move the cart, and balanced forces don't move the box;
   - every game challenge can be won, isn't already won by the starting settings, has its zone on the floor, and the
     one-setting challenges (Ramp Rally level 1) have exactly one right answer.
   Exits with code 1 if anything fails. */
const F=require('../forces/forces.js');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};

/* ---------- Experiments ---------- */
const measure=(r,w)=>w==='first'?r.tRamp:w==='fast'?r.v:r.d;
for(const L of F.LEVELS){
  console.log(`Level ${L.n}: ${L.name}`);
  ok(L.skill.startsWith('phys.'),`level ${L.n}: skill ID ${L.skill} should start with phys.`);
  ok(L.practice.length===5,`level ${L.n}: has ${L.practice.length} experiments, not 5`);
  L.practice.forEach((it,k)=>{const w=`level ${L.n} experiment ${k+1}`;
    const got=F.outcome(it);ok(got===it.key,`${w}: key says ${it.key}, the model shows ${got}`);
    ok(F.choices(it).some(c=>c.id===it.key),`${w}: the key ${it.key} isn't one of the choices`);
    ok(it.why&&it.why.opts.length===3&&it.why.a>=0&&it.why.a<3,`${w}: needs 3 why choices and a right one`);
    ok(new Set(it.why.opts).size===3,`${w}: why choices repeat`);
    ok(it.ask&&it.result,`${w}: needs a question and a result`);
    if(it.kind!=='tug'){const a=measure(F.run(it.kind,it.a),it.what),b=measure(F.run(it.kind,it.b),it.what),gap=Math.abs(a-b)/Math.max(a,b);
      if(it.key==='same')ok(gap<1e-9,`${w}: "about the same" but they differ by ${(gap*100).toFixed(1)}%`);
      else ok(gap>=0.15,`${w}: the winner only wins by ${(gap*100).toFixed(1)}%, too close to call`)}
    else{const n=F.tug(it.a).net;ok(it.key==='still'?n===0:Math.abs(n)>=1,`${w}: tug net force ${n}`)}});
}

/* ---------- The facts we keep true ---------- */
console.log('Facts');
const S=Object.keys(F.SURF),B=F.OPTIONS.books;
for(const surf of S)for(const books of B){
  const light=F.ramp({books,surf,bricks:0}),heavy=F.ramp({books,surf,bricks:3});
  ok(Math.abs(light.d-heavy.d)<1e-9&&Math.abs(light.tRamp-heavy.tRamp)<1e-9,`mass changed a ramp run (${books} books, ${surf})`);
  ok(Math.abs(light.v-Math.sqrt(2*F.G*books*F.BOOK))<1e-9,`speed at the bottom isn't √(2gh) (${books} books)`);
  if(books>1){const lower=F.ramp({books:books-1,surf});ok(light.d>lower.d&&light.tRamp<lower.tRamp,`a higher ramp didn't go farther and faster (${books} books, ${surf})`)}}
for(const books of B)for(let i=1;i<S.length;i++){const smooth=F.ramp({books,surf:S[i-1]}),rough=F.ramp({books,surf:S[i]});
  ok(F.SURF[S[i]].c>F.SURF[S[i-1]].c&&rough.d<smooth.d,`${S[i]} should stop sooner than ${S[i-1]} (${books} books)`)}
const P=F.OPTIONS.push;
for(const bricks of F.OPTIONS.bricks)for(let i=1;i<P.length;i++){const a=F.push({push:P[i-1],bricks}),b=F.push({push:P[i],bricks});ok(b.d>a.d,`a bigger push didn't go farther (${bricks} bricks)`)}
for(const push of P)for(let k=1;k<4;k++){const a=F.push({push,bricks:k-1}),b=F.push({push,bricks:k});ok(b.d<a.d||(!a.moved&&!b.moved),`more mass didn't go less far (${push} push)`)}
for(const push of P)for(const bricks of F.OPTIONS.bricks)for(const surf of S){const r=F.push({push,bricks,surf}),fr=F.SURF[surf].c*r.m*F.G;
  ok(r.moved===(F.PUSH[push].n>fr),`push ${push} with ${bricks} bricks on ${surf}: moved should mean the push beat friction`)}
ok(F.tug({left:[3],right:[1,2]}).d===0&&!F.tug({left:[2,3],right:[5]}).moved,'balanced forces moved the box');
ok(F.tug({left:[1],right:[4]}).d>0&&F.tug({left:[4],right:[1]}).d<0,'unbalanced forces moved the box the wrong way');
ok(F.tug({left:[1],right:[4]}).d>F.tug({left:[1],right:[2]}).d,'a bigger net force should go farther');

/* ---------- Games ---------- */
console.log('Games');
const DEFAULT={books:1,surf:'wood',push:'small',bricks:0};
for(const L of F.LEVELS){ok(F.GAMES[L.game],`level ${L.n}: unknown game ${L.game}`);
  for(const ch of L.play){const w=`level ${L.n} challenge ${ch.id}`,kind=F.gameKind(ch),sols=F.solutions(ch);
    ok(kind===F.GAMES[L.game].kind,`${w}: its settings don't match the ${L.game} game`);
    ok(sols.length>0,`${w}: can't be won`);
    if(ch.controls.length===1&&ch.controls[0]!=='team')ok(sols.length===1,`${w}: has ${sols.length} right answers; one-setting challenges should have one`);
    const start=kind==='tug'?{left:ch.fixed.left,right:[]}:{...DEFAULT,...ch.fixed};
    ok(!F.inZone(ch,F.run(kind,start).d),`${w}: is already won before the child changes anything`);
    const [lo,hi]=ch.zone;ok(lo<hi&&(kind==='tug'?lo>=-5&&hi<=5:lo>=0&&hi<=F.FLOOR),`${w}: the zone ${lo}–${hi} isn't on the floor`);
    console.log(`  ${ch.id}: ${sols.length} way${sols.length>1?'s':''} to win, e.g. ${JSON.stringify(sols[0])}`)}}

console.log(fails?`\n${fails} of ${checks} checks failed.`:`\nAll ${checks} checks passed.`);
process.exit(fails?1:0);
