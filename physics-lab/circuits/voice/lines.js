/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content (levels, experiments,
   reasons, goals), and the fixed lines around them. heard.json (found by playing, shared/voice-make/harvest.js) has the rest.
   Run from the repo root:  node physics-lab/circuits/voice/lines.js  prints them as JSON. */
const {strings,fromScripts}=require('../../../shared/voice-make/strings.js');
const out=new Set(strings(require('../circuits.js')));
for(const t of fromScripts([require('path').join(__dirname,'..','games.js')]))out.add(t);   // the games' hints
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!',
  'Professor Newt set one thing for you.','You lit the town!','You did it!','You lifted it!','You lifted it with the least rope!',
  'In the zone! 1 star.','In the zone! 2 stars.','In the zone! 3 stars.'])out.add(t);
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
