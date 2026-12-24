/* Lines for the grown-ups' page (the talking-speed sample). Run from the repo root:  node voice/lines.js  prints them as JSON.
   Record with:  python3 shared/voice-make/make.py . */
module.exports=['Hello! This is how fast I will talk.'];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));
