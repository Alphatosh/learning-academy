/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content files (puzzles,
   lessons, hints). heard.json (found by playing, shared/voice-make/harvest.js) has the lines the page builds.
   Run from the repo root:  node code-quest/game-maker/voice/lines.js  prints them as JSON. */
const fs=require('fs'),path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const dir=path.join(__dirname,'..'),files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>path.join(dir,f));
/* the end of a level's game, and Bolt's sticker for 3 stars (shared/voice-make/end-lines.js) */
const {endLines}=require('../../../shared/voice-make/end-lines.js');
module.exports=[...new Set([...[...fromScripts([path.join(dir,'..','shared','bolt.js'),...files])],...endLines({titles:['Game jam done!','You won your own game!'],prefix:'game',guide:'Bolt',earned:'new'})])];
/* the page says goals, hints and what went wrong with the signs and arrows put into words: the same change here */
{const src=fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/const speak=(t=>[\s\S]*?\.trim\(\));/)[1],speak=new Function('return '+src)();
  module.exports=[...new Set([...module.exports,...module.exports.map(speak).filter(Boolean),'Not yet.','Here is a program that works.'])]}
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
