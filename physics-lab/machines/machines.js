/* ⚙️ Simple Machines: the models, the levels, the experiments and the Lift It! rounds.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.Machines) and in Node
   (require('./machines.js')): physics-lab/tests/machinekeys.js checks every answer key against these models and solves every round.

   The models (simple, but true to the physics we teach). Forces are counted in blocks: "a pull of 3 blocks" is as hard as holding up
   3 blocks. Every machine lifts its load 1 metre, and Newt always pulls a rope, so any two machines can be compared.
   Each machine has one number, k: how many metres of rope Newt pulls for each metre the load goes up. The pull it needs is load ÷ k.
   So pull × rope is always load × height: a machine swaps force for distance, and never makes work free.
   - lever: a stiff board 12 m long. The load is on one end, p metres from the pivot; the rope is tied to the other end (tie 'end') or
     halfway along Newt's side (tie 'half'). k = rope's distance from the pivot ÷ load's distance from the pivot.
   - pulley: n supporting ropes (the ones that hold up the load) share its weight. k = n. Newt pulls down on the loose end.
   - ramp: 1 m high and len metres long. k = len. len 1 means no ramp: straight up, by hand.
   - wheel: a wheel and axle, the wheel k times as wide as the axle. Newt's rope is round the wheel, the load's is round the axle.
   The boards, ropes and pulleys weigh nothing and nothing rubs. With real machines, rubbing costs a little extra.
   Skill IDs: phys.machines (level 1), phys.lever (2), phys.pulley (3), phys.trade (4). */
