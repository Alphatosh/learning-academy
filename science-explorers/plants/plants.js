/* 🌱 How Plants Grow: what a plant needs, a sunflower's life from seed to flower, and the parts of a plant.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Plants) and in Node
   (require('./plants.js')): science-explorers/tests/plantkeys.js checks every fact against tables written out separately,
   and generates thousands of questions to check each has exactly one right answer.

   What we teach (ages 4 to 8; NGSS K-LS1-1 and 1-LS1-1, 2-LS2-1; Ontario Grade 1 "Needs and Characteristics of Living Things"):
   - Plants need light, water and air, and most plants grow in soil. A plant makes its own food in its leaves, from sunlight,
     air and water. Soil holds the roots and gives the plant things it needs to grow strong (soil is not the plant's food).
     A plant with dry soil droops; a plant kept in the dark grows pale and weak.
   - A sunflower's life goes round: a seed, a sprout, a young plant, a flower, and the flower makes new seeds. A seed has a
     tiny plant inside and food to start it off; with water and warmth it sprouts (a root grows down first, then a shoot grows up).
     Each seed grows into its own kind of plant: an acorn into an oak tree, an apple seed into an apple tree, and so on.
   - Four main parts: roots take in water and hold the plant in the ground; the stem holds the leaves and flower up and carries
     water up from the roots; leaves catch sunlight to make food; the flower makes the seeds, and bees visit it for nectar.

   Some things are partly true, and those are never wrong choices (`maybe`): a green stem can make a little food too, and
   a seed in the soil soaks up water as it sprouts. Air is never asked about in "What is this plant missing?", because a
   closed cupboard can look as if it has no air.
   Skill IDs: sci.plants.light|water|air|soil|food (level 1), sci.plants.cycle and sci.plants.seeds (level 2),
   sci.plants.roots|stem|leaves|flower (level 3). Level 4 mixes them. */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=t=>t[0].toUpperCase()+t.slice(1);
const withAns=(ans,pool,n)=>shuffle([ans,...shuffle(pool.filter(x=>x.id!==ans.id)).slice(0,n-1)]);

/* ---------- What a plant needs ---------- */
const NEEDS=[
 {id:'light',pic:'☀️',w:'sunlight',why:'A plant needs light. Its leaves use sunlight to make food.'},
 {id:'water',pic:'💧',w:'water',why:'A plant needs water. Its roots drink it up from the soil.'},
 {id:'air',pic:'💨',w:'air',why:'A plant needs air. Its leaves take in air through tiny holes, too small to see.'},
 {id:'soil',pic:'svg:soil',w:'soil',why:'Most plants grow in soil. It holds their roots and gives them things they need to grow strong.'}];
const NEED=Object.fromEntries(NEEDS.map(x=>[x.id,x]));
/* Things a plant doesn't need to grow (the wrong choices in level 1). */
const NOT=[
 {id:'sock',pic:'🧦',w:'a sock'},{id:'teddy',pic:'🧸',w:'a teddy bear'},{id:'ball',pic:'⚽',w:'a ball'},
 {id:'pencil',pic:'✏️',w:'a pencil'},{id:'shoe',pic:'👟',w:'a shoe'},{id:'car',pic:'🚗',w:'a toy car'}];
const NOTS=Object.fromEntries(NOT.map(x=>[x.id,x]));
/* "What is this plant missing?": a picture of a plant, the one need it is missing, and the needs plainly there in the
   picture (they can be wrong choices). Air is never offered (see the note at the top). */
const MISSING=[
 {id:'dry',pic:'svg:dry',w:'The sun shines on this plant, but its soil is dry and cracked, and it is drooping.',ans:'water',there:['light','soil'],
  why:'The soil is dry, so the roots have no water to drink. Give it water and it will stand up again.'},
 {id:'dark',pic:'svg:dark',w:'This plant lives in a dark cupboard. Its soil is wet, but it is pale and weak.',ans:'light',there:['water','soil'],
  why:'It is dark in the cupboard, and a plant needs light to make its food. Put it by a sunny window.'}];
const MISS=Object.fromEntries(MISSING.map(x=>[x.id,x]));
/* "A plant makes its own food from sunlight, air and ___": each blank has one answer. Soil is always a wrong choice:
   it holds the roots and gives them what they need, but the plant doesn't make its food from it. */
const FOOD_SAY='A plant makes its own food in its leaves, from sunlight, air and water.';
const FOOD=[
 {id:'water',ask:'A plant makes its own food from sunlight, air and one more thing. Which one?',ans:'water'},
 {id:'air',ask:'A plant makes its own food from sunlight, water and one more thing. Which one?',ans:'air'},
 {id:'light',ask:'A plant makes its own food from air, water and one more thing. Which one?',ans:'light'}];

/* ---------- A sunflower's life ---------- */
const STAGES=[
 {id:'seed',w:'the seed',learn:'A seed has a tiny plant inside it, and food to help it start. Give it water and warmth, and it sprouts.'},
 {id:'sprout',w:'the sprout',learn:'First a little root grows down into the soil. Then a shoot pokes up toward the light, with two small leaves.'},
 {id:'plant',w:'the young plant',learn:'The young plant grows taller and taller, and grows more leaves to catch the sunlight.'},
 {id:'flower',w:'the flower',learn:'The plant blooms into a big yellow flower. Bees visit it, and the flower makes lots of new seeds.'}];
