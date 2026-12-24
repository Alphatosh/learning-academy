/* Lines for the recorded voice that random play can't easily reach (heard.json, from shared/voice-make/harvest.js, has
   the rest): the end of Bea's Rainbow with 3 stars, when Bea gives a sticker for My Burrow, and the nudge towards it.
   Run from the repo root:  node science-explorers/weather/voice/lines.js  prints them as JSON. */
const out=new Set();
for(const s of [1,2,3])for(const end of ['',' Bea gives you a sticker for your burrow!',' Get three stars to earn a sticker for your burrow.'])for(const nx of ['',' Tap Next to go on.'])
  out.add(`The rainbow is finished, and the sun is out! You earned ${s} star${s>1?'s':''}.${end}${end.includes('Bea')?'':nx}`);
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
