/* Sentence Builder answer-key check. Run from the repo root:  node writing-workshop/tests/sentencekeys.js
   Add --show to also list, for every sentence, the other orders that are grammar-only possible and which sense
   rule ruled each one out (so a grown-up can read them and agree).

   Every sentence's tiles are put in EVERY possible order, with both end marks (. and ?), and each order is read by a
   small grammar of the sentence shapes the levels use (who + doing, is/can, describing words, where words, asking
   sentences, and/but joins, "and" lists) plus simple sense rules (only animals and people nap or run, only a dog yaps,
   a thing can only be IN something bigger that holds things, ON something at least as big, the sun can't be wet...).
   The sense rules lean generous (a cat can sit on a hat, things can sit, "The bus can go in." counts), so when in doubt
   a second order counts as sensible and the sentence fails. They are still rules a person wrote: --show lists every
   order they rule out, for a grown-up to read.
   It FAILS:
   - any sentence whose tiles make a second sensible sentence (Rookies' tiles, and Pros' tiles with the extra tile,
     where the slots hold one word fewer than the tiles, so any word could be left out);
   - any sentence the grammar can't read (the key itself must make sense), or whose words aren't on the word lists;
   - any missing-word question where a wrong choice also fits, or the right one doesn't;
   - any swap of two tiles in a "fix it" question that makes sense;
   and checks the checker: known two-way sentences (The red bus is big. / The cat sees the dog.) must be caught. */
const W=require('../shared/writing.js'),SB=W.SENTENCE;
const SHOW=process.argv.includes('--show');
const fails=[];let n=0;const bad=m=>{fails.push(m)};

/* ---------- the grammar and word lists (shared with tests/fixitkeys.js) ---------- */
const G=require('./grammar.js');
const {onList,L,sensible,whyNot}=G;

/* every order of k tiles chosen from a bag (repeated words counted once) */
function orders(bag,k){const out=new Set();const used=bag.map(()=>false),cur=[];
  (function go(){if(cur.length===k){out.add(cur.join(' '));return}const seen=new Set();
    bag.forEach((w,i)=>{if(used[i]||seen.has(w))return;seen.add(w);used[i]=true;cur.push(w);go();cur.pop();used[i]=false})})();
  return[...out].map(s=>s.split(' '))}
/* all the sensible sentences a bag of tiles can make with k slots */
function readings(bag,k){const out=[];for(const o of orders(bag,k))for(const m of['.','?']){const t=[...o,m];if(sensible(t))out.push(t.join(' '))}return out}
const show=t=>(Array.isArray(t)?t.join(' '):t).replace(/ ([.?])$/,'$1');

/* ---------- 1. the checker catches known two-way sentences ---------- */
const MUST_CATCH=[['The red bus is big.'],['The cat sees the dog.'],['The cat is on the dog.'],['I like cake but Sam likes pie.'],
  ['The dog can run.','cat'],['The cat naps.','dog'],['Sam digs and the dog naps.'],['The hat is on the cup.'],['Is the hat on the cat?'],['The dog is on the hat.'],['The bug sits on the hat.'],['The red bus can go.','in']];
for(const[s,x]of MUST_CATCH){n++;const ws=SB.words(s),bag=x?[...ws,x]:ws;const r=readings(bag,ws.length);
  if(r.length<2)bad(`checker missed a two-way sentence: "${s}"${x?` + extra "${x}"`:''} (found: ${r.map(show).join(' | ')||'none'})`)}
for(const s of['The cat naps.','Can the dog swim?','The sun is up.']){n++;if(readings(SB.words(s),SB.words(s).length).length!==1)bad(`checker sanity: "${s}" should have one reading`)}

