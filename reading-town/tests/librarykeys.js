/* Answer-key check for the Story Library (Rookie shelf). Run from the repo root:  node reading-town/tests/librarykeys.js
   Fails any story or title word that isn't a Builder's Yard word or a Sight-Word Speedway word, then checks every
   question: the proof is copied from one sentence and holds the answer and no wrong choice, no wrong choice would
   also be true (put in place of the answer, the proof never matches the story), who-questions use animals and
   where-questions use places, every choice has a clear picture, and generated questions have exactly one right answer
   and speak only whole words. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
global.window=global;global.matchMedia=()=>({matches:false});global.document={addEventListener(){},querySelectorAll:()=>[],documentElement:{dataset:{}}};
require('../shared/academy.js');require('../shared/reading.js');
const R=window.Reading,L=R.library,fails=[];let n=0;
const bad=m=>{if(fails.length<60)fails.push(m)};
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[];
/* The two word lists, rebuilt here from their own sources so a change to LIBWORDS can't hide a problem. */
const YARD=new Set(R.yard.WORDS.map(o=>o.w)),SIGHT=new Set(Object.keys(R.sight.WORDS).map(w=>w.toLowerCase()));
const ok=w=>YARD.has(w)||SIGHT.has(w);
for(const w of L.LIBWORDS)if(!ok(w))bad(`LIBWORDS has "${w}", which is on neither list`);
const used=new Set(),inBooks=[];
for(const B of L.BOOKS){if(B.stories.length!==3)bad(`book ${B.n} should have 3 stories`);
  for(const w of words(B.name))if(!ok(w))bad(`book ${B.n} name word "${w}" is outside the lists`);
  inBooks.push(...B.stories)}
