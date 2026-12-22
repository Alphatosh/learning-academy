/* 🧲 Magnets: the models, the levels, the experiments, the Junk Sort heaps and the Magnet Maze boards.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.Magnets) and in Node
   (require('./magnets.js')): physics-lab/tests/magnetkeys.js checks every answer key against these models and solves every maze.

   The models (simple, but true to the physics we teach):
   - poles(s): two bar magnets on little carts, end to end. A magnet is written as its two ends, left then right: 'NS' or 'SN'.
     The two ends that face each other decide what happens: different poles attract (together), the same poles repel (apart).
     'Fe' is a plain steel bar: either pole attracts it.
   - mystery(s): one magnet's poles are hidden. What the carts do tells you which pole is facing.
   - stick(s): a magnet comes down over some things. It picks up those made of iron, steel or nickel and nothing else.
   - pull(s): how many paper clips a magnet holds through a gap. The pull gets weaker as the gap grows. What fills the gap
     (paper, card, wood, plastic, air) makes no difference, because none of those is magnetic: only the distance counts.
     The numbers of clips are made up for the lab; we only teach "more" and "fewer".
   - compass(s): a needle is a tiny magnet that turns freely. Its N end (red) points north, however the case is turned.
     A magnet close by is stronger than the Earth's pull: the red end swings toward its S pole and away from its N pole.
   - face(s): which way someone is facing. North, east, south and west go clockwise.
   - step(mz, state, move): the Magnet Maze (see "Mazes" below). It uses the same pull() as the clips.
   Skill IDs: phys.poles (level 1), phys.magnetic (2), phys.mag-distance (3), phys.compass (4). */
