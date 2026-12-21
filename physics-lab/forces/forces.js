/* 🛝 Ramps & Forces: the models, the levels, the experiments and the Ramp Rally challenges.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.Forces) and in Node
   (require('./forces.js')): physics-lab/tests/forceskeys.js checks every answer key against these models.

   The models (simple, but true to the physics we teach):
   - ramp(s): a cart rolls down a smooth ramp of fixed length (1.2 m), then along a floor. The ramp's height is a stack of
     books (10 cm each), so a higher ramp is also a steeper one. Down the ramp: a = g·sin(angle), so speed at the bottom is
     √(2gh). On the floor, friction slows it: friction force = c·m·g, so it slows by c·g and rolls d = v²/(2cg) = h/c.
     The mass m is in the sums on purpose: it cancels, so a heavy and a light cart roll the same (the fact we teach).
   - push(s): a cart on the wooden floor is pushed for half a second with a force F (6, 12 or 18 newtons), then coasts.
     While pushed it speeds up by F/m − c·g (if the push is smaller than friction, it doesn't move); then friction stops it.
   - tug(s): two teams pull a box on a rope. The net force (right total − left total) decides which way it goes; equal
     totals (balanced forces) mean it stays still. Game rule: the box ends up net-force metres from the middle
     (a bigger difference speeds it up more, so it goes farther); we don't teach that it's exactly in proportion.
   Skill IDs: phys.push-pull (level 1), phys.friction (2), phys.mass (3), phys.balanced (4). */
