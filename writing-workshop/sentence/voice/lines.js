/* Lines for the recorded voice that play can't easily reach: every sentence, question and reason this bench can say, for
   every sentence in shared/writing.js. heard.json (found by playing, shared/voice-make/harvest.js) has the rest.
   Run from the repo root:  node writing-workshop/sentence/voice/lines.js  prints them as JSON. */
const S=require('../../shared/writing.js').SENTENCE,out=new Set(),say=t=>out.add(t);
for(const p of ['You did it!','Well done!','Got it!','Yes!','Great sentence!','Perfect!','Super building!','It fits!','You got it!','Here it is.','Not quite.','Your turn.','One word is missing.','Which word fits?'])say(p);
for(const w of [S.SWHY.capital,S.SWHY.extra,S.SWHY.order,S.SWHY.mark['.'],S.SWHY.mark['?'],'Pick the other end mark.','Which word has a capital letter?','Leave one tile out.'])say(w);
for(const L of S.LEVELS){say(L.rule);
  for(const it of L.list||[]){say(it.s);for(const w of [...S.words(it.s),it.x])if(w)say(w)}
  for(const m of L.missing||[]){say(m.s.replace('_','blank'));say(S.fill(m,m.a));say(`It's ${m.a}.`);
    for(let i=0;i<24;i++){let k=i;const c=S.makeMissing(m,a=>{a=a.slice();for(let j=a.length-1;j>0;j--){const r=k%(j+1);k=Math.floor(k/(j+1));[a[j],a[r]]=[a[r],a[j]]}return a}).choices;say(c.join(', ')+'?')}}}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
