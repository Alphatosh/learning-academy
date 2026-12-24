/* Answer-key check for 👀 Five Senses. Run from the repo root:  node science-explorers/tests/sensekeys.js
   Checks the content tables (every sense, line, describing word and object is complete and consistent, and each
   "Which sense?" line matches the sense agreed in the list below), then generates thousands of questions for every
   level and both bands (3 and 4 choices) and checks each has exactly one right answer: no wrong choice in Sense
   detective has, or partly has, the describing word asked about. Exits with code 1 if anything fails. */
const S=require('../shared/science.js'),fails=[];let made=0;
const bad=(m,q)=>{if(fails.length<40)fails.push(m+(q?' :: '+JSON.stringify({ask:q.ask,T:q.T&&q.T.w,ans:q.ans,ch:q.choices.map(c=>c.id)}):''))};

/* The agreed sense for every "Which sense?" line (reviewed by hand; a changed line must be re-agreed here). */
const AGREED={see:'rainbow moon stars light fish',hear:'bell dog drum bird thunder',smell:'flower skunk soap socks',
  taste:'lemon honey popcorn lolly',touch:'cactus ice kitten bath rock'};
/* Words that only one sense can tell; a line using another sense's word is suspect ("sweet" can be a smell or a taste, so it's left out). */
const CUE={see:/colour|see|twinkl|green|watch|swimming|sky/,hear:/ring|bark|boom|sing|rumbl|sound/,smell:/smell|stink|stinky/,
  taste:/tast|salty|sour/,touch:/prickly|cold|soft|warm|hard|feel/};

const ids=new Set(S.SENSES.map(s=>s.id));
if(S.SENSES.length!==5||[...ids].join()!=='see,hear,smell,taste,touch')bad('there must be exactly the five senses');
/* Partly-true words the review asked for. */
const M=(id,t)=>{if(!S.OBJ[id].maybe.includes(t))bad(`${id} should be partly ${t}`)};M('hedgehog','hard');M('engine','hot');M('fire','stinky');
for(const s of S.SENSES)for(const k of['verb','part','partOne','pe','e','learn'])if(!s[k])bad(`sense ${s.id} has no ${k}`);

const seenItem=new Set();
for(const it of S.ITEMS){if(seenItem.has(it.id))bad('two lines called '+it.id);seenItem.add(it.id);
  if(!ids.has(it.s))bad(`line ${it.id} has an unknown sense ${it.s}`);
  if(!(AGREED[it.s]||'').split(' ').includes(it.id))bad(`line ${it.id} ("${it.w}") is marked ${it.s}, which hasn't been agreed`);
  if(!CUE[it.s].test(it.w))bad(`line ${it.id} ("${it.w}") has no ${it.s} word in it`);
  for(const[o,re]of Object.entries(CUE))if(o!==it.s&&o!=='see'&&re.test(it.w))bad(`line ${it.id} ("${it.w}") also has a ${o} word`);
  if(!it.why.includes(S.SENSE[it.s].part))bad(`line ${it.id}'s reason doesn't name the ${S.SENSE[it.s].part}`);
  if(/\bsweet\b/.test(it.w)&&it.s!=='taste')bad(`line ${it.id} uses "sweet", which can be a smell or a taste`)}
for(const[s,list]of Object.entries(AGREED))for(const id of list.split(' '))if(!seenItem.has(id))bad(`agreed line ${id} (${s}) is missing`);
for(const s of S.SENSES)if(S.ITEMS.filter(i=>i.s===s.id).length<4)bad(`sense ${s.id} needs at least 4 lines`);

const props=new Set(S.PROPS.map(p=>p.id));
for(const p of S.PROPS){if(!ids.has(p.s))bad(`describing word ${p.id} has an unknown sense`);
  const right=S.OBJECTS.filter(o=>o.tags.includes(p.id)),wrong=S.OBJECTS.filter(o=>!o.tags.includes(p.id)&&!o.maybe.includes(p.id));
  if(!right.length)bad(`nothing is ${p.id}`);if(wrong.length<3)bad(`too few wrong choices for ${p.id}`);
  for(const o of right){const w=S.propWhy(o,p);if(!w.includes(S.SENSE[p.s].part)&&!/skin|ears/.test(w))bad(`${o.id} ${p.id}: reason doesn't name the body part`)}}
