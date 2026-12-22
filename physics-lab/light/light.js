/* 🔦 Light & Shadows: the models, the levels, the experiments, the Laser Mirrors boards and the Shadow Match rounds.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.Light) and in Node
   (require('./light.js')): physics-lab/tests/lightkeys.js checks every answer key against these models and solves every board.

   The models (simple, but true to the physics we teach):
   - cards(s): a small lamp, three cards with a hole each, and a screen. Light goes only in straight lines, so it reaches the
     screen only if one straight line from the lamp fits through all three holes.
   - through(s): light meets a sheet of something. Transparent: it goes straight on. Translucent: some gets through, scattered.
     Opaque: none gets through.
   - shadow(s): a small lamp on the floor, a cardboard shape standing up, and a wall. The straight line over the top of the shape
     says how tall the shadow is: height × (lamp to wall) ÷ (lamp to shape).
   - sun(h): where the Sun is at an hour of the day and the shadow of a 1 m stick. Real sun geometry for latitude 40° north on
     an equinox day, in "Sun time" (the Sun is highest at 12). We only teach longer, shorter, and which side.
   - bounce(dir, mirror): a flat mirror sends light off at the same angle it came in. trace() follows a laser beam with it.
   Skill IDs: phys.light-path (level 1), phys.shadows (2), phys.sun-shadows (3), phys.reflect (4). */
