/* 🐭 Compare It: taller, longer, heavier and holds more, by looking and testing, before any numbers or units.
   Plain data and functions with no page code, so the same file runs in the browser (window.Compare) and in Node
   (require('./compare.js')): measure-lab/tests/comparekeys.js makes thousands of questions and checks that each has exactly
   one right answer that a child could see or test (sizes far enough apart, a balance that tips the right way, a pour test
   that spills or doesn't).

   What we teach (see plans/measure-lab-plan.md):
   - Preschool and Pre-K (Saskatchewan's guide for 3- to 5-year-olds, sorting and comparing): taller and shorter, longer and shorter.
   - Kindergarten (Saskatchewan SSK.1; Common Core K.MD.1 and K.MD.2): compare length, mass and capacity directly. Line up the
     ends before you compare lengths; on a balance the heavier side goes down; big things aren't always heavy; pour one into
     the other to see which holds more, because a taller glass doesn't always hold more.
   - Grade 1 (Saskatchewan SS1.1; Common Core 1.MD.1): put three things in order.
   Skill IDs: meas.cmp.<idea>. */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

/* Colours a child can name, each with its fill. Two things in one question never share a colour. */
const COLS=[['red','#e8412c'],['blue','#1f6fc0'],['yellow','#f2c230'],['green','#3d9a3a'],['purple','#8a5ae0'],['orange','#f08a24'],['pink','#e2627a']];
/* Upright things (taller and shorter): drawn standing on one line, h from 1 to 10 */
const UP=[{kind:'tower',w:'tower'},{kind:'flower',w:'flower'},{kind:'candle',w:'candle'},{kind:'tree',w:'tree'}];
/* Long things (longer and shorter): drawn lying down from one start line, len from 2 to 10 */
const LONG=[{kind:'pencil',w:'pencil'},{kind:'ribbon',w:'ribbon'},{kind:'train',w:'train'},{kind:'snake',w:'snake'}];
/* Things to weigh, with a true mass in grams and how big each looks (size 1 to 5). Pairs are only asked when one is at least
   3 times heavier, so the balance tips clearly. "Big but light" pairs (a balloon and an apple) are asked on purpose. */
const THINGS=[
 {id:'leaf',e:'🍃',w:'leaf',g:1,size:2},{id:'balloon',e:'🎈',w:'balloon',g:3,size:5},{id:'strawberry',e:'🍓',w:'strawberry',g:15,size:1},
 {id:'egg',e:'🥚',w:'egg',g:60,size:2},{id:'apple',e:'🍎',w:'apple',g:180,size:2},{id:'teddy',e:'🧸',w:'teddy bear',g:250,size:4},
 {id:'ball',e:'⚽',w:'soccer ball',g:430,size:4},{id:'books',e:'📚',w:'pile of books',g:1500,size:3},{id:'brick',e:'🧱',w:'brick',g:2500,size:2},
 {id:'melon',e:'🍉',w:'watermelon',g:5000,size:4}];
const THING=Object.fromEntries(THINGS.map(x=>[x.id,x]));
/* Containers (holds more): round like a cylinder, so what one holds is width × width × height. The pour test fills the left
   one and pours it into the right one; the drawing shows exactly that much water. */
const POTS=[{kind:'glass',w:'glass',wd:3,ht:9},{kind:'cup',w:'cup',wd:4,ht:4},{kind:'bowl',w:'bowl',wd:8,ht:3},{kind:'jug',w:'jug',wd:5,ht:7},
 {kind:'bucket',w:'bucket',wd:7,ht:6},{kind:'mug',w:'mug',wd:4,ht:5},{kind:'bottle',w:'bottle',wd:3,ht:10},{kind:'vase',w:'vase',wd:5,ht:10}];
const vol=p=>p.wd*p.wd*p.ht;