(function(root){
const G=9.8,BOOK=0.1,RAMP=1.2,FLOOR=12,TPUSH=0.5,CART=2,BRICK=1,TUG=2,SAME=0.03;
const SURF={
  ice:{id:'ice',name:'Ice',icon:'🧊',c:0.025,feel:'very smooth'},
  wood:{id:'wood',name:'Wood',icon:'🪵',c:0.05,feel:'smooth'},
  carpet:{id:'carpet',name:'Carpet',icon:'🧶',c:0.125,feel:'rough'},
  grass:{id:'grass',name:'Grass',icon:'🌱',c:0.25,feel:'very rough'}};
const PUSH={small:{id:'small',name:'Small push',n:6},medium:{id:'medium',name:'Medium push',n:12},big:{id:'big',name:'Big push',n:18}};
const r2=x=>Math.round(x*100)/100;

/* s: {books 1–6, surf, bricks 0–3, start (1 = top of the ramp, 0.5 = halfway up)} */
function ramp(s){const start=s.start==null?1:s.start,m=CART+BRICK*(s.bricks||0);
  const sin=s.books*BOOK/RAMP,L=RAMP*start,h=L*sin;
  const aRamp=(m*G*sin)/m;                        /* gravity's pull along the slope ÷ mass */
  const tRamp=Math.sqrt(2*L/aRamp),v=aRamp*tRamp; /* v = √(2gh) */
  const dec=(SURF[s.surf].c*m*G)/m;               /* friction force ÷ mass */
  const tFloor=v/dec,d=v*v/(2*dec);
  function at(t){if(t<tRamp)return{on:'ramp',s:L-0.5*aRamp*t*t,v:aRamp*t};
    const u=Math.min(t-tRamp,tFloor);return{on:'floor',x:v*u-0.5*dec*u*u,v:Math.max(0,v-dec*u)}}
  return{kind:'ramp',m,h,L,sin,start,tRamp,v,tFloor,d,end:tRamp+tFloor,at,moved:true}}

/* s: {push: small|medium|big, bricks 0–3, surf (wood)} */
function push(s){const m=CART+BRICK*(s.bricks||0),F=PUSH[s.push].n,surf=s.surf||'wood';
  const dec=(SURF[surf].c*m*G)/m,a=F/m-dec;
  if(a<=0)return{kind:'push',m,F,a:0,v:0,d:0,end:TPUSH,moved:false,at:()=>({x:0,v:0,pushing:true})};
  const v=a*TPUSH,x1=0.5*a*TPUSH*TPUSH,tCoast=v/dec,d=x1+v*v/(2*dec);
  function at(t){if(t<TPUSH)return{x:0.5*a*t*t,v:a*t,pushing:true};const u=Math.min(t-TPUSH,tCoast);return{x:x1+v*u-0.5*dec*u*u,v:Math.max(0,v-dec*u),pushing:false}}
  return{kind:'push',m,F,a,v,d,end:TPUSH+tCoast,moved:true,at}}

/* s: {left:[pulls], right:[pulls]} in newtons */
function tug(s){const L=s.left.reduce((a,b)=>a+b,0),R=s.right.reduce((a,b)=>a+b,0),net=R-L,x=Math.max(-5,Math.min(5,net));
  return{kind:'tug',L,R,net,d:x,end:TUG,moved:net!==0,at:t=>({x:x*Math.min(1,t/TUG)**2})}}

const MODEL={ramp,push,tug};
const run=(kind,s)=>MODEL[kind](s);

/* What an experiment shows. Compare questions: 'a', 'b' or 'same'. Tug questions: 'left', 'right' or 'still'. */
function measure(r,what){return what==='first'?-r.tRamp:what==='fast'?r.v:what==='near'?-r.d:r.d}
function outcome(item){
  if(item.kind==='tug'){const n=tug(item.a).net;return n>0?'right':n<0?'left':'still'}
  const A=measure(run(item.kind,item.a),item.what),B=measure(run(item.kind,item.b),item.what);
  if(Math.abs(A-B)<=SAME*Math.max(Math.abs(A),Math.abs(B)))return'same';return A>B?'a':'b'}
const CHOICES={far:['Cart A goes farther','Cart B goes farther','About the same'],near:['Cart A stops sooner','Cart B stops sooner','About the same'],
  first:['Cart A gets there first','Cart B gets there first','About the same time'],fast:['Cart A is faster','Cart B is faster','About the same speed']};
function choices(item){if(item.kind==='tug')return[{id:'left',label:'⬅️ Moves left'},{id:'still',label:'⏸️ Stays still'},{id:'right',label:'Moves right ➡️'}];
  const c=CHOICES[item.what];return[{id:'a',label:c[0]},{id:'b',label:c[1]},{id:'same',label:c[2]}]}

/* ---------- Levels ----------
   practice: 5 experiments. Each: kind, what (far | near | first | fast; tug has none), a, b (tug: a only), ask, key (checked by the test),
   result: what Professor Newt says after the test, why: {q, opts, a (index of the right one)}.
   play: challenges for the level's game. controls: which settings the child chooses; fixed: the rest; zone: [from, to] metres. */
const LEVELS=[
{n:1,icon:'⬇️',name:'Gravity and ramps',sub:'Higher ramps, faster carts',skill:'phys.push-pull',ages:'8–9',game:'ramp',
 learn:['forces','gravity','fair'],
 practice:[
  {kind:'ramp',what:'far',a:{books:2,surf:'wood'},b:{books:5,surf:'wood'},key:'b',ask:'Cart A rolls down a ramp 2 books high. Cart B rolls down a ramp 5 books high. Same floor. Which cart rolls farther?',
   result:'The cart on the higher ramp went farther.',why:{q:'Why did the cart on the higher ramp roll farther?',opts:['The higher ramp is steeper, so gravity sped the cart up more','The higher cart was heavier','The higher ramp had less friction'],a:0}},
  {kind:'ramp',what:'first',a:{books:6,surf:'wood'},b:{books:2,surf:'wood'},key:'a',ask:'Both ramps are the same length. Cart A’s ramp is 6 books high and Cart B’s is 2 books high. Which cart gets to the bottom of its ramp first?',
   result:'The cart on the steeper ramp got to the bottom first.',why:{q:'Why was the cart on the steep ramp quicker?',opts:['A steep ramp lets gravity pull the cart along it harder','Steep ramps are shorter','Gravity only works on steep ramps'],a:0}},
  {kind:'ramp',what:'fast',a:{books:1,surf:'carpet'},b:{books:4,surf:'carpet'},key:'b',ask:'Which cart is going faster when it reaches the bottom of its ramp: Cart A from 1 book high, or Cart B from 4 books high?',
   result:'Cart B, from the higher ramp, was faster at the bottom.',why:{q:'What pulled the carts down the ramps?',opts:['Gravity, pulling them down toward the Earth','The floor, pulling them along','Nothing: carts move on their own'],a:0}},
  {kind:'ramp',what:'far',a:{books:4,surf:'wood'},b:{books:4,surf:'wood',start:0.5},key:'a',ask:'Same ramp, 4 books high. Cart A starts at the top. Cart B starts halfway up. Which cart rolls farther?',
   result:'Cart A, which started higher up, rolled farther.',why:{q:'Why did starting at the top make a difference?',opts:['Starting higher gives gravity more height to speed the cart up','Cart A was pushed','Cart B had a heavier load'],a:0}},
  {kind:'ramp',what:'far',a:{books:3,surf:'wood'},b:{books:3,surf:'wood',bricks:0},key:'same',ask:'Two carts roll down ramps 3 books high onto the same wooden floor. Everything is the same. Which rolls farther?',
   result:'They rolled the same distance, because nothing was different.',why:{q:'To find out what makes a cart roll farther, a scientist should…',opts:['change just one thing and keep everything else the same','change lots of things at once','never test the same thing twice'],a:0}}],
 play:[
  {id:'r1a',controls:['books'],fixed:{surf:'wood'},zone:[5.3,6.7]},
  {id:'r1b',controls:['books'],fixed:{surf:'wood'},zone:[9.3,10.7]},
  {id:'r1c',controls:['books'],fixed:{surf:'wood'},zone:[3.4,4.6]},
  {id:'r1d',controls:['books'],fixed:{surf:'wood'},zone:[7.3,8.7]}]},
{n:2,icon:'🧶',name:'Friction',sub:'Rough floors slow things down',skill:'phys.friction',ages:'8–9',game:'ramp',
 learn:['rub','floors','useful'],
 practice:[
  {kind:'ramp',what:'far',a:{books:3,surf:'ice'},b:{books:3,surf:'carpet'},key:'a',ask:'Two carts roll down the same ramp, 3 books high. Cart A rolls onto ice. Cart B rolls onto carpet. Which rolls farther?',
   result:'The cart on the ice went much farther.',why:{q:'Why did the cart on the ice go farther?',opts:['Ice is smooth, so there was less friction to slow it down','Ice is cold, so the cart was faster','The cart on the carpet was heavier'],a:0}},
  {kind:'ramp',what:'far',a:{books:4,surf:'grass'},b:{books:4,surf:'wood'},key:'b',ask:'Same ramp, 4 books high. Cart A rolls onto grass and Cart B onto a wooden floor. Which rolls farther?',
   result:'The cart on the wooden floor went farther.',why:{q:'What slowed the cart on the grass so quickly?',opts:['Friction: the rough grass rubbed against the wheels','Gravity pulled it backwards','The grass pulled it up'],a:0}},
  {kind:'ramp',what:'near',a:{books:5,surf:'ice'},b:{books:5,surf:'grass'},key:'b',ask:'Same ramp, 5 books high. Cart A rolls onto ice and Cart B onto grass. Which cart stops sooner, after a shorter distance?',
   result:'The cart on the grass stopped sooner.',why:{q:'Friction is a force that…',opts:['pushes against things that are moving or sliding','makes things speed up','only happens on ice'],a:0}},
  {kind:'ramp',what:'far',a:{books:2,surf:'ice'},b:{books:6,surf:'grass'},key:'a',ask:'Cart A rolls down a low ramp, 2 books high, onto very slippery ice. Cart B rolls down a high ramp, 6 books high, onto rough grass. Which rolls farther?',
   result:'Cart A went farther, even from a lower ramp.',why:{q:'Why did the cart from the lower ramp win?',opts:['The ice had so little friction that the cart kept rolling','Low ramps are always better','The grass was uphill'],a:0}},
  {kind:'ramp',what:'far',a:{books:2,surf:'wood'},b:{books:5,surf:'carpet'},key:'same',ask:'Cart A: 2 books high onto wood. Cart B: 5 books high onto carpet. Which rolls farther?',
   result:'They rolled the same distance! Cart B was faster, but the carpet slowed it down more.',why:{q:'Two things were different. What happened?',opts:['The higher ramp sped B up more, but the rough carpet slowed it more','Nothing was different','Carpet and wood have the same friction'],a:0}}],
 play:[
  {id:'r2a',controls:['books','surf'],fixed:{},zone:[0.5,0.9]},
  {id:'r2b',controls:['books','surf'],fixed:{},zone:[3.6,4.4]},
  {id:'r2c',controls:['books','surf'],fixed:{},zone:[2.2,2.6]},
  {id:'r2d',controls:['books','surf'],fixed:{},zone:[1.1,1.3]}]},
{n:3,icon:'🧱',name:'Forces and mass',sub:'Heavier things need bigger pushes',skill:'phys.mass',ages:'10–11',game:'push',
 learn:['push','mass','heavyramp'],
 practice:[
  {kind:'push',what:'far',a:{push:'small',bricks:1},b:{push:'big',bricks:1},key:'b',ask:'Two carts, each with 1 brick. Cart A gets a small push (6 N). Cart B gets a big push (18 N). Which rolls farther?',
   result:'The big push sent Cart B much farther.',why:{q:'Why did the big push work better?',opts:['A bigger force speeds a thing up more','Big pushes make carts lighter','Small pushes have more friction'],a:0}},
  {kind:'push',what:'far',a:{push:'medium',bricks:0},b:{push:'medium',bricks:2},key:'a',ask:'Both carts get the same medium push (12 N). Cart A is empty. Cart B carries 2 bricks. Which rolls farther?',
   result:'The empty cart went much farther.',why:{q:'Why did the cart with bricks go less far?',opts:['It has more mass, so the same push speeds it up less','Bricks make the floor rougher','The bricks pushed backwards'],a:0}},
  {kind:'ramp',what:'far',a:{books:4,surf:'wood',bricks:0},b:{books:4,surf:'wood',bricks:3},key:'same',ask:'Same ramp, 4 books high, same floor. Cart A is empty. Cart B carries 3 bricks. Which rolls farther?',
   result:'They rolled about the same distance.',why:{q:'Gravity pulls harder on the heavy cart. So why didn’t it win?',opts:['It has more mass to speed up, and the bigger pull is just enough for the bigger mass, so both speed up the same','Gravity doesn’t pull on bricks','The light cart was pushed'],a:0}},
  {kind:'ramp',what:'first',a:{books:5,surf:'wood',bricks:3},b:{books:5,surf:'wood',bricks:0},key:'same',ask:'Two carts start together at the top of the same ramp. Cart A has 3 bricks, Cart B is empty. Which reaches the bottom first?',
   result:'They got there at the same time.',why:{q:'Do heavy things fall or roll faster than light things?',opts:['No: without much air or friction in the way, they speed up the same','Yes: heavy things are always faster','Yes: light things are always faster'],a:0}},
  {kind:'push',what:'far',a:{push:'medium',bricks:3},b:{push:'small',bricks:0},key:'b',ask:'Cart A has 3 bricks and gets a medium push (12 N). Cart B is empty and gets a small push (6 N). Which rolls farther?',
   result:'Cart B, the empty one with the small push, went farther.',why:{q:'Why did the small push win?',opts:['Cart B had so little mass that even a small push sped it up more','Small pushes are always better','Cart A’s push was smaller'],a:0}}],
 play:[
  {id:'p3a',controls:['push','bricks'],fixed:{surf:'wood'},zone:[3.2,4.0]},
  {id:'p3b',controls:['push','bricks'],fixed:{surf:'wood'},zone:[2.5,3.2]},
  {id:'p3c',controls:['push','bricks'],fixed:{surf:'wood'},zone:[7.8,9.0]},
  {id:'p3d',controls:['push','bricks'],fixed:{surf:'wood'},zone:[4.2,5.0]}]},
{n:4,icon:'⚖️',name:'Balanced forces',sub:'Tug of war: which way will it move?',skill:'phys.balanced',ages:'10–11',game:'tug',
 learn:['add','balanced','unbalanced'],
 practice:[
  {kind:'tug',a:{left:[3],right:[3]},key:'still',ask:'The left team pulls with 3 N. The right team pulls with 3 N. What will the box do?',
   result:'The box stayed still: 3 N against 3 N.',why:{q:'When two forces are the same size and pull opposite ways, they are…',opts:['balanced, so nothing changes','unbalanced, so the box speeds up','added together'],a:0}},
  {kind:'tug',a:{left:[2,2],right:[3]},key:'left',ask:'On the left, two pullers pull 2 N each. On the right, one puller pulls 3 N. What will the box do?',
   result:'The box moved left: 2 + 2 = 4 N beat 3 N.',why:{q:'Why did the left team win?',opts:['Their pulls add up: 2 + 2 = 4 N, which is more than 3 N','They had more people, and people count more than pulls','The left side is downhill'],a:0}},
  {kind:'tug',a:{left:[1,2],right:[4]},key:'right',ask:'Left: 1 N and 2 N. Right: one strong puller with 4 N. What will the box do?',
   result:'The box moved right: 4 N beat 1 + 2 = 3 N.',why:{q:'The forces were 3 N left and 4 N right. They are…',opts:['unbalanced, so the box speeds up toward the bigger force','balanced, so the box stays still','balanced, because both sides pulled'],a:0}},
  {kind:'tug',a:{left:[2,3],right:[1,4]},key:'still',ask:'Left: 2 N and 3 N. Right: 1 N and 4 N. What will the box do?',
   result:'It stayed still: 5 N each way.',why:{q:'Everyone pulled hard, but the box didn’t move. Why?',opts:['Both sides added up to 5 N, so the forces were balanced','Nobody was really pulling','The box was too heavy to move at all'],a:0}},
  {kind:'tug',a:{left:[4,1],right:[2,2]},key:'left',ask:'Left: 4 N and 1 N. Right: 2 N and 2 N. What will the box do?',
   result:'It moved left: 5 N beat 4 N, by 1 N.',why:{q:'The difference between the two sides (here 1 N) is called…',opts:['the net force: it decides which way the box speeds up','the friction','the mass'],a:0}}],
 play:[
  {id:'t4a',controls:['team'],fixed:{left:[3]},pool:[1,2,3,4],zone:[-0.3,0.3]},
  {id:'t4b',controls:['team'],fixed:{left:[2,2]},pool:[1,2,3,4],zone:[1.7,2.3]},
  {id:'t4c',controls:['team'],fixed:{left:[4,1]},pool:[1,2,3,4],zone:[-2.3,-1.7]},
  {id:'t4d',controls:['team'],fixed:{left:[3,3]},pool:[1,2,3,4],zone:[2.7,3.3]}]}];

/* ---------- Challenges ---------- */
const GAMES={ramp:{name:'Ramp Rally',icon:'🏁',kind:'ramp'},push:{name:'Cart Push',icon:'🛒',kind:'push'},tug:{name:'Tug Team',icon:'🪢',kind:'tug'}};
const OPTIONS={books:[1,2,3,4,5,6],surf:Object.keys(SURF),push:Object.keys(PUSH),bricks:[0,1,2,3]};
/* Every setting a challenge allows, as full setups. Tug: every set of helpers from the pool (each helper once, up to 3). */
function setups(ch){const kind=ch.controls[0]==='team'?'tug':ch.controls.includes('push')?'push':'ramp';
  if(kind==='tug'){const out=[],p=ch.pool;for(let mask=1;mask<1<<p.length;mask++){const r=p.filter((_,i)=>mask>>i&1);if(r.length<=3)out.push({left:ch.fixed.left,right:r})}return out}
  let out=[{...ch.fixed}];for(const c of ch.controls)out=out.flatMap(s=>OPTIONS[c].map(v=>({...s,[c]:v})));return out}
const gameKind=ch=>ch.controls[0]==='team'?'tug':ch.controls.includes('push')?'push':'ramp';
const inZone=(ch,d)=>d>=ch.zone[0]&&d<=ch.zone[1];
const solutions=ch=>setups(ch).filter(s=>inZone(ch,run(gameKind(ch),s).d));
/* Stars for a challenge: solved in 1–2 runs → 3, 3–4 runs → 2, more → 1. */
const starsFor=runs=>runs<=2?3:runs<=4?2:1;

const Forces={G,BOOK,RAMP,FLOOR,TPUSH,SURF,PUSH,OPTIONS,LEVELS,GAMES,ramp,push,tug,run,outcome,choices,setups,solutions,gameKind,inZone,starsFor,r2};
if(typeof module!=='undefined'&&module.exports)module.exports=Forces;else root.Forces=Forces;
})(typeof window!=='undefined'?window:globalThis);
