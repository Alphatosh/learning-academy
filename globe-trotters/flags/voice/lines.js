/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file (flags.js:
   each flag's look, the facts, the Learn cards), every question the levels and the Flag Parade can ask, and the fixed
   lines around them. heard.json (found by playing, shared/voice-make/harvest.js) has the rest.
   Run from the repo root:  node globe-trotters/flags/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','flags.js')]);
const X=require('../flags.js');
for(const t of ['Not quite.','Yes!','Great job!','You got it!','Super!','Tap Next.'])out.add(t);
for(const id of X.IDS)out.add(X.F[id].look);
/* Learn cards, for both bands */
for(const L of X.LEVELS)for(const band of ['rookie','pro'])for(const c of L.learn){const ids=c.ids.filter(id=>band==='pro'||X.F[id].rk);if(ids.length)out.add(`${c.title}. ${X.cardSay(c,band)}`)}
/* every question and parade question, its choices and its explanation */
for(const L of X.LEVELS)for(const band of ['rookie','pro']){
  for(const type of L.types)for(let i=0;i<2000;i++){const q=X.question({type,lv:L.n,band,n:4});out.add(q.say);out.add('Not quite. '+q.explainSay+' Tap Next.');q.choices.forEach(c=>c.say&&out.add(c.say))}
  for(let i=0;i<1000;i++){const q=X.parade({lv:L.n,band});out.add(q.ask);out.add('Not quite. '+q.explain+' Tap Next.');q.choices.forEach(c=>c.say&&out.add(c.say))}}
/* the coach's pick, the end of practice and of the parade */
for(const [k,x] of Object.entries(X.SKILLS))out.add(`Coach's pick: ${x.fact?x.name+'?':x.name} was tricky last time. Look again.`);
for(const got of [true,false])out.add((got?'Practice done! You earned a star and a compass.':'Practice done! You earned a star.')+' Tap Flag Parade to play.');
for(const s of [1,2,3]){const t=`What a parade! You earned ${s} star${s>1?'s':''}.`;out.add(t);out.add(t+' Tap Next to go on.')}
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('flag-')))out.add(`What a parade! You earned 3 stars. Skye gives you a sticker for your burrow: the ${S[id].name}!`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
