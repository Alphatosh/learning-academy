/* Lines for the recorded voice that random play can't easily reach (heard.json, from shared/voice-make/harvest.js, has
   the rest): Pip giving each Lab's sticker for My Burrow after 3 stars in its mini-game. Built from shared/burrow.js.
   Run from the repo root:  node math-arcade/lab/voice/lines.js  prints them as JSON. */
const vm=require('vm'),fs=require('fs'),path=require('path');
const box={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),box);
const S=box.window.Burrow.STICKERS;
/* the page's words go through Lab.spoken() (math-arcade/shared/lab.js) before the voice looks them up */
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','shared','lab.js'),'utf8'),ctx);
const L=ctx.window.Lab;
module.exports=Object.keys(S).filter(id=>id.startsWith('lab-')).map(id=>L.spoken(`Pip gives you a sticker for your burrow: the ${S[id].name}!`));
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
