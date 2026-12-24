/* Recorded-voice check for every room that has clips. Run from the repo root:  node shared/voice-make/check.js
   For each <room>/voice/clips.js: every clip it names is a file there, no clip file is unused, every line in
   heard.json (and lines.js) has every piece recorded, and the page loads shared/voice.js and its clips before academy.js.
   Exits with code 1 if anything fails. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..'),V=require('../voice.js');
const fails=[];let rooms=0,clips=0,lines=0;
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!/^(\.git|node_modules|videos)$/.test(e.name)?
  (e.name==='voice'&&fs.existsSync(path.join(d,e.name,'clips.js'))?[d]:walk(path.join(d,e.name))):[]);
for(const room of walk(ROOT)){rooms++;const dir=path.join(room,'voice'),name=path.relative(ROOT,room);
  const C=require(path.join(dir,'clips.js')),files=new Set(fs.readdirSync(dir).filter(f=>f.endsWith('.mp3')));clips+=files.size;
  for(const f of Object.values(C))if(!files.has(f))fails.push(`${name}: clips.js names a missing file ${f}`);
  const used=new Set(Object.values(C));for(const f of files)if(!used.has(f))fails.push(`${name}: unused clip ${f}`);
  let L=[];if(fs.existsSync(path.join(dir,'heard.json')))L=L.concat(JSON.parse(fs.readFileSync(path.join(dir,'heard.json'),'utf8')));
  if(fs.existsSync(path.join(dir,'lines.js')))L=L.concat(require(path.join(dir,'lines.js')));lines+=L.length;
  for(const l of L)if(!V.split(l).every(p=>C[V.key(p)]))fails.push(`${name}: no clip for a piece of: ${l}`);
  const html=fs.readFileSync(path.join(room,room===ROOT?'grown-ups.html':'index.html'),'utf8'),iv=html.indexOf('shared/voice.js"'),ic=html.indexOf('"voice/clips.js"'),ia=html.search(/shared\/academy\.js"|shared\/arcade\.js"|shared\/lab\.js"/);
  if(iv<0||ic<0||iv>ic||(ia>=0&&ic>ia))fails.push(`${name}: index.html must load shared/voice.js, then voice/clips.js, before the world's academy.js`)}
{const want=JSON.stringify(require('./offline-list.js').json());let have='';try{have=fs.readFileSync(path.join(ROOT,'shared','voice-files.json'),'utf8').trim()}catch(e){}
  if(have!==want)fails.push('shared/voice-files.json is out of date: run node shared/voice-make/offline-list.js')}
console.log(`Recorded voice: ${rooms} rooms, ${clips} clips, ${lines} lines. ${fails.length} problems.`);
if(fails.length){console.log(fails.slice(0,60).join('\n'));process.exit(1)}