(function(root){
const RAD=Math.PI/180,norm=a=>((a%360)+360)%360;

/* ---------- Straight lines ---------- */
const HOLE=.13; /* half the size of a hole, in the picture's units (cards stand at 1, 2 and 3; the screen at 4) */
/* s: {holes: [h1, h2, h3]}, heights above the lamp. rays[k]: the slopes of the light that got through the first k cards. */
function cards(s){let lo=-1.2,hi=1.2,stop=0;const rays=[[lo,hi]];
  s.holes.forEach((h,i)=>{if(stop)return;lo=Math.max(lo,(h-HOLE)/(i+1));hi=Math.min(hi,(h+HOLE)/(i+1));if(lo>=hi)stop=i+1;else rays.push([lo,hi])});
  return{kind:'cards',rays,stop,does:stop?'stop':'reach',end:1.8,at:t=>({u:Math.min(1,t/1.8)})}}

/* ---------- See-through, frosted and solid ---------- */
const KIND={clear:{id:'clear',word:'transparent',plain:'see-through',does:'light goes straight through'},
  frosted:{id:'frosted',word:'translucent',plain:'frosted',does:'some light gets through, but it’s scattered'},
  solid:{id:'solid',word:'opaque',plain:'solid',does:'no light gets through'}};
const MATS={window:{name:'Window glass',k:'clear'},box:{name:'Clear plastic',k:'clear'},water:{name:'Clean water',k:'clear'},
  frost:{name:'Frosted glass',k:'frosted'},tracing:{name:'Tracing paper',k:'frosted'},wax:{name:'Wax paper',k:'frosted'},
  wood:{name:'Wooden board',k:'solid'},card:{name:'Thick cardboard',k:'solid'},foil:{name:'Kitchen foil',k:'solid'},brick:{name:'Brick',k:'solid'}};
const kindOf=id=>KIND[MATS[id].k];
const whyMat=id=>`${MATS[id].name} is ${kindOf(id).word}: ${kindOf(id).does}`;
/* s: {mats: [ids]}, one torch beam for each */
function through(s){return{kind:'through',kinds:s.mats.map(id=>MATS[id].k),end:1.6,at:t=>({u:Math.min(1,t/1.6)})}}

/* ---------- Shadows on a wall ---------- all in cm along the floor; the wall is at WALL */
const WALL=120;
const WHO={rabbit:{name:'rabbit',h:15},cat:{name:'cat',h:15},tree:{name:'tree',h:20},mouse:{name:'mouse',h:10}};
/* s: {who, lamp (default 0), obj} */
function shadow(s){const lamp=s.lamp||0,k=(WALL-lamp)/(s.obj-lamp),h=WHO[s.who].h;
  return{kind:'shadow',lamp,obj:s.obj,h,k,tall:h*k,end:1.2,at:t=>({u:Math.min(1,t/1.2)})}}
/* The same lamp and shape, moved from one place to another while the lamp is on. */
function move(s){const a=shadow({who:s.who,...s.from}),b=shadow({who:s.who,...s.to});return{kind:'move',a,b,end:2.2,at:t=>{const u=Math.min(1,t/2.2);return{u:u*u*(3-2*u)}}}}

/* ---------- The Sun's shadows ---------- */
const LAT=40,HOURS=[8,9,10,11,12,13,14,15,16];
const hourName=h=>h===12?'midday':h<12?`${h} in the morning`:`${h-12} in the afternoon`;
const hourShort=h=>h===12?'Midday':h<12?`${h} am`:`${h-12} pm`;
/* sun: which way the Sun is (east, north, up). tip: the end of a 1 m stick's shadow in metres (east, north) from the stick. */
function sun(h){const H=(h-12)*15*RAD,e=-Math.sin(H),n=-Math.cos(H)*Math.sin(LAT*RAD),up=Math.cos(H)*Math.cos(LAT*RAD);
  const tip=[-e/up,-n/up];return{kind:'sun',hour:h,sun:[e,n,up],high:Math.asin(up)/RAD,tip,long:Math.hypot(...tip),end:1.6,at:t=>({u:Math.min(1,t/1.6)})}}
const sunscene=s=>sun(s.hour),sundir=s=>({...sun(s.hour),kind:'sundir'});
function sunmove(s){return{kind:'sunmove',a:sun(s.from),b:sun(s.to),end:3,at:t=>({u:Math.min(1,t/3)})}}

/* ---------- Mirrors ----------
   Angles are in degrees, counted anticlockwise from "right" (so up is 90). A mirror is a line at 0–179: 0 lies flat,
   45 leans like /, 90 stands up, 135 leans like \. */
function bounce(dir,mirror){return norm(dir-mirror)%180===0?null:norm(2*mirror-dir)} /* null: the light hits the thin edge */
/* A laser above a flat mirror on the floor. s: {in: degrees between the beam and the dotted line that sticks straight out of the mirror, stars} */
function mirror(s){const dir=norm(-90+s.in),out=bounce(dir,0),o=90-out;return{kind:'mirror',in:s.in,out:o,hit:(s.stars||[]).findIndex(a=>Math.abs(a-o)<1),end:1.8,at:t=>({u:Math.min(1,t/1.8)})}}

/* ---------- Boards (Laser Mirrors) ----------
   rows: '.' floor, '#' solid wall, 'G' clear glass, 'F' frosted glass, '*' crystal (clear, so the beam lights it and goes on),
   'M' a mirror the child can turn, '/' and '\' mirrors that are fixed, '>' '<' '^' 'v' the laser and the way it points.
   set: the angle of each M, in reading order: 0, 45, 90 or 135. One tap turns a mirror 45° clockwise. */
const STEP={0:[1,0],90:[0,-1],180:[-1,0],270:[0,1]},LASER={'>':0,'^':90,'<':180,'v':270},DIRNAME={0:'R',90:'U',180:'L',270:'D'};
const TURNS=[0,45,90,135],tap=a=>(a+135)%180;
const cell=(bd,x,y)=>(bd.rows[y]||'')[x]||'';
const all=(bd,re)=>{const out=[];bd.rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(re.test(c))out.push([x,y])}));return out};
const mirrors=bd=>all(bd,/M/),crystals=bd=>all(bd,/\*/);
/* Follow the beam. path: the squares it goes through, laser first. lit: crystals it reached. used: which mirrors it touched.
   end: 'out' (left the board) | 'wall' | 'frosted' (scattered) | 'edge' (hit a mirror's thin edge) | 'back' (came back to the laser). */
function trace(bd,set){const [lx,ly]=all(bd,/[<>^v]/)[0],ms=mirrors(bd);let dir=LASER[cell(bd,lx,ly)],x=lx,y=ly,end='';const path=[[x,y]],lit=new Set(),used=new Set(),glass=new Set();
  for(let i=0;i<500&&!end;i++){x+=STEP[dir][0];y+=STEP[dir][1];const c=cell(bd,x,y);path.push([x,y]);
    if(c==='')end='out';else if(c==='#')end='wall';else if(c==='F')end='frosted';else if(/[<>^v]/.test(c))end='back';
    else if(c==='*')lit.add(x+','+y);else if(c==='G')glass.add(x+','+y);
    else if(c==='M'||c==='/'||c==='\\'){const k=ms.findIndex(p=>p[0]===x&&p[1]===y);if(k>=0)used.add(k);const o=bounce(dir,c==='M'?set[k]:c==='/'?45:135);if(o==null)end='edge';else dir=o}}
  const need=crystals(bd).length;return{path,lit:[...lit],used:[...used],glass:glass.size,end,dir,out:DIRNAME[dir],need,win:need>0&&lit.size===need}}