/* ---------- 2. every sentence ---------- */
const seen=new Set();let orderCount=0;
for(const Lv of SB.LEVELS){
  const own=Lv.n===7?[]:Lv.list;
  if(Lv.n<7&&own.length<8)bad(`level ${Lv.n}: only ${own.length} sentences (Word Train needs 8)`);
  if(Lv.list.length<8)bad(`level ${Lv.n}: fewer than 8 questions`);
  if(!Lv.rule||!Lv.name||!Lv.sub||!(Lv.learn||[]).length)bad(`level ${Lv.n}: missing name, rule or learn examples`);
  /* learn examples must be sensible sentences, with a role on every tile */
  for(const e of Lv.learn){n++;const p=SB.parts(e),t=p.map(x=>x.w);if(!sensible(t))bad(`level ${Lv.n} learn "${e}" doesn't read as a sentence`);
    if(p.some(x=>!SB.ROLE[x.r]))bad(`level ${Lv.n} learn "${e}" has an unknown role`)}
  for(const it of own){n++;const ws=SB.words(it.s),t=SB.tok(it.s),key=show(t);
    if(seen.has(it.s))bad(`"${it.s}" is used twice`);seen.add(it.s);
    if(!it.pic||!it.see)bad(`"${it.s}" needs a picture and its description`);
    for(const w of[...ws,it.x].filter(Boolean)){if(!onList(w))bad(`"${it.s}": "${w}" isn't on the word lists`);if(!L(w))bad(`"${it.s}": the checker doesn't know "${w}"`)}
    if(!SB.isCap(ws[0]))bad(`"${it.s}" must start with a capital`);
    if(!sensible(t)){bad(`"${it.s}": the checker can't read the key itself`);continue}
    if(Lv.n===5&&SB.markOf(it.s)!=='?')bad(`"${it.s}": level 5 sentences are questions`);
    if(Lv.n!==5&&SB.markOf(it.s)!=='.')bad(`"${it.s}": only level 5 asks questions`);
    /* Rookies' tiles */
    const r=readings(ws,ws.length);orderCount+=r.length;
    const other=r.filter(x=>show(x.split(' '))!==key);
    if(other.length)bad(`level ${Lv.n} "${it.s}": the tiles also make ${other.map(x=>`"${show(x.split(' '))}"`).join(', ')}`);
    /* Pros' tiles: plus the extra one; it must not fit anywhere, and no word may be swapped out for it */
    if(it.x){if(ws.map(w=>w.toLowerCase()).includes(it.x.toLowerCase()))bad(`"${it.s}": extra tile "${it.x}" is already in the sentence`);
      const rx=readings([...ws,it.x],ws.length).filter(x=>show(x.split(' '))!==key);
      if(rx.length)bad(`level ${Lv.n} "${it.s}" + extra "${it.x}": also makes ${rx.map(x=>`"${show(x.split(' '))}"`).join(', ')}`)}
    else if(Lv.n<7)bad(`"${it.s}" has no extra tile for Pros`);
    /* the play check agrees: the key is right; a swap, a missing capital and a wrong mark are each wrong for the right reason */
    if(!SB.checkBuild(it,ws,SB.markOf(it.s)).ok)bad(`checkBuild rejects the key "${it.s}"`);
    const m2=SB.markOf(it.s)==='.'?'?':'.';const c=SB.checkBuild(it,ws,m2);if(c.ok||c.reason!=='mark')bad(`checkBuild "${it.s}" wrong mark → ${c.reason}`);
    const sw=SB.makeFix(it,(a,b)=>a+Math.floor(Math.random()*(b-a+1)));const c2=SB.checkBuild(it,sw,SB.markOf(it.s));
    if(c2.ok)bad(`checkBuild accepts a swap of "${it.s}": ${sw.join(' ')}`);
    if(it.x){const wx=ws.slice();wx[ws.length-1]=it.x;const c3=SB.checkBuild(it,wx,SB.markOf(it.s));if(c3.ok||c3.reason!=='extra')bad(`checkBuild "${it.s}" with the extra tile → ${c3.reason}`)}
    if(SHOW){G.setSem(false);const g=readings(Lv.n&&it.x?[...ws,it.x]:ws,ws.length).filter(x=>show(x.split(' '))!==key);G.setSem(true);
      console.log(`\n${it.s}  (+${it.x})`);g.forEach(x=>console.log(`   not: ${show(x.split(' '))}  — ${whyNot(x.split(' '))}`))}}
}

/* ---------- 3. level 7: fix it (every two-tile swap is wrong) and fill it (only one choice fits) ---------- */
const L7=SB.LEVELS.find(x=>x.n===7);
for(const it of L7.list){const ws=SB.words(it.s);
  for(let i=0;i<ws.length;i++)for(let j=i+1;j<ws.length;j++){if(ws[i]===ws[j])continue;n++;const o=ws.slice();[o[i],o[j]]=[o[j],o[i]];
    for(const m of['.','?'])if(sensible([...o,m]))bad(`fix "${it.s}": swapping makes "${show([...o,m])}" which also makes sense`)}}
for(const m of L7.missing){n++;
  if(!m.s.includes('_'))bad(`missing "${m.s}" has no gap`);if(m.w.length!==3||m.w.includes(m.a))bad(`missing "${m.s}": needs 3 wrong choices, none the answer`);
  for(const w of[m.a,...m.w,...SB.words(m.s.replace('_','x')).filter(x=>x!=='x')])if(!onList(w)||!L(w))bad(`missing "${m.s}": "${w}" isn't on the lists or known`);
  if(!sensible(SB.tok(SB.fill(m,m.a))))bad(`missing "${m.s}": the right answer "${m.a}" doesn't read as a sentence`);
  for(const w of m.w)if(sensible(SB.tok(SB.fill(m,w))))bad(`missing "${m.s}": "${w}" also fits ("${SB.fill(m,w)}")`);
  const q=SB.makeMissing(m,a=>a);if(q.before.length+q.after.length+1!==SB.tok(SB.fill(m,m.a)).length)bad(`missing "${m.s}": the gap split is wrong`);
  if(!m.pic||!m.see)bad(`missing "${m.s}" needs a picture`)}

/* ---------- 4. tiles never come out already in order ---------- */
for(let k=0;k<300;k++){n++;const Lv=SB.LEVELS[k%6],it=Lv.list[k%Lv.list.length],band=k%2?'pro':'rookie';
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const t=SB.tiles(it,band,shuffle),ws=SB.words(it.s);
  if(t.length!==ws.length+(band==='pro'?1:0))bad(`tiles for "${it.s}" (${band}): wrong count`);
  if(t.slice(0,ws.length).join(' ')===ws.join(' '))bad(`tiles for "${it.s}" came out already in order`)}

if(fails.length){console.log(`✗ ${fails.length} problem(s) in ${n} checks:`);fails.slice(0,60).forEach(f=>console.log('  - '+f));process.exit(1)}
console.log(`✓ Sentence Builder: ${n} checks passed. ${SB.LEVELS.slice(0,6).reduce((s,l)=>s+l.list.length,0)} sentences, `+
  `${L7.missing.length} missing-word questions; every tile order with both end marks was read, and each sentence's tiles `+
  `(with and without the Pros' extra tile) make only one sensible sentence. The checker caught all ${MUST_CATCH.length} known two-way sentences.`);
