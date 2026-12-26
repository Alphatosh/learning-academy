/* Packs a room's recorded voice clips into a few large files, so the site has a few dozen voice files, not thousands.
   A pack is the room's MP3 clips one after another (voice/pack-<10 hex>.mp3, its name from its contents), and the
   room's voice/clips.js lists each pack with the clips in it and their sizes, in order. shared/voice.js then fetches just
   the bytes of a clip it needs (an HTTP Range request), so a child still downloads only what a room says.

   Usage, from the repo root:
     node shared/voice-make/pack.js <room>          repack the room: every clip clips.js names, taken from a loose
                                                     <room>/voice/<name>.mp3 (just recorded) or from the room's packs
     node shared/voice-make/pack.js <room> --map    the same, with the clips (piece → file) read as JSON from stdin
                                                     (make.py does this after recording)
     node shared/voice-make/pack.js <room> --have   print the clip files the room has (packed or loose), as JSON
     node shared/voice-make/pack.js --all           repack every room
   Add --tidy to pack a room from scratch (fewer, fuller packs), and --note "<text>" to set the note in clips.js's
   first line (make.py passes the voice and speed).
   Packs that already hold their clips are kept as they are, so a few new clips don't rewrite every pack: new clips go
   into the room's last pack while it is small (under 1 MB), or into a new pack. No pack is over 5 MB (Cloudflare Pages
   takes files up to 25 MiB). Loose clips and packs nothing uses any more are deleted. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..'),CAP=5e6,SMALL=1e6,PACK=/^pack-[0-9a-f]{10}\.mp3$/,CLIP=/^[0-9a-f]{10}\.mp3$/;

/* A room's voice/clips.js, read the way a page reads it: {base, clips: {piece: file}, packs: [{f, c: [[file, bytes]]}],
   at: Map(file → [pack, start, bytes]), note: the text in its first line's brackets}. */
function read(dir){const file=path.join(dir,'clips.js'),src=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
  const got={base:'voice/',clips:{},packs:[]};
  if(src){const Voice={add:(b,c,p)=>{got.base=b;got.clips=c;got.packs=p||[]}};vm.runInNewContext(src,{window:{Voice},Voice})}
  got.at=new Map();for(const p of got.packs){let s=0;for(const [f,n] of p.c){got.at.set(f,[p.f,s,n]);s+=n}}
  got.note=(src.match(/make\.py \(([^)]*)\)/)||[])[1]||'af_heart, speed 0.82';return got}

const files=dir=>fs.existsSync(dir)?fs.readdirSync(dir):[];
/* The clip files a room has: in its packs (when the pack file is there) or loose. */
function have(dir){const R=read(dir),out=new Set(files(dir).filter(f=>CLIP.test(f)));
  for(const p of R.packs)if(fs.existsSync(path.join(dir,p.f)))p.c.forEach(([f])=>out.add(f));return [...out].sort()}

