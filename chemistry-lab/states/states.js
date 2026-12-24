/* 🧊 Solids, Liquids & Gases: the hand-written tables, the models, the levels, the experiments and the games.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.States) and in Node
   (require('./states.js')): chemistry-lab/tests/statekeys.js checks every answer key against these tables and models.

   The tables (hand-written, checked against plans/chemistry-lab-plan.md, "Facts we keep true"):
   - THINGS: everyday things and whether each is a solid, a liquid or a gas. Sand, salt and sugar pour but are solids (tiny
     solid grains). Things people argue about (jelly, toothpaste, slime, foam, smoke, "steam", clouds) are never used.
   - SUBSTANCES: melting and boiling temperatures in °C. Water freezes and ice melts at 0 °C and boils at 100 °C at sea level.
     Very salty water (about 14 parts salt in 100) freezes at about −10 °C; sea water at about −2 °C. Chocolate melts at about
     32 °C, butter at about 35 °C, iron at about 1538 °C. Nitrogen, the main gas in air, turns liquid below about −196 °C and
     freezes below about −210 °C. Iron and nitrogen are simulation only ("Only real scientists in a real lab do this").
     Chocolate, butter and salty water have no boiling temperature here: we never heat them that far (they burn or change first).
   - CYCLE: the water cycle in order: evaporate → condense into clouds → fall as rain or snow → collect → evaporate again.

   The models (simple, but true to the chemistry we teach):
   - stateAt(sub, temp, salt): colder than the melting temperature → solid; hotter than the boiling temperature → gas; else liquid.
     salt only changes water, to very salty water. No answer key or game temperature is within 3 °C of a melting or boiling point.
   - change(sub, from, to): solid → liquid melts, liquid → solid freezes, liquid → gas boils, gas → liquid condenses.
   - dryTime({temp, dish}): a game rule for evaporating: water evaporates at any temperature, faster when warmer and faster
     from a wider dish (more surface). We only teach faster and slower, never real times.
   - wetOutside(glassTemp): water vapour in the room's air (20 °C) condenses on a glass colder than about 10 °C. A rule of
     thumb for a normal room; we only teach "a cold glass gets wet outside, and the water comes from the air".
   Skill IDs: chem.states (level 1), chem.melt-freeze (2), chem.particles (3), chem.water-cycle (4). */
