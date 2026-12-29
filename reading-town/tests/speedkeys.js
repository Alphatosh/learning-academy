/* Answer-key check for Sight-Word Speedway. Run from the repo root:  node reading-town/tests/speedkeys.js
   Checks the word sets against the plan (§4), every word's sentence and look-alikes, then generates questions for
   every level, band, practice and race setting and sound setting, and checks that each has exactly one right answer,
   that no wrong choice sounds like the word or appears in its sentence, that look-alikes are mixed in, and that
   only whole words are ever spoken. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
global.window=global;global.matchMedia=()=>({matches:false});global.document={readyState:'loading',addEventListener(){},querySelectorAll:()=>[],documentElement:{dataset:{world:'read'}}};
require('../../shared/academy.js');require('../shared/reading.js');
const S=window.Reading.sight,fails=[];let n=0;
const bad=(m,q)=>{if(fails.length<40)fails.push(m+(q?' :: '+JSON.stringify({w:q.w,choices:q.choices}):''))};
/* The plan's word sets (plans/reading-town-plan.md §4). Set 3 lists "said" again; it is already in Set 2. */
const PLAN={1:'the a I is it in to and my see go we can up no',2:'you he she me like look said was for of on are yes do here',
  3:'they have come play this what where little big down said went will with there'};
const seen=new Set();
for(const [k,ws] of Object.entries(PLAN)){const want=ws.split(' ').filter(w=>{if(seen.has(w))return false;seen.add(w);return true});
  const L=S.LEVELS.find(x=>x.n===+k);if(L.words.join(' ')!==want.join(' '))bad(`set ${k} is "${L.words.join(' ')}", plan says "${want.join(' ')}"`)}
const mixed=S.LEVELS.find(x=>x.mixed);if(new Set(mixed.words).size!==44||mixed.words.length!==44)bad('Grand Prix should hold all 44 words once');
/* The plan's look-alike pairs are all used. */
for(const [a,b] of [['was','saw'],['on','no'],['no','on'],['the','then']])if(!S.WORDS[a].look.includes(b))bad(`${a} should have the look-alike ${b}`);
/* Every sentence uses its word as a whole word, is short, ends with . ! or ?, and has only plain words. */
const wordsIn=s=>s.toLowerCase().match(/[a-z']+/g)||[];
for(const [w,W] of Object.entries(S.WORDS)){
  if(W.w!==w)bad('key '+w);
  if(!wordsIn(W.say).includes(w.toLowerCase()))bad(`"${W.say}" does not use ${w}`);
  if(wordsIn(W.say).length>6)bad(`"${W.say}" is too long`);
  if(!/^[A-Z][A-Za-z ,']*[.!?]$/.test(W.say))bad(`"${W.say}" has odd characters`);
  if(!S.mark(W).includes(`<mark>${W.say.match(new RegExp(`\\b${w}\\b`,'i'))[0]}</mark>`))bad('mark '+w);
  if(W.look.length<2)bad(w+' needs at least 2 look-alikes');
  for(const c of W.look){if(!/^[a-z]+$/.test(c))bad(`look-alike "${c}" for ${w}`);
    if(S.soundsLike(c,w))bad(`look-alike ${c} sounds like ${w}`)}
  if(!W.look.some(c=>S.okWrong(c,W,[w])))bad(w+' has no usable look-alike')}
/* Words in the lists never sound like each other. */
const all=Object.keys(S.WORDS);for(const a of all)for(const b of all)if(a<b&&S.soundsLike(a,b))bad(`${a} and ${b} sound alike`);
/* Questions */
const spokenOK=s=>s.split(/[ .,!?]+/).filter(Boolean).every(t=>/^[A-Za-z']+$/.test(t)&&(t.length>1||['a','I','A'].includes(t)));
for(const L of S.LEVELS)for(const nn of [3,4])for(const looks of [1,2])for(const match of [false,true])for(let i=0;i<4000;i++){
  const focus=i%3?[]:[L.words[i%L.words.length]];
  const q=S.question({lv:L,n:nn,looks,last:i%2?L.words[0]:null,focus,match});n++;const W=q.W;
  if(!L.words.includes(q.w))bad('word outside level',q);
  if(q.choices.length!==nn)bad('expected '+nn+' choices',q);
  if(new Set(q.choices).size!==q.choices.length)bad('repeated choice',q);
  if(q.choices.filter(c=>c===q.ans).length!==1)bad('not exactly one right answer',q);
  if(q.choices.filter(c=>c.toLowerCase()===q.ans.toLowerCase()).length!==1)bad('two choices differ only in capitals',q);
  for(const c of q.choices){if(c===q.ans)continue;
    if(S.soundsLike(c,q.w))bad(`wrong choice ${c} sounds like ${q.w}`,q);
    if(!match&&wordsIn(q.speak).includes(c.toLowerCase()))bad(`wrong choice ${c} is spoken: "${q.speak}"`,q);
    for(const d of q.choices)if(d!==c&&S.soundsLike(c,d))bad(`choices ${c} and ${d} sound alike`,q)}
  const usable=W.look.filter(c=>S.okWrong(c,W,[q.w])).length;
  if(q.looks.length<Math.min(looks,usable,nn-1))bad(`expected ${looks} look-alike(s)`,q);
  if(match?q.speak!=='':!spokenOK(q.speak))bad('speak "'+q.speak+'"',q);
  if(!match&&!q.speak.includes(W.say))bad('sentence not spoken',q);
  if(!match&&q.speak!==S.spoken(W))bad('speak differs from S.spoken',q);
  if(q.skill!=='read.sight.'+q.w)bad('skill id',q)}
/* Asking a set word (sound or band changed mid-question) keeps it. */
for(const L of S.LEVELS)for(const w of L.words)if(S.question({lv:L,word:w,last:w}).w!==w)bad('word '+w+' not kept');
/* Hints point at a real difference. */
for(const [w,W] of Object.entries(S.WORDS))for(const c of W.look){const h=S.hint(w,c);if(!h||/\b1 letters/.test(h))bad(`hint for ${w} vs ${c}: ${h}`)}
console.log(`${n} questions checked. ${fails.length?'PROBLEMS:\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);
