/* Lines for the recorded voice that play can't easily reach: every time a level of Tell the Time can say, as a choice,
   a question, a Learn caption and an explanation, and the room's fixed lines. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node measure-lab/clock/voice/lines.js  prints them as JSON.
   Level 5 (to the minute) has 720 times: each is recorded once ("four oh seven"), and its questions, captions and
   explanations say the time as a piece of its own after a colon, so they use the same recording. */
const path=require('path');global.Measure=require(path.join(__dirname,'../../shared/milli.js'));
const M=global.Measure,X=require(path.join(__dirname,'..','clock.js')),out=new Set();
const room=require(path.join(__dirname,'../../shared/voice-room.js'));room(X,"Clock Race",out,'Every right answer moves your car ahead. Take your time. Nothing is timed.');
for(const L of X.LEVELS){const times=[];for(let t=0;t<720;t+=L.snap)times.push(t);
  for(const c of L.learn){out.add(`${c.title}${/[?!]$/.test(c.title)?"":"."} ${c.say}`)}
  for(const t of times){out.add(X.said(t,L));if(L.n<5)out.add("It's "+X.said(t,L))}
  if(L.n===5){for(const t of times){out.add(X.itsSay(t,L));const s=X.said(t,L),S=s[0].toUpperCase()+s.slice(1);out.add(`Set the clock to this time: ${S}. Drag the hands, then tap Check.`);out.add(`Which clock shows this time: ${S}?`);
      for(const v of [M.mk(M.nextHour(M.hourOf(t)),M.minOf(t)),(t+61)%720])for(const type of ['read','set','match'])out.add('Not quite. '+X.explainSay({type,mode:type==='set'?'set':'pick',ans:t,level:5},v)+' Tap Next.')}
    continue}
  for(const t of times.filter(t=>L.mins.includes(M.minOf(t)))){
    out.add(`Set the clock to ${X.said(t,L)}. Drag the hands, then tap Check.`);out.add(`Which clock shows ${M.digitalSay(t)}?`);
    for(const v of [M.mk(M.nextHour(M.hourOf(t)),M.minOf(t)),(t+60)%720,...times.slice(0,1)]){
      for(const type of ['read','set','match'])out.add(X.explainSay({type,mode:type==='set'?'set':'pick',ans:t,level:L.n},v))}
    for(const v of times)out.add(X.explainSay({type:'set',mode:'set',ans:t,level:L.n},v).split('. ')[0]+'.')}}
out.add('What time does the clock show?');
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
