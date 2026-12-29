/* Lines for the recorded voice that play can't easily reach: every sentence a story can hold (each page's words with every
   hero, place and word card), and the same page read with its blank. heard.json has the rest.
   Run from the repo root:  node writing-workshop/story/voice/lines.js  prints them as JSON. */
const S=require('../../shared/writing.js').STORY,out=new Set();
const PAGES=[S.BEGIN,...S.PROBLEMS.flatMap(p=>p.pages),...S.ENDINGS.flatMap(p=>p.pages)];
for(const pg of PAGES)for(const h of S.HEROES)for(const pl of S.PLACES){const p={hero:h.id,place:pl.id};
  out.add('Tap a word to finish the sentence. '+S.sayFrame(pg,p));for(const c of pg.choices)out.add(S.fill(pg,p,c))}
for(const r of S.ROWS){out.add(r.ask);for(const c of r.cards)out.add(S.label(r.id,c))}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
