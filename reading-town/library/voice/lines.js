/* Lines for the recorded voice that play can't easily reach: every story line, question, answer and reason in
   Reading Town's content (shared/reading.js), so each story reads in the recorded voice. heard.json (found by playing,
   shared/voice-make/harvest.js) has the lines the page builds around them.
   Run from the repo root:  node reading-town/library/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
module.exports=[...fromScripts([path.join(__dirname,'..','..','shared','reading.js')])].filter(t=>t.split(' ').length>=2).map(t=>t.replace(/"/g,''));
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
