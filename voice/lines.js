/* Lines for the pages at the top of the site: the grown-ups' page (the talking-speed sample) and Wick in the Wickhollow
   town map on the home page (shared/town.js, built from the rooms in shared/academy-map.js, so a new room is recorded too).
   Run from the repo root:  node voice/lines.js  prints them as JSON. Record with:  python3 shared/voice-make/make.py . */
const fs=require('fs'),path=require('path'),vm=require('vm');
const box={window:{}};vm.createContext(box);
for(const f of ['shared/academy-map.js','shared/town.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),box);
module.exports=['Hello! This is how fast I will talk.',...box.window.Town.lines()];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
