/* 🛁 Sink or Float: the things, the reasons, the levels, the experiments and the Bath-time Sort game.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Float) and in Node
   (require('./float.js')): science-explorers/tests/floatkeys.js checks every outcome against a table written out separately,
   every question has exactly one right answer, every "why" matches what the thing is made of, and every game can be finished.

   What we teach (ages 4 to 8; NGSS K-2 properties of materials, Ontario Grade 2 and Saskatchewan Grade 1 to 2 materials):
   - Some things float on top of the water, some sink to the bottom. Guess first (a prediction), then test.
   - Light for its size floats, heavy for its size sinks. What a thing is made of matters: wood, cork and things full of air
     float; metal, stone and glass sink. It's the stuff, not the size: a wooden ball and a steel ball the same size do different things.
   - Shape matters too: a lump of clay sinks, the same clay made into a boat floats, and the boat sinks again once it's full of water.
   Every thing here is an ordinary household one in fresh tap water, and its outcome is always the same. Left out on purpose,
   because they can go either way: grapes, eggs, crayons, plastic toys and bricks (it depends on the plastic and trapped air),
   sealed cans, paper clips and foil balls (they can rest on the water's skin or trap air), oranges, potatoes and limes.

   Things: {id, w: name with a/an, out: 'float'|'sink', why: the reason key, skip: reasons never offered as a wrong "why"
            (they would be partly true, or puzzling), home: the level it belongs to, pic: emoji or an SVG key, sub: how much of it
            sits under the water when it floats (for the picture only), learnOnly: shown in Learn, not in the tub or the games}
   Skill IDs: sci.float.predict (level 1), sci.float.stuff (2), sci.float.shape (3). Level 4 mixes them. */
