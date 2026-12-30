/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content files (puzzles,
   lessons, hints). heard.json (found by playing, shared/voice-make/harvest.js) has the lines the page builds.
   Run from the repo root:  node code-quest/inside/voice/lines.js  prints them as JSON. */
const fs=require('fs'),path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const dir=path.join(__dirname,'..'),files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>path.join(dir,f));
/* the end of a level's game, and Bolt's sticker for 3 stars (shared/voice-make/end-lines.js) */
const {endLines}=require('../../../shared/voice-make/end-lines.js');
module.exports=[...new Set([...[...fromScripts([path.join(dir,'..','shared','bolt.js'),...files])],...endLines({titles:['Every case is solved!','Every signal got through!'],prefix:'inside',guide:'Bolt',earned:'new'})])];
/* "What works?": every set of parts that can be fine (inside/index.html) */
{const I=require('../parts.js'),N=I.SUSPECTS;for(let k=1;k<1<<N.length;k++){const fine=N.filter((p,i)=>k>>i&1);module.exports.push(`These parts are fine: ${I.listOf(fine.map(p=>I.PARTS[p].name))}.`)}
  for(const p of N)module.exports.push(`The flashlight shows that ${I.the(p)} is fine.`)}
/* the reason at the end of a case, for every set of tests that settles it, with no flashlight or one */
{const I=require('../parts.js'),T=I.TESTS,got=new Set();for(const f of I.SUSPECTS)for(let k=1;k<1<<T.length;k++){const r=T.filter((t,i)=>k>>i&1).map(t=>({id:t.id,ok:I.works(f,t)}));
  for(const lit of [[],...I.SUSPECTS.filter(p=>p!==f).map(p=>[p])]){const x=I.suspects(r,lit);if(x.length!==1||x[0]!==f)continue;
    for(const t of I.explain(f,r,lit).split(/(?<=\.) /))got.add(t)}}
  module.exports.push(...got)}
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
