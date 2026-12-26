/* Writes shared/voice-files.json: every voice pack of every room and the clips in it, as paths from the site's root, for
   the grown-ups' page's "Save every voice on this device" button. Run from the repo root after recording (make.py and
   pack.js leave it to you):  node shared/voice-make/offline-list.js
   shared/voice-make/check.js fails if the list is out of date. */
const fs=require('fs'),path=require('path'),P=require('./pack.js'),ROOT=path.join(__dirname,'..','..');
/* [{f: pack path from the root, c: [[clip file, bytes], ...]}], sorted by path */
function list(){const out=[];
  for(const room of P.rooms()){const dir=path.join(ROOT,room,'voice'),R=P.read(dir);
    for(const p of R.packs)out.push({f:path.relative(ROOT,path.join(dir,p.f)).split(path.sep).join('/'),c:p.c})}
  return out.sort((a,b)=>a.f<b.f?-1:1)}
module.exports=list;
/* {mb: their size, rounded up, for the button; clips: how many; packs: the list} */
function json(){const L=list();let b=0,n=0;for(const p of L){n+=p.c.length;for(const c of p.c)b+=c[1]}
  return{mb:Math.ceil(b/1e6),clips:n,packs:L}}
module.exports.json=json;
if(require.main===module){const J=json();fs.writeFileSync(path.join(ROOT,'shared','voice-files.json'),JSON.stringify(J)+'\n');
  console.log(`${J.clips} clips in ${J.packs.length} packs, ${J.mb} MB`)}
