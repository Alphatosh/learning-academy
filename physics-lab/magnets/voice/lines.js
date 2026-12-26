/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content (levels, experiments,
   reasons, goals), and the fixed lines around them. heard.json (found by playing, shared/voice-make/harvest.js) has the rest.
   Run from the repo root:  node physics-lab/magnets/voice/lines.js  prints them as JSON. */
const {strings,fromScripts}=require('../../../shared/voice-make/strings.js');
const out=new Set(strings(require('../magnets.js')));
for(const t of fromScripts([require('path').join(__dirname,'..','games.js')]))out.add(t);   // the games' hints
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!',
  'Professor Newt set one thing for you.','You lit the town!','You did it!','You lifted it!','You lifted it with the least rope!',
  'In the zone! 1 star.','In the zone! 2 stars.','In the zone! 3 stars.'])out.add(t);
/* the end of each game: "Magnet Maze done! You got 9 stars." (magnets/index.html) */
for(const t of ['Magnet Maze done!', 'Junk Sort done!'])out.add(t);for(let n=0;n<=12;n++)out.add(`You got ${n} star${n===1?'':'s'}.`);
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const path=require('path'),vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('magnets-')))out.add(`Professor Newt gives you a sticker for your burrow: the ${S[id].name}!`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