if(new Set(inBooks).size!==inBooks.length)bad('a story is in two books');
for(const id of Object.keys(L.STORIES))if(!inBooks.includes(id))bad(`story ${id} is on no book`);
for(const [id,S] of Object.entries(L.STORIES)){
  if(S.id!==id)bad('key '+id);
  for(const w of words(S.title))if(!ok(w))bad(`${id}: title word "${w}" is outside the lists`);
  if(S.lines.length<3||S.lines.length>5)bad(`${id}: ${S.lines.length} sentences (the plan says 3 to 5)`);
  for(const l of S.lines){
    for(const w of words(l)){used.add(w);if(!ok(w))bad(`${id}: "${w}" in "${l}" is outside the lists`)}
    if(!/^[A-Za-z" ,!?.]+$/.test(l))bad(`${id}: odd characters in "${l}"`);
    if(!/[.!?]"?$/.test(l))bad(`${id}: "${l}" does not end a sentence`);
    if(words(l).length>9)bad(`${id}: "${l}" is long for the Rookie shelf`);
    if((l.match(/"/g)||[]).length%2)bad(`${id}: unmatched quote in "${l}"`);
    if(R.library.tokens(l).map(t=>t.w.toLowerCase()).join(' ')!==words(l).join(' '))bad(`${id}: tokens differ in "${l}"`)}
  const text=' '+L.storyText(S)+' ';
  if(S.qs.length!==3)bad(`${id}: needs 3 questions`);
  const types=S.qs.map(q=>q.type).sort().join(' ');if(types!=='what where who')bad(`${id}: questions should be who, what and where`);
  const answers=S.qs.map(q=>q.ans);if(new Set(answers).size!==3)bad(`${id}: two questions share an answer`);
  S.qs.forEach((Q,i)=>{const tag=`${id} Q${i+1} "${Q.text}"`;
    for(const w of words(Q.text))if(!L.QWORDS.has(w))bad(`${tag}: question word "${w}" is outside the lists`);
    if(!/^[A-Z][a-z ]*\?$/.test(Q.text))bad(`${tag}: should be a plain question`);
    if(!Q.text.toLowerCase().startsWith(Q.type))bad(`${tag}: should start with ${Q.type}`);
    if(Q.wrong.length<3)bad(`${tag}: needs 3 wrong choices for Rookies`);
    const all=[Q.ans,...Q.wrong];
    if(new Set(all).size!==all.length)bad(`${tag}: repeated choice`);
    for(const w of all){const P=L.PICW[w];if(!P)bad(`${tag}: "${w}" has no picture`);if(L.WEAK.includes(w))bad(`${tag}: "${w}" has a weak drawing`)}
    for(const [a,b] of L.LOOKALIKE)if(all.includes(a)&&all.includes(b))bad(`${tag}: ${a} and ${b} look alike`);
    if(Q.type==='who'&&!all.every(w=>L.ANIMALS.includes(w)))bad(`${tag}: who-choices should all be animals`);
    if(Q.type==='where'&&!all.every(w=>L.PLACES.includes(w)))bad(`${tag}: where-choices should all be places`);
    if(Q.type==='what'&&!words(S.lines.join(' ')).includes(Q.ans))bad(`${tag}: the answer isn't in the story`);
    /* The proof: in one sentence, holds the answer, and no wrong choice. */
    const pw=Q.proof.split(' ');
    if(Q.proof!==L.norm(Q.proof))bad(`${tag}: proof should be plain lower-case words`);
    if(L.proofLine(S,Q)<0)bad(`${tag}: proof "${Q.proof}" is not inside one sentence`);
    if(!pw.includes(Q.ans))bad(`${tag}: proof doesn't hold the answer ${Q.ans}`);
    for(const w of Q.wrong){if(pw.includes(w))bad(`${tag}: proof holds the wrong choice ${w}`);
      const swapped=' '+pw.map(x=>x===Q.ans?w:x).join(' ')+' ';
      if(text.includes(swapped))bad(`${tag}: "${swapped.trim()}" is also in the story, so ${w} is right too`)}
    /* Who and where: a wrong choice the story puts in the same place or role ("the cat is in the box") is also right. */
    if(Q.type!=='what'){const rest=pw.filter(x=>x!==Q.ans);
      for(const w of Q.wrong)for(const l of S.lines){const lw=words(l);
        if(lw.includes(w)&&rest.length>2&&rest.filter(x=>!['the','a','is','said'].includes(x)).every(x=>lw.includes(x)))
          bad(`${tag}: "${l}" may make ${w} right too`)}}});
}
/* Generated questions, for both bands, many times. */
const spokenOK=s=>s.split(/[ .,!?:]+/).filter(Boolean).every(t=>/^[A-Za-z']+$/.test(t));
for(const [id,S] of Object.entries(L.STORIES))for(let qi=0;qi<3;qi++)for(const nn of [3,4])for(let i=0;i<2000;i++){
  if(L.proofLine(S,S.qs[qi])<0)break; /* already reported above */
  const q=L.question({S,qi,n:nn});n++;const tag=`${id} Q${qi+1}`;
  if(q.choices.length!==nn)bad(`${tag}: expected ${nn} choices`);
  if(q.choices.filter(o=>o.w===q.ans).length!==1)bad(`${tag}: not exactly one right answer`);
  if(new Set(q.choices.map(o=>o.w)).size!==nn)bad(`${tag}: repeated choice`);
  if(!q.choices.every(o=>o&&(o.e||o.d)))bad(`${tag}: a choice has no picture`);
  if(!spokenOK(q.speak)||!spokenOK(q.explainSay))bad(`${tag}: spoken text "${q.speak}" / "${q.explainSay}"`);
  if(q.line<0)bad(`${tag}: no proof sentence`);
  if(q.skill!=='read.story.'+id)bad(`${tag}: skill id`)}
const yardUsed=[...used].filter(w=>YARD.has(w)),sightUsed=[...used].filter(w=>SIGHT.has(w)&&!YARD.has(w));
console.log(`${Object.keys(L.STORIES).length} stories, ${n} questions checked. Words used: ${used.size} (${yardUsed.length} Yard, ${sightUsed.length} sight).`);
console.log(fails.length?'PROBLEMS:\n'+fails.join('\n'):'No problems.');process.exit(fails.length?1:0);
