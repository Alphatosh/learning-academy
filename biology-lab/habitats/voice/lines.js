/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file
   (habitats.js: levels, questions, reasons, goals) and the fixed lines around them. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node biology-lab/habitats/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','habitats.js')]);
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!','You did it!'])out.add(t);
/* the end of each game: "Habitat Hop done! You got 6 stars." (habitats/index.html, endGame) */
{const H=require('../habitats.js');for(const g of Object.values(H.GAMES))out.add(`${g.name} done!`);for(let n=1;n<=12;n++)out.add(`You got ${n} star${n>1?'s':''}.`)}
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('habitats-')))out.add(`Dr. Wren gives you a sticker for your burrow: the ${S[id].name}!`)}
/* Beak Buffet: each goal, and what every beak gathers there (habitats/index.html, buffet) */
{const H=require('../habitats.js');for(const L of H.LEVELS)for(const c of L.play||[])if(c.bird&&c.target){const f=typeof c.food==='string'?{[c.food]:1}:c.food,ks=Object.keys(f),u=ks.length===1?H.FOODS[ks[0]].unit:'pieces of food';
  out.add(`Help ${c.bird} gather at least ${c.target} ${u} in 20 seconds.`);out.add('Pick a beak tool, then press ▶.');
  for(const b of H.BEAK_IDS){const n=H.beakCatch(b,c.food).n;out.add(n>=c.target?`${n} ${u}!`:`Only ${n} ${u}.`)}
  out.add(ks.length===1?`Look at the beak’s shape: which one suits ${H.FOODS[ks[0]].name.toLowerCase()}?`:'Look at which food there is the most of here, and pick the beak that suits it.')}
  for(let n=1;n<=3;n++)out.add(`${n} star${n>1?'s':''}.`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
