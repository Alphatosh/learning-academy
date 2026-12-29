/* Lines for the recorded voice that play can't easily reach: every question, choice and explanation the Ruler Room makes
   (found by making many thousands of questions), the lines its tools say, and the room's fixed lines. heard.json (found by
   playing, shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node measure-lab/ruler/voice/lines.js  prints them as JSON. */
const path=require('path'),X=require(path.join(__dirname,'..','ruler.js')),out=new Set();
const room=require(path.join(__dirname,'../../shared/voice-room.js'));room(X,"Milli's Bridge",out,'Every right answer adds a plank to the bridge. Help Milli get across.');
const cm=n=>X.spoken(X.len(n,'cm')),not=(q,v)=>out.add('Not quite. '+X.explainSay(q,v)+' Tap Next.');
for(const L of X.LEVELS){for(const c of L.learn)out.add(`${c.title}${/[?!]$/.test(c.title)?"":"."} ${c.say}`);
  for(const type of L.types)for(let i=0;i<30000;i++){const q=X.question({type,level:L.n});out.add(q.say);q.choices.forEach(c=>c.say&&out.add(c.say));
    if(q.mode==='pick'){for(const c of q.choices)if(!X.check(q,c.id))not(q,c.id)}
    else if(q.mode==='lay'){not(q,q.ans-1);not(q,q.ans+1)}
    else for(let v=q.unit==='mm'?5:1;v<=(q.unit==='mm'?100:12);v+=i%7+1)if(v!==q.ans)not(q,v)}}
for(let n=1;n<=9;n++)out.add(X.spoken(`${X.len(n,'m')} is ${X.len(n*100,'cm')}.`));
for(const L of X.LEVELS)for(const c of L.learn){const s=c.show;
  if(s.lay)out.add(`That's ${X.count(s.lay.L/X.UNITS[s.lay.unit].len,s.lay.unit)}, from end to end!`);
  if(s.ruler&&s.ruler.slide)out.add(`Now the 0 is at the end. It's ${cm(s.ruler.L)} long.`);
  if(s.shape){const sh=X.shape(s.shape);out.add(s.shape.hide!=null?`The missing side is ${cm(sh.sides[s.shape.hide])}.`:`It's ${cm(sh.per)} all the way round.`)}}
out.add('Now the 0 is at the end.');
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
