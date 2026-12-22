/* Answer-key check for 📖 Make Your Own Story. Run from the repo root:  node writing-workshop/tests/storykeys.js
   Stories aren't marked right or wrong, so what must be right is what we give the children:
   - every page frame, filled with every hero, every place and every word card, makes sentences that correct()
     in tests/grammar.js says are right (capitals, end marks, commas and sense), and The end. comes last
   - every word card fits its blank and no two cards on a page are the same; Rookies get 3 or 4 cards
   - every word in every frame and card is a word we know (the grammar's lists and the story words), so no typos
   - every pick of hero, place, problem and ending makes a 5-page story with a title, a picture on each page and
     at least one describing word
   - the Pros' start words are the frame up to the blank, and the word bank holds the page's cards
   - checklist() follows correct()'s rules: every right sentence passes it; a small first letter fails "capital"
     and a missing end mark fails "end marks" in both; every grammar describing word is on its list
   - it checks itself: known-wrong story sentences (wrong sense, missing comma, small name...) must fail correct(),
     and hand-written typing must get the right checklist ticks.
   Exits with code 1 if anything fails. */
const G=require('./grammar.js'),W=require('../shared/writing.js'),S=W.STORY;
const fails=[];let checks=0;const ok=(c,m)=>{checks++;if(!c)fails.push(m)};

/* ---------- 1. every frame × hero × place × card ---------- */
const FRAMES=[S.BEGIN,...S.PROBLEMS.flatMap(p=>p.pages),...S.ENDINGS.flatMap(p=>p.pages)];
let sentencesChecked=0;const seen=new Set();
for(const pg of FRAMES){
  ok((pg.text.match(/_/g)||[]).length===1,`${pg.key}: a frame needs exactly one blank`);
  ok(pg.choices.length>=3&&pg.choices.length<=4,`${pg.key}: ${pg.choices.length} word cards (3 or 4 wanted)`);
  ok(new Set(pg.choices).size===pg.choices.length,`${pg.key}: two word cards are the same`);
  for(const h of S.HEROES)for(const pl of S.PLACES){const p={hero:h.id,place:pl.id};
    ok(!/[{}]/.test(S.pic(pg,p))&&S.pic(pg,p).length>0,`${pg.key}: the picture didn't fill in`);
    for(const c of pg.choices){const text=S.fill(pg,p,c);ok(!/[{}_]/.test(text),`${pg.key}: "${text}" still has a gap`);
      for(const s of S.sentences(text)){sentencesChecked++;
        if(seen.has(s))continue;seen.add(s);
        ok(G.correct(s),`not a right sentence: "${s}"`);
        /* the checklist follows correct(): right passes, a small first letter and a missing end mark fail both */
        const cl=S.checklist([s]);ok(cl.caps.ok&&cl.marks.ok,`checklist says "${s}" is wrong`);
        const small=s[0].toLowerCase()+s.slice(1),bare=s.replace(/[.?!]$/,'');
        ok(!G.correct(small)&&!S.checklist([small]).caps.ok,`"${small}" should fail the capital rule in both`);
        ok(!G.correct(bare)&&!S.checklist([bare]).marks.ok,`"${bare}" should fail the end-mark rule in both`);
        ok(!G.correct(bare+'?'),`"${bare}?" should not be right (it tells, it doesn't ask)`)}
      /* every word is one we know */
      for(const w of text.replace(/[.,?!]/g,'').split(' ')){const l=w.toLowerCase();
        ok(G.STORY_WORDS.has(l)||G.LIST.has(l)||G.onList(l),`${pg.key}: "${w}" is not on the word lists`)}}}
  /* the Pros' start and word bank */
  const p={hero:'rafi',place:'woods'};
  ok(S.fill(pg,p,'X').startsWith(S.start(pg,p)),`${pg.key}: the Pros' start isn't the frame's opening words`);
  ok(pg.choices.every(c=>S.bank(pg,p).includes(c)),`${pg.key}: the word bank is missing a word card`)}

/* page 1 has two sentences: a small letter on the second one must fail too */
{const t=S.fill(S.BEGIN,{hero:'rafi',place:'woods'},'little'),two=t.replace('. Rafi','. rafi');
  ok(!S.checklist([two]).caps.ok&&!G.correct(S.sentences(two)[1]),'a small letter starting the second sentence should fail');}

/* ---------- 2. every pick makes a story ---------- */
let stories=0;const adjs=new Set([...Object.values(G.S3).filter(e=>e.c==='adj').map(e=>e.w),...Object.values(G.LEX).filter(e=>e.c==='adj').map(e=>e.w)]);
for(const a of adjs)ok(S.DESCRIBE.has(a),`the grammar's describing word "${a}" is not on the checklist's list`);
for(const h of S.HEROES)for(const pl of S.PLACES)for(const pr of S.PROBLEMS)for(const en of S.ENDINGS){
  const p={hero:h.id,place:pl.id,problem:pr.id,ending:en.id},pgs=S.pages(p);stories++;
  ok(pgs.length===5,`${S.title(p)}: ${pgs.length} pages (5 wanted)`);
  ok(/^[A-Z][a-z]+ and the [A-Z]/.test(S.title(p)),`odd title "${S.title(p)}"`);
  /* any mix of word cards: the first and the last of each page */
  for(const k of [0,-1]){const texts=pgs.map(g=>S.fill(g,p,g.choices.at(k)));const cl=S.checklist(texts);
    ok(cl.caps.ok&&cl.marks.ok&&cl.describe.ok,`${S.title(p)}: a Rookie story doesn't tick the whole checklist`);
    ok(texts.some(t=>t.split(/[^A-Za-z]+/).some(w=>adjs.has(w.toLowerCase()))),`${S.title(p)}: no describing word`)}}

