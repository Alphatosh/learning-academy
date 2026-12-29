/* Answer-key check for the Story Library (Rookie shelf, then the Pro shelf with its own rules at the bottom). Run from the repo root:  node reading-town/tests/librarykeys.js
   Fails any story or title word that isn't a Builder's Yard word or a Sight-Word Speedway word, then checks every
   question: the proof is copied from one sentence and holds the answer and no wrong choice, no wrong choice would
   also be true (put in place of the answer, the proof never matches the story), who-questions use animals and
   where-questions use places, every choice has a clear picture, and generated questions have exactly one right answer
   and speak only whole words. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
global.window=global;global.matchMedia=()=>({matches:false});global.document={readyState:'loading',addEventListener(){},querySelectorAll:()=>[],documentElement:{dataset:{world:'read'}}};
require('../../shared/academy.js');require('../shared/reading.js');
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
console.log(`Rookie shelf: ${Object.keys(L.STORIES).length} stories, ${n} questions checked. Words used: ${used.size} (${yardUsed.length} Yard, ${sightUsed.length} sight).`);

/* ===================== 📘 Pro shelf: its own rules (longer, freer stories; 4 written choices) =====================
   No word list here: Pros read freely, with 🔊 on any word. The aim is exactly one defensible answer per question.
   A script can only check part of that:
   - every question has a proof: at least 4 words copied from exactly one sentence of the story;
   - find (literal): the proof has no "not" or "never", holds all the answer's key words and none of the wrong choices'
     full set; and no other sentence that shares half the question's key words states a wrong choice;
   - word: the word is in its proof sentence, no choice is the word, and the answer holds no form of it;
   - no wrong choice rewords the answer; every wrong choice has its own reason; why/word/next have a tip;
   - length: the answer is never much longer than every wrong choice (in letters), and across the shelf it is the
     longest choice about as often as chance, so a test-wise child can't pick it without reading.
   What a script CAN'T check: whether a "why" answer really is the reason, whether only one "next" is likely, a wrong
   choice that means the same as the answer in other words, and whether each reason is true. A human reviewer must
   read every question with its choices, reasons and tip before each release. */