const STAGE=Object.fromEntries(STAGES.map(x=>[x.id,x]));
const CYCLE=STAGES.map(x=>x.id);
const after=id=>CYCLE[(CYCLE.indexOf(id)+1)%4],before=id=>CYCLE[(CYCLE.indexOf(id)+3)%4];
const CYCLE_SAY='A seed sprouts, the sprout grows into a young plant, the young plant blooms into a flower, and the flower makes new seeds.';
/* Each seed and the plant it grows into. Every plant is a wrong choice for every other seed. */
const SEEDS=[
 {id:'acorn',pic:'svg:acorn',w:'an acorn',grows:'oak',why:'An acorn grows into an oak tree. Oak trees make acorns.'},
 {id:'sunseed',pic:'svg:sunseed',w:'a sunflower seed',grows:'sunflower',why:'A sunflower seed grows into a sunflower. Sunflowers make sunflower seeds.'},
 {id:'pumpseed',pic:'svg:pumpseed',w:'a pumpkin seed',grows:'pumpkin',why:'A pumpkin seed grows into a pumpkin plant. Pumpkins have seeds inside.'},
 {id:'appleseed',pic:'svg:appleseed',w:'apple seeds',grows:'apple',why:'Apple seeds grow into an apple tree. Apples have seeds inside.'},
 {id:'kernel',pic:'svg:kernel',w:'a corn kernel',grows:'corn',why:'A corn kernel grows into a corn plant. Corn plants make lots of kernels.'}];
const SEED=Object.fromEntries(SEEDS.map(x=>[x.id,x]));
/* Each plant is drawn growing, with what it makes on it (acorns, apples, a pumpkin, cobs), so a picture alone tells them apart. */
const GROWN=[
 {id:'oak',pic:'svg:oak',w:'an oak tree'},{id:'sunflower',pic:'svg:sunplant',w:'a sunflower'},{id:'pumpkin',pic:'svg:pumpvine',w:'a pumpkin plant'},
 {id:'apple',pic:'svg:appletree',w:'an apple tree'},{id:'corn',pic:'svg:cornplant',w:'a corn plant'}];
const GROW=Object.fromEntries(GROWN.map(x=>[x.id,x]));

/* ---------- The parts of a plant ----------
   where: what the part looks like in the picture, without its name (the picture is the clue in "Which sunflower has ... lit up?"). */
const PARTS=[
 {id:'roots',w:'the roots',where:'the part under the ground',learn:'The roots grow down into the soil. They drink up water and hold the plant tight in the ground.'},
 {id:'stem',w:'the stem',where:'the long green part in the middle',learn:'The stem holds the leaves and the flower up high, and carries water up from the roots.'},
 {id:'leaves',w:'the leaves',where:'the flat green parts on the sides',learn:'The leaves catch the sunlight. They use it, with air and water, to make food for the plant.'},
 {id:'flower',w:'the flower',where:'the yellow part at the top',learn:'The flower makes the seeds. Bees visit it to drink sweet nectar.'}];
const PART=Object.fromEntries(PARTS.map(x=>[x.id,x]));
/* Choices for "Which part ...?": the four parts and the seeds. */
const PIECES=[...PARTS.map(p=>({id:p.id,pic:'svg:part-'+p.id,w:p.w})),{id:'seeds',pic:'svg:seeds',w:'the seeds'}];
const PIECE=Object.fromEntries(PIECES.map(x=>[x.id,x]));
/* ans: the part; maybe: parts that are partly true too (never wrong choices). */
const JOBS=[
 {id:'water',ask:'Which part takes in water from the soil?',ans:'roots',maybe:['seeds'],does:'They take in water from the soil.',pic:'💧',why:'The roots grow down into the soil and drink up water for the plant.'},
 {id:'hold',ask:'Which part holds the plant tight in the ground?',ans:'roots',maybe:[],does:'They hold the plant tight in the ground.',pic:'svg:part-roots',why:'The roots spread out under the ground and hold the plant in place, even on a windy day.'},
 {id:'up',ask:'Which part holds the leaves and the flower up high?',ans:'stem',maybe:[],does:'It holds the leaves and the flower up high.',pic:'svg:part-stem',why:'The stem stands up tall and holds the leaves and the flower up in the sunshine.'},
 {id:'carry',ask:'Which part carries water up from the roots to the leaves?',ans:'stem',maybe:[],does:'It carries water up from the roots.',pic:'💧',why:'Water goes up the stem, from the roots to the leaves and the flower.'},
 {id:'food',ask:'Which part catches sunlight to make food for the plant?',ans:'leaves',maybe:['stem'],does:'They catch sunlight to make food.',pic:'☀️',why:'The leaves are wide and flat to catch lots of sunlight. They make the plant\'s food.'},
 {id:'bees',ask:'Which part do bees visit to drink sweet nectar?',ans:'flower',maybe:[],does:'Bees visit it for sweet nectar.',pic:'🐝',why:'Bees visit flowers for nectar. They carry pollen from flower to flower, and that helps the flowers make seeds.'},
 {id:'makes',ask:'Which part makes the new seeds?',ans:'flower',maybe:[],does:'It makes the new seeds.',pic:'svg:seeds',why:'The flower makes the seeds. A sunflower\'s big middle fills up with seeds.'}];