/* ---------- Levels ---------- */
const LEVELS=[
 {n:1,id:'tall',name:'Tall and short',blurb:'Which one is taller? Which one is shorter?',stage:-2,types:['taller','shorter'],sk:'Pre-K guide: comparing',cc:'K.MD.2',
  learn:[{id:'taller',e:'🗼',title:'Taller',say:'Look at the two towers. The taller one reaches higher, closer to the sky.',show:{up:[3,7]}},
   {id:'shorter',e:'🌼',title:'Shorter',say:'The shorter flower is lower. It doesn\'t reach as high as the other one.',show:{up:[8,4],kind:'flower'}},
   {id:'ground',e:'⬇️',title:'Stand them side by side',say:'To see which is taller, stand things side by side on the same floor. Then look at the tops.',show:{up:[5,9],kind:'tree'}}]},
 {n:2,id:'long',name:'Long and short',blurb:'Line up the ends, then see which is longer.',stage:-1,types:['longer','shorterL','lineup'],sk:'Pre-K guide: comparing',cc:'K.MD.2',
  learn:[{id:'longer',e:'✏️',title:'Longer',say:'These pencils start at the same line. The longer one goes farther.',show:{long:[4,8]}},
   {id:'lineup',try:'Try it. Tap Line them up.',e:'📏',title:'Line up the ends',say:'If the ends don\'t start at the same place, you can be tricked. Slide them to the line first, then look at the other end.',show:{long:[8,5],off:[0,4]}},
   {id:'shorterL',e:'🐍',title:'Shorter',say:'The shorter snake stops sooner. Both start at the line.',show:{long:[9,5],kind:'snake'}}]},
 {n:3,id:'heavy',name:'Heavy and light',blurb:'On a balance, the heavier side goes down.',stage:0,types:['heavier','lighter','heavier'],sk:'SSK.1',cc:'K.MD.2',
  learn:[{id:'balance',try:'Try it. Tap Weigh them.',e:'⚖️',title:'The balance',say:'This is a balance. Put one thing on each side. The heavier side goes down, and the lighter side goes up.',show:{weigh:['apple','books']}},
   {id:'biglight',try:'Try it. Tap Weigh them.',e:'🎈',title:'Big is not always heavy',say:'A balloon is big but very light. An apple is small but heavier. The balance shows the truth.',show:{weigh:['balloon','apple']}},
   {id:'feel',try:'Try it. Tap Weigh them.',e:'🤲',title:'Hold one in each hand',say:'You can feel it too. Hold one thing in each hand. The hand that is pulled down more holds the heavier one.',show:{weigh:['teddy','brick']}}]},
 {n:4,id:'holds',name:'Holds more',blurb:'Pour one into the other to see which holds more.',stage:0,types:['holdsmore','holdsless','holdsmore'],sk:'SSK.1',cc:'K.MD.2',
  learn:[{id:'pour',try:'Try it. Tap the button with the water drop.',e:'🫗',title:'Pour to find out',say:'Fill one with water and pour it into the other. If the water spills over, the first one holds more. If there is room left, the second one holds more.',show:{pots:['jug','cup']}},
   {id:'tallthin',try:'Try it. Tap the button with the water drop.',e:'🥛',title:'Tall is not always more',say:'A tall, thin glass can hold less than a short, wide bowl. Pour and see.',show:{pots:['glass','bowl']}}]},
 {n:5,id:'order',name:'Put them in order',blurb:'Three things, from shortest to tallest or lightest to heaviest.',stage:1,types:['order','orderL','tallest','order'],sk:'SS1.1',cc:'1.MD.1',
  learn:[{id:'order',e:'🔢',title:'In order',say:'To put three things in order, find the shortest first, then the next, then the tallest. Each one is a little taller than the one before.',show:{up:[2,5,8]}},
   {id:'orderL',e:'🚂',title:'Shortest to longest',say:'Line up the ends at the start line. The shortest train stops first and the longest goes farthest.',show:{long:[3,6,9],kind:'train'}}]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
const SKILLS={
 'meas.cmp.tall':{name:'Which one is taller or shorter',level:1,card:'taller'},
 'meas.cmp.long':{name:'Which one is longer or shorter',level:2,card:'longer'},
 'meas.cmp.lineup':{name:'Lining up the ends before comparing',level:2,card:'lineup'},
 'meas.cmp.heavy':{name:'Which one is heavier on a balance',level:3,card:'balance'},
 'meas.cmp.biglight':{name:'Big things that are light',level:3,card:'biglight'},
 'meas.cmp.holds':{name:'Which one holds more',level:4,card:'pour'},
 'meas.cmp.tallthin':{name:'Tall glasses that hold less',level:4,card:'tallthin'},
 'meas.cmp.order':{name:'Putting three things in order',level:5,card:'order'}};
const coachPick=miss=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Questions ----------
   Every question is answered by tapping a picture (nothing to read). items: what's drawn, in order, each with an id,
   its colour and its spoken name ("the red tower"). */
const the=(c,w)=>`the ${c} ${w}`;
function colours(n){return shuffle(COLS.slice()).slice(0,n)}
/* n different sizes from lo to hi, each at least gap apart */
function sizes(n,lo,hi,gap){for(let g=0;g<500;g++){const s=Array.from({length:n},()=>rnd(lo,hi)).sort((a,b)=>a-b);if(s.every((x,i)=>i===0||x-s[i-1]>=gap))return shuffle(s)}
  return shuffle(Array.from({length:n},(_,i)=>lo+i*gap))}
function upright(n,kind){const k=kind?UP.find(x=>x.kind===kind):pick(UP),cs=colours(n),hs=sizes(n,2,10,n===2?3:2);
  return hs.map((h,i)=>({id:'i'+i,kind:k.kind,col:cs[i][1],cn:cs[i][0],h,w:the(cs[i][0],k.w)}))}
function lying(n,kind){const k=kind?LONG.find(x=>x.kind===kind):pick(LONG),cs=colours(n),ls=sizes(n,2,10,n===2?3:2);
  return ls.map((len,i)=>({id:'i'+i,kind:k.kind,col:cs[i][1],cn:cs[i][0],len,off:0,w:the(cs[i][0],k.w)}))}
const big=(items,f)=>items.reduce((a,b)=>f(b)>f(a)?b:a),small=(items,f)=>items.reduce((a,b)=>f(b)<f(a)?b:a);
/* pairs that differ by 3 times or more; half of them big-but-light (the bigger-looking one is the lighter one) */
function weighPair(trick){const ok=[];for(const a of THINGS)for(const b of THINGS)if(a!==b&&b.g>=3*a.g)ok.push([a,b]);
  const tricky=ok.filter(([a,b])=>a.size>b.size),plain=ok.filter(([a,b])=>a.size<=b.size);return shuffle(pick(trick&&tricky.length?tricky:plain).slice())}
/* pot pairs whose volumes differ by 1.6 times or more, sometimes with the taller one holding less */
function potPair(trick){const ok=[];for(const a of POTS)for(const b of POTS)if(a!==b&&vol(b)>=1.6*vol(a))ok.push([a,b]);
  const tricky=ok.filter(([a,b])=>a.ht>b.ht),plain=ok.filter(([a,b])=>a.ht<=b.ht);return shuffle(pick(trick&&tricky.length?tricky:plain).slice())}

function question(o){const type=o.type||'taller',L=levelOf(o.level)||LEVELS[0];let q;
  if(type==='taller'||type==='shorter'){const it=upright(2),ans=(type==='taller'?big(it,x=>x.h):small(it,x=>x.h)).id,w=it[0].kind==='tower'?'tower':it[0].kind;
    q={mode:'tap',pic:'up',items:it,ans,skill:'meas.cmp.tall',ask:`Tap the ${type} ${w}.`,
      why:`${cap(it.find(x=>x.id===ans).w)} ${type==='taller'?'reaches higher':"doesn't reach as high"}. Look at the tops.`}}
  else if(type==='longer'||type==='shorterL'||type==='lineup'){const it=lying(2),longer=type!=='shorterL',ans=(longer?big(it,x=>x.len):small(it,x=>x.len)).id;
    /* lineup: the shorter one starts farther along, so its far end sticks out past the longer one's. Tap "Line them up" to see. */
    if(type==='lineup'){const s=small(it,x=>x.len),b=big(it,x=>x.len);s.off=Math.min(10-s.len+1,b.len-s.len+rnd(1,2))}
    q={mode:'tap',pic:'long',items:it,ans,skill:type==='lineup'?'meas.cmp.lineup':'meas.cmp.long',lineup:type==='lineup',
      ask:`Tap the ${longer?'longer':'shorter'} ${it[0].kind}.`,why:`${cap(it.find(x=>x.id===ans).w)} ${longer?'goes farther':'stops sooner'} when both start at the line.`+(type==='lineup'?' Always line up the ends first.':'')}}
  else if(type==='heavier'||type==='lighter'){const trick=Math.random()<.5,[a,b]=weighPair(trick),it=[a,b].map((x,i)=>({id:x.id,e:x.e,size:x.size,g:x.g,w:'the '+x.w}));
    const ans=(type==='heavier'?big(it,x=>x.g):small(it,x=>x.g)).id,heavy=big(it,x=>x.g),light=small(it,x=>x.g),bigLight=light.size>heavy.size;
    q={mode:'tap',pic:'weigh',items:it,ans,skill:bigLight?'meas.cmp.biglight':'meas.cmp.heavy',ask:`Which one is ${type}? Tap it.`,
      why:`${cap(heavy.w)} is heavier, so its side of the balance goes down.`+(bigLight?` ${cap(light.w)} is bigger, but it's lighter.`:'')}}
  else if(type==='holdsmore'||type==='holdsless'){const trick=Math.random()<.5,pair=potPair(trick),cs=colours(2),it=pair.map((p,i)=>({id:'i'+i,kind:p.kind,wd:p.wd,ht:p.ht,v:vol(p),col:cs[i][1],cn:cs[i][0],w:the(cs[i][0],p.w)}));
    const more=type==='holdsmore',ans=(more?big(it,x=>x.v):small(it,x=>x.v)).id,m=big(it,x=>x.v),l=small(it,x=>x.v),tallLess=l.ht>m.ht;
    q={mode:'tap',pic:'pots',items:it,ans,skill:tallLess?'meas.cmp.tallthin':'meas.cmp.holds',ask:`Which one holds ${more?'more':'less'} water? Tap it.`,
      why:`${cap(m.w)} holds more. Pour the other one into it, and there's room left over.`+(tallLess?` ${cap(l.w)} is taller, but it's thin.`:'')}}
  else if(type==='tallest'){const tall=Math.random()<.5,it=upright(3),ans=(tall?big(it,x=>x.h):small(it,x=>x.h)).id;
    q={mode:'tap',pic:'up',items:it,ans,skill:'meas.cmp.order',ask:`Tap the ${tall?'tallest':'shortest'} ${it[0].kind}.`,why:`${cap(it.find(x=>x.id===ans).w)} is the ${tall?'tallest':'shortest'} of the three.`}}
  else{/* order: tap all three in order */const long=type==='orderL',it=long?lying(3):upright(3),f=long?x=>x.len:x=>x.h,up=Math.random()<.6;
    const seq=it.slice().sort((a,b)=>up?f(a)-f(b):f(b)-f(a)).map(x=>x.id),word=long?(up?'shortest to longest':'longest to shortest'):(up?'shortest to tallest':'tallest to shortest');
    q={mode:'order',pic:long?'long':'up',items:it,ans:seq.join(','),skill:'meas.cmp.order',ask:`Tap them in order, from ${word}.`,
      why:`Here they are from ${word}. Look at the numbers.`}}
  q.type=type;q.level=L.n;q.key=type+':'+q.items.map(x=>x.id+(x.h||x.len||x.g||x.v)).join('|');q.say=q.ask;
  q.choices=q.items.map(x=>({id:x.id,w:x.w,say:cap(x.w)}));
  if(q.mode==='order')q.say+=' Tap the first one, then the next, then the last.';
  return q}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const check=(q,v)=>String(v)===String(q.ans);
const explain=(q,v)=>q.why;

/* ---------- 🧺 Milli's Picnic: 8 right answers fill the basket ---------- */
const GOAL=8,HEAD=2,FOOD=['🍎','🧀','🍓','🥕','🍌','🥪','🍇','🍪'];

Object.assign(W,{COLS,UP,LONG,THINGS,THING,POTS,vol,LEVELS,SKILLS,GOAL,HEAD,FOOD,levelOf,coachPick,question,check,explain,weighPair,potPair});
})(typeof window!=='undefined'?(window.Compare=window.Compare||{}):module.exports);
