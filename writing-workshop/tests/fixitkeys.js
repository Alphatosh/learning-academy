/* Punctuation Fix-It answer-key check. Run from the repo root:  node writing-workshop/tests/fixitkeys.js
   Uses the same grammar and word lists as tests/sentencekeys.js (tests/grammar.js), plus commas in lists, shouts,
   short forms, names of people and places, and talking in quotation marks.

   For every item (the 80 sentences and the 16 Learn examples) it:
   - reads s (the sentence put right) with correct(): it must be right, capitals and punctuation included;
   - reads b (the sentence with the mistake): it must be wrong, and differ from s in one word (two or more only for
     quotation marks, which go round the talking), with the kind of mistake the level teaches;
   - tries EVERY small change on EVERY word of b: a capital made small or small made capital; the end mark or comma
     changed to . ? ! , or none; an apostrophe put in, moved or taken out; a quotation mark put before or after;
     and quotation marks put round every run of words. Exactly one result may be right, and it must be s.
     That is the "only one right fix" rule: a sentence where "." and "!" could both be right fails here (names that
     are also ordinary words, like Rose, are kept out by the word lists instead);
   - checks the choices on screen: the right one makes s, each wrong one makes a sentence correct() says is wrong;
   - checks every word is on the word lists (short-vowel list, Dolch pre-primer and primer, the names and places,
     the shout words) and known to the grammar.
   It also checks itself: sentences known to have two right fixes must be caught. */
const W=require('../shared/writing.js'),FX=W.FIXIT,G=require('./grammar.js');
const fails=[];let n=0;const bad=m=>fails.push(m);

