/* Writes shared/voice-files.json: every recorded clip of every room, as paths from the site's root, for the grown-ups'
   page's "Save every voice on this device" button. Run from the repo root after recording:  node shared/voice-make/offline-list.js
   shared/voice-make/check.js fails if the list is out of date. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..');
function list(){const out=[];
  const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(!e.isDirectory()||/^(\.git|node_modules|videos)$/.test(e.name))continue;
    const p=path.join(d,e.name);if(e.name==='voice'&&fs.existsSync(path.join(p,'clips.js'))){
      for(const f of Object.values(require(path.join(p,'clips.js'))).sort())out.push(path.relative(ROOT,path.join(p,f)).split(path.sep).join('/'))}
    else walk(p)}};
  walk(ROOT);return out.sort()}
module.exports=list;
/* {mb: their size, rounded up, for the button; files: the list} */
function json(){const L=list();let b=0;for(const f of L)b+=fs.statSync(path.join(ROOT,f)).size;return{mb:Math.ceil(b/1e6),files:L}}
module.exports.json=json;
if(require.main===module){const J=json();fs.writeFileSync(path.join(ROOT,'shared','voice-files.json'),JSON.stringify(J)+'\n');
  console.log(`${J.files.length} clips, ${J.mb} MB`)}