function pack(room,o={}){const dir=path.join(ROOT,room,'voice'),R=read(dir),clips=o.map||R.clips;
  const want=[...new Set(Object.keys(clips).sort().map(k=>clips[k]))],wanted=new Set(want);
  /* Every clip's bytes, read before anything is written or deleted. */
  const bytes=new Map(),packData=new Map(),missing=[];
  for(const f of want){const loose=path.join(dir,f);
    if(fs.existsSync(loose)){bytes.set(f,fs.readFileSync(loose));continue}
    const a=R.at.get(f);if(a){const pf=path.join(dir,a[0]);
      if(!packData.has(a[0]))packData.set(a[0],fs.existsSync(pf)?fs.readFileSync(pf):null);
      const d=packData.get(a[0]);if(d&&d.length>=a[1]+a[2]){bytes.set(f,d.subarray(a[1],a[1]+a[2]));continue}}
    missing.push(f)}
  if(missing.length)throw new Error(`${room}: ${missing.length} clips are neither loose nor in a pack (${missing.slice(0,3).join(', ')}); record them with make.py`);
  /* Which clips go in which pack: the old packs keep their clips (minus any no longer used), new clips after them. */
  const groups=[],placed=new Set(),size=g=>g.reduce((t,f)=>t+bytes.get(f).length,0);
  if(!o.tidy)for(const p of R.packs){const g=p.c.map(c=>c[0]).filter(f=>wanted.has(f)&&!placed.has(f)&&bytes.has(f));
    g.forEach(f=>placed.add(f));if(g.length)groups.push({g})}
  let open=null;const last=groups[groups.length-1];if(last&&size(last.g)<SMALL)open=last;
  for(const f of want){if(placed.has(f))continue;const n=bytes.get(f).length;
    if(!open||size(open.g)+n>CAP){open={g:[]};groups.push(open)}
    open.g.push(f);placed.add(f)}
  /* Write the packs, then clips.js, then delete what nothing uses. */
  const packs=[],keep=new Set();let total=0;
  for(const {g} of groups){const data=Buffer.concat(g.map(f=>bytes.get(f)));total+=data.length;
    const name='pack-'+crypto.createHash('sha1').update(data).digest('hex').slice(0,10)+'.mp3',pf=path.join(dir,name);
    if(!fs.existsSync(pf)||fs.statSync(pf).size!==data.length)fs.writeFileSync(pf,data);
    keep.add(name);packs.push({f:name,c:g.map(f=>[f,bytes.get(f).length])})}
  fs.mkdirSync(dir,{recursive:true});
  const map={};for(const k of Object.keys(clips).sort())map[k]=clips[k];
  const note=o.note||R.note,base=R.base||'voice/';
  fs.writeFileSync(path.join(dir,'clips.js'),
    `/* Made by shared/voice-make/make.py (${note}): ${Object.keys(map).length} clips in ${packs.length} pack${packs.length===1?'':'s'}, ${(total/1e6).toFixed(1)} MB. Do not edit by hand.\n`+
    '   VOICE_CLIPS: each piece of a line (see shared/voice.js) → its recorded clip. VOICE_PACKS: the files in this folder that\n'+
    '   hold the clips (shared/voice-make/pack.js), each with its clips and their sizes in bytes, in order. */\n'+
    'var VOICE_CLIPS='+JSON.stringify(map).replace(/","/g,'",\n"')+';\n'+
    'var VOICE_PACKS='+JSON.stringify(packs).replace(/\],\[/g,'],\n[')+';\n'+
    `if(typeof window!=='undefined'&&window.Voice)Voice.add('${base}',VOICE_CLIPS,VOICE_PACKS);\n`+
    "if(typeof module!=='undefined')module.exports=VOICE_CLIPS;\n");
  for(const f of files(dir))if((CLIP.test(f)||PACK.test(f))&&!keep.has(f))fs.unlinkSync(path.join(dir,f));
  return{room,clips:want.length,packs:packs.length,bytes:total}}

/* Every folder with a voice/clips.js (the root's voice/ is the grown-ups' page's). */
function rooms(){const out=[];const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){
    if(!e.isDirectory()||/^(\.git|node_modules|videos)$/.test(e.name))continue;const p=path.join(d,e.name);
    if(e.name==='voice'&&fs.existsSync(path.join(p,'clips.js')))out.push(path.relative(ROOT,d)||'.');else walk(p)}};
  walk(ROOT);return out.sort()}

module.exports={read,have,pack,rooms,CAP,PACK,CLIP};
if(require.main===module){const a=process.argv.slice(2),flag=k=>a.includes(k),ni=a.indexOf('--note');
  const note=ni>=0?a[ni+1]:null,room=a.find((x,i)=>!x.startsWith('--')&&a[i-1]!=='--note');
  const show=r=>console.log(`${r.room}: ${r.clips} clips in ${r.packs} pack${r.packs===1?'':'s'}, ${(r.bytes/1e6).toFixed(2)} MB`);
  if(flag('--all')){let c=0,p=0;for(const r of rooms()){const x=pack(r,{tidy:flag('--tidy')});show(x);c+=x.clips;p+=x.packs}
    console.log(`${c} clips in ${p} packs`)}
  else if(!room){console.error('Usage: node shared/voice-make/pack.js <room> [--map] [--have] [--tidy] [--note "..."], or --all');process.exit(2)}
  else if(flag('--have'))console.log(JSON.stringify(have(path.join(ROOT,room,'voice'))));
  else show(pack(room,{tidy:flag('--tidy'),note,map:flag('--map')?JSON.parse(fs.readFileSync(0,'utf8')):null}))}
