/* Lines for the recorded voice on the My Burrow page: every line the page can say, built from the stickers and spots in
   shared/burrow.js, so a new sticker or spot is recorded too.  Run from the repo root:  node burrow/voice/lines.js */
const vm=require('vm'),fs=require('fs'),path=require('path');
const box={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','shared','burrow.js'),'utf8'),box);
const B=box.window.Burrow,names=Object.values(B.STICKERS).map(s=>s.name),places=[...new Set(B.SPOTS.map(s=>s.w))];
const out=new Set(['Tap a sticker, then tap a spot to put it there.',
  'Your burrow is empty for now. Get three stars in a level of Weather and Seasons to earn your first sticker.',
  'You have a new sticker! Tap it, then tap a spot to put it in your burrow.','This is your burrow. Tap a sticker in it to move it.']);
for(const n of names){out.add(`${n}. Now tap a spot in your burrow.`);out.add(`The ${n} is back in your tray.`);for(const w of places)out.add(`There! The ${n} is on ${w}.`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
