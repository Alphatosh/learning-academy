/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file
   (states.js: levels, questions, reasons, goals) and the fixed lines around them. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node chemistry-lab/states/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','states.js')]);
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!','You did it!'])out.add(t);
/* the end of each game: "State Sort done! You got 9 stars." (states/index.html) */
for(const g of ['State Sort','Particle Party'])out.add(`${g} done!`);for(let n=1;n<=12;n++)out.add(`You got ${n} star${n>1?'s':''}.`);
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('states-')))out.add(`Ozzie gives you a sticker for your burrow: the ${S[id].name}!`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