/* ---------- 3. the hero, place and card lists ---------- */
for(const r of S.ROWS){ok(r.cards.length>=4,`${r.id}: only ${r.cards.length} cards`);ok(new Set(r.cards.map(c=>c.id)).size===r.cards.length,`${r.id}: two cards share an id`);
  for(const c of r.cards){ok(!!c.pic,`${r.id} ${c.id}: no picture`);ok(!!S.label(r.id,c),`${r.id} ${c.id}: no label`)}}
for(const h of S.HEROES){ok(G.STORY_NAMES.includes(h.name),`${h.name} is not a name the grammar knows`);
  ok(!G.LIST.has(h.name.toLowerCase())&&!G.SHORT.split(' ').includes(h.name.toLowerCase()),`${h.name} is also an ordinary word`);
  ok(!!G.S3[h.kind]&&G.S3[h.kind].k==='animal',`${h.kind} is not an animal the grammar knows`)}

/* ---------- 4. it checks itself ---------- */
const WRONG=['One day Rafi lost a red kite.','one day, Rafi lost a red kite.','One day, rafi lost a red kite.',
  'One day, Rafi lost a happy kite.','One day, Rafi lost a red owl.','Rafi lived up a tree.','Rafi lived in the mud.',
  'Rafi looked for it up a log.','The bird was stuck under a roof.','The kite felt sad.','One day, a sad storm came.',
  'Then a kind storm helped Rafi.','Then a kind owl helped the kite.','Everyone ate kite.','Rafi had a red party.',
  'The fox was empty.','Once there was a fox called Bodo','Once there was the fox called Rafi.','Once there was a kite called Rafi.',
  'Then a kind owl helped Rafi?','At last Rafi went home.','A rainbow came home.','Rafi sang home.','Everyone lived in the woods.',
  'Rafi lost a kite, a kite.','One day, Rafi was empty.','Rafi lived on a woods.','Now Rafi was so very happy.'];
for(const s of WRONG)ok(!G.correct(s),`self-test: "${s}" should be wrong`);
const RIGHT=['Then, a kind owl helped Rafi.','Rafi sang.','The storm came.','A rainbow came.','Mimi saw a bird.','Nina lost a kite.'];
for(const s of RIGHT)ok(G.correct(s),`self-test: "${s}" should be right`);
/* typed text and the checklist ticks */
const TYPED=[[['Once there was a fox.'],[1,1,0]],[['once there was a big fox.'],[0,1,1]],[['The fox ran fast'],[1,0,1]],
  [['The fox ran. it was fast.'],[0,1,1]],[['Sam said, “I can run.”'],[1,1,0]],[['Is the dog happy?','Yes!'],[1,1,1]],
  [['The red kite flew up','The end.'],[1,0,1]],[['',' '],[1,1,0]],[['wow! The kite is stuck.'],[0,1,1]],[['3 cats ran.'],[0,1,0]],
  /* one end mark, like correct() (found in review): repeated or mixed marks don't tick */
  [['Rafi was sad!!!'],[1,0,1]],[['Rafi was sad?!'],[1,0,1]],[['Rafi was sad...'],[1,0,1]],[['Rafi ran home..'],[1,0,0]],[['Sam said, "Is it big?"'],[1,1,1]]];
for(const t of ['Rafi was sad!!!','Rafi was sad?!','Rafi was sad...','Rafi ran home..'])ok(!G.correct(t),`self-test: correct() should reject "${t}" too`);
/* typed pages follow a new hero or place */
ok(S.swap('Once there was a little fox called Rafi. Rafi lived in the woods.','hero','rafi','bodo')==='Once there was a little bear called Bodo. Bodo lived in the woods.','swap() did not change the hero');
ok(S.swap('Rafi lived in the woods.','place','woods','sea')==='Rafi lived by the sea.','swap() did not change the place');
ok(S.swap('Rafiki ran.','hero','rafi','bodo')==='Rafiki ran.','swap() changed part of a longer word');
for(const [t,[c,m,d]] of TYPED){const cl=S.checklist(t);
  ok(cl.caps.ok===!!c&&cl.marks.ok===!!m&&cl.describe.ok===!!d,`self-test: checklist of ${JSON.stringify(t)} gave ${+cl.caps.ok}${+cl.marks.ok}${+cl.describe.ok}, wanted ${c}${m}${d}`)}

if(fails.length){console.log(`✗ ${fails.length} problem(s):`);[...new Set(fails)].slice(0,40).forEach(f=>console.log('  - '+f));process.exit(1)}
console.log(`✓ Make Your Own Story: ${checks} checks passed. ${FRAMES.length} page frames with every hero, place and word card make ${sentencesChecked} sentences (${seen.size} different), each right by correct(); all ${stories} picks make a 5-page story; the Pros' checklist follows correct()'s rules; ${WRONG.length} known-wrong sentences were caught.`);