function board(s){return{kind:'board',...trace(s.bd,s.set),end:1.8,stopped:trace(s.bd,s.set).end,at:t=>({u:Math.min(1,t/1.8)})}}
/* Every way to set the mirrors that lights every crystal. */
function solutions(bd){const n=mirrors(bd).length,out=[];for(let i=0;i<4**n;i++){const set=[];for(let k=0,v=i;k<n;k++,v=Math.floor(v/4))set.push(TURNS[v%4]);if(trace(bd,set).win)out.push(set)}return out}
/* A Spark Token: the first mirror that isn't right yet, compared with the nearest solution. {k, a} or null. */
function nextMirror(bd,set){let best=null;for(const s of solutions(bd)){const d=s.map((a,k)=>k).filter(k=>s[k]!==set[k]&&trace(bd,s).used.includes(k));if(d.length&&(!best||d.length<best.d.length))best={s,d}}
  return best&&{k:best.d[0],a:best.s[best.d[0]]}}

/* ---------- Shadow Match ----------
   puppet rounds: {id, who, lamp, obj, move: 'obj'|'lamp', opts: places in cm, target: height of the outline in cm}.
   sun rounds: {id, hour (where the clock starts), flag: the hour whose shadow the flag marks, riddle: no flag, the words say it}. */
const matchOpts=ch=>ch.who?ch.opts:HOURS;
const matchStart=ch=>ch.who?ch[ch.move]:ch.hour;
/* d: how much too tall or too long (minus: too short). side (sun rounds): false only when the shadow points the opposite way to the flag. */
function match(ch,v){if(ch.who){const m=shadow({who:ch.who,lamp:ch.lamp,obj:ch.obj,[ch.move]:v}),d=m.tall-ch.target;return{m,d,win:Math.abs(d)<=2}}
  const m=sun(v),f=sun(ch.flag),d=Math.hypot(m.tip[0]-f.tip[0],m.tip[1]-f.tip[1]);return{m,d:m.long-f.long,side:(v-12)*(ch.flag-12)>=0,win:d<.05}}
const matchWins=ch=>matchOpts(ch).filter(v=>match(ch,v).win);
/* What Newt says after a miss. Shadow Match: the round and the place or time tried. Laser Mirrors: the board and its traced beam. */
function matchAdvice(ch,v){const r=match(ch,v);
  if(ch.who){const nm=WHO[ch.who].name,obj=ch.move==='obj',thing=obj?`the ${nm}`:'the lamp',from=obj?'the lamp':`the ${nm}`;
    return`The shadow is ${Math.round(r.m.tall)} cm, and the line is at ${ch.target} cm. ${r.d>0?`Too tall! Move ${thing} away from ${from}.`:`Too short! Move ${thing} closer to ${from}.`}`}
  if(!r.side)return Math.abs(r.d)<.05?'That’s the right length, but it points the wrong way. Shadows point away from the Sun.'
    :`It points to the wrong side. ${ch.flag<12?'To point west, the Sun has to be in the east, in the morning.':'To point east, the Sun has to be in the west, in the afternoon.'}`;
  return r.d>0?'The shadow is too long. Pick a time closer to midday, when the Sun is higher.':'The shadow is too short. Pick a time further from midday, when the Sun is lower.'}
function beamAdvice(tr){const n=tr.lit.length;return`${tr.need>1||n?`${n} of ${tr.need} crystals lit. `:''}${{wall:'The beam hit something solid. It’s opaque, so the light stopped.',frosted:'The frosted glass scattered the beam. It’s translucent, so no clear beam came out.',
  edge:'The beam hit a mirror’s thin edge. Turn that mirror so its shiny face meets the light.',back:'The mirror was facing the beam, so the light went straight back.',out:'The beam left the board.'}[tr.end]}`}
/* Stars for a game: how many tries it took. */
const tryStars=n=>n<=2?3:n<=4?2:1;

