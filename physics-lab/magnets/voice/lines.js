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
/* Magnet Maze: which way every cup is from the start (magnets/games.js) */
{const M=require('../magnets.js');for(const L of M.LEVELS)for(const z of L.play||[])if(z.dir)for(const c of 'ABCD'){const d=M.cupDir(z,c);if(!d)continue;const w=M.dirName(d).toLowerCase(),g=M.dirName(z.dir).toLowerCase();
  out.add(`That’s cup ${c}.`);out.add(`It’s ${w} of the start, and you want ${g}.`);out.add(`Cup ${c} is ${w} of the start.`);out.add(`Roll the ball to the cup that is ${g} of the start.`)}out.add('The red end shows north.')}
/* Junk Sort: the score, and why each thing goes where it does (magnets/index.html) */
{const M=require('../magnets.js');out.add('All six right!');for(let n=0;n<6;n++)out.add(`${n} of 6 right.`);for(const i of Object.keys(M.ITEMS))out.add(M.whyItem(i))}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
