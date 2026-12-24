/* Science Explorers content. Load after shared/academy.js; it also runs on its own in node for tests/sensekeys.js.
   👀 Five Senses (plans/science-explorers-plan.md, module 1):
     SENSES   the five senses, the body part for each, and the Learn lines
     ITEMS    "Which sense?" lines. Each names something only ONE sense can tell you ("a lemon is sour", never just "a lemon").
     PROPS    describing words (soft, loud, sweet ...) and the sense that tells you each
     OBJECTS  things to pick in "Sense detective". `tags` lists EVERY describing word that is true of it, and `maybe`
              lists words that are partly true (a skunk's fur is soft), so it is never a wrong choice for those.
   question() makes one question; tests/sensekeys.js generates thousands and checks each has exactly one right answer. */
(function(S){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

const SENSES=[
 {id:'see',  verb:'see',  part:'eyes',  partOne:'your eyes',  pe:'👀',e:'👀',
  learn:'You see with your eyes. They tell you colours, shapes, and how things move.'},
 {id:'hear', verb:'hear', part:'ears',  partOne:'your ears',  pe:'👂',e:'👂',
  learn:'You hear with your ears. They tell you about sounds, loud and quiet.'},
 {id:'smell',verb:'smell',part:'nose',  partOne:'your nose',  pe:'👃',e:'👃',
  learn:'You smell with your nose. It tells you if something smells fresh, lovely or stinky.'},
 {id:'taste',verb:'taste',part:'tongue',partOne:'your tongue',pe:'👅',e:'👅',
  learn:'You taste with your tongue. Tiny taste buds tell you sweet, sour, salty, bitter and savoury (umami). Your nose helps you taste too!'},
 {id:'touch',verb:'feel', part:'skin',  partOne:'your skin',  pe:'✋',e:'✋',
  learn:'You feel with your skin, all over your body. Your fingertips can feel even tiny bumps. Touch tells you soft or hard, hot or cold.'}];
const SENSE=Object.fromEntries(SENSES.map(s=>[s.id,s]));

/* Which sense? {id, w: words shown, say: spoken, e: picture, s: sense, why} */
const I=(id,e,s,w,why)=>({id,e,s,w,say:w[0].toUpperCase()+w.slice(1)+'.',why});
const ITEMS=[
 I('rainbow','🌈','see','the colours of a rainbow','Colours are something you see. You can only see a rainbow with your eyes.'),
 I('moon','🌙','see','the moon high in the sky','The moon is far, far away. You can only see it, with your eyes.'),
 I('stars','✨','see','stars twinkling at night','Stars are very far away. You see them twinkle with your eyes.'),
 I('light','🚦','see','a traffic light turning green','Green is a colour. You see colours with your eyes.'),
 I('fish','🐠','see','a fish swimming in a tank','You watch the fish swim. You see it with your eyes.'),
 I('bell','🔔','hear','a bell ringing','A ringing bell makes a sound. You hear sounds with your ears.'),
 I('dog','🐕','hear','a dog barking','A bark is a sound. You hear it with your ears.'),
 I('drum','🥁','hear','a drum going boom','Boom is a sound. You hear it with your ears.'),
 I('bird','🐦','hear','a bird singing','A bird\'s song is a sound. You hear it with your ears.'),
 I('thunder','⛈️','hear','thunder rumbling','Thunder is a sound. You hear it with your ears. (Lightning is the flash you see.)'),
 I('flower','🌸','smell','the lovely smell of a flower','A smell goes into your nose. You smell with your nose.'),
 I('skunk','🦨','smell','a skunk\'s stinky smell','A skunk\'s smell is very stinky! You smell it with your nose.'),
 I('soap','🧼','smell','soap that smells fresh','Fresh is a smell. You smell it with your nose.'),
 I('socks','🧦','smell','socks that stink','Stinky socks have a smell. You smell it with your nose.'),
 I('lemon','🍋','taste','a lemon tasting sour','Sour is a taste. You taste with your tongue.'),
 I('honey','🍯','taste','honey tasting sweet','Sweet is a taste. You taste with your tongue.'),
 I('popcorn','🍿','taste','popcorn tasting salty','Salty is a taste. You taste with your tongue.'),
 I('lolly','🍭','taste','a lollipop tasting sweet','Sweet is a taste. You taste with your tongue.'),
 I('cactus','🌵','touch','a cactus feeling prickly','Prickly is how something feels. You feel it with your skin.'),
 I('ice','🧊','touch','an ice cube feeling cold','Cold is how something feels. You feel it with your skin.'),
 I('kitten','🐱','touch','a kitten\'s fur feeling soft','Soft is how something feels. You feel it with your skin.'),
 I('bath','🛁','touch','bath water feeling warm','Warm is how something feels. You feel it with your skin.'),
 I('rock','🪨','touch','a rock feeling hard','Hard is how something feels. You feel it with your skin.')];

/* Describing words for Sense detective. */
const PROPS=[
 {id:'soft',   s:'touch',ask:'Which one feels soft?',   is:'feels soft'},
 {id:'hard',   s:'touch',ask:'Which one feels hard?',   is:'feels hard'},
 {id:'prickly',s:'touch',ask:'Which one feels prickly?',is:'feels prickly'},
 {id:'hot',    s:'touch',ask:'Which one is hot?',       is:'is hot'},
 {id:'cold',   s:'touch',ask:'Which one is cold?',      is:'is cold'},
 {id:'loud',   s:'hear', ask:'Which one is loud?',      is:'is loud'},
 {id:'sweet',  s:'taste',ask:'Which one tastes sweet?', is:'tastes sweet'},
 {id:'sour',   s:'taste',ask:'Which one tastes sour?',  is:'tastes sour'},
 {id:'stinky', s:'smell',ask:'Which one smells stinky?',is:'smells stinky'}];
const PROP=Object.fromEntries(PROPS.map(p=>[p.id,p]));
/* {id, e, w (name with a/an/the), tags, maybe, why: special reasons by describing word} */
const O=(id,e,w,tags,maybe=[],why={})=>({id,e,w,name:w.replace(/^(a|an|the) /,''),tags,maybe,why});
const OBJECTS=[
 O('teddy','🧸','a teddy bear',['soft']),
 O('feather','🪶','a feather',['soft']),
 O('rock','🪨','a rock',['hard'],['cold']),
 O('ice','🧊','an ice cube',['cold','hard']),
 O('snowman','⛄','a snowman',['cold'],['soft','hard']),
 O('fire','🔥','a fire',['hot'],['stinky'],{hot:'A fire is hot. Never touch it! Your skin feels its heat even from far away.'}),
 O('sun','☀️','the sun',['hot'],[],{hot:'The sun is very hot. You feel its warmth on your skin.'}),
 O('cactus','🌵','a cactus',['prickly'],['hard']),
 O('hedgehog','🦔','a hedgehog',['prickly'],['soft','hard']),
 O('drum','🥁','a drum',['loud','hard']),
 O('engine','🚒','a fire engine',['loud','hard'],['hot'],{loud:'A fire engine\'s siren is loud. You hear it with your ears.'}),
 O('honey','🍯','honey',['sweet'],['soft','hard']),
 O('lolly','🍭','a lollipop',['sweet','hard']),
 O('lemon','🍋','a lemon',['sour'],['soft','hard']),
 O('skunk','🦨','a skunk',['stinky'],['soft'])];
const OBJ=Object.fromEntries(OBJECTS.map(o=>[o.id,o]));
const cap=t=>t[0].toUpperCase()+t.slice(1);
function propWhy(o,p){if(o.why[p.id])return o.why[p.id];const s=SENSE[p.s];
  return `${cap(o.w)} ${p.is}. You ${s.verb} that with ${s.partOne}.`}

const LEVELS=[
 {n:1,name:'Meet your senses',types:['part'],blurb:'Which part of you sees, hears, smells, tastes and feels?'},
 {n:2,name:'Which sense?',types:['sense'],blurb:'Which sense tells you a bell is ringing, or a lemon is sour?'},
 {n:3,name:'Sense detective',types:['prop'],blurb:'Find the one that feels soft, sounds loud or tastes sweet.'},
 {n:4,name:'Senses mix',types:['part','sense','prop'],blurb:'All three kinds, mixed up.'}];

const senseChoice=s=>({id:s.id,e:s.e,w:s.id});
const partChoice=s=>({id:s.id,e:s.pe,w:s.part});
/* Pick n choices: the answer plus n-1 others, shuffled. */
const withAns=(ans,pool,n)=>shuffle([ans,...shuffle(pool.filter(x=>x.id!==ans.id)).slice(0,n-1)]);

/* Pick the next thing to ask about. Never the last question's key (o.last); and, where it can, none of the topics already
   asked in this round (o.avoid), so a round doesn't keep landing on the same answer. Returns the item. */
const fresh=(list,key,topic,o)=>{const av=o.avoid||[],base=list.filter(x=>key(x)!==o.last),b=base.length?base:list;
  let p=b.filter(x=>!av.includes(topic(x)));if(!p.length)p=b.filter(x=>topic(x)!==av[av.length-1]);return pick(p.length?p:b)};
/* One question. o = {type, n: choices (3 or 4), last: the last question's key, to avoid a repeat} */
function question(o){const n=o.n||4,type=o.type||'part';let q;
  if(type==='part'){const s=fresh(SENSES,x=>x.id,x=>x.id,o);
    /* The nose helps you taste too (the Learn card says so), so it's never a wrong choice for taste. */
    const pool=SENSES.filter(x=>!(s.id==='taste'&&x.id==='smell')).map(partChoice);
    q={type,key:s.id,ask:`What do you ${s.verb} with?`,choices:withAns(partChoice(s),pool,n),ans:s.id,
      skill:'sci.senses.'+s.id,explain:`You ${s.verb} with ${s.partOne}.`,show:[partChoice(s)]}}
  else if(type==='sense'){const it=fresh(ITEMS,x=>x.id,x=>x.s,o),s=SENSE[it.s];
    q={type,key:it.id,ask:'Which sense tells you this?',T:{id:it.id,e:it.e,w:it.w,say:it.say},
      choices:withAns(senseChoice(s),SENSES.map(senseChoice),n),ans:s.id,skill:'sci.senses.'+s.id,explain:it.why,show:[{e:it.e,w:it.w},partChoice(s)]}}
  else{const p=fresh(PROPS,x=>x.id,x=>x.id,o),right=OBJECTS.filter(x=>x.tags.includes(p.id)),a=pick(right);
    const wrong=OBJECTS.filter(x=>!x.tags.includes(p.id)&&!x.maybe.includes(p.id));
    /* wrong choices from different describing words where possible, so the choices look different from each other */
    const picks=[],used=new Set();for(const w of shuffle(wrong.slice())){if(picks.length>=n-1)break;const k=w.tags[0];if(used.has(k))continue;used.add(k);picks.push(w)}
    for(const w of shuffle(wrong.slice())){if(picks.length>=n-1)break;if(!picks.includes(w))picks.push(w)}
    q={type,key:p.id,prop:p.id,ask:p.ask,choices:shuffle([a,...picks]).map(x=>({id:x.id,e:x.e,w:x.name})),ans:a.id,
      skill:'sci.senses.'+p.s,explain:propWhy(a,p),show:[{e:a.e,w:a.name}]}}
  /* topic: what the round avoids repeating (the sense a "Which sense?" line needs; otherwise the key) */
  q.topic=type==='sense'?q.ans:q.key;q.say=q.ask+(q.T?' '+q.T.say:'');q.explainSay=q.explain.replace(/\(|\)/g,'');return q}

/* Learn: what each sense card shows at a level. */
function learnCard(id,n){const s=SENSE[id];
  return{s,examples:n>=2?ITEMS.filter(x=>x.s===id):[],props:n>=3?PROPS.filter(p=>p.s===id).map(p=>({p,objs:OBJECTS.filter(o=>o.tags.includes(p.id))})):[]}}

Object.assign(S,{SENSES,SENSE,ITEMS,PROPS,PROP,OBJECTS,OBJ,LEVELS,question,learnCard,propWhy,
  levelOf:n=>LEVELS.find(L=>L.n===n)});
})(typeof window!=='undefined'?(window.Science=window.Science||{}):module.exports);