(function(root){
const BOARD=12,EPS=1e-9;

/* ---------- The machines ---------- */
const ratio={lever:s=>(BOARD-s.p)*(s.tie==='half'?.5:1)/s.p,pulley:s=>s.n,ramp:s=>s.len,wheel:s=>s.k};
/* s: {load, pull (the hardest Newt can pull; left out: as hard as it takes), and p + tie | n | len | k} */
function lift(kind,s){const k=ratio[kind](s),need=s.load/k,ok=s.pull==null||need<=s.pull+EPS,end=ok?1+.5*k:1.2;
  return{kind,load:s.load,k,need,rope:k,work:need*k,limit:s.pull==null?null:s.pull,ok,end,
    /* u: how far up the load is (0–1). When the pull is too weak it only trembles. */
    at:t=>{const x=Math.min(1,t/end);return{u:ok?x*x*(3-2*x):x<1?.02*Math.abs(Math.sin(x*14)):0}}}}

/* ---------- The six machines around the house ---------- */
const KIND={lever:{name:'lever',does:'a stiff bar that turns on a pivot'},pulley:{name:'pulley',does:'a wheel with a rope running over it'},
  ramp:{name:'ramp',does:'a slope, so you can go up or down bit by bit'},wheel:{name:'wheel and axle',does:'a wheel joined to a thinner rod, so they turn together'},
  wedge:{name:'wedge',does:'thin at one end and thick at the other, so it pushes things apart or holds them still'},
  screw:{name:'screw',does:'a ramp that winds round and round a post'}};
const THINGS={claw:{name:'Claw hammer',m:'lever',where:'pulling out a nail'},seesaw:{name:'Seesaw',m:'lever',where:'at the playground'},
  flag:{name:'Flagpole rope',m:'pulley',where:'with a little wheel at the top'},crane:{name:'Crane wheel',m:'pulley',where:'with a rope lifting the hook'},
  wramp:{name:'Wheelchair ramp',m:'ramp',where:'beside some steps'},slide:{name:'Slide',m:'ramp',where:'at the playground'},
  knob:{name:'Round doorknob',m:'wheel',where:'on a door'},steer:{name:'Steering wheel',m:'wheel',where:'in a car'},
  stop:{name:'Doorstop',m:'wedge',where:'under a door'},axe:{name:'Axe head',m:'wedge',where:'splitting a log'},
  bolt:{name:'Nut and bolt',m:'screw',where:'holding a chair together'},jar:{name:'Jar lid',m:'screw',where:'on a jar of jam'}};
const an=w=>(/^[aeiou]/i.test(w)?'an ':'a ')+w;
const whyThing=id=>`${THINGS[id].name}: it’s ${an(KIND[THINGS[id].m].name)}, ${KIND[THINGS[id].m].does}`;
/* s: {things: [ids]} */
function spot(s){return{kind:'spot',m:s.things.map(id=>THINGS[id].m),end:1.4,at:t=>({u:Math.min(1,t/1.4)})}}

const MODEL={spot,lever:s=>lift('lever',s),pulley:s=>lift('pulley',s),ramp:s=>lift('ramp',s),wheel:s=>lift('wheel',s)};
/* A setup can name its own machine (kind), so one experiment can compare two different ones. */
const run=(kind,s)=>MODEL[s.kind||kind](s);

/* ---------- Words ---------- */
const FR=[[.5,'½'],[1/3,'⅓'],[2/3,'⅔'],[.25,'¼'],[.75,'¾'],[.2,'⅕'],[.4,'⅖'],[.6,'⅗'],[.8,'⅘']];
function num(x){const w=Math.floor(x+1e-6),f=x-w;if(f<1e-3)return String(w);const h=FR.find(([v])=>Math.abs(v-f)<1e-3);return h?(w||'')+h[1]:x.toFixed(1)}
/* The same words for the voice, which can't be trusted with ½ and friends: "1⅕ blocks" → "1 and a fifth blocks". */
const SAY={'½':'a half','⅓':'a third','⅔':'two thirds','¼':'a quarter','¾':'three quarters','⅕':'a fifth','⅖':'two fifths','⅗':'three fifths','⅘':'four fifths'};
const spoken=t=>t.replace(/(\d*)([½⅓⅔¼¾⅕⅖⅗⅘])/g,(_,w,f)=>(w?w+' and ':'')+SAY[f]);
const blocks=x=>`${num(x)} block${Math.abs(x-1)<1e-3?'':'s'}`,metres=x=>`${num(x)} metre${x>1+1e-3?'s':''}`;
function describe(kind,s){kind=s.kind||kind;
  if(kind==='lever')return`a lever with its pivot ${metres(s.p)} from the load${s.tie==='half'?', and the rope tied halfway along':''}`;
  if(kind==='pulley')return s.n===1?'one pulley at the top, with 1 supporting rope':`pulleys with ${s.n} supporting ropes`;
  if(kind==='ramp')return s.len===1?'lifting straight up':`a ramp ${metres(s.len)} long`;
  return s.k===1?'a wheel only as wide as its axle':`a wheel ${s.k} times as wide as its axle`}

/* ---------- Experiments: what they show, and the choices ----------
   what: 'force' (which needs a weaker pull), 'dist' (which needs more rope), 'work' (which takes less work in all),
         'lifts' (one picture: does it go up?), 'metres' (one picture: how much rope?), or for spot, the machine to look for. */
function outcome(it){
  if(it.kind==='spot'){const hit=it.a.things.filter(id=>THINGS[id].m===it.what);return hit.length===1?hit[0]:'unclear'}
  const A=run(it.kind,it.a);if(it.what==='lifts')return A.ok?'up':'stay';if(it.what==='metres')return num(A.rope);
  const B=run(it.kind,it.b),q={force:['need','low'],dist:['rope','high'],work:['work','low']}[it.what],d=A[q[0]]-B[q[0]];
  return Math.abs(d)<1e-6?'same':(d<0)===(q[1]==='low')?'a':'b'}
function choices(it){
  if(it.kind==='spot')return it.a.things.map(id=>({id,label:THINGS[id].name}));
  if(it.what==='lifts')return[{id:'up',label:'The load goes up'},{id:'stay',label:'The load stays down'},{id:'drop',label:'The rope snaps'}];
  if(it.what==='metres')return it.nums.map(n=>({id:num(n),label:metres(n)}));
  const w={force:['A needs a weaker pull','B needs a weaker pull','They need the same pull'],dist:['A needs more rope','B needs more rope','They need the same rope'],
    work:['A takes less work','B takes less work','The same work']}[it.what];
  return['a','b','same'].map((id,i)=>({id,label:w[i]}))}

/* ---------- Levels ----------
   practice: 5 experiments. Each: kind, what, a (and b for two pictures), ask, key (checked by the test), result: what Professor Newt
   says after the test, why: {q, opts, a (index of the right one)}. play: the Lift It! rounds (see below). */
const LEVELS=[
{n:1,icon:'🏠',name:'Six simple machines',sub:'Find them all around the house',skill:'phys.machines',ages:'8–9',game:'lift',
 learn:['six','slopes','turning','spot'],
 practice:[
  {kind:'spot',what:'lever',a:{things:['flag','claw','stop']},key:'claw',ask:'A flagpole rope, a claw hammer pulling out a nail, and a doorstop. Which one is a lever?',
   result:'The claw hammer is a lever. The flagpole has a pulley, and the doorstop is a wedge.',why:{q:'What makes the hammer a lever?',opts:['It’s a stiff bar that turns on a pivot, the spot where its head rests','It’s made of metal','It has a wheel with a rope running over it'],a:0}},
  {kind:'ramp',what:'force',a:{len:1,load:6},b:{len:3,load:6},key:'b',ask:'Two loads, 6 blocks each, both go up 1 metre. Way A lifts one straight up. Way B pulls one up a ramp 3 metres long. Which needs a weaker pull?',
   result:'The ramp needed a much weaker pull, but Newt had to pull 3 metres of rope, not 1.',why:{q:'Why was the pull weaker on the ramp?',opts:['The ramp held up part of the weight, and the load went up bit by bit over a longer way','The load got lighter on the ramp','The ramp was not as high'],a:0}},
  {kind:'spot',what:'wedge',a:{things:['axe','knob','seesaw']},key:'axe',ask:'An axe head, a round doorknob and a seesaw. Which one is a wedge?',
   result:'The axe head is a wedge. The doorknob is a wheel and axle, and the seesaw is a lever.',why:{q:'How does the axe head split a log?',opts:['Its thin edge goes in first, then its thicker part pushes the wood apart','It turns round and round into the wood','It lifts the log up on a pivot'],a:0}},
  {kind:'wheel',what:'force',a:{k:2,load:8},b:{k:4,load:8},key:'b',ask:'Two wheels lift the same load. Both axles are the same. Wheel A is 2 times as wide as its axle, and Wheel B is 4 times as wide. Which needs a weaker pull?',
   result:'The bigger wheel needed a weaker pull. Newt pulled 4 metres of rope to lift the load 1 metre.',why:{q:'Why did the big wheel need a weaker pull?',opts:['The rope goes a longer way round a big wheel, so each metre of rope needs less pull','Big wheels are heavier, so they pull by themselves','The load was lighter on Wheel B'],a:0}},
  {kind:'spot',what:'screw',a:{things:['slide','crane','bolt']},key:'bolt',ask:'A slide, a crane wheel with a rope round it, and a nut and bolt. Which one hides a ramp that winds round and round a post?',
   result:'The bolt is a screw. The slide is a plain ramp, and the crane wheel is a pulley.',why:{q:'You turn a bolt round many times and it goes in only a little way. What do you get for all that turning?',opts:['A strong squeeze: lots of turning is swapped for a big force','Nothing: it’s just slow','The bolt gets longer'],a:0}}],
 play:[
  {id:'m1a',thing:'a box of books',load:6,pull:3,sets:{ramp:[1,2,3]},start:{kind:'ramp',v:1}},
  {id:'m1b',thing:'a big drum',load:12,pull:3,sets:{ramp:[2,3,4,6]},start:{kind:'ramp',v:2}},
  {id:'m1c',thing:'a bucket of stones',load:12,pull:4,sets:{wheel:[2,3,4]},start:{kind:'wheel',v:2}},
  {id:'m1d',thing:'a sack of sand',load:12,pull:3,sets:{ramp:[2,3,6],wheel:[2,3,4]},start:{kind:'ramp',v:3}}]},
{n:2,icon:'⚖️',name:'Levers',sub:'Move the pivot, change the pull',skill:'phys.lever',ages:'8–10',game:'lift',
 learn:['pivot','tie','leverwork'],
 practice:[
  {kind:'lever',what:'force',a:{p:6,load:6},b:{p:3,load:6},key:'b',ask:'Two levers, the same load. Lever A’s pivot is in the middle. Lever B’s pivot is closer to the load. Which needs a weaker pull?',
   result:'With the pivot closer to the load, Newt needed a pull of only 2 blocks, not 6. But he pulled more rope.',why:{q:'Why was Lever B easier to pull?',opts:['Newt’s side was longer than the load’s side, so a weak pull could lift a heavy load','Lever B’s load was lighter','Lever B’s board was shorter'],a:0}},
  {kind:'lever',what:'lifts',a:{p:6,load:6,pull:4},key:'stay',ask:'The pivot is in the middle, and the load weighs 6 blocks. Newt pulls as hard as he can, which is 4 blocks. What will happen?',
   result:'The load stayed down. With the pivot in the middle, Newt needs a pull of 6 blocks.',why:{q:'Why wasn’t 4 blocks enough?',opts:['Both sides are the same length, so the pull has to be as big as the load','Levers only lift light things','He pulled down, and he should have pulled up'],a:0}},
  {kind:'lever',what:'lifts',a:{p:3,load:6,pull:4},key:'up',ask:'The same load of 6 blocks, and the same pull of 4 blocks. Now the pivot is only 3 metres from the load. What will happen?',
   result:'Up it went! Now it needs a pull of only 2 blocks, and Newt can pull with 4.',why:{q:'The load and Newt were the same as before. What changed?',opts:['Newt’s side is now 3 times as long as the load’s side, so he needs only a third of the pull','Newt got stronger','The load lost some of its weight'],a:0}},
  {kind:'lever',what:'force',a:{p:4,load:6},b:{p:4,load:6,tie:'half'},key:'a',ask:'Two levers, with the same load and the pivot in the same place. Newt ties rope A to the far end of the board, and rope B only halfway along his side. Which needs a weaker pull?',
   result:'Pulling at the far end needed a weaker pull: 3 blocks, not 6.',why:{q:'Where should you pull a lever to use the weakest pull?',opts:['As far from the pivot as you can','As close to the pivot as you can','It makes no difference'],a:0}},
  {kind:'lever',what:'force',a:{p:6,load:6},b:{p:8,load:6},key:'a',ask:'Two levers, the same load. Lever A’s pivot is in the middle. Lever B’s pivot is closer to Newt and farther from the load. Which needs a weaker pull?',
   result:'Lever A did. Lever B needed a pull of 12 blocks, twice the weight of the load!',why:{q:'Why was Lever B so hard to pull?',opts:['Newt’s side was shorter than the load’s side','The pivot was too tall','Longer boards are always harder to pull'],a:0}}],
 play:[
  {id:'m2a',thing:'a treasure chest',load:6,pull:3,sets:{lever:[2,3,4,6]},start:{kind:'lever',v:6}},
  {id:'m2b',thing:'a giant pumpkin',load:9,pull:3,sets:{lever:[2,3,4,6]},start:{kind:'lever',v:4}},
  {id:'m2c',thing:'a sleepy pony',load:10,pull:2,sets:{lever:[2,3,4,6]},start:{kind:'lever',v:3}},
  {id:'m2d',thing:'a stone statue',load:10,pull:4,tie:true,sets:{lever:[2,3,4,6]},start:{kind:'lever',v:6,tie:'half'}}]},
{n:3,icon:'🏗️',name:'Pulleys',sub:'More supporting ropes, less pull',skill:'phys.pulley',ages:'9–10',game:'lift',
 learn:['one','more','pulleywork'],
 practice:[
  {kind:'pulley',what:'force',a:{kind:'ramp',len:1,load:4},b:{n:1,load:4},key:'same',ask:'Way A: Newt lifts 4 blocks straight up by hand. Way B: he uses one pulley, fixed at the top. Which needs a weaker pull?',
   result:'One pulley at the top only changes the direction: Newt pulls down, and the load goes up.',why:{q:'Why didn’t one pulley at the top make the pull weaker?',opts:['Only one rope holds up the load, so that rope carries all the weight','The pulley was too small','Pulleys only work with heavy loads'],a:0}},
  {kind:'pulley',what:'force',a:{n:1,load:6},b:{n:2,load:6},key:'b',ask:'Both loads weigh 6 blocks. In A, 1 rope holds up the load. In B, 2 ropes hold it up. Which needs a weaker pull?',
   result:'With 2 supporting ropes, Newt needed a pull of 3 blocks, half as much. But he pulled twice as much rope.',why:{q:'Why did 2 supporting ropes halve the pull?',opts:['The 2 ropes share the weight, so each holds only half of it','The load got lighter as it went up','Two ropes are thicker than one'],a:0}},
  {kind:'pulley',what:'dist',a:{n:2,load:8},b:{n:4,load:8},key:'b',ask:'Both loads weigh 8 blocks and go up 1 metre. A has 2 supporting ropes, and B has 4. For which one does Newt have to pull more rope?',
   result:'B needed 4 metres of rope, and A only 2.',why:{q:'Why does B need so much rope?',opts:['Each of the 4 ropes has to get 1 metre shorter, and that makes 4 metres','The load goes higher in B','A weaker pull makes the rope stretch'],a:0}},
  {kind:'pulley',what:'lifts',a:{n:2,load:8,pull:3},key:'stay',ask:'2 ropes hold up a load of 8 blocks. The hardest Newt can pull is 3 blocks. What will happen?',
   result:'It stayed down. 8 blocks shared by 2 ropes is 4 blocks each, and Newt can only pull 3.',why:{q:'What could Newt change to lift it?',opts:['Use 4 supporting ropes, so each one holds only 2 blocks','Use 1 supporting rope, so there’s less rope to pull','Pull more slowly'],a:0}},
  {kind:'pulley',what:'force',a:{n:3,load:6},b:{n:2,load:4},key:'same',ask:'A: 3 ropes hold up 6 blocks. B: 2 ropes hold up 4 blocks. Which needs a weaker pull?',
   result:'6 shared by 3 is 2, and 4 shared by 2 is 2.',why:{q:'How can you work out the pull before you test?',opts:['Share the load equally between the supporting ropes','Count the pulleys and add the load','The heavier load always needs a harder pull'],a:0}}],
 play:[
  {id:'m3a',thing:'an old piano',load:6,pull:3,sets:{pulley:[1,2,3,4]},start:{kind:'pulley',v:1}},
  {id:'m3b',thing:'a ship’s anchor',load:8,pull:2,sets:{pulley:[1,2,3,4]},start:{kind:'pulley',v:2}},
  {id:'m3c',thing:'a crate of melons',load:9,pull:3,sets:{pulley:[1,2,3,4]},start:{kind:'pulley',v:1}},
  {id:'m3d',thing:'a robot elephant',load:10,pull:4,sets:{pulley:[1,2,3,4]},start:{kind:'pulley',v:2}}]},
{n:4,icon:'🔁',name:'The trade',sub:'Less force always costs more distance',skill:'phys.trade',ages:'10–11',game:'lift',
 learn:['swap','work','other','tradework'],
 practice:[
  {kind:'lever',what:'dist',a:{p:6,load:6},b:{p:3,load:6},key:'b',ask:'Two levers lift the same load up 1 metre. Lever A’s pivot is in the middle. Lever B’s pivot is closer to the load, so it needs a weaker pull. For which one does Newt pull more rope?',
   result:'Lever B: 3 metres of rope, not 1. The weaker pull had to go a longer way.',why:{q:'What did Lever B swap?',opts:['A third of the pull for 3 times the distance','A third of the pull for a third of the distance','A weaker pull for nothing at all'],a:0}},
  {kind:'pulley',what:'metres',nums:[1,2,4],a:{n:4,load:8},key:'4',ask:'This load weighs 8 blocks, but Newt needs a pull of only 2 blocks. How much rope must he pull to lift it 1 metre?',
   result:'He pulled with a quarter of the weight, so he had to pull 4 times as far.',why:{q:'How could you know that without counting the ropes?',opts:['2 blocks is a quarter of 8, so the distance has to be 4 times as long','You always pull 4 metres of rope','A weaker pull always means less rope'],a:0}},
  {kind:'pulley',what:'work',a:{n:1,load:4},b:{n:4,load:4},key:'same',ask:'Work is the pull times the distance. Both loads weigh 4 blocks and go up 1 metre. A has 1 supporting rope, and B has 4. Which takes less work?',
   result:'A was 4 blocks for 1 metre, and B was 1 block for 4 metres. Both make 4 squares.',why:{q:'If the work is the same, why use 4 ropes?',opts:['The pull is weaker, so you can lift things you couldn’t lift by hand','It’s quicker, because there’s less rope to pull','The load weighs less, so there’s less to do'],a:0}},
  {kind:'lever',what:'force',a:{p:4,load:6},b:{kind:'pulley',n:2,load:6},key:'same',ask:'A is a lever, and Newt’s side is twice as long as the load’s side. B is a pulley with 2 supporting ropes. Both lift 6 blocks. Which needs a weaker pull?',
   result:'Each one needed a pull of 3 blocks and 2 metres of rope.',why:{q:'They look so different. What do they share?',opts:['Both swap half the pull for twice the distance','Both make the load lighter','Both have a wheel inside'],a:0}},
  {kind:'pulley',what:'work',a:{n:3,load:6},b:{kind:'ramp',len:1,load:4},key:'b',ask:'A lifts 6 blocks with 3 supporting ropes. B lifts 4 blocks straight up by hand. Both go up 1 metre. Which takes less work?',
   result:'B, with no machine at all! A was 2 blocks for 3 metres, which is 6 squares. B was 4 blocks for 1 metre, which is 4 squares.',why:{q:'What decides how much work a lift takes?',opts:['How heavy the load is and how high it goes, whichever machine you use','How many ropes the machine has','How weak the pull is'],a:0}}],
 play:[
  {id:'m4a',thing:'a marble bath',load:6,pull:3,sets:{lever:[3,6],pulley:[1,3],ramp:[2,4]},start:{kind:'lever',v:6}},
  {id:'m4b',thing:'a cannon',load:8,pull:2,sets:{lever:[2,3],pulley:[3,4],ramp:[3,5]},start:{kind:'ramp',v:3}},
  {id:'m4c',thing:'a school bell',load:10,pull:4,sets:{lever:[3,4],pulley:[2,4],ramp:[2,4]},start:{kind:'pulley',v:2}},
  {id:'m4d',thing:'a baby hippo',load:9,pull:2,sets:{lever:[3,4],pulley:[3,4],ramp:[4,5,6]},start:{kind:'lever',v:4}}]}];

/* ---------- Lift It! ----------
   A round: {id, thing, load, pull: the hardest Newt can pull, sets: {machine: [settings the child can choose]}, tie: the rope's place on
   the lever can be chosen too, start: {kind, v, tie}}. A choice is {kind, v, tie}, like start.
   Stars: 1 for lifting it, 1 for lifting it within 2 tries, and an extra 1 for the least rope pulled (which can be tried for as often as you like). */
const KEY={lever:'p',pulley:'n',ramp:'len',wheel:'k'};
const setup=(ch,c)=>({kind:c.kind,load:ch.load,pull:ch.pull,[KEY[c.kind]]:c.v,...(c.kind==='lever'&&c.tie==='half'?{tie:'half'}:{})});
const tryIt=(ch,c)=>run(c.kind,setup(ch,c));
const all=ch=>Object.entries(ch.sets).flatMap(([kind,vs])=>vs.flatMap(v=>kind==='lever'&&ch.tie?[{kind,v,tie:'end'},{kind,v,tie:'half'}]:[{kind,v}]));
const wins=ch=>all(ch).filter(c=>tryIt(ch,c).ok);
const best=ch=>wins(ch).sort((a,b)=>tryIt(ch,a).rope-tryIt(ch,b).rope)[0];
const least=(ch,c)=>{const m=tryIt(ch,c);return m.ok&&m.rope<=tryIt(ch,best(ch)).rope+EPS};
const stars=(tries,isLeast)=>1+(tries<=2?1:0)+(isLeast?1:0);
const same=(a,b)=>a.kind===b.kind&&a.v===b.v&&(a.tie||'end')===(b.tie||'end');
/* The next setting Newt suggests, and his words for it. After a miss: something with a weaker pull. */
const SOFT={lever:'Move the pivot closer to the load.',pulley:'Use more supporting ropes, so each one holds less.',ramp:'Try a longer ramp.',wheel:'Try a bigger wheel.'},
  HARD={lever:'Move the pivot a little farther from the load.',pulley:'Use fewer supporting ropes.',ramp:'Try a shorter ramp.',wheel:'Try a smaller wheel.'};
function softer(ch,c){const k=x=>tryIt(ch,x).k,now=k(c);
  if(c.kind==='lever'&&c.tie==='half')return{c:{...c,tie:'end'},text:'Tie the rope at the far end of the board.'};
  if(!wins(ch).some(w=>w.kind===c.kind))return{c:wins(ch).find(w=>w.kind!==c.kind),text:'None of these settings is enough. Try a different machine.'};
  return{c:all(ch).filter(x=>x.kind===c.kind&&(x.tie||'end')===(c.tie||'end')&&k(x)>now+EPS).sort((a,b)=>k(a)-k(b))[0],text:c.kind==='ramp'&&c.v===1?'Try a ramp, so it goes up bit by bit.':SOFT[c.kind]}}
function missText(ch,c){const m=tryIt(ch,c);return`That needs a pull of ${blocks(m.need)}, and Newt’s hardest pull is ${blocks(ch.pull)}. ${softer(ch,c).text}`}
/* After a lift that used more rope than it had to. */
function moreText(ch,c){const m=tryIt(ch,c),b=best(ch),tip=ch.tie?'Try the pivot or the rope in another place.':b.kind===c.kind?HARD[c.kind]:'A different machine can do it with less rope.';
  return`Newt pulled ${metres(m.rope)} of rope with a pull of ${blocks(m.need)}, and a harder pull needs less rope. ${tip}`}
/* A Spark Token: two choices, one of them the best. The other is the nearest one that isn't. */
function help(ch){const b=best(ch),k=x=>tryIt(ch,x).k,o=all(ch).filter(c=>!same(c,b)&&!least(ch,c)).sort((x,y)=>Math.abs(k(x)-k(b))-Math.abs(k(y)-k(b)))[0];
  return[b,o].sort((x,y)=>k(x)-k(y)||0)}

const GAMES={lift:{name:'Lift It!',icon:'🏋️'}};
const OPTIONS={p:[3,4,6,8],tie:['end','half'],n:[1,2,3,4],len:[1,2,3,4,6],k:[2,3,4,5],thing:Object.keys(THINGS),load:[4,6,8,12]};
/* The four ways to lift 6 blocks in level 4's lessons. */
const WAYS={hand:{name:'Straight up, by hand',kind:'ramp',len:1},ramp:{name:'A ramp 6 metres long',kind:'ramp',len:6},lever:{name:'A lever, pivot 3 metres from the load',kind:'lever',p:3},pulley:{name:'A pulley with 2 supporting ropes',kind:'pulley',n:2}};

const Machines={LEVELS,GAMES,OPTIONS,WAYS,KIND,THINGS,KEY,BOARD,lift,spot,run,outcome,choices,num,spoken,blocks,metres,describe,an,whyThing,setup,tryIt,all,wins,best,least,stars,same,softer,missText,moreText,help};
if(typeof module!=='undefined'&&module.exports)module.exports=Machines;else root.Machines=Machines;
})(typeof window!=='undefined'?window:globalThis);