for(const o of S.OBJECTS){for(const t of[...o.tags,...o.maybe])if(!props.has(t))bad(`object ${o.id} has an unknown word ${t}`);
  if(o.tags.some(t=>o.maybe.includes(t)))bad(`object ${o.id} lists a word as both true and partly true`)}
/* Facts the plan names (plans/science-explorers-plan.md). */
const F=(id,t)=>{const o=S.OBJ[id];if(!o||!o.tags.includes(t))bad(`${id} should be ${t}`)};
F('ice','cold');F('ice','hard');F('fire','hot');F('lemon','sour');F('honey','sweet');F('cactus','prickly');F('teddy','soft');F('rock','hard');F('drum','loud');F('skunk','stinky');
if(!/never touch/i.test(S.propWhy(S.OBJ.fire,S.PROP.hot)))bad('the fire reason must say never to touch it');

/* Generate questions. */
for(const L of S.LEVELS)for(const n of[3,4])for(const type of L.types){let last=null;
  for(let i=0;i<4000;i++){const q=S.question({type,n,last});made++;
    if(q.key===last)bad('the same question came twice in a row',q);last=q.key;
    if(q.choices.length!==n)bad(`${n} choices expected`,q);
    if(new Set(q.choices.map(c=>c.id)).size!==q.choices.length)bad('a choice appears twice',q);
    if(q.choices.filter(c=>c.id===q.ans).length!==1)bad('the answer must be one of the choices, once',q);
    if(!q.ask||!q.say||!q.explain||!q.skill.startsWith('sci.senses.')||!ids.has(q.skill.split('.')[2]))bad('question is missing words or its skill',q);
    if(q.choices.some(c=>!c.e||!c.w))bad('a choice has no picture or name',q);
    if(type==='part'&&q.ans==='taste'&&q.choices.some(c=>c.id==='smell'))bad('the nose helps you taste, so it must not be a wrong choice for taste',q);
    if(type==='part'&&q.choices.some(c=>!S.SENSES.some(s=>s.id===c.id&&s.pe===c.e)))bad('a body-part choice is wrong',q);
    if(type==='sense'){const it=S.ITEMS.find(x=>x.id===q.key);if(it.s!==q.ans)bad('sense answer is wrong',q)}
    if(type==='prop'){const p=q.prop;
      if(!S.OBJ[q.ans].tags.includes(p))bad(`the answer isn't ${p}`,q);
      for(const c of q.choices)if(c.id!==q.ans){const o=S.OBJ[c.id];if(o.tags.includes(p)||o.maybe.includes(p))bad(`wrong choice ${c.id} is (or may be) ${p} too`,q)}
      if(q.skill!=='sci.senses.'+S.PROP[p].s)bad('skill should be the sense of the describing word',q)}}}
/* Every line, sense and describing word turns up. */
const seen=new Set();for(let i=0;i<6000;i++)for(const t of['part','sense','prop'])seen.add(t+':'+S.question({type:t,n:4}).key);
for(const s of S.SENSES)if(!seen.has('part:'+s.id))bad('part question never asks about '+s.id);
for(const it of S.ITEMS)if(!seen.has('sense:'+it.id))bad('line never asked: '+it.id);
for(const p of S.PROPS)if(!seen.has('prop:'+p.id))bad('describing word never asked: '+p.id);

/* A round doesn't keep landing on the same answer: the page passes the topics asked so far this round (avoid); a topic comes
   back only once every other one has had a turn (or the only ones left belong to the question just asked). */
{const ok=(c,m)=>{if(!c)bad(m)};
 for(const L of S.LEVELS)for(const type of L.types){const all=new Set();for(let i=0;i<3000;i++)all.add(S.question({type,n:4}).topic);
  ok(all.size>1&&![...all].includes(undefined),`level ${L.n} ${type}: every question needs a topic`);
  for(let r=0;r<150;r++){let asked=[],last=null;for(let i=0;i<10;i++){const q=S.question({type,n:r%2?3:4,last,avoid:asked});last=q.key;
    if(asked.includes(q.topic)){ok(all.size-asked.length<=1,`level ${L.n} ${type}: ${q.topic} came back before ${[...all].filter(t=>!asked.includes(t))} had a turn`);asked=[q.topic]}else asked.push(q.topic)}}}}

console.log(`Five Senses: ${S.ITEMS.length} lines, ${S.OBJECTS.length} objects, ${S.PROPS.length} describing words, ${made} questions checked.`);
if(fails.length){console.log('✗ '+fails.join('\n✗ '));process.exit(1)}else console.log('✓ every answer key is right');