(function(root){
const NEAR=3,ROOM=20,DEW=10;

/* ---------- Tables ---------- */
const THINGS={
  brick:{name:'a brick',icon:'🧱',state:'solid'},
  ice:{name:'an ice cube',icon:'🧊',state:'solid'},
  rock:{name:'a rock',icon:'🪨',state:'solid'},
  apple:{name:'an apple',icon:'🍎',state:'solid'},
  pencil:{name:'a pencil',icon:'✏️',state:'solid'},
  coin:{name:'a coin',icon:'🪙',state:'solid'},
  sand:{name:'sand',icon:'⏳',state:'solid',grains:true,note:'Sand pours, but it is lots of tiny solid grains, and each grain keeps its shape.'},
  salt:{name:'salt',icon:'🧂',state:'solid',grains:true,note:'Salt pours, but each tiny grain is a solid crystal that keeps its shape.'},
  sugar:{name:'sugar',icon:'🍬',state:'solid',grains:true,note:'Sugar pours, but each grain is a tiny solid.'},
  juice:{name:'apple juice',icon:'🧃',state:'liquid'},
  milk:{name:'milk',icon:'🥛',state:'liquid'},
  water:{name:'water',icon:'💧',state:'liquid'},
  oil:{name:'cooking oil',icon:'🫒',state:'liquid'},
  honey:{name:'honey',icon:'🍯',state:'liquid',note:'Honey flows slowly, but it still takes the shape of its jar, so it is a liquid.'},
  syrup:{name:'maple syrup',icon:'🍁',state:'liquid'},
  balloon:{name:'the air in a balloon',icon:'🎈',state:'gas'},
  fizz:{name:'the gas in the bubbles of fizzy water',icon:'🫧',state:'gas'},
  vapour:{name:'invisible water vapour from a warm bath',icon:'💨',state:'gas',note:'Water vapour is a gas. You can’t see it.'},
  tire:{name:'the air inside a bike tire',icon:'🚲',state:'gas'},
  helium:{name:'the helium in a floating party balloon',icon:'🎉',state:'gas'}};
/* Never in an answer key: the solid–liquid in-betweens and the words that mean different things to different people. */
const LEFT_OUT=['jelly','toothpaste','slime','ketchup','foam','smoke','steam','cloud','fire','glue','dough','mud'];
const STATES={solid:{name:'Solid',icon:'🧱',does:'keeps its own shape'},liquid:{name:'Liquid',icon:'💧',does:'flows and takes the shape of its container'},gas:{name:'Gas',icon:'🎈',does:'spreads out to fill any space'}};

const SUBSTANCES={
  water:{id:'water',name:'Water',icon:'💧',melt:0,boil:100,names:{solid:'ice',liquid:'liquid water',gas:'water vapour'},col:'#3a8fd8',
    temps:[-20,-10,-5,5,20,40,60,80,90,120]},
  salty:{id:'salty',name:'Very salty water',icon:'🧂',melt:-10,boil:null,about:true,names:{solid:'salty ice',liquid:'salty water',gas:'water vapour'},col:'#5aa6c9',
    temps:[-25,-15,-5,5,20]},
  sea:{id:'sea',name:'Sea water',icon:'🌊',melt:-2,boil:null,about:true,names:{solid:'sea ice',liquid:'sea water',gas:'water vapour'},col:'#2f86a8',learnOnly:true,temps:[]},
  chocolate:{id:'chocolate',name:'Chocolate',icon:'🍫',melt:32,boil:null,about:true,names:{solid:'solid chocolate',liquid:'melted chocolate'},col:'#7a4a2a',
    temps:[0,10,20,25,40,50]},
  butter:{id:'butter',name:'Butter',icon:'🧈',melt:35,boil:null,about:true,names:{solid:'solid butter',liquid:'melted butter'},col:'#e8c449',
    temps:[-10,5,20,45,70]},
  iron:{id:'iron',name:'Iron',icon:'🔩',melt:1538,boil:2862,about:true,sim:true,names:{solid:'solid iron',liquid:'melted iron',gas:'iron gas'},col:'#8a8f99',
    temps:[20,200,500,1000,2000]},
  nitrogen:{id:'nitrogen',name:'Nitrogen (the main gas in air)',short:'Nitrogen',icon:'🌬️',melt:-210,boil:-196,about:true,sim:true,names:{solid:'solid nitrogen',liquid:'liquid nitrogen',gas:'nitrogen gas'},col:'#7d6bd8',
    temps:[-220,-200,-150,-100,20]}};
/* The hottest each substance is ever heated in the app (they burn, or a grown-up would never do it, past this). */
const HOTTEST={chocolate:60,butter:70,salty:30,sea:30};

const CYCLE=['evaporate','condense','fall','collect'];
const STAGES={
  evaporate:{icon:'☀️',label:'It evaporates into the air as water vapour'},
  condense:{icon:'☁️',label:'It cools and condenses into tiny drops that make clouds'},
  fall:{icon:'🌧️',label:'It falls as rain, or as snow when it’s cold enough'},
  collect:{icon:'🏞️',label:'It collects in lakes, rivers and seas'}};

/* ---------- Models ---------- */
const subOf=(sub,salt)=>salt&&sub==='water'?'salty':sub;
function stateAt(sub,temp,salt){const S=SUBSTANCES[subOf(sub,salt)];
  if(temp<S.melt)return'solid';if(S.boil!=null&&temp>S.boil)return'gas';return'liquid'}
function change(sub,from,to,salt){const a=stateAt(sub,from,salt),b=stateAt(sub,to,salt);
  if(a===b)return'none';const k=a+'>'+b;
  return{'solid>liquid':'melts','liquid>solid':'freezes','liquid>gas':'boils','gas>liquid':'condenses'}[k]||'jump'}
/* How warm the particles are inside their state, 0 (just in) to 1 (about to change): the picture uses it for speed. */
function heatIn(sub,temp,salt){const S=SUBSTANCES[subOf(sub,salt)],st=stateAt(sub,temp,salt);
  const lo=st==='solid'?S.melt-80:st==='liquid'?S.melt:S.boil,hi=st==='solid'?S.melt:st==='liquid'?(S.boil!=null?S.boil:S.melt+80):S.boil+200;
  return Math.max(0,Math.min(1,(temp-lo)/(hi-lo)))}
const DISH={plate:{name:'a wide plate',area:4},saucer:{name:'a saucer',area:2},cup:{name:'a narrow cup',area:1}};
/* A game rule: the same amount of water, so drying time = 1 ÷ (surface × warmth), with warmth doubling every 10 °C. */
function dryTime(s){return 1/(DISH[s.dish].area*Math.pow(2,(s.temp-ROOM)/10))}
const wetOutside=t=>t<DEW;

/* ---------- Experiments ----------
   kinds: move (put a thing in a new container: does it keep its shape, take the container's shape, or fill the jar?),
          temp (two lanes, each a substance at a temperature: which has melted, or which is frozen?),
          change (one lane, from one temperature to another: what happens?),
          evap (two dishes of water: which dries first?), dew (two cold or warm glasses: which gets wet outside?),
          cycle (one step of the water cycle: what comes next?). */
function laneState(l){return stateAt(l.sub,l.temp,l.salt)}
function outcome(item){
  if(item.kind==='move')return THINGS[item.thing].state;
  if(item.kind==='change')return change(item.sub,item.from,item.to,item.salt);
  if(item.kind==='cycle')return CYCLE[(CYCLE.indexOf(item.from)+1)%CYCLE.length];
  let A,B;
  if(item.kind==='temp'){const f=item.what==='frozen'?l=>laneState(l)==='solid':l=>laneState(l)!=='solid';A=f(item.a);B=f(item.b)}
  if(item.kind==='dew'){A=wetOutside(item.a.temp);B=wetOutside(item.b.temp)}
  if(item.kind==='evap'){const a=dryTime(item.a),b=dryTime(item.b);if(Math.abs(a-b)<1e-9)return'same';return a<b?'a':'b'}
  return A&&B?'both':A?'a':B?'b':'neither'}
const CHANGES={melts:'It melts',freezes:'It freezes',boils:'It boils into a gas',condenses:'It condenses into a liquid',none:'It stays the same state'};
function choices(item){
  if(item.kind==='move'){const g=THINGS[item.thing].grains;return['solid','liquid','gas'].map(id=>({id,label:g&&id==='solid'?`${STATES[id].icon} Each grain keeps its own shape`:`${STATES[id].icon} It ${STATES[id].does}`}))}
  if(item.kind==='change')return(item.offer||Object.keys(CHANGES)).map(id=>({id,label:CHANGES[id]}));
  if(item.kind==='cycle')return CYCLE.map(id=>({id,label:`${STAGES[id].icon} ${STAGES[id].label}`}));
  if(item.kind==='evap')return[{id:'a',label:'A dries first'},{id:'b',label:'B dries first'},{id:'same',label:'About the same time'}];
  const w=item.kind==='dew'?'gets wet outside':item.what==='frozen'?'is frozen':'has melted',p=item.kind==='dew'?'get wet outside':item.what==='frozen'?'are frozen':'have melted';
  return[{id:'a',label:`Only A ${w}`},{id:'b',label:`Only B ${w}`},{id:'both',label:`Both ${p}`},{id:'neither',label:`Neither ${w}`}]}

/* ---------- Levels ----------
   practice: 5 experiments: kind, the setups, ask, say (how to read it aloud, if different), key (checked by the test),
   result (what Ozzie says after the test), why: {q, opts, a (index of the right one)}.
   play: State Sort heaps (things) or Particle Party rounds (sub, start, targets, controls). */
const LEVELS=[
{n:1,icon:'🧱',name:'Three states',sub:'Solid, liquid or gas?',skill:'chem.states',ages:'8–9',game:'sort',
 learn:['three','grains','gases'],
 practice:[
  {kind:'move',thing:'brick',key:'solid',ask:'Ozzie moves a brick from a box into a round bowl. What will the brick do?',
   result:'The brick kept its own shape. It’s a solid.',why:{q:'Why didn’t the brick change shape in the round bowl?',opts:['It’s a solid, and solids keep their own shape','It was too heavy to change shape','Round bowls can’t hold bricks'],a:0}},
  {kind:'move',thing:'juice',key:'liquid',ask:'Ozzie pours apple juice from its carton into a round bowl. What will the juice do?',
   result:'The juice flowed and took the shape of the bowl. It’s a liquid.',why:{q:'Why did the juice spread into the shape of the bowl?',opts:['It’s a liquid, and liquids flow and take the shape of their container','The bowl pulled the juice apart','Juice is a gas'],a:0}},
  {kind:'move',thing:'balloon',key:'gas',ask:'Ozzie lets the air out of a balloon into a big empty jar and closes the lid. What will the air do?',
   result:'The air spread out to fill the whole jar. It’s a gas.',why:{q:'Why did the air fill the whole jar, top to bottom?',opts:['It’s a gas, and gases spread out to fill any space','Air is heavy, so it sinks to the bottom','Air is a liquid'],a:0}},
  {kind:'move',thing:'sand',key:'solid',ask:'Ozzie pours sand into a bowl. It pours! Is sand a solid, a liquid or a gas? Watch what each grain does.',
   result:'The sand made a pile, and every tiny grain kept its own shape. Sand is a solid.',why:{q:'Sand pours. So why is it a solid?',opts:['It’s lots of tiny solid grains, and each grain keeps its shape','Anything that pours is a solid','It’s a liquid because it pours'],a:0}},
  {kind:'move',thing:'vapour',key:'gas',ask:'A warm bath gives off invisible water vapour. Ozzie catches some in a closed jar. What will the water vapour do?',
   result:'The water vapour spread out to fill the jar. It’s a gas, and you can’t see it.',why:{q:'Water vapour is invisible. What is it?',opts:['A gas: water spread out as tiny bits far apart','Nothing at all','A solid made of ice'],a:0}}],
 play:[
  {id:'s1a',things:['brick','juice','balloon','milk','rock','fizz']},
  {id:'s1b',things:['sand','honey','tire','apple','water','vapour']},
  {id:'s1c',things:['salt','oil','helium','pencil','syrup','sugar']}]},
{n:2,icon:'🌡️',name:'Melting and freezing',sub:'Heating melts, cooling freezes',skill:'chem.melt-freeze',ages:'8–9',game:'party',
 learn:['heatmelt','different','zero'],
 practice:[
  {kind:'change',sub:'water',from:-15,to:20,key:'melts',offer:['melts','freezes','none'],ask:'An ice cube comes out of the freezer at −15 °C. Ozzie leaves it on the counter, where it’s 20 °C. What happens?',say:'An ice cube comes out of the freezer at minus 15 degrees. Ozzie leaves it on the counter, where it is 20 degrees. What happens?',
   result:'The ice cube melted into water.',why:{q:'What made the ice melt?',opts:['It warmed up past 0 °C, and heating makes a solid melt','The counter pulled the water out','Ice melts at any temperature'],a:0}},
  {kind:'change',sub:'water',from:20,to:-18,key:'freezes',offer:['melts','freezes','none'],ask:'Ozzie puts a cup of water at 20 °C into the freezer, where it’s −18 °C. What happens to the water?',say:'Ozzie puts a cup of water at 20 degrees into the freezer, where it is minus 18 degrees. What happens to the water?',
   result:'The water froze into ice.',why:{q:'Why did the water freeze?',opts:['It cooled below 0 °C, and cooling makes a liquid freeze','The cup made it hard','Freezers add ice to things'],a:0}},
  {kind:'temp',what:'melted',a:{sub:'chocolate',temp:40,start:20},b:{sub:'iron',temp:40,start:20},key:'a',ask:'Ozzie puts a square of chocolate (A) and an iron nail (B) on a sunny windowsill, where it’s about 40 °C. Which has melted?',say:'Ozzie puts a square of chocolate, A, and an iron nail, B, on a sunny windowsill, where it is about 40 degrees. Which has melted?',
   result:'Only the chocolate melted. The iron nail is still solid.',why:{q:'Why did only the chocolate melt?',opts:['Different things melt at different temperatures, and iron needs far more heat than any kitchen oven','Iron is too heavy to melt','Chocolate is a liquid already'],a:0}},
  {kind:'temp',what:'melted',a:{sub:'butter',temp:60,start:5},b:{sub:'water',temp:60,start:-15},key:'both',ask:'Ozzie puts butter (A) and an ice cube (B) in a warm pan, at about 60 °C. Which has melted?',say:'Ozzie puts butter, A, and an ice cube, B, in a warm pan, at about 60 degrees. Which has melted?',
   result:'Both melted. The pan was warmer than both of their melting temperatures.',why:{q:'Why did both melt?',opts:['60 °C is warmer than the temperatures where butter and ice melt','Pans melt everything','Butter makes ice melt'],a:0}},
  {kind:'temp',what:'frozen',a:{sub:'water',temp:3,start:10},b:{sub:'water',temp:-3,start:10},key:'b',ask:'Two puddles. Puddle A is at 3 °C. Puddle B is at −3 °C. Which puddle is frozen?',say:'Two puddles. Puddle A is at 3 degrees. Puddle B is at minus 3 degrees. Which puddle is frozen?',
   result:'Only puddle B, at −3 °C, is frozen.',why:{q:'Why is only puddle B frozen?',opts:['Water freezes below 0 °C, and −3 °C is colder than 0 °C','3 °C is colder than −3 °C','Puddles only freeze at night'],a:0}}],
 play:[
  {id:'p2a',sub:'chocolate',start:{temp:20},targets:['liquid'],controls:['temp']},
  {id:'p2b',sub:'water',start:{temp:20},targets:['solid'],controls:['temp'],temps:[-20,-10,-5,5,20,40,60,80]},
  {id:'p2c',sub:'butter',start:{temp:5},targets:['liquid'],controls:['temp']},
  {id:'p2d',sub:'iron',start:{temp:20},targets:['liquid'],controls:['temp']}]},
{n:3,icon:'⚪',name:'The particle model',sub:'Evaporating, boiling and condensing',skill:'chem.particles',ages:'10–11',game:'party',
 learn:['particles','evap','condense'],
 practice:[
  {kind:'change',view:'particles',sub:'water',from:90,to:110,key:'boils',offer:['melts','boils','condenses','none'],ask:'At sea level, Ozzie keeps heating water, starting at 90 °C. What happens when it reaches 100 °C?',say:'At sea level, Ozzie keeps heating water, starting at 90 degrees. What happens when it reaches 100 degrees?',
   result:'At 100 °C, at sea level, the water boiled. Bubbles of water vapour formed all through it.',why:{q:'What happens to the particles when water boils?',opts:['They move so fast that they break away and spread out as a gas','They melt','They grow bigger and burst'],a:0}},
  {kind:'evap',a:{temp:30,dish:'saucer'},b:{temp:10,dish:'saucer'},key:'a',ask:'Two saucers with the same amount of water. Saucer A is on a sunny windowsill at 30 °C. Saucer B is in a cool cupboard at 10 °C. Which dries first?',say:'Two saucers with the same amount of water. Saucer A is on a sunny windowsill at 30 degrees. Saucer B is in a cool cupboard at 10 degrees. Which dries first?',
   result:'Saucer A, the warmer one, dried first. Saucer B dried too, just more slowly.',why:{q:'Neither saucer got near 100 °C, where water boils at sea level. How did the water disappear?',opts:['It evaporated: water evaporates at any temperature, and faster when it’s warmer','It boiled','It soaked into the saucers'],a:0}},
  {kind:'evap',a:{temp:20,dish:'plate'},b:{temp:20,dish:'cup'},key:'a',ask:'The same amount of water, at the same temperature. A is spread on a wide plate. B is in a narrow cup. Which dries first?',
   result:'The wide plate dried first.',why:{q:'Why did the plate dry first?',opts:['It has more surface, so more particles can escape into the air at once','Plates are warmer than cups','The cup had more water'],a:0}},
  {kind:'dew',a:{temp:2,name:'ice water'},b:{temp:20,name:'water at room temperature'},key:'a',ask:'In a room at 20 °C, glass A holds ice water and glass B holds water at room temperature. Which gets wet on the outside?',say:'In a room at 20 degrees, glass A holds ice water and glass B holds water at room temperature. Which gets wet on the outside?',
   result:'Only the cold glass got wet on the outside.',why:{q:'Where did the drops on the outside of the cold glass come from?',opts:['Water vapour in the air cooled on the cold glass and condensed into drops','Water leaked through the glass','The ice melted outward'],a:0}},
  {kind:'change',view:'particles',sub:'water',from:110,to:50,key:'condenses',offer:['freezes','boils','condenses','none'],ask:'At sea level, Ozzie has a box full of water vapour at 110 °C. He cools the box to 50 °C. What happens?',say:'At sea level, Ozzie has a box full of water vapour at 110 degrees. He cools the box to 50 degrees. What happens?',
   result:'Most of the water vapour condensed back into liquid water.',why:{q:'What happens to the particles when a gas condenses?',opts:['They slow down and come close together again, as a liquid','They shrink','They turn into different particles'],a:0}}],
 play:[
  {id:'p3a',sub:'water',start:{temp:20},targets:['gas'],controls:['temp']},
  {id:'p3b',sub:'water',start:{temp:120},targets:['liquid'],controls:['temp']},
  {id:'p3c',sub:'water',start:{temp:-10},targets:['liquid','gas'],controls:['temp']},
  {id:'p3d',sub:'nitrogen',start:{temp:20},targets:['liquid'],controls:['temp']}]},
{n:4,icon:'🌧️',name:'The water cycle and salty ice',sub:'Where rain comes from, and why roads are salted',skill:'chem.water-cycle',ages:'10–11',game:'party',
 learn:['cycle','salt','roads'],
 practice:[
  {kind:'cycle',from:'evaporate',key:'condense',ask:'The Sun warms a lake, and some of its water evaporates into the air. High up, the air is cold. What happens next?',
   result:'The water vapour cooled and condensed into tiny drops. Lots of tiny drops make a cloud.',why:{q:'A cloud is made of…',opts:['tiny drops of liquid water, or tiny bits of ice','water vapour, which is a gas you can see','smoke'],a:0}},
  {kind:'cycle',from:'condense',key:'fall',ask:'In the cloud, the tiny drops bump together and grow. What happens next?',
   result:'The drops got too heavy to float, and fell as rain. In winter they can fall as snow.',why:{q:'Why does it sometimes snow instead of rain?',opts:['When the air up in the cloud is cold enough, below about 0 °C, the water freezes into snowflakes','Snow comes from different clouds that hold no water','Snow is frozen air'],a:0}},
  {kind:'temp',what:'frozen',a:{sub:'water',temp:-5,start:5},b:{sub:'water',temp:-5,salt:true,start:5},key:'a',ask:'It’s −5 °C. Puddle A is plain water. Puddle B has lots of road salt in it. Which puddle is frozen?',say:'It is minus 5 degrees. Puddle A is plain water. Puddle B has lots of road salt in it. Which puddle is frozen?',
   result:'Only the plain puddle froze. The salty puddle is still liquid.',why:{q:'Why didn’t the salty puddle freeze?',opts:['Salty water freezes at a lower temperature than plain water','Salt is warm','Salt soaks up all the water'],a:0}},
  {kind:'temp',what:'frozen',a:{sub:'water',temp:-15,salt:true,start:5},b:{sub:'water',temp:-5,salt:true,start:5},key:'a',ask:'Both puddles have lots of salt. Puddle A is at −15 °C. Puddle B is at −5 °C. Which puddle is frozen?',say:'Both puddles have lots of salt. Puddle A is at minus 15 degrees. Puddle B is at minus 5 degrees. Which puddle is frozen?',
   result:'Puddle A, at −15 °C, froze. Even very salty water freezes when it’s cold enough.',why:{q:'Why does salt help less on the coldest days?',opts:['Salty water freezes too, just at a lower temperature','Salt stops working at night','Cold air blows the salt away'],a:0}},
  {kind:'cycle',from:'collect',key:'evaporate',ask:'The rain has run into rivers and collected in a lake. The Sun comes out and warms the lake. What happens next?',
   result:'Some water evaporated again. The same water goes round and round: that’s why it’s called a cycle.',why:{q:'Where does the water in rain come from?',opts:['Water that evaporated from lakes, seas, rivers and plants','New water made inside the clouds','The Sun'],a:0}}],
 play:[
  {id:'p4a',sub:'water',start:{temp:-5,salt:false},targets:['liquid'],controls:['salt']},
  {id:'p4b',sub:'water',start:{temp:5,salt:true},targets:['solid'],controls:['temp'],temps:[-25,-15,-5,5]},
  {id:'p4c',sub:'water',start:{temp:-15,salt:false},targets:['liquid'],controls:['temp','salt'],temps:[-15,-5,5]},
  {id:'p4d',sub:'water',start:{temp:-25,salt:true},targets:['liquid'],controls:['temp','salt'],temps:[-25,-15,-5]}]}];

/* ---------- Games ---------- */
const GAMES={sort:{name:'State Sort',icon:'🗂️'},party:{name:'Particle Party',icon:'🎉'}};
const ladder=r=>r.temps||SUBSTANCES[r.sub].temps;
/* Every setting a Particle Party round allows. */
function setups(r){const temps=r.controls.includes('temp')?ladder(r):[r.start.temp],salts=r.controls.includes('salt')?[false,true]:[!!r.start.salt];
  return temps.flatMap(temp=>salts.map(salt=>({temp,salt})))}
const stateOf=(r,s)=>stateAt(r.sub,s.temp,s.salt);
const solutions=(r,step)=>setups(r).filter(s=>stateOf(r,s)===r.targets[step]);
/* Stars: each ▶ is a try; a round with more steps allows one more try per step. */
function starsFor(tries,steps=1){const extra=tries-steps;return extra<=1?3:extra<=3?2:1}
const sortStars=wrong=>wrong===0?3:wrong===1?2:1;
/* Ozzie's advice after a try that missed: what happened, and which way to go. dir: up (warmer), down (cooler), salt-on, salt-off. */
function advice(r,step,s){const got=stateOf(r,s),want=r.targets[step],S=SUBSTANCES[subOf(r.sub,s.salt)],nm=S.names[got],canT=r.controls.includes('temp'),canS=r.controls.includes('salt');
  const saltHelps=canS&&r.sub==='water'&&!s.salt&&stateAt(r.sub,s.temp,true)===want;
  const saltOffHelps=canS&&r.sub==='water'&&s.salt&&stateAt(r.sub,s.temp,false)===want;
  const order={solid:0,liquid:1,gas:2},dir=order[want]>order[got]?'up':'down';
  if(saltHelps)return{dir:'salt-on',text:`It’s still ${nm}. Salty water freezes at a lower temperature. Try adding salt.`};
  if(saltOffHelps)return{dir:'salt-off',text:`It’s still ${nm}. Salty water needs to be colder to freeze. Try plain water, with no salt.`};
  if(!canT)return{dir:'none',text:`It’s still ${nm}.`};
  if(want==='liquid'&&got==='solid')return{dir,text:`Still solid: it’s ${nm}. Make it warmer, past its melting temperature.`};
  if(want==='liquid'&&got==='gas')return{dir,text:`Still a gas: it’s ${nm}. Cool it down, but not too far.`};
  if(want==='solid')return{dir,text:`Not frozen yet: it’s ${nm}. Make it colder, below its freezing temperature.`};
  return{dir,text:`Not a gas yet: it’s ${nm}. Make it hotter, past its boiling temperature.`}}
/* The goal of a round, in words. */
function goal(r){const S=SUBSTANCES[r.sub],names=r.targets.map(t=>({solid:'a solid',liquid:'a liquid',gas:'a gas'})[t]);
  const what=S.short||S.name;return r.targets.length>1?`Turn the ${what.toLowerCase()} into ${names.join(', then into ')}.`:`Turn the ${what.toLowerCase()} into ${names[0]}.`}

const ALL={NEAR,ROOM,DEW,THINGS,LEFT_OUT,STATES,SUBSTANCES,HOTTEST,CYCLE,STAGES,DISH,CHANGES,stateAt,change,heatIn,dryTime,wetOutside,outcome,choices,subOf,
  LEVELS,GAMES,ladder,setups,stateOf,solutions,starsFor,sortStars,advice,goal};
if(typeof module!=='undefined')module.exports=ALL;else root.States=ALL;
})(typeof window!=='undefined'?window:this);