/* every small change of one word, and quotation marks round every run of words */
function edits(text){const ws=FX.words(text),out=new Set();
  const swap=(k,w)=>{const a=ws.slice();a[k]=w;out.add(a.join(' '))};
  ws.forEach((w,k)=>{const p=FX.parts(w),j=x=>x.lead+x.core+x.mark+x.trail;if(!p.core)return;
    const c=p.core;swap(k,j({...p,core:/^[A-Z]/.test(c)?c[0].toLowerCase()+c.slice(1):c[0].toUpperCase()+c.slice(1)}));
    for(const m of['','.','?','!',','])swap(k,j({...p,mark:m}));
    const bare=c.replace(/'/g,'');if(bare!==c)swap(k,j({...p,core:bare}));
    for(let i=0;i<=bare.length;i++)swap(k,j({...p,core:bare.slice(0,i)+"'"+bare.slice(i)}));
    swap(k,j({...p,lead:p.lead?'':'"'}));swap(k,j({...p,trail:p.trail?'':'"'}))});
  for(let a=0;a<ws.length;a++)for(let z=a;z<ws.length;z++){const b=ws.map(FX.parts);if(b[a].lead||b[z].trail)continue;b[a].lead='"';b[z].trail='"';
    out.add(b.map(x=>x.lead+x.core+x.mark+x.trail).join(' '))}
  out.delete(text);return[...out]}
const rightFixes=text=>edits(text).filter(G.correct);

/* ---------- 1. the checker checks itself ---------- */
const MUST={
  right:['The cat naps.','Sam said, "I can run."','I see a cat, a dog and a pig.','I see a cat, a dog, and a pig.',"I can't run.","It's red.",
    'Look out, Sam!','Wow, a big fox!','We go to Ontario.','Can Sam, Pam and Ben go?','The cup is hot!',"I'm in the mud.",'Meg asked, "Can I play?"'],
  wrong:['The cat naps','The cat naps?','The cat naps!','the cat naps.','Sam and i play.','I see sam.','Look out.','Look out?','Its red.',"I ca'nt run.",
    'I see a cat a dog and a pig.','I see a cat, a dog, a pig.','Sam said, "I can run".','Sam said, "I can" run.','Sam said "I can run."','Meg asked, "Can I play."',
    'Can the dog swim.','Can the dog swim!','I see a cat. A dog and a pig.','Is the cat wet?!','The Cat naps.',"im on the bed.","I dont like jam."],
  /* two right fixes: must be caught */
  two:['The cup is hot','It is hot','The sun is hot']};
for(const s of MUST.right){n++;if(!G.correct(s))bad(`checker: "${s}" should read as right`)}
for(const s of MUST.wrong){n++;if(G.correct(s))bad(`checker: "${s}" should read as wrong`)}
for(const s of MUST.two){n++;const r=rightFixes(s);if(r.length<2)bad(`checker missed a sentence with two right fixes: "${s}" (found: ${r.join(' | ')||'none'})`)}

/* ---------- 2. every item ---------- */
const KIND={period:'end',capital:'cap',question:'end',exclaim:'end',names:'cap',comma:'comma',apostrophe:'apos',quotes:'quote'};
const seen=new Set();let total=0;
for(const L of FX.LEVELS){
  if(L.list.length<10)bad(`level ${L.n}: only ${L.list.length} sentences`);
  if(!L.rule||!L.name||!L.sub||L.learn.length<2)bad(`level ${L.n}: missing name, rule or learn examples`);
  if(KIND[L.id]!==L.kind)bad(`level ${L.n}: kind ${L.kind} doesn't match ${L.id}`);
  if(!!L.pro!==(L.n>4))bad(`level ${L.n}: levels 5–8 are for Pros`);
  for(const it of[...L.learn,...L.list]){n++;total++;const tag=`level ${L.n} "${it.b}"`;
    if(L.list.includes(it)){if(seen.has(it.s))bad(`"${it.s}" is used twice`);seen.add(it.s)}
    if(!G.correct(it.s)){bad(`${tag}: the right sentence "${it.s}" doesn't read as right`);continue}
    if(G.correct(it.b))bad(`${tag}: the sentence with the mistake reads as right`);
    const b=FX.words(it.b),s=FX.words(it.s);if(b.length!==s.length){bad(`${tag}: different number of words`);continue}
    const {i,j}=FX.spot(it);
    if(L.kind!=='quote'&&i!==j)bad(`${tag}: more than one word is wrong`);
    /* the mistake is the level's kind */
    const pb=FX.parts(b[i]),ps=FX.parts(s[i]);
    if(L.kind==='end'&&!(pb.core===ps.core&&pb.mark!==ps.mark&&i===b.length-1))bad(`${tag}: not an end-mark mistake`);
    if(L.kind==='end'&&L.id==='period'&&ps.mark!=='.')bad(`${tag}: level 1 is about periods`);
    if(L.kind==='end'&&L.id==='question'&&ps.mark!=='?')bad(`${tag}: level 3 is about question marks`);
    if(L.kind==='end'&&L.id==='exclaim'&&ps.mark!=='!')bad(`${tag}: level 4 is about exclamation marks`);
    if(L.kind==='cap'&&!(pb.core!==ps.core&&pb.core.toLowerCase()===ps.core.toLowerCase()&&pb.mark===ps.mark))bad(`${tag}: not a capital mistake`);
    if(L.id==='capital'&&!(i===0||ps.core==='I'))bad(`${tag}: level 2 is the first word or I`);
    if(L.id==='names'&&(i===0||!G.L(ps.core)||G.L(ps.core).c!=='name'))bad(`${tag}: level 5 is a name in the middle of the sentence`);
    if(L.kind==='comma'&&!(pb.core===ps.core&&!pb.mark&&ps.mark===','))bad(`${tag}: not a missing comma`);
    if(L.kind==='apos'&&!(ps.core.includes("'")&&pb.core===ps.core.replace(/'/g,'')))bad(`${tag}: not a missing apostrophe`);
    if(L.kind==='quote'&&!(s[i].startsWith('"')&&s[j].endsWith('"')&&!it.b.includes('"')))bad(`${tag}: not missing quotation marks`);
    /* the only-one-right-fix rule */
    const fixes=rightFixes(it.b);
    if(fixes.length!==1||fixes[0]!==it.s)bad(`${tag}: right fixes found: ${fixes.map(x=>`"${x}"`).join(', ')||'none'} (only "${it.s}" should be)`);
    /* the choices on screen */
    const ch=FX.choices(it);
    if(ch.length<3)bad(`${tag}: only ${ch.length} choices`);
    if(L.n<=4&&ch.length!==4)bad(`${tag}: Rookies get 4 choices`);
    if(new Set(ch.map(c=>c.text)).size!==ch.length)bad(`${tag}: two choices are the same`);
    if(new Set(ch.map(c=>c.say)).size!==ch.length)bad(`${tag}: two choices are read aloud the same way`);
    for(const c of ch){const out=FX.apply(it,c.t);n++;
      if(c.ok&&out!==it.s)bad(`${tag}: the right choice makes "${out}"`);
      if(!c.ok&&G.correct(out))bad(`${tag}: the wrong choice "${c.text}" also makes a right sentence: "${out}"`);
      if(!c.ok&&out===it.b)bad(`${tag}: a choice leaves the mistake as it is`)}
    if(ch.filter(c=>c.ok).length!==1)bad(`${tag}: needs exactly one right choice`);
    /* words */
    for(const w of s.map(x=>FX.parts(x).core))if(!G.onFixList(w))bad(`${tag}: "${w}" isn't on the word lists`);
    if(!FX.why(it))bad(`${tag}: no explanation`);
  }
  /* "." and "!" never both right outside the shout level (the edits above try "!" on every sentence) */
}
/* the play check picks every sentence before repeating one */
{const L=FX.LEVELS[0],used=[];let last='';const got=new Set();for(let k=0;k<L.list.length;k++){const it=FX.pick(L.list,used,last);last=it.s;got.add(it.s)}n++;
  if(got.size!==L.list.length)bad('pick repeats a sentence before all are used')}

if(fails.length){console.log(`✗ ${fails.length} problem(s) in ${n} checks:`);fails.slice(0,60).forEach(f=>console.log('  - '+f));process.exit(1)}
console.log(`✓ Punctuation Fix-It: ${n} checks passed. ${total} sentences (${FX.LEVELS.reduce((a,L)=>a+L.list.length,0)} questions and `+
  `${FX.LEVELS.reduce((a,L)=>a+L.learn.length,0)} Learn examples) each have exactly one right fix among every small change of every word, `+
  `and only the right choice on screen fixes it. The checker caught all ${MUST.two.length} known two-fix sentences.`);