(function(root){

/* ---------- Poles ---------- */
const other=p=>p==='N'?'S':'N';
function poles(s){const fa=s.a[1],fb=s.b[0],steel=s.a==='Fe'||s.b==='Fe',both=s.a==='Fe'&&s.b==='Fe';
  const does=both?'still':steel||fa!==fb?'together':'apart';
  return{kind:'poles',fa,fb,steel,does,moved:!both,end:1.4,
    /* 0 = where they started, 1 = as close (or as far) as they go. Pulling together speeds up; pushing apart slows down. */
    at:t=>{const u=Math.min(1,t/1.4);return{x:does==='together'?u*u:does==='apart'?1-(1-u)*(1-u):0}}}}
/* s: {a: 'NS'|'SN', does: 'together'|'apart'}: b's facing pole is worked out from what they do. */
function mystery(s){const b=['N','S'].map(p=>p+other(p)).filter(b=>poles({a:s.a,b}).does===s.does);
  return{...poles({a:s.a,b:b[0]}),kind:'mystery',b:b[0],answers:b.map(x=>x[0])}}

/* ---------- What is magnetic ---------- */
const MATERIAL={iron:{name:'iron',mag:true,metal:true},steel:{name:'steel',mag:true,metal:true},nickel:{name:'nickel',mag:true,metal:true},
  aluminium:{name:'aluminium',mag:false,metal:true},copper:{name:'copper',mag:false,metal:true},brass:{name:'brass',mag:false,metal:true},
  wood:{name:'wood',mag:false},plastic:{name:'plastic',mag:false},glass:{name:'glass',mag:false},rubber:{name:'rubber',mag:false},wool:{name:'wool',mag:false}};
/* Every name says what the thing is made of, so there is only one right answer. No coins (it depends on the country) and no
   stainless steel (some kinds are magnetic and some aren't). */
const ITEMS={
  nail:{name:'Iron nail',mat:'iron'},pan:{name:'Iron frying pan',mat:'iron'},shoe:{name:'Iron horseshoe',mat:'iron'},
  clip:{name:'Steel paper clip',mat:'steel'},bolt:{name:'Steel bolt',mat:'steel'},can:{name:'Steel food can',mat:'steel'},washer:{name:'Steel ring',mat:'steel'},
  coated:{name:'Steel clip in a plastic coat',mat:'steel'},nickel:{name:'Nickel bar',mat:'nickel'},
  spoon:{name:'Wooden spoon',mat:'wood'},block:{name:'Wooden block',mat:'wood'},cup:{name:'Plastic cup',mat:'plastic'},straw:{name:'Plastic straw',mat:'plastic'},
  foil:{name:'Aluminium foil',mat:'aluminium'},acan:{name:'Aluminium drink can',mat:'aluminium'},pipe:{name:'Copper pipe',mat:'copper'},wire:{name:'Copper wire',mat:'copper'},
  key:{name:'Brass key',mat:'brass'},marble:{name:'Glass marble',mat:'glass'},eraser:{name:'Rubber eraser',mat:'rubber'},sock:{name:'Wool sock',mat:'wool'}};
const magnetic=id=>MATERIAL[ITEMS[id].mat].mag;
function whyItem(id){const m=MATERIAL[ITEMS[id].mat],n=ITEMS[id].name;
  return m.mag?`${n}: ${m.name} is magnetic, so it sticks.`:m.metal?`${n}: ${m.name} is a metal, but it isn’t magnetic.`:`${n}: ${m.name} isn’t magnetic.`}
function stick(s){const up=s.items.filter(magnetic);return{kind:'stick',up,left:s.items.filter(i=>!up.includes(i)),end:2.4,at:t=>({t:Math.min(1,t/2.4)})}}

/* ---------- Pull and distance ---------- */
const MAG={small:{id:'small',name:'Small magnet',m:1050},strong:{id:'strong',name:'Strong magnet',m:3150}};
/* mm: how thick one sheet (or one step of air) is. */
const GAP={paper:{id:'paper',name:'Paper',mm:0.1,one:'sheet of paper',many:'sheets of paper'},card:{id:'card',name:'Card',mm:2,one:'sheet of thick card',many:'sheets of thick card'},
  plastic:{id:'plastic',name:'Plastic',mm:2,one:'sheet of plastic',many:'sheets of plastic'},wood:{id:'wood',name:'Wood',mm:5,one:'wooden board',many:'wooden boards'},
  air:{id:'air',name:'Air',mm:2,one:'step of air',many:'steps of air'}};
const CLIPS=24;
const force=(mag,mm)=>MAG[mag].m/((mm+10)*(mm+10));
const gapOf=s=>s.mm!=null?s.mm:GAP[s.mat].mm*s.n;
/* s: {mag, mat, n (sheets)} or {mag, mat, mm (how thick)} */
function pull(s){const gap=gapOf(s),f=force(s.mag,gap);return{kind:'pull',gap,f,clips:Math.min(CLIPS,Math.floor(f)),end:1.2,at:t=>({u:Math.min(1,t/1.2)})}}

/* ---------- Compass ---------- Angles are in degrees clockwise from north. */
const DIRS=[['N','North',0],['NE','North-east',45],['E','East',90],['SE','South-east',135],['S','South',180],['SW','South-west',225],['W','West',270],['NW','North-west',315]];
const dirName=id=>DIRS.find(d=>d[0]===id)[1],dirDeg=id=>DIRS.find(d=>d[0]===id)[2],norm=a=>((a%360)+360)%360;
const nearDir=(a,list=DIRS)=>list.reduce((b,d)=>{const e=x=>Math.abs((norm(a-x[2])+180)%360-180);return e(d)<e(b)?d:b})[0];
const apart=(a,b)=>Math.abs((norm(a-b)+180)%360-180);
const NEAR=6; /* a magnet close by pulls the needle about 6 times as hard as the Earth does */
/* s: {turn: degrees the case is turned, mag: null | {side: 'E'|'W', pole: the pole that faces the compass}} */
function compass(s){let x=0,y=1;if(s.mag){const a=dirDeg(s.mag.side)*Math.PI/180,k=(s.mag.pole==='S'?1:-1)*NEAR;x+=k*Math.sin(a);y+=k*Math.cos(a)}
  const needle=norm(Math.atan2(x,y)*180/Math.PI);
  return{kind:'compass',turn:s.turn||0,needle,end:1.8,at:t=>({u:Math.min(1,t/1.8)})}}
/* s: {turn: degrees turned (right is +) after facing north} or {rel: where the red end points, clockwise from straight ahead} */
function face(s){const h=norm(s.rel!=null?-s.rel:s.turn);return{kind:'face',h,dir:nearDir(h,DIRS.filter((_,i)=>i%2===0)),end:1.6,at:t=>({u:Math.min(1,t/1.6)})}}

const MODEL={poles,mystery,stick,pull,compass,face};
const run=(kind,s)=>MODEL[kind](s);

/* What an experiment shows, as the id of one of its choices. */
function outcome(it){const r=run(it.kind,it.a);
  if(it.kind==='poles')return r.does;
  if(it.kind==='mystery')return r.answers.length===1?r.answers[0]:'either';
  if(it.kind==='stick'){const l=it.what==='left'?r.left:r.up;return l.length===1?l[0]:'unclear'}
  if(it.kind==='pull'){const b=run('pull',it.b);return r.clips===b.clips?'same':r.clips>b.clips?'a':'b'}
  if(it.kind==='face')return r.dir;
  if(it.a.mag){const m=dirDeg(it.a.mag.side);return apart(r.needle,m)<30?'toward':apart(r.needle,m+180)<30?'away':apart(r.needle,0)<30?'north':'unclear'}
  return apart(r.needle,0)<1?'north':apart(r.needle,r.turn)<1?'turned':'south'}
function choices(it){
  if(it.kind==='poles')return[{id:'together',label:'➡️⬅️ They pull together'},{id:'apart',label:'⬅️➡️ They push apart'},{id:'still',label:'⏸️ Nothing happens'}];
  if(it.kind==='mystery')return[{id:'N',label:'It’s an N pole'},{id:'S',label:'It’s an S pole'},{id:'either',label:'It could be either'}];
  if(it.kind==='stick')return it.a.items.map(id=>({id,label:ITEMS[id].name}));
  if(it.kind==='pull')return[{id:'a',label:'Magnet A holds more clips'},{id:'b',label:'Magnet B holds more clips'},{id:'same',label:'The same number'}];
  if(it.kind==='face')return['N','E','S','W'].map(id=>({id,label:dirName(id)}));
  return it.a.mag?[{id:'toward',label:'Toward the magnet'},{id:'away',label:'Away from the magnet'},{id:'north',label:'Still north'}]
    :[{id:'north',label:'Still north'},{id:'turned',label:'It turns with the case'},{id:'south',label:'South'}]}

/* ---------- Mazes ----------
   The board is seen from above. rows: '.' floor, '#' wall (on top of the board), 'S' start, 'G' goal, 'T' thick cardboard patch,
   'F' flip pad (turns the car's magnet over), 'A'–'D' cups (compass mazes; `goal` is the right one).
   The magnet is under the board, so walls never stop it: only the ball or car on top has to go around them.
   what: 'ball' (steel: either pole pulls it) or 'car' (a magnet is glued in it, so its pole matters).
     car: the pole under the car; pole: the pole that starts facing up on the child's magnet; locked: the magnet can't be flipped.
     magnet: where the magnet starts [column, row] (default: under the ball). swap: the child may choose the small or strong magnet.
     north: which side of the board north is on ('U','R','D','L'); dir: the clue; letters: the compass shows N, E, S and W.
   Squares are 20 mm wide and the board is 3 mm thick; a thick patch is 25 mm. The ball rolls if the pull on it, from pull()'s own
   formula, is at least NEED. With the small magnet that means one square away (corners count), and never through a thick patch. */
const SQ=20,THIN=3,THICK=25,NEED=0.65;
const MOVES={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const cell=(mz,x,y)=>(mz.rows[y]||'')[x]||'#';
const inside=(mz,x,y)=>y>=0&&y<mz.rows.length&&x>=0&&x<mz.rows[0].length;
const find=(mz,c)=>{for(let y=0;y<mz.rows.length;y++){const x=mz.rows[y].indexOf(c);if(x>=0)return[x,y]}return null};
const goalAt=mz=>find(mz,mz.goal||'G');
const thick=(mz,p)=>cell(mz,p[0],p[1])==='T'?THICK:THIN;
const d2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2;
function begin(mz){const b=find(mz,'S');return{b,m:mz.magnet||b,pole:mz.pole||'N',car:mz.car||null,mag:'small'}}
/* Is the magnet's pull on the ball enough to roll it? via: the square it would roll onto. */
function holds(mz,s,via=s.b){const gap=Math.max(thick(mz,s.b),thick(mz,s.m),thick(mz,via));return force(s.mag,Math.sqrt(d2(s.b,s.m)*SQ*SQ+gap*gap))>=NEED}
const pushes=(mz,s)=>mz.what==='car'&&s.car===s.pole;
/* Let the ball roll until it settles. It rolls toward the magnet (or away, for the same poles) one open square at a time. */
function settle(mz,s0){const s={...s0},path=[],goal=goalAt(mz);let pad=false;
  for(let i=0;i<20;i++){const away=pushes(mz,s),now=d2(s.b,s.m);if(now===0)break; /* right on top: held there, or pushed straight up */
    let best=null;for(const [dx,dy] of Object.values(MOVES)){const p=[s.b[0]+dx,s.b[1]+dy];if(cell(mz,...p)==='#'||!holds(mz,s,p))continue;
      const n=d2(p,s.m);if(away?n>now&&(!best||n>best.n):n<now&&(!best||n<best.n))best={p,n}}
    if(!best)break;s.b=best.p;path.push(best.p);
    if(cell(mz,...s.b)==='F'){s.car=other(s.car);pad=true}
    if(s.b[0]===goal[0]&&s.b[1]===goal[1])break}
  return{s,path,pad}}
/* Squares from every open square to the goal, along the floor. */
function floorDist(mz){const g=goalAt(mz),D={[g]:0},q=[g];while(q.length){const p=q.shift();for(const [dx,dy] of Object.values(MOVES)){const n=[p[0]+dx,p[1]+dy];
  if(cell(mz,...n)!=='#'&&D[n]==null){D[n]=D[p]+1;q.push(n)}}}return D}
/* One move: 'U','D','L','R' slide the magnet one square; 'flip' turns it over; 'small'/'strong' swap it.
   Returns {s, path, event, slip}. event: '' | 'follow' | 'push' | 'stuck' (pushed, but a wall is in the way) | 'lost' | 'pad' | 'wrong' (a cup that isn't the goal) | 'win'.
   slip: true when it counts against the stars (the ball was left behind, pushed off by mistake, or put in the wrong cup). */
function step(mz,s0,mv){let s={...s0};const had=holds(mz,s0)&&!pushes(mz,s0);
  if(MOVES[mv]){const m=[s.m[0]+MOVES[mv][0],s.m[1]+MOVES[mv][1]];if(!inside(mz,...m))return{s:s0,path:[],event:'',slip:false};s.m=m}
  else if(mv==='flip'){if(mz.what!=='car'||mz.locked)return{s:s0,path:[],event:'',slip:false};s.pole=other(s.pole)}
  else{if(!mz.swap)return{s:s0,path:[],event:'',slip:false};s.mag=mv}
  const was=pushes(mz,s),r=settle(mz,s),c=cell(mz,...r.s.b),g=goalAt(mz);let event='',slip=false;
  if(r.s.b[0]===g[0]&&r.s.b[1]===g[1])event='win';
  else if(r.path.length&&mz.goal&&/[A-D]/.test(c)){event='wrong';slip=true}
  else if(r.pad)event='pad';
  else if(r.path.length&&was){event='push';const D=floorDist(mz);slip=mz.locked?D[r.s.b]>=D[s0.b]:true}
  else if(had&&!was&&!holds(mz,r.s)){event='lost';slip=true}
  else if(was&&holds(mz,r.s)&&d2(r.s.b,r.s.m)>0)event='stuck';
  else if(r.path.length)event='follow';
  return{s:r.s,path:r.path,event,slip}}
const stateKey=s=>[s.b,s.m,s.pole,s.car,s.mag].join('|');
const movesFor=(mz,small)=>[...Object.keys(MOVES),...(mz.what==='car'&&!mz.locked?['flip']:[]),...(mz.swap&&!small?['small','strong']:[])];
/* The shortest list of moves from a state to the goal, never through a wrong cup (null if there isn't one).
   clean: also with no slips at all. small: without ever swapping to the strong magnet. */
function solve(mz,from=begin(mz),{clean=false,small=false}={}){const seen=new Set([stateKey(from)]);let q=[{s:from,p:null,mv:null}];
  while(q.length){const nx=[];for(const n of q)for(const mv of movesFor(mz,small)){const r=step(mz,n.s,mv);if(r.event==='wrong'||(clean&&r.slip))continue;const k=stateKey(r.s);if(seen.has(k))continue;seen.add(k);
      const e={s:r.s,p:n,mv};if(r.event==='win'){const out=[];for(let x=e;x.p;x=x.p)out.unshift(x.mv);return out}nx.push(e)}q=nx}
  return null}
/* Which way a compass direction points on a turned board, as [columns, rows]. */
function onBoard(mz,dir){const a=norm({U:0,R:90,D:180,L:270}[mz.north]+dirDeg(dir))*Math.PI/180;return[Math.round(Math.sin(a)),-Math.round(Math.cos(a))]}
/* The cups that lie exactly that way from the start (there must be one). */
const cupsThatWay=(mz,dir)=>{const s=find(mz,'S'),[vx,vy]=onBoard(mz,dir);return['A','B','C','D'].filter(c=>{const p=find(mz,c);if(!p)return false;const x=p[0]-s[0],y=p[1]-s[1];return Math.sign(x)===vx&&Math.sign(y)===vy&&(!vx||!vy||Math.abs(x)===Math.abs(y))})};
/* Which way a cup lies from the start, as a direction id. */
const cupDir=(mz,c)=>(DIRS.find(d=>cupsThatWay(mz,d[0]).includes(c))||[])[0];
/* Stars: a maze counts slips, a heap in Junk Sort counts things sorted wrongly. */
const mazeStars=slips=>slips<=2?3:slips<=5?2:1;
const junkStars=wrong=>wrong===0?3:wrong===1?2:1;

/* ---------- Levels ----------
   practice: 5 experiments. Each: kind, a (and b for pull), what (stick: up | left), ask, key (checked by the test),
   result: what Professor Newt says after the test, why: {q, opts, a (index of the right one)}.
   play: the game's rounds. junk: {id, items}. maze: see "Mazes". */
const LEVELS=[
{n:1,icon:'🧲',name:'Attract and repel',sub:'N and S poles pull and push',skill:'phys.poles',ages:'8–9',game:'maze',
 learn:['poles','meet','two'],
 practice:[
  {kind:'poles',a:{a:'SN',b:'SN'},key:'together',ask:'Two magnets on carts. An N pole is facing an S pole. What will the carts do?',
   result:'N and S pulled together. We say they attract.',why:{q:'Why did they pull together?',opts:['Different poles, N and S, attract','All magnets always pull together','The carts rolled downhill'],a:0}},
  {kind:'poles',a:{a:'SN',b:'NS'},key:'apart',ask:'Now an N pole is facing another N pole. What will the carts do?',
   result:'N and N pushed each other away. We say they repel.',why:{q:'Why did they push apart?',opts:['Two poles that are the same repel','One of the magnets was broken','N poles are stronger than S poles'],a:0}},
  {kind:'poles',a:{a:'NS',b:'SN'},key:'apart',ask:'This time an S pole is facing another S pole. What will the carts do?',
   result:'S and S pushed apart, just like N and N did.',why:{q:'What is the rule for poles that are the same?',opts:['They always repel: N with N, and S with S','Only two N poles repel','They attract if they are close'],a:0}},
  {kind:'poles',a:{a:'NS',b:'NS'},key:'together',ask:'Two S poles were facing. Then Newt turned the right-hand magnet around, so its N pole faces the left one. What will the carts do now?',
   result:'Turning one magnet around changed a push into a pull.',why:{q:'Why did turning it around change what happened?',opts:['Now two different poles face each other','Turning a magnet makes it stronger','Turning a magnet switches it off'],a:0}},
  {kind:'mystery',a:{a:'SN',does:'apart'},key:'N',ask:'The right-hand magnet has no letters. Its cart gets pushed away by an N pole. Which pole is facing the N?',
   result:'The hidden pole was N, because N pushes N away.',why:{q:'How can you be sure which pole it was?',opts:['Only the same pole would be pushed away by N','A magnet with no letters is always N','S poles can’t move carts'],a:0}}],
 play:[
  {id:'m1a',what:'car',car:'S',pole:'S',rows:['S......','######.','.......','.######','......G']},
  {id:'m1b',what:'car',car:'N',pole:'N',rows:['S.#....','#.#.##.','#...#..','###.#.#','G.F.#..','#.###.#','..#....']},
  {id:'m1c',what:'car',car:'S',pole:'S',rows:['S..F...','######.','.#...#.','.###.#.','.....#F','##.#.#.','G..#...']},
  {id:'m1d',what:'car',car:'N',pole:'N',locked:true,magnet:[0,3],rows:['.......','..S..#.','.###...','.#...#.','.#.#.#.','...#..G']}]},
{n:2,icon:'🔩',name:'What is magnetic?',sub:'Iron, steel and nickel stick',skill:'phys.magnetic',ages:'8–9',game:'junk',
 learn:['what','metals','either'],
 practice:[
  {kind:'stick',what:'up',a:{items:['spoon','nail','cup']},key:'nail',ask:'A magnet comes down over a wooden spoon, an iron nail and a plastic cup. Which one will it pick up?',
   result:'Only the iron nail stuck to the magnet.',why:{q:'Why did the nail stick?',opts:['It’s made of iron, and iron is magnetic','It’s the lightest','It’s the longest'],a:0}},
  {kind:'stick',what:'up',a:{items:['acan','pipe','can']},key:'can',ask:'All three of these are metal: an aluminium drink can, a copper pipe and a steel food can. Which one will the magnet pick up?',
   result:'Only the steel can stuck. The aluminium and the copper stayed where they were.',why:{q:'All three are metal. So why did only one stick?',opts:['Only some metals are magnetic, and steel is one of them','All metals stick, but two were too heavy','Cans are magnetic and pipes aren’t'],a:0}},
  {kind:'stick',what:'left',a:{items:['clip','foil','bolt']},key:'foil',ask:'A steel paper clip, some aluminium foil and a steel bolt. Which one will the magnet leave behind?',
   result:'The foil was left behind. Steel is magnetic, but aluminium isn’t.',why:{q:'Foil is light and shiny. Why didn’t it stick?',opts:['Aluminium isn’t magnetic, however light or shiny it is','It was too thin for a magnet','Shiny things are never magnetic'],a:0}},
  {kind:'stick',what:'up',a:{items:['nickel','wire','marble']},key:'nickel',ask:'A bar of nickel, some copper wire and a glass marble. Which one will the magnet pick up?',
   result:'The nickel bar stuck. Nickel is a magnetic metal, like iron and steel.',why:{q:'Which list has only magnetic metals?',opts:['Iron, steel and nickel','Iron, copper and aluminium','Gold, silver and copper'],a:0}},
  {kind:'stick',what:'up',a:{items:['straw','coated','block']},key:'coated',ask:'A plastic straw, a steel paper clip with a plastic coat, and a wooden block. Which one will the magnet pick up?',
   result:'The coated clip stuck, even though its outside is plastic.',why:{q:'Why did it stick when its coat is plastic?',opts:['There’s steel inside, and the magnet pulls it through the thin plastic','Thin plastic is magnetic','The plastic coat was sticky'],a:0}}],
 play:[
  {id:'j2a',items:['nail','spoon','cup','clip','marble','sock']},
  {id:'j2b',items:['can','acan','bolt','eraser','foil','shoe']},
  {id:'j2c',items:['pipe','washer','nickel','key','wire','pan']},
  {id:'j2d',items:['coated','foil','straw','nickel','acan','can']}]},
{n:3,icon:'📏',name:'Through things and close up',sub:'Magnets pull through card, and closer is stronger',skill:'phys.mag-distance',ages:'10–11',game:'maze',
 learn:['through','closer','useit'],
 practice:[
  {kind:'pull',a:{mag:'small',mat:'paper',n:1},b:{mag:'small',mat:'card',n:5},key:'a',ask:'Two small magnets, just the same. Magnet A pulls through 1 sheet of paper. Magnet B pulls through 5 sheets of thick card. Which holds more paper clips?',
   result:'Both pulled right through, but Magnet A held many more clips.',why:{q:'Why did Magnet B hold fewer?',opts:['Its clips were farther away, and the pull gets weaker with distance','Card stops magnets completely','Card is heavier than paper'],a:0}},
  {kind:'pull',a:{mag:'small',mat:'air',mm:15},b:{mag:'small',mat:'air',mm:4},key:'b',ask:'Magnet A is 15 mm above the clips. Magnet B is only 4 mm above them. Nothing but air in between. Which holds more clips?',
   result:'Magnet B, the closer one, held more clips.',why:{q:'What does this show about magnets?',opts:['The closer a magnet is, the stronger its pull','Magnets only work when they touch','Magnets pull harder from farther away'],a:0}},
  {kind:'pull',a:{mag:'small',mat:'card',mm:6},b:{mag:'small',mat:'air',mm:6},key:'same',ask:'Magnet A pulls through 6 mm of card. Magnet B pulls across 6 mm of air. Which holds more clips?',
   result:'They held the same number! The card didn’t get in the way at all.',why:{q:'Why did the card make no difference?',opts:['Card isn’t magnetic, so only the distance matters','Card is magnetic too','The card made the magnet stronger'],a:0}},
  {kind:'pull',a:{mag:'small',mat:'wood',mm:5},b:{mag:'strong',mat:'wood',mm:5},key:'b',ask:'Both pull through the same wooden board, 5 mm thick. Magnet A is a small magnet. Magnet B is a strong one. Which holds more clips?',
   result:'The strong magnet held more clips through the same board.',why:{q:'Was this a fair test of the two magnets?',opts:['Yes: the board was the same, and only the magnet was different','No: the board should be thicker for one of them','No: wood stops every magnet'],a:0}},
  {kind:'pull',a:{mag:'small',mat:'card',mm:2},b:{mag:'strong',mat:'wood',mm:30},key:'a',ask:'Magnet A is small, but there’s only 2 mm of card in the way. Magnet B is strong, but it’s behind a table top 30 mm thick. Which holds more clips?',
   result:'The small magnet won, because it was so much closer.',why:{q:'How could a small magnet beat a strong one?',opts:['Being close mattered more here than being strong','Small magnets are always better','Tables switch strong magnets off'],a:0}}],
 play:[
  {id:'m3a',what:'ball',rows:['S..T..G','.#.#.#.','.#.#.#.','.......','#.###.#']},
  {id:'m3b',what:'ball',rows:['S.T...#','.##.#..','....##.','.##T.#.','.#...#.','...#.#G']},
  {id:'m3c',what:'ball',rows:['S.....#','####T..','...T...','.#.###.','...#...','##.T.#.','G....#.']},
  {id:'m3d',what:'ball',swap:true,rows:['S.#....','..T..#.','#####..','....T..','.###.##','.#.....','...###G']}]},
{n:4,icon:'🧭',name:'The compass',sub:'A tiny magnet that finds north',skill:'phys.compass',ages:'10–11',game:'maze',
 learn:['needle','turn','fooled'],
 practice:[
  {kind:'compass',a:{turn:90},key:'north',ask:'The red end of the needle points north. Now Newt turns the compass case a quarter turn. Where will the red end point?',
   result:'The case turned, but the red end still pointed north.',why:{q:'Why didn’t the needle turn with the case?',opts:['The needle is a magnet that turns freely, and it lines up with the Earth’s magnetism','The needle is glued to the table','The needle is too heavy to turn'],a:0}},
  {kind:'face',a:{turn:90},key:'E',ask:'You face the way the red end points: north. Then you turn right, a quarter turn. Which way are you facing now?',
   result:'A quarter turn to the right from north is east.',why:{q:'Going clockwise (turning right), what order do the directions come in?',opts:['North, east, south, west','North, west, south, east','North, south, east, west'],a:0}},
  {kind:'compass',a:{turn:0,mag:{side:'E',pole:'S'}},key:'toward',ask:'Newt slides a magnet close to the compass, with its S pole facing it. Where will the red end of the needle point?',
   result:'The red end swung toward the magnet’s S pole.',why:{q:'Why did the red end swing to the S pole?',opts:['The red end is an N pole, and N and S attract','Compass needles always point at people’s hands','The magnet switched north off everywhere'],a:0}},
  {kind:'compass',a:{turn:0,mag:{side:'W',pole:'N'}},key:'away',ask:'Now Newt brings a magnet close from the other side, with its N pole facing the compass. Where will the red end point?',
   result:'The red end swung away from the magnet’s N pole.',why:{q:'You’re using a compass on a walk. What should you keep away from it?',opts:['Magnets, because a magnet close by can turn the needle more than the Earth does','Trees, because wood is magnetic','Paper maps, because paper stops magnetism'],a:0}},
  {kind:'face',a:{rel:180},key:'S',ask:'You hold a compass flat in front of you. The red end points straight back at you. Which way are you facing?',
   result:'North is behind you, so you’re facing south.',why:{q:'How did the compass tell you that?',opts:['The red end shows north, and south is the opposite way','The red end always shows the way you’re facing','The needle was broken'],a:0}}],
 play:[
  {id:'m4a',what:'ball',north:'U',dir:'E',goal:'B',letters:true,rows:['...A...','.#.#.#.','.#...#.','D#.S.#B','.#...#.','.#.#.#.','...C...']},
  {id:'m4b',what:'ball',north:'R',dir:'S',goal:'D',letters:true,rows:['...A..#','.####..','.#...#.','D#.S..B','.#.###.','.#.....','...C.##']},
  {id:'m4c',what:'ball',north:'D',dir:'W',goal:'B',letters:false,rows:['..#A#..','.#...#.','.#.#.#.','D..S.#B','##.#.#.','...#...','.#.C.#.']},
  {id:'m4d',what:'ball',north:'L',dir:'NE',goal:'A',letters:false,rows:['A.....B','.##.##.','.#...#.','...S...','.#...#.','.##.##.','C.....D']}]}];

const GAMES={maze:{name:'Magnet Maze',icon:'🧲'},junk:{name:'Junk Sort',icon:'🗑️'}};
const OPTIONS={a:['NS','SN'],b:['NS','SN'],item:Object.keys(ITEMS),mag:Object.keys(MAG),mat:Object.keys(GAP),n:[1,3,5],turn:[0,90,180,270],near:['none','S','N']};

const Magnets={LEVELS,GAMES,OPTIONS,MATERIAL,ITEMS,MAG,GAP,CLIPS,DIRS,MOVES,NEED,poles,mystery,stick,pull,compass,face,run,outcome,choices,magnetic,whyItem,dirName,dirDeg,nearDir,norm,force,
  cell,find,goalAt,begin,holds,pushes,step,solve,stateKey,movesFor,onBoard,cupsThatWay,cupDir,mazeStars,junkStars,other};
if(typeof module!=='undefined'&&module.exports)module.exports=Magnets;else root.Magnets=Magnets;
})(typeof window!=='undefined'?window:globalThis);