/* ---------- Experiments: what they show, and the choices ---------- */
const MODEL={cards,through,shadow,move,sun:sunscene,sundir,sunmove,mirror,board};
const run=(kind,s)=>MODEL[kind](s);
const ab=(x,y,eps)=>Math.abs(x-y)<eps?'same':x>y?'a':'b';
function outcome(it){const r=run(it.kind,it.a);
  if(it.kind==='cards')return r.does;
  if(it.kind==='through'){const hit=it.a.mats.filter((_,i)=>r.kinds[i]===it.what);return hit.length===1?hit[0]:'unclear'}
  if(it.kind==='shadow')return ab(r.tall,run('shadow',it.b).tall,.01);
  if(it.kind==='move')return Math.abs(r.a.tall-r.b.tall)<.01?'same':r.b.tall>r.a.tall?'bigger':'smaller';
  if(it.kind==='sun')return ab(r.long,run('sun',it.b).long,.01);
  if(it.kind==='sunmove')return Math.abs(r.a.long-r.b.long)<.01?'same':r.b.long>r.a.long?'longer':'shorter';
  if(it.kind==='sundir'){const [e,n]=r.sun,dot=(e*r.tip[0]+n*r.tip[1])/(Math.hypot(e,n)*r.long);return dot<-.99?'away':dot>.99?'toward':'side'}
  if(it.kind==='mirror')return it.a.in===0?(Math.abs(r.out)<.01?'back':'side'):r.hit<0?'none':'ABC'[r.hit];
  return r.stopped==='out'?r.out:r.stopped}
function choices(it){
  if(it.kind==='cards')return[{id:'reach',label:'It reaches the screen'},{id:'stop',label:'A card stops it'},{id:'bend',label:'It bends to find each hole'}];
  if(it.kind==='through')return it.a.mats.map(id=>({id,label:MATS[id].name}));
  if(it.kind==='shadow')return[{id:'a',label:'Shadow A is taller'},{id:'b',label:'Shadow B is taller'},{id:'same',label:'The same height'}];
  if(it.kind==='move')return[{id:'bigger',label:'It gets bigger'},{id:'smaller',label:'It gets smaller'},{id:'same',label:'It stays the same'}];
  if(it.kind==='sun')return[{id:'a',label:'Shadow A is longer'},{id:'b',label:'Shadow B is longer'},{id:'same',label:'The same length'}];
  if(it.kind==='sunmove')return[{id:'longer',label:'It gets longer'},{id:'shorter',label:'It gets shorter'},{id:'same',label:'It stays the same length'}];
  if(it.kind==='sundir')return[{id:'toward',label:'Toward the Sun'},{id:'away',label:'Away from the Sun'},{id:'side',label:'Sideways to the Sun'}];
  if(it.kind==='mirror')return it.a.in===0?[{id:'back',label:'Straight back to the laser'},{id:'side',label:'Off to one side'},{id:'through',label:'Through the mirror'}]
    :[{id:'A',label:'Star A'},{id:'B',label:'Star B'},{id:'C',label:'Star C'}];
  return[{id:'U',label:'⬆️ Up'},{id:'D',label:'⬇️ Down'},{id:'R',label:'➡️ To the right'}]}

/* ---------- Levels ----------
   practice: 5 experiments. Each: kind, a (and b for two lanes), what (through: clear | frosted | solid), ask, key (checked by the
   test), say: how the question is read aloud, if that's different, result: what Professor Newt says after the test, why: {q, opts, a (index of the right one)}. play: the game's rounds. */
