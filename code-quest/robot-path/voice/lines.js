/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content files (puzzles,
   lessons, hints). heard.json (found by playing, shared/voice-make/harvest.js) has the lines the page builds.
   Run from the repo root:  node code-quest/robot-path/voice/lines.js  prints them as JSON. */
const fs=require('fs'),path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const dir=path.join(__dirname,'..'),files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>path.join(dir,f));
/* the end of a level's game, and Bolt's sticker for 3 stars (shared/voice-make/end-lines.js) */
const {endLines}=require('../../../shared/voice-make/end-lines.js');
/* what went wrong, and where: any step with any reason (whatHappened() and lookAt() in ../index.html) */
const spots=Array.from({length:14},(_,k)=>`step ${k+1}`),W=['up','down','left','right'];
const slips=[...spots.flatMap(s=>[`Look at ${s}: it points Bolt up, into a rock.`,`Bonk! At ${s}, Bolt bumped into a rock.`,`Bonk! At ${s}, Bolt bumped into the edge of the board.`]),
  ...W.flatMap(w=>[...['a rock','the edge'].map(x=>`Look at step 1: it points Bolt ${w}, into ${x}. Try a different arrow there.`),...['the next gem','the charger'].map(x=>`Look at step 1: it sends Bolt ${w}, but that doesn't get Bolt closer to ${x}.`)]),
  ...Array.from({length:12},(_,k)=>`Bolt made it at step ${k+1}! The steps after that weren't needed. Take them away for a shorter program.`),
  ...['a gem is','2 gems are','3 gems are','4 gems are'].flatMap(g=>[`Bolt reached the charger, but ${g} still out there. Bolt needs every gem first.`,`Bolt ended up in the wrong place. ${g[0].toUpperCase()+g.slice(1)} still out there.`])];
module.exports=[...new Set([...slips,...[...fromScripts([path.join(dir,'..','shared','bolt.js'),...files])],...endLines({titles:['Bolt is fully charged!'],prefix:'path',guide:'Bolt',earned:'new'})])];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
