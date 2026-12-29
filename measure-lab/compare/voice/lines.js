/* Lines for the recorded voice that play can't easily reach: every question, name and explanation Compare It makes
   (found by making many thousands of questions), and the room's fixed lines. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node measure-lab/compare/voice/lines.js  prints them as JSON. */
const path=require('path'),X=require(path.join(__dirname,'..','compare.js')),out=new Set();
const room=require(path.join(__dirname,'../../shared/voice-room.js'));room(X,"Milli's Picnic",out,'Every right answer puts something in the picnic basket. Help Milli fill it.');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
for(const L of X.LEVELS){for(const c of L.learn)out.add(`${c.title}${/[?!]$/.test(c.title)?"":"."} ${c.say}`);
  for(const type of new Set(L.types))for(let i=0;i<20000;i++){const q=X.question({type,level:L.n});out.add(q.say);q.choices.forEach(c=>out.add(c.say));out.add('Not quite. '+q.why+' Tap Next.');
    if(q.pic==='weigh'){const h=q.items.reduce((a,b)=>b.g>a.g?b:a);out.add(`${cap(h.w)} goes down. It's heavier.`)}
    if(q.pic==='pots'){const [a,b]=q.items;out.add(a.v>b.v?`It spilled over! ${cap(a.w)} holds more.`:`There's room left. ${cap(b.w)} holds more.`)}}}
for(const t of ['Now both start at the line.'])out.add(t);
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