const LEVELS=[
{n:1,icon:'🔦',name:'Straight lines',sub:'Light travels straight, until something is in the way',skill:'phys.light-path',ages:'8–9',game:'laser',
 learn:['straight','see','block'],
 practice:[
  {kind:'cards',a:{holes:[0,.8,0]},key:'stop',ask:'Three cards each have a hole. Newt slides the middle card up, so its hole is higher than the others. What will the light do?',
   result:'The light hit the middle card and stopped. It didn’t bend up to find the hole.',why:{q:'Why didn’t the light get to the screen?',opts:['Light travels in straight lines, so it can’t turn to find a hole','The light got tired after the first card','The lamp was too small'],a:0}},
  {kind:'through',what:'clear',a:{mats:['wood','window','frost']},key:'window',ask:'Light shines at a wooden board, window glass and frosted glass. Which one lets the light go straight through to make a clear, bright spot?',
   result:'The window glass let the light go straight through. We say it’s transparent.',why:{q:'What does transparent mean?',opts:['Light goes straight through, so you can see clearly through it','No light gets through it','It shines with its own light'],a:0}},
  {kind:'through',what:'frosted',a:{mats:['tracing','card','box']},key:'tracing',ask:'Now try tracing paper, thick cardboard and clear plastic. Which one will make a soft, blurry glow on the screen?',
   result:'The tracing paper made a soft glow. We say it’s translucent.',why:{q:'Why was the glow soft and blurry?',opts:['Some light got through, but it was scattered in many directions','All the light went straight through','The paper made new light of its own'],a:0}},
  {kind:'through',what:'solid',a:{mats:['water','wax','foil']},key:'foil',ask:'A tank of clean water, wax paper and a thin sheet of kitchen foil. Which one will stop all the light?',
   result:'The thin foil stopped all the light. We say it’s opaque.',why:{q:'The foil is much thinner than the water. Why did it stop the light?',opts:['It’s what it’s made of that matters: foil is opaque, even when it’s thin','Thin things always stop light','Water is stronger than foil'],a:0}},
  {kind:'cards',a:{holes:[.4,.8,1.2]},key:'reach',ask:'This time every hole is a bit higher than the one before, in a slanted line that starts at the lamp. What will the light do?',
   result:'The light went through all three holes. A slanted line is still a straight line!',why:{q:'Why did it get through this time?',opts:['One straight line fits from the lamp through all three holes','The light bent a little at each card','Light always travels upward'],a:0}}],
 play:[
  {id:'l1a',start:[90],rows:['.....','.#...','*...#','M.G.<','F....']},
  {id:'l1b',start:[0,90],rows:['FM...M','#..##.','.*...*','.G.F..','.G....','.^....']},
  {id:'l1c',start:[90,0,0],rows:['..M.\\','..G..','>.M.*','..F..','..M./']},
  {id:'l1d',start:[90,0,90],rows:['.F.#.F','>.G..M','.*#..*','..#...','......','.M.G.M']}]},
{n:2,icon:'🐇',name:'Shadow sizes',sub:'Closer to the light makes a bigger shadow',skill:'phys.shadows',ages:'8–9',game:'match',
 learn:['made','grow','shrink'],
 practice:[
  {kind:'move',a:{who:'rabbit',from:{obj:80},to:{obj:40}},key:'bigger',ask:'A cardboard rabbit makes a shadow on the wall. Newt slides the rabbit toward the lamp. What will the shadow do?',
   result:'Closer to the lamp, the rabbit’s shadow got bigger.',why:{q:'Why did the shadow grow?',opts:['Close to the lamp, the rabbit blocks more of the spreading light','The rabbit itself got bigger','The lamp got brighter'],a:0}},
  {kind:'shadow',a:{who:'cat',obj:40},b:{who:'cat',obj:100},key:'a',ask:'Two cardboard cats, just the same size. Cat A is close to its lamp. Cat B is close to the wall. Which shadow is taller?',
   result:'Cat A’s shadow was taller, because Cat A was closer to the light.',why:{q:'Was this a fair test?',opts:['Yes: only the cat’s place was different','No: one cat was bigger','No: the walls were different distances away'],a:0}},
  {kind:'move',a:{who:'tree',from:{obj:40},to:{obj:100}},key:'smaller',ask:'Now a cardboard tree slides away from the lamp, toward the wall. What will its shadow do?',
   result:'Close to the wall, the shadow shrank until it was nearly the same size as the tree.',why:{q:'Why did the shadow shrink?',opts:['Far from the lamp, the tree blocks less of the spreading light','The wall squashed the shadow','The tree shrank'],a:0}},
  {kind:'move',a:{who:'cat',from:{lamp:0,obj:80},to:{lamp:50,obj:80}},key:'bigger',ask:'This time the cat stays still, and Newt slides the lamp closer to the cat. What will the shadow do?',
   result:'The shadow got bigger, even though the cat never moved.',why:{q:'Why does moving the lamp change the shadow?',opts:['The lamp is closer to the cat, so the cat blocks more of the spreading light','Lamps push shadows away','The cat’s shadow is stuck to the lamp'],a:0}},
  {kind:'shadow',a:{who:'mouse',obj:20},b:{who:'tree',obj:80},key:'a',ask:'A little mouse stands very close to its lamp. A tree, twice as tall as the mouse, stands far from its lamp. Which shadow is taller?',
   result:'The little mouse made the taller shadow!',why:{q:'How can a small mouse make a taller shadow than a tree?',opts:['It was so close to its lamp that its shadow grew six times as tall','Mice are darker than trees','Small things always make big shadows'],a:0}}],
 play:[
  {id:'s2a',who:'rabbit',lamp:0,obj:100,move:'obj',opts:[20,30,40,50,60,80,100],target:45,say:'Slide the rabbit so its shadow is as tall as the dotted line. Think first, then switch on the lamp.'},
  {id:'s2b',who:'tree',lamp:0,obj:30,move:'obj',opts:[30,40,50,60,80,100],target:30,say:'The tree is 20 cm tall, and its shadow should be only 30 cm. Where should the tree stand?'},
  {id:'s2c',who:'cat',lamp:0,obj:90,move:'lamp',opts:[0,15,30,45,60,75],target:30,say:'The cat is stuck to the floor! Slide the lamp this time.'},
  {id:'s2d',who:'mouse',lamp:0,obj:80,move:'obj',opts:[20,30,40,60,80,100],target:60,say:'Make this little mouse’s shadow six times as tall as the mouse.'}]},
{n:3,icon:'🌤️',name:'Shadows through the day',sub:'Long, short, then long again',skill:'phys.sun-shadows',ages:'9–10',game:'match',
 learn:['sunhigh','sunside','clock'],
 practice:[
  {kind:'sun',a:{hour:8},b:{hour:12},key:'a',ask:'The same stick, on the same sunny day. Shadow A is at 8 in the morning. Shadow B is at midday. Which shadow is longer?',
   result:'The morning shadow was much longer than the midday one.',why:{q:'Why is the morning shadow longer?',opts:['The Sun is low in the sky, so its light comes in at a slant','The stick is longer in the morning','The Sun is closer to the stick at 8'],a:0}},
  {kind:'sunmove',a:{from:12,to:16},key:'longer',ask:'It’s midday. Newt watches the stick’s shadow until 4 in the afternoon. What will happen to its length?',
   result:'As the Sun got lower, the shadow got longer.',why:{q:'What made the shadow grow?',opts:['The Sun was lower in the sky by 4','The Sun got brighter by 4','The ground got warmer'],a:0}},
  {kind:'sundir',a:{hour:9},key:'away',ask:'It’s 9 in the morning, and the Sun is on the east side of the sky. Which way will the stick’s shadow point?',
   result:'The shadow pointed away from the Sun, toward the west side.',why:{q:'Why does a shadow always point away from the Sun?',opts:['The stick blocks the light, so the dark patch is on the far side','Shadows are pulled to the west','The wind blows shadows away'],a:0}},
  {kind:'sun',a:{hour:10},b:{hour:15},key:'b',ask:'Shadow A is at 10 in the morning. Shadow B is at 3 in the afternoon. Which shadow is longer?',
   result:'The 3 o’clock shadow was longer. It’s further from midday, so the Sun was lower.',why:{q:'How could you work that out before testing?',opts:['10 is 2 hours from midday and 3 is 3 hours from it, so the Sun is lower at 3','Afternoon shadows are always longer than morning ones','3 is a smaller number than 10'],a:0}},
  {kind:'sun',a:{hour:9},b:{hour:15},key:'same',ask:'Shadow A is at 9 in the morning. Shadow B is at 3 in the afternoon. Both are 3 hours from midday. Which shadow is longer?',
   result:'They were the same length, but they pointed to opposite sides.',why:{q:'Why were they the same length?',opts:['The Sun was just as high in the sky both times','Shadows never change length','It was the same time of day'],a:0}}],
 play:[
  {id:'s3a',hour:8,flag:12,say:'Pick the time when the end of the shadow will touch the flag. Then let the Sun shine.'},
  {id:'s3b',hour:12,flag:9,say:'The flag has moved. Is it a morning time or an afternoon time?'},
  {id:'s3c',hour:12,flag:14,say:'Look at which side the flag is on, and how far it is from the stick.'},
  {id:'s3d',hour:12,flag:16,riddle:true,say:'No flag this time! Find the shadow that is just as long as the one at 8 in the morning, but points the other way.'}]},
{n:4,icon:'🪞',name:'Mirrors',sub:'Light bounces off at the same angle it came in',skill:'phys.reflect',ages:'10–11',game:'laser',
 learn:['angle','turn','use'],
 practice:[
  {kind:'mirror',a:{in:45,stars:[20,45,70]},key:'B',ask:'A laser hits a mirror at 45° from the dotted line. Which star will the light hit?',
   result:'The light came in at 45° and bounced off at 45°.',why:{q:'What’s the rule for a mirror?',opts:['Light bounces off at the same angle it came in','Light always bounces straight up','Light slides along the mirror'],a:0}},
  {kind:'mirror',a:{in:20,stars:[20,45,70]},key:'A',ask:'Now the laser comes in close to the dotted line, at 20°. Which star will the light hit?',
   result:'In at 20°, out at 20°, on the other side of the dotted line.',why:{q:'Newt wants to hit star C, at 70°. What should he do?',opts:['Move the laser so its light comes in at 70°','Use a brighter laser','Use a bigger mirror'],a:0}},
  {kind:'mirror',a:{in:0,stars:[]},key:'back',ask:'The laser points straight at the mirror, right along the dotted line. Where will the light go?',
   result:'It bounced straight back the way it came. In at 0°, out at 0°.',why:{q:'Why did it come straight back?',opts:['The angle in was 0°, so the angle out was 0° too','The mirror soaked up the light','The laser pulled its light back'],a:0}},
  {kind:'board',a:{bd:{rows:['.....','.....','>.M..','.....','.....']},set:[135]},key:'D',ask:'Seen from above, a mirror leans like this: \\. The laser shines to the right. Which way will the mirror send the light?',say:'Seen from above, a mirror leans to the left, like a backslash. The laser shines to the right. Which way will the mirror send the light?',
   result:'The mirror sent the light down, around a square corner.',why:{q:'The light came in at 45° and left at 45°. What angle do the two beams make?',opts:['90°, a square corner, because 45° + 45° = 90°','45°, the same as the mirror','0°, because they’re on top of each other'],a:0}},
  {kind:'board',a:{bd:{rows:['..M..','.....','.....','>.M..']},set:[45,45]},key:'R',ask:'Two mirrors both lean like this: /. The laser shines to the right and hits the bottom one first. Which way will the light be going at the end?',say:'Two mirrors both lean to the right, like a forward slash. The laser shines to the right and hits the bottom one first. Which way will the light be going at the end?',
   result:'The first mirror sent it up, and the second sent it right again, but higher.',why:{q:'A periscope works just like this. What can you do with one?',opts:['See over a wall, because two mirrors send the light down to your eyes','See through a wall, because mirrors are transparent','See in the dark, because mirrors make light'],a:0}}],
 play:[
  {id:'l4a',start:[0,90,0],rows:['M...M.','..#...','..#.*.','.##...','......','M...*<']},
  {id:'l4b',start:[90,0,90,0],rows:['F.#...','M..*.M','.#....','....*.','..#.*^','M...M.']},
  {id:'l4c',start:[0,90,0,90],rows:['.#...*','.v.#..','/.*.M*','..##..','......','M....M','FM../.']},
  {id:'l4d',start:[90,0,90,0,90],rows:['M*..\\.','..#v*.','M...GM','.#...*','F...*.','..#...','.#.M.M']}]}];

const GAMES={laser:{name:'Laser Mirrors',icon:'🪞'},match:{name:'Shadow Match',icon:'🐇'}};
const OPTIONS={mid:[-.8,0,.8],mat:Object.keys(MATS),obj:[20,30,40,60,100],lamp:[0,20,40],hour:HOURS,in:[0,20,45,70],turn:TURNS};

const Light={LEVELS,GAMES,OPTIONS,KIND,MATS,WHO,WALL,HOURS,TURNS,STEP,cards,through,shadow,move,sun,sunmove,bounce,mirror,trace,board,run,outcome,choices,kindOf,whyMat,hourName,hourShort,
  cell,mirrors,crystals,tap,solutions,nextMirror,match,matchOpts,matchStart,matchWins,matchAdvice,beamAdvice,tryStars,norm};
if(typeof module!=='undefined'&&module.exports)module.exports=Light;else root.Light=Light;
})(typeof window!=='undefined'?window:globalThis);