const JOB=Object.fromEntries(JOBS.map(x=>[x.id,x]));

/* ---------- Skills, for the coach's pick: where to look again ---------- */
const SKILLS={
 'sci.plants.light':{name:'why plants need light',be:'was',level:1,card:'light'},'sci.plants.water':{name:'why plants need water',be:'was',level:1,card:'water'},
 'sci.plants.air':{name:'why plants need air',be:'was',level:1,card:'air'},'sci.plants.soil':{name:'why plants grow in soil',be:'was',level:1,card:'soil'},
 'sci.plants.food':{name:'how a plant makes food',be:'was',level:1,card:'food'},
 'sci.plants.cycle':{name:'a sunflower\'s life',be:'was',level:2,card:'cycle'},'sci.plants.seeds':{name:'what seeds grow into',be:'was',level:2,card:'match'},
 'sci.plants.roots':{name:'roots',be:'were',level:3,card:'roots'},'sci.plants.stem':{name:'the stem',be:'was',level:3,card:'stem'},
 'sci.plants.leaves':{name:'leaves',be:'were',level:3,card:'leaves'},'sci.plants.flower':{name:'the flower',be:'was',level:3,card:'flower'}};

/* ---------- Levels and their Learn cards ----------
   A Learn card: {id, e, title, say, show:[{pic, w, say}]}. Tapping a picture says its line. */
