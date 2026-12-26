/* Lines said at the end of a level's game, for a room's voice/lines.js: the game's closing titles, "You earned N new stars."
   and the guide's sticker line for each of the room's My Burrow stickers (shared/burrow.js, ids start with prefix-).
   endLines({titles:['Loop quest done!'], prefix:'loop', guide:'Bolt', earned:'new'})  earned: 'new' (You earned 3 new stars.),
   'plain' (You earned 3 stars.), or both as an array. */
const fs=require('fs'),path=require('path'),vm=require('vm');
function stickers(){const b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','burrow.js'),'utf8'),b);return b.window.Burrow.STICKERS}
function endLines({titles=[],prefix,guide,earned=['new'],max=18}){const out=[...titles];
  for(const kind of [].concat(earned))for(let n=1;n<=max;n++)out.push(`You earned ${n} ${kind==='new'?'new ':''}star${n>1?'s':''}.`);
  const S=stickers();for(const id of Object.keys(S).filter(k=>k.startsWith(prefix+'-')))out.push(`${guide} gives you a sticker for your burrow: the ${S[id].name}!`);
  return out}
module.exports={endLines};
