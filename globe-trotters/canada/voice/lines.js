/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file
   (canada.js: levels, questions, reasons, goals) and the fixed lines around them. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node globe-trotters/canada/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','canada.js')]);
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!','You did it!'])out.add(t);
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('can-')))out.add(`All aboard! The train is full! You earned 3 stars. Skye gives you a sticker for your burrow: the ${S[id].name}!`)}
/* every question the levels can ask, its choices and its explanation (found by making many thousands) */
{const X=require('../canada.js'),T=new Set([...X.LEVELS.flatMap(L=>L.types||[]),...(X.PRO_TYPES||[])].flat());
  for(const type of T)for(const band of ['rookie','pro'])for(let i=0;i<4000;i++){const q=X.question({type,n:4,band});out.add(q.say);out.add('Not quite. '+q.explainSay+' Tap Next.');(q.choices||[]).forEach(c=>c.say&&out.add(c.say))}}
/* the 🧩 map puzzle (shared/puzzle.js): the question for each piece, a slip, the hint, and the "done" lines.
   Not recorded yet: they wait until the recordings live outside the repo, so they're kept apart in .later and the
   checks don't ask for their clips. Until then the puzzle says them in the device's own voice. To record them,
   move them into out above. */
const later=[];
{const X=require('../canada.js');const P=require('../../shared/puzzle.js');
  for(const t of [...P.lines(Object.keys(X.PROV).map(id=>id==='NT'?'the Northwest Territories':X.PROV[id].w)),...P.doneLines('You put Canada together!')])later.push(t)}
module.exports=[...out];
module.exports.later=later;
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
