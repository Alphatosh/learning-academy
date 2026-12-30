/* Recorded-voice check for every room that has clips. Run from the repo root:  node shared/voice-make/check.js
   For each <room>/voice/clips.js: every clip it names is in one of the room's packs (shared/voice-make/pack.js), each pack
   is there with the size clips.js gives it and is no bigger than 5 MB, no pack holds a clip nothing uses, no loose clip
   is left unpacked, every line in heard.json (and lines.js) has every piece recorded, and the page loads
   shared/voice.js and its clips before academy.js.
   Exits with code 1 if anything fails. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..'),V=require('../voice.js'),P=require('./pack.js');
const fails=[];let rooms=0,clips=0,lines=0;
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!/^(\.git|node_modules|videos)$/.test(e.name)?
  (e.name==='voice'&&fs.existsSync(path.join(d,e.name,'clips.js'))?[d]:walk(path.join(d,e.name))):[]);
for(const room of walk(ROOT)){rooms++;const dir=path.join(room,'voice'),name=path.relative(ROOT,room);
  const R=P.read(dir),C=R.clips,here=fs.readdirSync(dir);clips+=R.at.size;
  for(const f of Object.values(C))if(!R.at.has(f))fails.push(here.includes(f)?`${name}: clip ${f} isn't packed: run python3 shared/voice-make/make.py ${name}`:`${name}: clips.js names a missing clip ${f}`);
  const used=new Set(Object.values(C));for(const f of R.at.keys())if(!used.has(f))fails.push(`${name}: a pack holds an unused clip ${f}: run node shared/voice-make/pack.js ${name}`);
  const packs=new Set(R.packs.map(p=>p.f));
  for(const p of R.packs){const pf=path.join(dir,p.f),n=p.c.reduce((t,c)=>t+c[1],0);
    if(!fs.existsSync(pf))fails.push(`${name}: missing pack ${p.f} (after a clone or a pull: node shared/voice-make/fetch.js)`);else if(fs.statSync(pf).size!==n)fails.push(`${name}: pack ${p.f} isn't the size clips.js gives`);
    if(n>P.CAP)fails.push(`${name}: pack ${p.f} is over 5 MB`)}
  for(const f of here)if(f.endsWith('.mp3')&&!packs.has(f)&&!(P.CLIP.test(f)&&used.has(f)&&!R.at.has(f)))fails.push(`${name}: ${f} is a voice file nothing uses`);
  let L=[];if(fs.existsSync(path.join(dir,'heard.json')))L=L.concat(JSON.parse(fs.readFileSync(path.join(dir,'heard.json'),'utf8')));
  if(fs.existsSync(path.join(dir,'lines.js')))L=L.concat(require(path.join(dir,'lines.js')));lines+=L.length;
  for(const l of L)if(!V.split(l).every(p=>C[V.key(p)]))fails.push(`${name}: no clip for a piece of: ${l}`);
  const html=fs.readFileSync(path.join(room,room===ROOT?'grown-ups.html':'index.html'),'utf8'),iv=html.indexOf('shared/voice.js"'),ic=html.indexOf('"voice/clips.js"'),ia=html.search(/shared\/academy\.js"|shared\/arcade\.js"|shared\/lab\.js"/);
  if(iv<0||ic<0||iv>ic||(ia>=0&&ic>ia))fails.push(`${name}: index.html must load shared/voice.js, then voice/clips.js, before the world's academy.js`)}
{const want=JSON.stringify(require('./offline-list.js').json());let have='';try{have=fs.readFileSync(path.join(ROOT,'shared','voice-files.json'),'utf8').trim()}catch(e){}
  if(have!==want)fails.push('shared/voice-files.json is out of date: run node shared/voice-make/offline-list.js')}
/* the packs are kept on the "recorded-voice" branch (store.js), never on main, where every old recording would stay for good */
try{const inGit=require('child_process').execFileSync('git',['ls-files','--','*.mp3'],{cwd:ROOT,maxBuffer:1e8,stdio:['ignore','pipe','ignore']}).toString().split('\n').filter(f=>/(^|\/)voice\/[^/]*\.mp3$/.test(f));
  if(inGit.length)fails.push(`${inGit.length} voice files are in main's git (${inGit[0]}): git rm --cached them, then node shared/voice-make/publish.js`)}catch(e){}   // not a git copy
console.log(`Recorded voice: ${rooms} rooms, ${clips} clips, ${lines} lines. ${fails.length} problems.`);
if(fails.length){console.log(fails.slice(0,60).join('\n'));process.exit(1)}
