/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file
   (continents.js: levels, questions, reasons, goals) and the fixed lines around them. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node globe-trotters/continents/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','continents.js')]);
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!','You did it!'])out.add(t);
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
