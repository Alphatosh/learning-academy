/* Every line Sink or Float can say, for the recorded voice. Run from the repo root:  node science-explorers/float/voice/lines.js
   prints them as JSON. shared/voice-make/make.py cuts them into pieces and records each piece once;
   science-explorers/tests/floatvoice.js checks that every piece has a clip.
   The lines are built the same way as in float/index.html: if you add or change a line there, change it here too
   (the test reads index.html for the plain lines and fails if one has no clip). */
const F=require('../float.js');
const out=new Set(),add=t=>out.add(t);
const cap=t=>t[0].toUpperCase()+t.slice(1);

/* The level list: Coach's pick for each idea. */
for(const t of Object.values(F.TOPIC))add(`Coach's pick: ${t.name} was tricky last time. Look at level ${t.n} again.`);

/* Learn: Bea's line on each page, and every thing dropped in the tub (also the Free tub). */
for(const L of F.LEVELS)for(const p of L.learn)add(p.say);
add('This is the Free tub. Put anything in and see what it does. Can you guess first?');
for(const x of F.ITEMS)add(F.result(x.id)+' '+F.reason(x.id));

/* Practice: every single thing and every pair, both ways round, asked both ways, with 2 and 3 reasons. Wrong reasons
   are picked at random, so ask many times; each reason is its own piece, so this finds every one. */
add('Good prediction! Now tap Into the tub to find out.');
for(const L of F.LEVELS)for(const n of [2,3])for(let k=0;k<4000;k++){
  const q=F.question({level:L.n,n}),w=q.why;
  add(q.say);
  for(const r of ['You predicted it! ','Surprise! '])add(r+q.result+' '+w.q+' '+w.opts.join(' Or, '));
  add(w.q+' '+w.opts.join(' Or, '));
  for(const r of ['Not quite. Here is the reason: ','Yes! '])add(r+w.opts[w.a])}
for(const got of [true,false])add((got?'Practice done! You earned a star and some sunshine.':'Practice done! You earned a star.')+' Tap Bath-time Sort to play.');

/* Bath-time Sort. */
add('Will it float or sink? Tap a thing, then tap Floats or Sinks. You can drag it there too.');
add('First tap a thing in the heap. Then tap Floats or Sinks.');
for(const x of F.ITEMS){add(x.short);add(`Yes! ${F.result(x.id)}`);add(`Not quite. ${F.result(x.id)} ${F.reason(x.id)} Try it in the other one.`)}
/* the end of the game, with Bea's sticker for My Burrow (3 stars, the first time) or the nudge towards it */
for(let s=1;s<=3;s++)for(const end of ['',' Bea gives you a sticker for your burrow!',' Get three stars to earn a sticker for your burrow.'])for(const nx of [true,false])
  add(`All ${F.GOAL} sorted! You earned ${s} star${s>1?'s':''}.`+end+(nx&&!end.includes('Bea')?' Tap Next to go on.':''));

module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