(function(F){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=t=>t[0].toUpperCase()+t.slice(1);

/* The reasons, each said about "it". `out` is what the reason makes happen. */
const REASONS={
 wood:  {out:'float',t:'It is made of wood, and wood is light for its size.'},
 air:   {out:'float',t:'It is full of air, so it is light for its size.'},
 cells: {out:'float',t:'It has lots of tiny air spaces inside, so it is light for its size.'},
 boat:  {out:'float',t:'Its boat shape holds lots of air, so the whole boat is light for its size.'},
 metal: {out:'sink', t:'It is made of metal, and metal is heavy for its size.'},
 stone: {out:'sink', t:'It is made of stone, and stone is heavy for its size.'},
 glass: {out:'sink', t:'It is made of glass, and glass is heavy for its size.'},
 solid: {out:'sink', t:'It is solid all the way through, with no air inside, so it is heavy for its size.'},
 lump:  {out:'sink', t:'Squashed into a lump, it has no air inside, so it is heavy for its size.'},
 filled:{out:'sink', t:'Water filled up the air space inside, so now it is heavy for its size.'}};

const T=(id,w,out,why,pic,o={})=>({id,w,out,why,pic,the:'the '+w.replace(/^(a|an) /,''),short:w.replace(/^(a|an) /,''),skip:o.skip||[],home:o.home||1,sub:o.sub==null?.5:o.sub,learnOnly:!!o.learnOnly});
const WOODY=['solid'];
const ITEMS=[
 /* Level 1: everyday things (11 float, 9 sink) */
 T('block','a wooden block','float','wood','svg:block',{skip:WOODY,sub:.55}),
 T('pencil','a wooden pencil','float','wood','✏️',{skip:WOODY,sub:.5}),
 T('apple','an apple','float','cells','🍎',{sub:.75}),
 T('lemon','a lemon','float','cells','🍋',{sub:.8}),
 T('leaf','a maple leaf','float','cells','🍁',{sub:.1}),
 T('cork','a cork','float','cells','svg:cork',{skip:WOODY,sub:.3}),
 T('sponge','a dry sponge','float','cells','🧽',{sub:.4}),
 T('duck','a rubber duck','float','air','svg:duck',{sub:.25}),
 T('ball','a soccer ball','float','air','⚽',{sub:.1}),
 T('bottle','an empty bottle with its lid on','float','air','svg:bottle',{sub:.3}),
 T('pingpong','a ping-pong ball','float','air','svg:pingpong',{sub:.1}),
 T('coin','a coin','sink','metal','svg:coin'),
 T('key','a metal key','sink','metal','🔑'),
 T('spoon','a metal spoon','sink','metal','svg:spoon'),
 T('fork','a metal fork','sink','metal','svg:fork'),
 T('bolt','a nut and bolt','sink','metal','🔩'),
 T('padlock','a padlock','sink','metal','🔒'),
 T('nail','a nail','sink','metal','svg:nail'),
 T('rock','a rock from the garden','sink','stone','svg:rock'),
 T('marble','a glass marble','sink','glass','svg:marble'),
 /* Level 2: the same size and shape, different stuff */
 T('woodball','a wooden ball','float','wood','svg:woodball',{skip:WOODY,home:2,sub:.55}),
 T('steelball','a steel ball','sink','metal','svg:steelball',{home:2}),
 T('golf','a golf ball','sink','solid','svg:golf',{home:2}),
 T('woodspoon','a wooden spoon','float','wood','svg:woodspoon',{skip:WOODY,home:2,sub:.5}),
 T('metalblock','a metal block','sink','metal','svg:metalblock',{home:2}),
 T('woodruler','a wooden ruler','float','wood','svg:woodruler',{skip:WOODY,home:2,sub:.5}),
 T('metalruler','a metal ruler','sink','metal','svg:metalruler',{home:2}),
 T('pebble','a pebble','sink','stone','svg:pebble',{home:2}),
 T('log','a big log','float','wood','svg:log',{skip:WOODY,home:2,learnOnly:true,sub:.6}),
 /* Level 3: change the shape. A metal bowl or foil boat is still metal, and clay is earthy, so the reasons that would be partly true of them are skipped. */
 T('claylump','a lump of clay','sink','lump','svg:claylump',{home:3}),
 T('clayboat','a clay boat','float','boat','svg:clayboat',{home:3,skip:['stone'],sub:.45}),
 T('clayfull','a clay boat full of water','sink','filled','svg:clayfull',{home:3,skip:['boat']}),
 T('bowl','an empty metal bowl','float','boat','svg:bowl',{home:3,skip:['metal'],sub:.35}),
 T('bowlfull','a metal bowl full of water','sink','filled','svg:bowlfull',{home:3,skip:['metal','boat']}),
 T('foilboat','a foil boat','float','boat','svg:foilboat',{home:3,skip:['metal'],sub:.2})];
const ITEM=Object.fromEntries(ITEMS.map(x=>[x.id,x]));
const outcome=id=>ITEM[id].out;
const reason=id=>REASONS[ITEM[id].why].t;
const verb=(id,o=outcome(id))=>o==='float'?'floats':'sinks';
/* "The cork floats." / "The coin sinks to the bottom." */
const result=id=>`${cap(ITEM[id].the)} ${outcome(id)==='float'?'floats':'sinks to the bottom'}.`;

/* Pairs: two things put in side by side. size: 'same' (same size and shape), 'about' (about the same size), or 'any'. */
const PAIRS=[
 {id:'balls',  a:'woodball',b:'steelball', size:'same', lead:'They are the same size and the same shape.'},
 {id:'ppgolf', a:'pingpong',b:'golf',      size:'about',lead:'They are about the same size.'},
 {id:'spoons', a:'woodspoon',b:'spoon',    size:'same', lead:'They are the same size and the same shape.'},
 {id:'blocks', a:'block',b:'metalblock',   size:'same', lead:'They are the same size and the same shape.'},
 {id:'rulers', a:'woodruler',b:'metalruler',size:'same',lead:'They are the same size and the same shape.'},
 {id:'corkpeb',a:'cork',b:'pebble',        size:'same', lead:'They are the same size.'},
 {id:'clay',   a:'claylump',b:'clayboat',  size:'any',  lead:'The same clay, in two shapes.'},
 {id:'clayfill',a:'clayboat',b:'clayfull', size:'any',  lead:'Two clay boats, the same shape. One is full of water.'},
 {id:'bowlspoon',a:'spoon',b:'bowl',       size:'any',  lead:'They are both made of metal.'},
 {id:'bowls',  a:'bowl',b:'bowlfull',      size:'any',  lead:'Two metal bowls, the same shape. One is full of water.'},
 {id:'foilcoin',a:'coin',b:'foilboat',     size:'any',  lead:'They are both made of metal.'}];
const PAIR=Object.fromEntries(PAIRS.map(p=>[p.id,p]));

const TOPIC={predict:{n:1,name:'float or sink'},stuff:{n:2,name:'same size, different stuff'},shape:{n:3,name:'changing the shape'}};
const L1=ITEMS.filter(x=>x.home===1).map(x=>x.id);
const LEVELS=[
 {n:1,name:'Float or sink?',topic:'predict',blurb:'Guess, then drop it in the tub and see.',
  singles:L1,pairs:[],heap:L1,
  learn:[
   {id:'float',e:'⬆️',title:'Floats',say:'Some things float. They stay up on top of the water.',show:['block','apple','duck','cork']},
   {id:'sink',e:'⬇️',title:'Sinks',say:'Some things sink. They go down, down, down to the bottom.',show:['coin','key','rock','marble']},
   {id:'guess',e:'🤔',title:'Guess first',say:'Scientists guess first. A guess like that is called a prediction. Then they test it to find out. Getting a surprise is part of science!',show:['lemon','spoon','sponge','padlock']},
   {id:'why',e:'💡',title:'Why?',say:'Things that are light for their size float, like wood, cork and things full of air. Things that are heavy for their size sink, like metal, stone and glass.',show:['pencil','ball','fork','marble']}]},
 {n:2,name:'Same size, different stuff',topic:'stuff',blurb:'Two things the same size. Does one sink and one float?',
  singles:[],pairs:['balls','ppgolf','spoons','blocks','rulers','corkpeb'],
  heap:['woodball','steelball','pingpong','golf','woodspoon','spoon','block','metalblock','woodruler','metalruler','cork','pebble'],
  learn:[
   {id:'same',e:'⚖️',title:'Same size',say:'These two balls are the same size and the same shape. One is wood and one is steel. Tap them and watch!',show:['woodball','steelball']},
   {id:'stuff',e:'🔍',title:'The stuff',say:'What a thing is made of matters. Wood is light for its size, so it floats. Metal is heavy for its size, so it sinks.',show:['woodspoon','spoon','block','metalblock']},
   {id:'size',e:'📏',title:'Big or small?',say:'Size is not the secret. A big log floats, and a little pebble sinks. A golf ball is solid inside, so it sinks. A ping-pong ball is full of air, so it floats.',show:['log','pebble','pingpong','golf']}]},
 {n:3,name:'Change the shape',topic:'shape',blurb:'A lump of clay sinks. Can you make it float?',
  singles:['foilboat'],pairs:['clay','clayfill','bowlspoon','bowls','foilcoin'],
  heap:['claylump','clayboat','clayfull','bowl','bowlfull','foilboat','spoon','coin'],
  learn:[
   {id:'lump',e:'✊',title:'A lump',say:'Clay is heavy for its size. Squash it into a lump and it sinks.',show:['claylump']},
   {id:'boat',e:'⛵',title:'A boat',say:'Now make the same clay into a boat with tall sides. It floats! The boat shape holds lots of air, so the whole boat is light for its size.',show:['claylump','clayboat','foilboat']},
   {id:'fill',e:'💧',title:'Fill it up',say:'Fill a boat with water and the air is gone. Down it goes!',show:['clayboat','clayfull','bowl','bowlfull']},
   {id:'ships',e:'🚢',title:'Big ships',say:'A metal spoon sinks, but an empty metal bowl floats. Big ships are made of steel, and they float because of their boat shape.',show:['spoon','bowl']}]},
 {n:4,name:'Bath-time mix',topic:'mix',blurb:'Everything mixed up, and a tub to try anything.',
  singles:L1,pairs:['balls','ppgolf','spoons','blocks','rulers','corkpeb','clay','clayfill','bowlspoon','bowls','foilcoin'],
  heap:ITEMS.filter(x=>!x.learnOnly).map(x=>x.id),learn:[]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
const skillOf=(n,id)=>{const L=levelOf(n),t=L.topic==='mix'?Object.keys(TOPIC).find(k=>TOPIC[k].n===ITEM[id].home):L.topic;return'sci.float.'+t};

/* The "why" question about one thing. n = how many reasons to choose from (2 for Sprouts, 3 for Rookies).
   Wrong reasons come from the other outcome (so they are never true of it), never from its `skip` list.
   With a same-size partner, one wrong reason is "It is bigger (or smaller) than the other one", which can't be true. */
function whyOf(id,n,partner){const it=ITEM[id],right=REASONS[it.why].t;
  const pool=shuffle(Object.keys(REASONS).filter(k=>REASONS[k].out!==it.out&&k!==it.why&&!it.skip.includes(k)).map(k=>({k,t:REASONS[k].t})));
  const wrong=[];
  if(partner)wrong.push({k:'size',t:`It is ${pick(['bigger','smaller'])} than ${ITEM[partner].the}.`});
  for(const w of pool){if(wrong.length>=n-1)break;wrong.push(w)}
  const opts=shuffle([{k:it.why,t:right},...wrong.slice(0,n-1)]);
  return{q:`Why does ${it.the} ${it.out}?`,opts:opts.map(o=>o.t),keys:opts.map(o=>o.k),a:opts.findIndex(o=>o.k===it.why)}}

/* One experiment: Predict → Test → Explain.
   o = {level: 1..4, n: why choices (2 or 3), avoid: keys used already in this practice}
   Returns {kind:'one'|'pair', key, items:[ids], ask, say, choices:[{id,label,pic}], ans, result, why:{q,opts,a,keys,about}, skill} */
function question(o){const L=levelOf(o.level),n=o.n||3,avoid=new Set(o.avoid||[]);
  const keys=[...L.singles.map(id=>'one:'+id),...L.pairs.map(p=>'pair:'+p)];
  let free=keys.filter(k=>!avoid.has(k));if(!free.length)free=keys.filter(k=>k!==o.last);
  const key=pick(free),[kind,id]=key.split(':');let q;
  if(kind==='one'){const it=ITEM[id];
    q={kind,key,items:[id],ask:`Will ${it.the} float or sink?`,
      choices:[{id:'float',label:'It will float',pic:'⬆️'},{id:'sink',label:'It will sink',pic:'⬇️'}],ans:it.out,
      result:result(id),why:{...whyOf(id,n),about:id},skill:skillOf(L.n,id)}}
  else{const p=PAIR[id],ask=pick(['float','sink']),ab=shuffle([p.a,p.b]);
    const ans=ab.filter(x=>outcome(x)===ask),aid=ans.length===1?ans[0]:'both';
    q={kind,key,pair:id,items:ab,ask:`${p.lead} Which one will ${ask}?`,
      choices:[...ab.map(x=>({id:x,label:cap(ITEM[x].the),pic:ITEM[x].pic})),{id:'both',label:'Both of them',pic:''}],ans:aid,
      result:ab.map(x=>result(x).replace(/\.$/,'')).join(', and ').replace(/, and T/,', and t')+'.',
      why:{...whyOf(aid==='both'?ab[0]:aid,n,p.size==='same'?ab.find(x=>x!==aid):null),about:aid==='both'?ab[0]:aid},
      skill:skillOf(L.n,aid==='both'?ab[0]:aid)}}
  q.say=q.ask+(q.kind==='one'?'':' '+q.choices.map(c=>c.label).join(', or, ')+'?');return q}

/* 🛁 Bath-time Sort. A heap of 8 things: put each one in Floats or Sinks. A wrong one goes back on the heap after Bea shows
   what really happens, so the game can always be finished: 8 right to finish. Fewer wrong tries, more stars. */
const GOAL=8;
function heapFor(n){const pool=levelOf(n).heap,f=shuffle(pool.filter(x=>outcome(x)==='float')),s=shuffle(pool.filter(x=>outcome(x)==='sink'));
  const h=[...f.slice(0,3),...s.slice(0,3)],rest=shuffle([...f.slice(3),...s.slice(3)]);return shuffle([...h,...rest.slice(0,GOAL-h.length)])}
function sortGame(n){const g={level:n,heap:heapFor(n),placed:[],right:0,misses:0,
  drop(id,bin){if(!g.heap.includes(id))return{gone:true};const out=outcome(id),ok=out===bin;
    if(ok){g.heap.splice(g.heap.indexOf(id),1);g.placed.push({id,bin});g.right++}else g.misses++;
    return{ok,out,id,result:result(id),why:reason(id),skill:skillOf(n,id),done:g.right>=GOAL}},
  /* Sunshine: Bea puts k things in the right place to start. */
  head(k){const put=[];for(let i=0;i<k&&g.heap.length;i++){const id=g.heap[0];g.drop(id,outcome(id));put.push(id)}return put},
  get done(){return g.right>=GOAL},
  stars(){return g.misses<=1?3:g.misses<=3?2:1}};return g}

/* Pictures: an emoji (all from Emoji 11 or older, so they show on older tablets) or a small SVG drawn here. */
const W='#c98b4a',WT='#e3ab6b',WS='#a46a31',ST='#9aa3ad',STT='#c9d0d8',STS='#727b85',CL='#d0684a',CLD='#a94c32',WA='#7cc4f0';
const S=(b,label)=>`<svg viewBox="0 0 100 100" role="img" aria-label="${label}">${b}</svg>`;
/* The cube is drawn 1.3 times bigger about its middle so it fills its picture box like the emoji beside it (Dec 23). */
const cube=(t,f,s,extra='')=>`<g transform="matrix(1.3 0 0 1.3 -15 -16.5)"><path d="M20 38 L50 24 L80 38 L50 52Z" fill="${t}"/><path d="M20 38 L50 52 L50 86 L20 72Z" fill="${f}"/><path d="M80 38 L50 52 L50 86 L80 72Z" fill="${s}"/>${extra}</g>`;
const spoonP=(c,d)=>`<g transform="rotate(-35 50 50)"><ellipse cx="50" cy="26" rx="13" ry="18" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="46" y="42" width="8" height="48" rx="4" fill="${c}" stroke="${d}" stroke-width="3"/></g>`;
const ruler=(c,d)=>`<g transform="rotate(-20 50 50)"><rect x="6" y="40" width="88" height="20" rx="3" fill="${c}" stroke="${d}" stroke-width="3"/>${[16,26,36,46,56,66,76,86].map((x,i)=>`<path d="M${x} 41 v${i%2?6:10}" stroke="${d}" stroke-width="2.5"/>`).join('')}</g>`;
const ballP=(c,d,extra='')=>`<circle cx="50" cy="52" r="30" fill="${c}" stroke="${d}" stroke-width="3"/>${extra}<ellipse cx="40" cy="40" rx="9" ry="6" fill="#fff" opacity=".45"/>`;
const boat=(c,d)=>`<path d="M12 44 H88 L76 76 H24Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`;
const bowlP=`<path d="M10 42 H90 Q88 82 50 84 Q12 82 10 42Z" fill="${STT}" stroke="${STS}" stroke-width="3"/><ellipse cx="50" cy="42" rx="40" ry="7" fill="${ST}" stroke="${STS}" stroke-width="3"/>`;
const PICS={
 block:S(cube(WT,W,WS,'<path d="M26 50 q8 4 18 4 M26 62 q8 4 18 4" stroke="#8a5523" stroke-width="2" fill="none"/>'),'a wooden block'),
 cork:S(`<rect x="30" y="26" width="40" height="56" rx="6" fill="#c9a06a" stroke="#8c6a3c" stroke-width="3"/><ellipse cx="50" cy="26" rx="20" ry="6" fill="#ddb985" stroke="#8c6a3c" stroke-width="3"/>${[[40,44],[58,52],[44,64],[60,72],[50,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#8c6a3c"/>`).join('')}`,'a cork'),
 duck:S('<ellipse cx="48" cy="66" rx="34" ry="20" fill="#ffd23f" stroke="#c99a00" stroke-width="3"/><circle cx="66" cy="38" r="17" fill="#ffd23f" stroke="#c99a00" stroke-width="3"/><path d="M80 38 l14 4 l-14 6z" fill="#f07c22"/><circle cx="70" cy="33" r="3.5" fill="#222"/><path d="M28 60 q14 -8 24 4" stroke="#c99a00" stroke-width="3" fill="none"/>','a rubber duck'),
 bottle:S('<rect x="40" y="8" width="20" height="12" rx="3" fill="#1f6fc0"/><path d="M42 20 h16 v8 q14 6 14 20 v38 q0 6 -6 6 h-32 q-6 0 -6 -6 v-38 q0 -14 14 -20z" fill="#d6efff" stroke="#5b9fd6" stroke-width="3"/><path d="M34 54 h32" stroke="#5b9fd6" stroke-width="2"/>','an empty bottle with its lid on'),
 pingpong:S(ballP('#ff9a3d','#d2701b'),'a ping-pong ball'),
 coin:S('<circle cx="50" cy="50" r="34" fill="#e8b93a" stroke="#a87b08" stroke-width="4"/><circle cx="50" cy="50" r="25" fill="none" stroke="#a87b08" stroke-width="2.5"/><ellipse cx="40" cy="38" rx="8" ry="5" fill="#fff" opacity=".4"/>','a coin'),
 spoon:S(spoonP(STT,STS),'a metal spoon'),
 fork:S(`<g transform="rotate(-35 50 50)"><path d="M38 8 v22 q0 10 12 12 q12 -2 12 -12 v-22" fill="none" stroke="${STS}" stroke-width="5"/><path d="M46 8 v22 M54 8 v22" stroke="${STS}" stroke-width="4"/><rect x="46" y="40" width="8" height="50" rx="4" fill="${STT}" stroke="${STS}" stroke-width="3"/></g>`,'a metal fork'),
 nail:S(`<g transform="rotate(-30 50 50)"><rect x="30" y="12" width="40" height="9" rx="3" fill="${ST}" stroke="${STS}" stroke-width="3"/><path d="M45 21 h10 v58 l-5 12 l-5 -12z" fill="${STT}" stroke="${STS}" stroke-width="3" stroke-linejoin="round"/></g>`,'a nail'),
 rock:S('<path d="M16 70 L22 42 L44 26 L70 30 L86 52 L80 76 L46 84Z" fill="#8f8f8f" stroke="#5e5e5e" stroke-width="3" stroke-linejoin="round"/><path d="M44 26 L50 50 L80 76 M50 50 L22 42" stroke="#6f6f6f" stroke-width="2" fill="none"/>','a rock'),
 marble:S('<circle cx="50" cy="52" r="26" fill="#7fc4ff" fill-opacity=".85" stroke="#2f78c4" stroke-width="3"/><path d="M32 56 q14 -22 36 -6" stroke="#e8412c" stroke-width="5" fill="none"/><ellipse cx="42" cy="42" rx="7" ry="5" fill="#fff" opacity=".7"/>','a glass marble'),
 woodball:S(ballP(W,WS,'<path d="M26 46 q24 -8 48 4 M24 60 q26 -6 52 4" stroke="#8a5523" stroke-width="2" fill="none"/>'),'a wooden ball'),
 steelball:S(ballP(STT,STS),'a steel ball'),
 golf:S(ballP('#fbfbfb','#9aa0a6',[[38,56],[50,48],[62,56],[44,68],[58,68],[50,60],[34,44],[66,44],[50,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#c7ccd1"/>`).join('')),'a golf ball'),
 woodspoon:S(spoonP(W,WS),'a wooden spoon'),
 metalblock:S(cube(STT,ST,STS),'a metal block'),
 woodruler:S(ruler(WT,WS),'a wooden ruler'),
 metalruler:S(ruler(STT,STS),'a metal ruler'),
 pebble:S('<ellipse cx="50" cy="56" rx="20" ry="26" fill="#8f8f8f" stroke="#5e5e5e" stroke-width="3"/><ellipse cx="44" cy="46" rx="6" ry="4" fill="#fff" opacity=".3"/>','a pebble'),
 log:S(`<rect x="8" y="34" width="76" height="36" fill="${W}" stroke="${WS}" stroke-width="3"/><ellipse cx="84" cy="52" rx="10" ry="18" fill="${WT}" stroke="${WS}" stroke-width="3"/><ellipse cx="84" cy="52" rx="4" ry="8" fill="none" stroke="${WS}" stroke-width="2"/><path d="M16 44 h40 M24 58 h44" stroke="#8a5523" stroke-width="2"/>`,'a big log'),
 claylump:S(`<path d="M20 74 Q12 50 32 38 Q50 24 70 36 Q90 48 82 72 Q60 84 20 74Z" fill="${CL}" stroke="${CLD}" stroke-width="3"/>`,'a lump of clay'),
 clayboat:S(boat(CL,CLD),'a clay boat'),
 clayfull:S(boat(CL,CLD)+`<path d="M17 50 H83 L74 72 H26Z" fill="${WA}"/>`,'a clay boat full of water'),
 bowl:S(bowlP,'an empty metal bowl'),
 bowlfull:S(bowlP+`<ellipse cx="50" cy="44" rx="36" ry="5" fill="${WA}"/>`,'a metal bowl full of water'),
 foilboat:S('<path d="M10 46 L22 44 L30 48 L40 43 L52 47 L62 43 L74 47 L90 44 L78 76 L22 76Z" fill="#dfe4ea" stroke="#8d96a0" stroke-width="3" stroke-linejoin="round"/><path d="M30 56 l8 10 M52 54 l6 12 M66 58 l4 8" stroke="#aab2bb" stroke-width="2"/>','a foil boat')};
/* The picture for a thing. label: '' hides it from screen readers (inside a button that is already named). */
function pic(id,label){const p=ITEM[id].pic,l=label==null?ITEM[id].short:label;
  if(p.startsWith('svg:')){const s=PICS[p.slice(4)];return l?s.replace(/aria-label="[^"]*"/,`aria-label="${l}"`):s.replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')}
  return l?`<span class="emo" role="img" aria-label="${l}">${p}</span>`:`<span class="emo" aria-hidden="true">${p}</span>`}

Object.assign(F,{REASONS,ITEMS,ITEM,PAIRS,PAIR,LEVELS,TOPIC,GOAL,PICS,levelOf,outcome,reason,result,verb,whyOf,question,sortGame,heapFor,pic,skillOf});
})(typeof window!=='undefined'?(window.Float=window.Float||{}):module.exports);