const LEVELS=[
 {n:1,name:'What plants need',types:['need','missing','food'],blurb:'Sunlight, water, air and soil. What is this plant missing?',
  learn:[
   {id:'light',e:'☀️',title:'Sunlight',say:'Plants need light. Their leaves use sunlight to make food. A plant kept in the dark grows pale and weak.',
    show:[{pic:'☀️',w:'Sunlight',say:'Sunlight helps a plant make its food.'},{pic:'svg:dark',w:'A plant in a dark cupboard',say:MISS.dark.why}]},
   {id:'water',e:'💧',title:'Water',say:'Plants need water. Their roots drink it up from the soil. Without water, a plant droops and dries up.',
    show:[{pic:'💧',w:'Water',say:'Roots drink up water from the soil.'},{pic:'svg:dry',w:'A plant with dry soil',say:MISS.dry.why}]},
   {id:'air',e:'💨',title:'Air',say:'Plants need air, just like you. Their leaves take in air through tiny holes, too small to see.',
    show:[{pic:'💨',w:'Air',say:'Air is all around us, even when we can\'t see it.'},{pic:'🍃',w:'Leaves',say:'Leaves take in air through tiny holes.'}]},
   {id:'soil',e:'🌱',title:'Soil',say:'Most plants grow in soil. Soil holds their roots, and gives them water and things they need to grow strong.',
    show:[{pic:'svg:soil',w:'Soil',say:'Soil is the dirt that plants grow in.'},{pic:'svg:part-roots',w:'Roots in the soil',say:'The roots spread out in the soil and hold the plant tight.'}]},
   {id:'food',e:'🍃',title:'Plants make food',say:'A plant can\'t eat like you do. '+FOOD_SAY+' It doesn\'t make food from soil.',
    show:[{pic:'☀️',w:'Sunlight',say:'Sunlight.'},{pic:'💨',w:'Air',say:'Air.'},{pic:'💧',w:'Water',say:'Water.'},{pic:'svg:stage-plant',w:'The leaves make the food',say:'The leaves put them together to make food.'}]}]},
 {n:2,name:'Seed to flower',types:['next','seed'],blurb:'Follow a sunflower from a tiny seed to a big flower, and back to seeds.',
  learn:[
   {id:'cycle',e:'🔄',title:'Round and round',say:'A sunflower\'s life goes round and round. '+CYCLE_SAY,show:STAGES.map(s=>({pic:'svg:stage-'+s.id,w:cap(s.w.replace(/^the /,'')),say:cap(s.w)+'.'}))},
   ...STAGES.map(s=>({id:s.id,e:s.id==='flower'?'🌻':'🌱',title:cap(s.w.replace(/^the /,'')),say:s.learn,show:[{pic:'svg:stage-'+s.id,w:cap(s.w),say:s.learn}]})),
   {id:'match',e:'🌱',title:'Seeds and plants',say:'Every seed grows into the same kind of plant it came from. An acorn grows into an oak tree, and a pumpkin seed grows into a pumpkin plant.',
    show:SEEDS.map(s=>({pic:s.pic,w:cap(s.w),say:s.why}))}]},
 {n:3,name:'Parts of a plant',types:['part','job'],blurb:'Roots, stem, leaves and flower, and what each one does.',
  learn:[
   {id:'whole',e:'🌻',title:'Four parts',say:'A plant has four main parts: the roots, the stem, the leaves and the flower. Each part has a job.',
    show:PARTS.map(p=>({pic:'svg:part-'+p.id,w:cap(p.w.replace(/^the /,'')),say:p.learn}))},
   ...PARTS.map(p=>({id:p.id,e:p.id==='flower'?'🌻':p.id==='leaves'?'🍃':'🌱',title:cap(p.w.replace(/^the /,'')),say:p.learn,
     show:[{pic:'svg:part-'+p.id,w:cap(p.w),say:p.learn},...JOBS.filter(j=>j.ans===p.id).map(j=>({pic:j.pic,w:j.does,say:j.why}))]}))]},
 {n:4,name:'Plant mix',types:['need','missing','food','next','seed','part','job'],blurb:'Everything mixed up, and a sunflower to grow yourself.',learn:[]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);

/* Pick the next thing to ask about. Never the last question's key (o.last); and, where it can, none of the topics already
   asked in this round (o.avoid), so a round doesn't keep landing on the same answer. Returns the item. */
const fresh=(list,key,topic,o)=>{const av=o.avoid||[],base=list.filter(x=>key(x)!==o.last),b=base.length?base:list;
  let p=b.filter(x=>!av.includes(topic(x)));if(!p.length)p=b.filter(x=>topic(x)!==av[av.length-1]);return pick(p.length?p:b)};
/* ---------- Questions ----------
   One question. o = {type, n: choices (3 for Sprouts, 4 for Rookies), last: the last question's key, to avoid a repeat}
   Returns {type, key, ask, say, T?:{pic,w,say}, choices:[{id,pic,w,say?}], ans, skill, explain, explainSay, show:[{pic,w}]}.
   A choice with no `say` is a picture: its line is its label for screen readers, and it isn't read aloud (that would tell). */
const ch=x=>({id:x.id,pic:x.pic,w:x.w,say:x.w});
function question(o){const n=o.n||4,type=o.type||'need';let q;
  if(type==='need'){const k=fresh(NEEDS,x=>x.id,x=>x.id,o);
    q={type,key:k.id,ask:'Which one helps a plant grow?',choices:withAns(ch(k),NOT.map(ch),n),ans:k.id,
      skill:'sci.plants.'+k.id,explain:k.why,show:[{pic:k.pic,w:k.w}]}}
  else if(type==='missing'){const m=fresh(MISSING,x=>x.id,x=>x.id,o),k=NEED[m.ans];
    /* wrong choices: the needs plainly there in the picture first, then things a plant doesn't need */
    const there=shuffle(m.there.map(id=>ch(NEED[id]))),pool=[...there,...shuffle(NOT.map(ch))].slice(0,n-1);
    q={type,key:m.id,ask:'What is this plant missing?',T:{pic:m.pic,w:m.w,say:m.w},choices:shuffle([ch(k),...pool]),ans:k.id,
      skill:'sci.plants.'+k.id,explain:m.why,show:[{pic:m.pic,w:m.w},{pic:k.pic,w:k.w}]}}
  else if(type==='food'){const f=fresh(FOOD,x=>x.id,x=>x.id,o),k=NEED[f.ans];
    const pool=[ch(NEED.soil),...shuffle(NOT.map(ch))].slice(0,n-1);
    q={type,key:f.id,ask:f.ask,choices:shuffle([ch(k),...pool]),ans:k.id,skill:'sci.plants.food',explain:FOOD_SAY+' It doesn\'t make food from soil.',
      show:['light','air','water'].map(id=>({pic:NEED[id].pic,w:NEED[id].w}))}}
  else if(type==='next'){const s=fresh(CYCLE,x=>x,x=>x,o),dir=o.n===3&&s==='seed'?'after':pick(['after','before']),a=STAGE[dir==='after'?after(s):before(s)];
    const sc=x=>({id:x.id,pic:'svg:stage-'+x.id,w:x.w,say:x.w});
    q={type,key:s,ask:`What comes right ${dir} ${STAGE[s].w}?`,choices:withAns(sc(a),STAGES.map(sc),n),ans:a.id,
      skill:'sci.plants.cycle',explain:`${CYCLE_SAY} ${cap(dir)} ${STAGE[s].w} comes ${a.w}.`,show:[{pic:'svg:stage-'+s,w:STAGE[s].w},{pic:'svg:stage-'+a.id,w:a.w}]}}
  else if(type==='seed'){const s=fresh(SEEDS,x=>x.id,x=>x.id,o),g=GROW[s.grows];
    q={type,key:s.id,ask:`If you plant ${s.w}, what will grow?`,T:{pic:s.pic,w:cap(s.w),say:cap(s.w)+'.'},choices:withAns(ch(g),GROWN.map(ch),n),ans:g.id,
      skill:'sci.plants.seeds',explain:s.why,show:[{pic:s.pic,w:s.w},{pic:g.pic,w:g.w}]}}
  else if(type==='part'){/* "Which sunflower has the roots lit up?": the four sunflower pictures, each with one part lit up */
    const p=fresh(PARTS,x=>x.id,x=>x.id,o),ps=withAns(p,PARTS,n);
    q={type,key:p.id,ask:`Which sunflower has ${p.w} lit up?`,choices:ps.map(x=>({id:x.id,pic:'svg:part-'+x.id,w:'A sunflower with '+x.where+' lit up'})),ans:p.id,
      skill:'sci.plants.'+p.id,explain:`This one: ${p.where}. ${p.learn}`,show:[{pic:'svg:part-'+p.id,w:p.w}]}}
  else{/* job: which part does this? */
    const j=fresh(JOBS,x=>x.id,x=>x.ans,o),a=PIECE[j.ans];
    const pool=PIECES.filter(x=>x.id!==j.ans&&!j.maybe.includes(x.id)).map(ch);
    q={type:'job',key:j.id,ask:j.ask,choices:withAns(ch(a),pool,n),ans:a.id,skill:'sci.plants.'+j.ans,explain:j.why,show:[{pic:a.pic,w:a.w}]}}
  /* topic: what the round avoids repeating (a job's answer, so "the roots" doesn't come up twice running; otherwise the key) */
  q.topic=type==='job'?q.ans:q.key;q.say=q.ask+(q.T?' '+q.T.say:'');q.explainSay=q.explain;return q}

/* ---------- 🌻 Bea's Sunflower: 8 right answers grow a sunflower from a seed, and Bea lands on it ---------- */
const GOAL=8;

/* ---------- Pictures: emoji (all Emoji 11 or older, so they show on older tablets) or small SVGs drawn here ---------- */
const S=(vb,b,label)=>`<svg viewBox="${vb}" role="img" aria-label="${label}">${b}</svg>`;
const SKY='#e6f4ff',SOIL='#8a5a2b',SOIL2='#6e4520',ROOT='#efd9ad',STEM='#3f8a30',LEAF='#4f9e3f',LEAF2='#6dbb55',PETAL='#ffcf3d',MIDDLE='#6b3e1a';
const pebbles=(y,w)=>[[12,8],[34,16],[58,6],[80,14],[22,24],[66,22],[44,28],[90,26]].filter(([x])=>x<w).map(([x,d])=>`<circle cx="${x}" cy="${y+d}" r="1.8" fill="${SOIL2}"/>`).join('');
const leaf=(x,y,r,s=1,c=LEAF)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 Q12 -9 26 0 Q12 9 0 0Z" fill="${c}"/><path d="M2 0 H22" stroke="#2f6e25" stroke-width="1.2"/></g>`;
const head=(x,y,r,open=1)=>{const pts=Array.from({length:12},(_,i)=>i*30),L=.75*open;
  return`<g>${pts.map(a=>`<ellipse cx="${x}" cy="${(y-r*(.7+L)).toFixed(2)}" rx="${r*.42}" ry="${(r*L).toFixed(2)}" fill="${PETAL}" stroke="#e0a800" stroke-width=".8" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r}" fill="${MIDDLE}"/>${[[-.4,-.3],[.3,-.4],[0,.1],[-.3,.45],[.4,.35]].map(([a,b])=>`<circle cx="${(x+a*r).toFixed(1)}" cy="${(y+b*r).toFixed(1)}" r="${(r*.13).toFixed(1)}" fill="#3e2410"/>`).join('')}</g>`};
const sunSeed=(x,y,r,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-9 0 Q-6 -5 0 -5 Q8 -4 10 0 Q8 4 0 5 Q-6 5 -9 0Z" fill="#3a3a3a" stroke="#1f1f1f" stroke-width=".8"/><path d="M-6 -2 Q0 -3 8 -1 M-6 2 Q0 3 8 1" stroke="#eeeeee" stroke-width="1.1" fill="none"/></g>`;
const rootLines=(x,y,len)=>len<=0?'':`<g stroke="${ROOT}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M${x} ${y} V${y+len}"/>${len>10?`<path d="M${x} ${y+len*.4} l-${len*.4} ${len*.35} M${x} ${y+len*.55} l${len*.4} ${len*.3}"/>`:''}${len>18?`<path d="M${x} ${y+len*.75} l-${len*.3} ${len*.25} M${x} ${y+len*.8} l${len*.28} ${len*.22}"/>`:''}</g>`;

/* A sunflower growing, in 9 steps (0: a seed in the soil ... 8: a big flower). w,h: box; g: ground line. */
function growing(step,w,h,g,s=1){const x=w/2,stem=[0,0,10,26,38,52,62,68,70][step]*s,top=g-stem;
  let b=(step<=2?sunSeed(x,g+12*s,-20,s*(step===0?1.4:.8)):'')+rootLines(x,g+14*s,[0,10,14,18,22,24,26,26,26][step]*s);
  if(step>=2)b+=`<path d="M${x} ${g+8*s} Q${x+2*s} ${(g+top)/2} ${x} ${top}" stroke="${STEM}" stroke-width="${(step>=5?4.5:3)*s}" fill="none" stroke-linecap="round"/>`;
  if(step===2)b+=`<ellipse cx="${x-6*s}" cy="${top}" rx="${6*s}" ry="${3.4*s}" fill="${LEAF2}"/><ellipse cx="${x+6*s}" cy="${top}" rx="${6*s}" ry="${3.4*s}" fill="${LEAF2}"/>`;
  if(step>=3)b+=leaf(x,g-14*s,200,.55*s)+leaf(x,g-18*s,-20,.55*s);
  if(step>=4)b+=leaf(x,g-30*s,190,.7*s)+leaf(x,g-34*s,-10,.7*s);
  if(step>=5)b+=leaf(x,g-44*s,195,.6*s)+leaf(x,g-48*s,-15,.6*s);
  if(step===6)b+=`<circle cx="${x}" cy="${top}" r="${5*s}" fill="${LEAF}" stroke="#2f6e25" stroke-width="1"/>`;
  if(step===7)b+=head(x,top,6*s,.5);
  if(step>=8)b+=head(x,top,8*s,1);
  return b}
const groundBox=(w,h,g,sky=SKY)=>`<rect width="${w}" height="${h}" rx="10" fill="${sky}"/><path d="M0 ${g} H${w} V${h-10} Q${w} ${h} ${w-10} ${h} H10 Q0 ${h} 0 ${h-10}Z" fill="${SOIL}"/>${pebbles(g+4,w)}<path d="M0 ${g} H${w}" stroke="${GRASSLINE}" stroke-width="3"/>`;
const GRASSLINE='#5fae4e';
/* The four stages, as cards for the cycle (100 x 110, the ground at 72 so the seed and roots show underneath) */
const STAGE_STEP={seed:0,sprout:2,plant:5,flower:8};
/* The plant with each part lit up and the others faded. The parts are in <g data-part> groups, so the check can tell. */
function plantParts(lit){const o=p=>lit&&lit!==p?' opacity=".22"':'';
  return`<rect width="100" height="110" rx="10" fill="${SKY}"/><path d="M0 76 H100 V100 Q100 110 90 110 H10 Q0 110 0 100Z" fill="${SOIL}"/>${pebbles(80,100)}<path d="M0 76 H100" stroke="${GRASSLINE}" stroke-width="3"/>
   <g data-part="roots"${o('roots')}>${rootLines(50,76,28)}</g>
   <g data-part="stem"${o('stem')}><path d="M50 77 Q52 52 50 26" stroke="${STEM}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
   <g data-part="leaves"${o('leaves')}>${leaf(50,62,200,.9)+leaf(50,56,-20,.9)+leaf(50,44,195,.7)+leaf(50,40,-15,.7)}</g>
   <g data-part="flower"${o('flower')}>${head(50,22,7.5,1)}</g>`}
/* "What is this plant missing?" pictures (160 x 110) */
const pot=(x,soilC,cracks)=>`<path d="M${x-22} 74 H${x+22} L${x+17} 104 H${x-17}Z" fill="#d4713a" stroke="#9c4a1f" stroke-width="2"/><rect x="${x-25}" y="70" width="50" height="8" rx="2" fill="#e08550" stroke="#9c4a1f" stroke-width="2"/><ellipse cx="${x}" cy="71" rx="22" ry="3.2" fill="${soilC}"/>${cracks?`<path d="M${x-14} 71 l4 1 l3 -1 M${x+4} 70.5 l3 1.2 l4 -1" stroke="#8c6a3c" stroke-width="1" fill="none"/>`:''}`;
const DRY=`<rect width="160" height="110" rx="10" fill="#f3e6cf"/><rect x="14" y="10" width="62" height="56" fill="#8fd3ff" stroke="#b88b4a" stroke-width="4"/><path d="M45 10 V66 M14 38 H76" stroke="#b88b4a" stroke-width="3"/>
 <circle cx="32" cy="26" r="9" fill="#ffcf3d"/><path d="M76 30 L104 60 M76 50 L100 66" stroke="#ffe27a" stroke-width="6" opacity=".55"/><rect x="0" y="100" width="160" height="10" fill="#c9a06a"/>
 ${pot(112,'#d9b88a',true)}<path d="M112 70 Q114 46 102 40 Q94 38 92 50" stroke="#7a8a3a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
 ${leaf(108,56,120,.6,'#9aa85a')}${leaf(112,52,70,.6,'#9aa85a')}${leaf(94,46,100,.5,'#a8a865')}`;
const DARK=`<rect width="160" height="110" rx="10" fill="#2a2420"/><rect x="8" y="8" width="144" height="94" fill="#3a312a" stroke="#1a1512" stroke-width="3"/><path d="M8 40 H152" stroke="#1a1512" stroke-width="3"/>
 <rect x="128" y="10" width="22" height="90" fill="#4a3d33" stroke="#1a1512" stroke-width="2"/><circle cx="133" cy="56" r="2.4" fill="#8a7a66"/>
 ${pot(70,'#3d230e',false)}<g fill="#7fb8e6"><circle cx="60" cy="70.5" r="1.4"/><circle cx="74" cy="71" r="1.3"/><circle cx="82" cy="70.4" r="1.2"/></g>
 <path d="M70 70 Q66 52 72 30 Q74 22 70 16" stroke="#d6d27a" stroke-width="2.2" fill="none" stroke-linecap="round"/>${leaf(70,44,200,.45,'#e2dc8c')}${leaf(71,34,-25,.45,'#e2dc8c')}`;
const SVGS={
 soil:S('0 0 100 100',`<path d="M8 70 Q20 40 50 38 Q80 40 92 70 Z" fill="${SOIL}"/><path d="M4 70 H96 V82 H4Z" fill="${SOIL2}"/>${pebbles(46,92)}<path d="M50 38 V30" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/><ellipse cx="45" cy="29" rx="5" ry="2.8" fill="${LEAF2}"/><ellipse cx="55" cy="29" rx="5" ry="2.8" fill="${LEAF2}"/>`,'a pile of soil'),
 dry:S('0 0 160 110',DRY,MISS.dry.w),
 dark:S('0 0 160 110',DARK,MISS.dark.w),
 acorn:S('0 0 100 100','<path d="M30 46 Q30 86 50 90 Q70 86 70 46Z" fill="#c98a3c" stroke="#8a5a20" stroke-width="2.5"/><path d="M26 48 Q26 26 50 24 Q74 26 74 48Z" fill="#7a5230" stroke="#4e3218" stroke-width="2.5"/><path d="M32 40 h36 M30 46 h40 M36 33 h28" stroke="#4e3218" stroke-width="1.5"/><path d="M50 24 Q50 14 56 10" stroke="#4e3218" stroke-width="3.5" fill="none" stroke-linecap="round"/>','an acorn'),
 sunseed:S('0 0 100 100',sunSeed(50,50,-15,3.6),'a sunflower seed'),
 pumpseed:S('0 0 100 100','<path d="M50 14 Q78 24 76 54 Q72 84 50 88 Q28 84 24 54 Q22 24 50 14Z" fill="#f4ecd2" stroke="#c9b88a" stroke-width="3"/><path d="M50 22 Q70 30 68 54 Q66 78 50 80 Q34 78 32 54 Q30 30 50 22Z" fill="none" stroke="#e3d6ac" stroke-width="2"/>','a pumpkin seed'),
 appleseed:S('0 0 100 100','<g fill="#5b3418" stroke="#3a200c" stroke-width="2"><path d="M30 26 Q44 44 42 64 Q40 78 32 78 Q22 78 22 62 Q22 44 30 26Z"/><path d="M70 22 Q82 42 80 62 Q78 76 70 76 Q60 76 60 60 Q60 42 70 22Z"/></g><path d="M30 44 Q28 56 30 66 M70 40 Q68 52 70 62" stroke="#8a5a30" stroke-width="2" fill="none"/>','apple seeds'),
 kernel:S('0 0 100 100','<path d="M24 26 Q50 12 76 26 Q80 56 62 84 Q50 92 38 84 Q20 56 24 26Z" fill="#ffcf3d" stroke="#d29a00" stroke-width="3"/><path d="M40 76 Q50 66 60 76 Q56 86 50 86 Q44 86 40 76Z" fill="#fff3c4"/>','a corn kernel'),
 seeds:S('0 0 100 100',sunSeed(30,34,-30,2)+sunSeed(66,30,20,2)+sunSeed(48,64,5,2)+sunSeed(78,70,-40,1.8)+sunSeed(22,72,40,1.8),'sunflower seeds')};
/* What each seed grows into (100 x 100): drawn as a growing plant with what it makes on it. */
const PLANT_BG='<rect width="100" height="100" rx="10" fill="#e6f4ff"/><path d="M0 84 H100 V90 Q100 100 90 100 H10 Q0 100 0 90Z" fill="#7cc76a"/>';
const tree=(crown,fruit)=>PLANT_BG+`<path d="M45 86 L47 56 L53 56 L55 86Z" fill="#8a5a2b"/>${crown}${fruit}`;
SVGS.oak=S('0 0 100 100',tree(`<g fill="#3f7f34"><circle cx="50" cy="38" r="26"/><circle cx="28" cy="50" r="15"/><circle cx="72" cy="50" r="15"/><circle cx="36" cy="24" r="13"/><circle cx="64" cy="24" r="13"/></g>`,
  [[34,46],[60,34],[70,54],[44,30],[52,54]].map(([x,y])=>`<g><ellipse cx="${x}" cy="${y+3}" rx="3.2" ry="4" fill="#c98a3c"/><path d="M${x-3.6} ${y+1} Q${x} ${y-4} ${x+3.6} ${y+1}Z" fill="#6b4a2a"/></g>`).join('')),'an oak tree with acorns');
SVGS.appletree=S('0 0 100 100',tree(`<g fill="#5fae4e"><circle cx="50" cy="40" r="25"/><circle cx="30" cy="50" r="14"/><circle cx="70" cy="50" r="14"/></g>`,
  [[36,40],[58,30],[66,50],[46,54],[50,40],[30,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="#e8412c" stroke="#a32a1a" stroke-width="1"/>`).join('')),'an apple tree with red apples');
SVGS.sunplant=S('0 0 100 100',PLANT_BG+`<path d="M50 86 Q52 56 50 30" stroke="${STEM}" stroke-width="4" fill="none"/>`+leaf(50,70,200,.8)+leaf(50,64,-20,.8)+leaf(50,50,195,.65)+leaf(50,46,-15,.65)+head(50,24,8,1),'a sunflower plant');
SVGS.pumpvine=S('0 0 100 100',PLANT_BG+`<path d="M6 80 Q24 70 40 80 Q58 90 76 78 Q86 72 96 76" stroke="${STEM}" stroke-width="3" fill="none"/><path d="M76 78 q4 -6 8 -4" stroke="${STEM}" stroke-width="2" fill="none"/>`
  +[[16,74],[50,84],[88,72]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0 0 Q-10 -6 -8 -16 Q-2 -12 0 -18 Q2 -12 8 -16 Q10 -6 0 0Z" fill="${LEAF}"/></g>`).join('')
  +`<g transform="translate(58 76)"><ellipse cx="0" cy="0" rx="17" ry="12" fill="#f28c28" stroke="#b85d0c" stroke-width="1.5"/><path d="M-7 -11 Q-10 0 -7 11 M7 -11 Q10 0 7 11 M0 -12 V12" stroke="#b85d0c" stroke-width="1.3" fill="none"/><path d="M0 -12 q1 -5 4 -6" stroke="#4e7a2a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,'a pumpkin growing on a vine');
SVGS.cornplant=S('0 0 100 100',PLANT_BG+`<path d="M50 88 V12" stroke="#5c9a3a" stroke-width="5"/><g fill="none" stroke="#6dbb55" stroke-width="5" stroke-linecap="round"><path d="M50 74 Q30 64 18 70"/><path d="M50 62 Q72 52 84 58"/><path d="M50 46 Q32 34 22 38"/><path d="M50 32 Q66 22 76 26"/></g><path d="M50 12 l-6 -8 M50 12 l6 -8 M50 12 v-9" stroke="#c9a23a" stroke-width="2"/>`
  +`<g transform="translate(58 52) rotate(20)"><ellipse cx="0" cy="0" rx="5.5" ry="12" fill="#ffcf3d" stroke="#d29a00" stroke-width="1"/><path d="M-6 6 Q-8 -8 0 -14 M6 6 Q8 -8 0 -14" stroke="#7cc76a" stroke-width="3" fill="none"/></g>`,'a tall corn plant with a cob');
for(const s of STAGES)SVGS['stage-'+s.id]=S('0 0 100 110',groundBox(100,110,80)+growing(STAGE_STEP[s.id],100,110,80,.82),cap(s.w.replace(/^the /,'a ').replace(/^a young/,'a young')));
for(const p of PARTS)SVGS['part-'+p.id]=S('0 0 100 110',plantParts(p.id),'A sunflower with '+p.where+' lit up');
SVGS['part-all']=S('0 0 100 110',plantParts(null),'A sunflower: roots, stem, leaves and flower');
/* Bea's Sunflower (200 x 170): step 0 to 8, in the sunshine the whole time (a plant needs it to grow); Bea lands on the flower at the end. */
function grow(step){const w=200,h=170,g=122;
  const sun=`<g><circle cx="170" cy="30" r="15" fill="#ffcf3d"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return`<path d="M${(170+20*Math.cos(r)).toFixed(1)} ${(30+20*Math.sin(r)).toFixed(1)} L${(170+26*Math.cos(r)).toFixed(1)} ${(30+26*Math.sin(r)).toFixed(1)}" stroke="#ffb400" stroke-width="3" stroke-linecap="round"/>`}).join('')}</g>`;
  return`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${groundBox(w,h,g,'#8fd3ff')}${sun}${growing(Math.min(step,8),w,h,g,1.35)}</svg>`}
/* Where Bea sits: by the newest growth, or on the flower at the end (in % of the picture) */
function beaAt(step){const st=Math.min(step,8),top=122-[0,0,10,26,38,52,62,68,70][st]*1.35;
  return st>=8?{left:50,top:(top-14)/170*100}:{left:62,top:Math.max(top-6,40)/170*100}}

/* The picture for a thing. label: '' hides it from screen readers (inside a button that is already named). */
function svg(key){return SVGS[key]||''}
function pic(p,label){if(String(p).startsWith('svg:')){const s=svg(p.slice(4));
    return label?s.replace(/aria-label="[^"]*"/,`aria-label="${String(label).replace(/"/g,'&quot;')}"`):s.replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')}
  return label?`<span class="emo" role="img" aria-label="${String(label).replace(/"/g,'&quot;')}">${p}</span>`:`<span class="emo" aria-hidden="true">${p}</span>`}

Object.assign(W,{NEEDS,NEED,NOT,NOTS,MISSING,MISS,FOOD,FOOD_SAY,STAGES,STAGE,CYCLE,CYCLE_SAY,SEEDS,SEED,GROWN,GROW,PARTS,PART,PIECES,PIECE,JOBS,JOB,
  SKILLS,LEVELS,GOAL,after,before,levelOf,question,svg,pic,grow,beaAt,growing,SVGS});
})(typeof window!=='undefined'?(window.Plants=window.Plants||{}):module.exports);