const P=L.pro,pn0=n;
const pwords=s=>s.toLowerCase().replace(/'/g,'').match(/[a-z]+/g)||[];
const STOP=new Set('a an the to of and in on at it is was be by as so but or for with from into onto up down out off her his him he she they them their its it this that there then will would can could did do does had has have were are am i you we my your our very too just what who where when why how which'.split(' '));
const stem=w=>w.replace(/ies$/,'y').replace(/(ing|ed|es|s)$/,'');
const keys=s=>pwords(s).filter(w=>!STOP.has(w)).map(stem);
const sylls=w=>Math.max(1,(w.replace(/e$/,'').match(/[aeiouy]+/g)||[]).length);
let pq=0;const ROOKIE=new Set(Object.keys(L.STORIES)),pin=[];
const okKey=k=>/^p\d$/.test(k);
P.BOOKS.forEach((B,i)=>{if(B.key!=='p'+(i+1)||B.n!==i+1||!B.pro)bad(`Pro book ${i+1}: key should be p${i+1}`);
  if(B.stories.length!==2)bad(`Pro book ${B.key} should have 2 stories`);pin.push(...B.stories);
  if(!/^[A-Z][A-Za-z ]+$/.test(B.name))bad(`Pro book ${B.key} name`)});
if(new Set(pin).size!==pin.length)bad('a Pro story is in two books');
for(const id of Object.keys(P.STORIES)){if(!pin.includes(id))bad(`Pro story ${id} is on no book`);if(ROOKIE.has(id))bad(`Pro story id ${id} is also a Rookie story (misses would mix)`)}
for(const k of [...L.BOOKS.map(b=>b.key),...P.BOOKS.map(b=>b.key)])if(L.BOOKS.concat(P.BOOKS).filter(b=>b.key===k).length!==1)bad(`book key ${k} used twice`);
L.BOOKS.forEach(B=>{if(B.key!==String(B.n))bad(`Rookie book ${B.n} key`)});
const grades=[],longest=[],shortest=[];
for(const [id,S] of Object.entries(P.STORIES)){const tag0='Pro '+id;
  if(S.id!==id||!S.pro)bad(tag0+': id');
  if(L.find(id).S!==S)bad(tag0+': find() gives another story');
  if(S.paras.length<2||S.paras.length>3)bad(`${tag0}: ${S.paras.length} paragraphs (the plan says 2 to 3)`);
  S.paras.forEach((p,i)=>{if(p.length<2||p.length>4)bad(`${tag0}: paragraph ${i+1} has ${p.length} sentences (2 to 4 keeps it short)`)});
  if(S.lines.join('|')!==S.paras.flat().join('|')||S.para.flat().length!==S.lines.length)bad(tag0+': lines and paragraphs differ');
  let nw=0,ns=0;
  for(const l of S.lines){const ws=pwords(l);nw+=ws.length;ns++;ns+=0;
    if(!/^[A-Za-z" ,!?.']+$/.test(l))bad(`${tag0}: odd characters in "${l}"`);
    if(!/[.!?]"?$/.test(l))bad(`${tag0}: "${l}" does not end a sentence`);
    if(ws.length>16)bad(`${tag0}: "${l}" has ${ws.length} words (16 at most)`);
    if((l.match(/"/g)||[]).length%2)bad(`${tag0}: unmatched quote in "${l}"`);
    if(L.tokens(l).map(t=>t.w.toLowerCase().replace(/'/g,'')).join(' ')!==ws.join(' '))bad(`${tag0}: tokens differ in "${l}"`)}
  if(nw<50||nw>130)bad(`${tag0}: ${nw} words (50 to 130 keeps it a short read)`);
  /* Flesch–Kincaid grade, rough: 8–11 year olds read about grades 2–5. */
  const all=S.lines.flatMap(pwords),sy=all.reduce((s,w)=>s+sylls(w),0),gr=0.39*all.length/S.lines.length+11.8*sy/all.length-15.59;grades.push(`${id} ${gr.toFixed(1)}`);
  if(gr<1||gr>5.5)bad(`${tag0}: reading grade ${gr.toFixed(1)} is outside 1–5.5`);
  if(S.qs.map(q=>q.type).join(' ')!==P.TYPES.join(' '))bad(`${tag0}: questions should be ${P.TYPES.join(', ')} in that order`);
  const text=' '+L.storyText(S)+' ';
  S.qs.forEach((Q,i)=>{const tag=`${tag0} Q${i+1} "${Q.text}"`;const all=[Q.ans,...Q.wrong];
    if(!/^[A-Z][A-Za-z ,"']*\?$/.test(Q.text))bad(`${tag}: should be a plain question`);
    const starts={find:/^(Who|What|Where|When|How|In what)\b/,word:/^In the story, what does "[a-z]+" mean\?$/,why:/^Why\b/,next:/\bmost likely\b/}[Q.type];
    if(!starts||!starts.test(Q.text))bad(`${tag}: doesn't read like a ${Q.type} question`);
    if(Q.wrong.length!==3||Q.why.length!==3)bad(`${tag}: needs exactly 3 wrong choices`);
    if(new Set(all.map(a=>pwords(a).join(' '))).size!==4)bad(`${tag}: repeated choice`);
    for(const c of all){if(!/^[A-Z][A-Za-z ,.']*$/.test(c))bad(`${tag}: choice "${c}" has odd characters`);if(pwords(c).length>8)bad(`${tag}: choice "${c}" is long`);
      if(!keys(c).length)bad(`${tag}: choice "${c}" has no key word`)}
    Q.why.forEach((r,j)=>{if(!r||!/^[A-Z].*[.!]$/.test(r)||pwords(r).length>16)bad(`${tag}: wrong choice "${Q.wrong[j]}" needs a short reason ending with a period`)});
    if(Q.type==='find'){if(Q.tip)bad(`${tag}: find-questions explain with the proof sentence, not a tip`)}
    else if(!Q.tip||!/[.!]$/.test(Q.tip)||pwords(Q.tip).length>24)bad(`${tag}: needs a short tip`);
    /* The answer isn't given away by its length (in letters). */
    const len=c=>c.replace(/[^A-Za-z]/g,'').length,mx=Math.max(...Q.wrong.map(len)),mn=Math.min(...Q.wrong.map(len));
    if(len(Q.ans)>mx*1.2)bad(`${tag}: the answer (${len(Q.ans)} letters) is much longer than every wrong choice (${mx})`);
    if(len(Q.ans)>=mx)longest.push(`${id} ${Q.type}`);if(len(Q.ans)<=mn)shortest.push(`${id} ${Q.type}`);
    /* The proof: plain words copied from one sentence. */
    if(Q.proof!==L.norm(Q.proof))bad(`${tag}: proof should be plain lower-case words`);
    const li=L.proofLine(S,Q);if(li<0){bad(`${tag}: proof "${Q.proof}" is not inside one sentence`);return}
    if(Q.proof.split(' ').length<4)bad(`${tag}: proof "${Q.proof}" is too short to pick out one sentence`);
    if(S.lines.filter(l=>(' '+L.norm(l)+' ').includes(' '+Q.proof+' ')).length!==1)bad(`${tag}: proof matches more than one sentence`);
    const sk=new Set(keys(S.lines[li]));
    if(Q.type==='find'){
      for(const k of keys(Q.ans))if(!sk.has(k))bad(`${tag}: the proof sentence doesn't say "${k}" from the answer`);
      if(/\b(not|no|never|nothing|nobody|didnt|doesnt|dont|wasnt|werent|isnt|arent|cant|couldnt|wont|wouldnt|hadnt|hasnt|havent)\b/.test(L.norm(S.lines[li])))bad(`${tag}: the proof sentence has a "not": a literal answer must be said, not denied`);
      /* Another sentence about the same thing (half the question's key words) that states a wrong choice makes it right too. */
      const qk=[...new Set(keys(Q.text))];
      S.lines.forEach((l,j)=>{if(j===li)return;const lk=new Set(keys(l));if(qk.filter(k=>lk.has(k)).length*2<qk.length)return;
        Q.wrong.forEach(w=>{if(keys(w).every(k=>lk.has(k)))bad(`${tag}: "${l}" may make "${w}" right too`)})})}
    /* For every type: the proof sentence never states a wrong choice, and no wrong choice just rewords the answer. */
    const ak=new Set(keys(Q.ans));
    Q.wrong.forEach(w=>{const wk=keys(w);if(wk.every(k=>sk.has(k)))bad(`${tag}: the proof sentence also says "${w}", so it could be right too`);
      const same=wk.filter(k=>ak.has(k)).length;if(same&&same>=Math.ceil(ak.size*2/3)&&same>=wk.length-1)bad(`${tag}: "${w}" is too close to the answer "${Q.ans}"`)});
    if(Q.type==='word'){const word=(Q.text.match(/"([a-z]+)"/)||[])[1];
      if(!word||!pwords(S.lines[li]).includes(word))bad(`${tag}: the word isn't in its proof sentence`);
      if(word&&!(text.includes(' '+word+' ')))bad(`${tag}: the word isn't in the story`);
      if(word&&all.some(c=>pwords(c).length===1&&pwords(c)[0]===word))bad(`${tag}: a choice is the word itself`);
      const root=word&&word.slice(0,Math.max(4,Math.min(5,word.length-2)));
      if(word&&pwords(Q.ans).some(w=>w.startsWith(root)))bad(`${tag}: the answer gives the word away (it holds "${root}…")`)}
    if(Q.type==='next'&&li<S.lines.length-4)bad(`${tag}: the clue for "what next" should be near the end`)});
  /* Generated questions: 4 choices, exactly one right, every place used for the answer, plain speech. */
  for(let qi=0;qi<S.qs.length;qi++){if(L.proofLine(S,S.qs[qi])<0)continue;const where=[0,0,0,0];
    for(let i=0;i<4000;i++){const q=P.question({S,qi});pq++;const t=`${tag0} Q${qi+1}`;
      if(q.choices.length!==4)bad(`${t}: expected 4 choices`);
      const right=q.choices.filter(o=>o.ok);if(right.length!==1||right[0].w!==q.ans)bad(`${t}: not exactly one right answer`);
      if(q.choices.some(o=>!o.ok&&!o.why))bad(`${t}: a wrong choice has no reason`);
      if(new Set(q.choices.map(o=>o.w)).size!==4)bad(`${t}: repeated choice`);
      where[q.choices.findIndex(o=>o.ok)]++;
      if(!spokenOK(q.speak.replace(/"/g,'')))bad(`${t}: spoken text "${q.speak}"`);
      if(q.line<0||q.skill!=='read.story.'+id||!q.pro)bad(`${t}: line or skill id`)}
    if(where.some(c=>c<800))bad(`${tag0} Q${qi+1}: the answer isn't spread over all 4 places (${where})`)}}
/* Opening rules: book 1 of each shelf is always open; the next opens after the one before has stars. */
const reset=()=>{for(const k in store)delete store[k]};
reset();if(!L.isOpen(P.BOOKS[0])||L.isOpen(P.BOOKS[1])||!L.isOpen(L.BOOKS[0])||L.isOpen(L.BOOKS[1]))bad('opening: only book 1 of each shelf should be open at first');
window.Academy.set('read-story-best',{p1:2});if(!L.isOpen(P.BOOKS[1])||L.isOpen(P.BOOKS[2])||L.isOpen(L.BOOKS[1]))bad('opening: stars on Pro book 1 should open Pro book 2 only');
window.Academy.set('read-story-best',{1:3});if(L.isOpen(P.BOOKS[1])||!L.isOpen(L.BOOKS[1]))bad('opening: Rookie stars should not open Pro books');
window.Academy.set('read-unlock',true);if(!P.BOOKS.concat(L.BOOKS).every(L.isOpen))bad('opening: unlock should open every book');reset();
/* Across the shelf, the answer is the longest (or the shortest) choice about as often as chance (1 in 4). */
const nq=Object.values(P.STORIES).reduce((s,S)=>s+S.qs.length,0);
if(longest.length>Math.round(nq*0.31))bad(`Pro: the answer is the longest choice in ${longest.length} of ${nq} questions (at most ${Math.round(nq*0.31)}): ${longest.join(', ')}`);
if(shortest.length>Math.round(nq*0.31))bad(`Pro: the answer is the shortest choice in ${shortest.length} of ${nq} questions (at most ${Math.round(nq*0.31)}): ${shortest.join(', ')}`);
console.log(`Pro shelf: ${Object.keys(P.STORIES).length} stories, ${pq} questions checked. Reading grades: ${grades.join(', ')}. Answer is longest in ${longest.length}, shortest in ${shortest.length} of ${nq}.`);
console.log(fails.length?'PROBLEMS:\n'+fails.join('\n'):'No problems.');process.exit(fails.length?1:0);
