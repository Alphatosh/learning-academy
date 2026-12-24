/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content files (puzzles,
   lessons, hints). heard.json (found by playing, shared/voice-make/harvest.js) has the lines the page builds.
   Run from the repo root:  node code-quest/block-builder/voice/lines.js  prints them as JSON. */
const fs=require('fs'),path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const dir=path.join(__dirname,'..'),files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>path.join(dir,f));
module.exports=[...fromScripts([path.join(dir,'..','shared','bolt.js'),...files])];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
