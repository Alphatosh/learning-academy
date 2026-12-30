/* Puts the recorded voice packs in their rooms (<room>/voice/pack-<hex>.mp3), from where they are kept (store.js).
   Run from the repo root after a clone, or after pulling a change to the voice:  node shared/voice-make/fetch.js
   Only packs that are missing are downloaded, and every one is checked against its name. Packs that the app no longer uses
   are deleted. The site's publishing step runs this too. Exits with code 1 if a pack can't be had, so a site with no voice
   is never published. Without the packs the app still runs, in the device's own voice. */
const fs=require('fs'),path=require('path'),S=require('./store.js'),P=require('./pack.js');
const from=process.env.VOICE_FROM||'',wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const all=S.needed(),miss=[];let bytes=0;
  for(const p of all){const f=path.join(S.ROOT,p.f);if(!fs.existsSync(f)||!S.good(p,fs.readFileSync(f)))miss.push(p)}
  let R=null;if(miss.length&&!from&&S.token())R=await S.release();
  const get=async p=>{
    if(from&&!/^https?:/.test(from))return fs.readFileSync(path.join(from,p.name));
    let r;if(from)r=await fetch(from.replace(/\/?$/,'/')+p.name);
    else if(R){const a=R.files.get(p.name);if(!a)throw new Error('it is not in the release');r=await S.api('/releases/assets/'+a.id,{headers:{Accept:'application/octet-stream'}})}
    else r=await fetch(`https://github.com/${S.REPO}/releases/download/${S.TAG}/${p.name}`);
    if(!r.ok)throw new Error('answer '+r.status);return Buffer.from(await r.arrayBuffer())};
  const fails=[];
  await S.each(miss,6,async p=>{let why='';
    for(let t=0;t<4;t++){try{const d=await get(p);if(!S.good(p,d))throw new Error('its contents do not match its name');
        const f=path.join(S.ROOT,p.f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.part',d);fs.renameSync(f+'.part',f);bytes+=d.length;return}
      catch(e){why=e.message;if(from&&!/^https?:/.test(from))break;await wait(500*2**t)}}
    fails.push(`${p.f}: ${why}`)});
  /* old packs, once every new one is here */
  let old=0;if(!fails.length){const keep=new Set(all.map(p=>p.f));
    for(const room of P.rooms()){const d=path.join(S.ROOT,room,'voice');for(const f of fs.readdirSync(d))
      if(P.PACK.test(f)&&!keep.has(path.relative(S.ROOT,path.join(d,f)).split(path.sep).join('/'))){fs.unlinkSync(path.join(d,f));old++}}}
  console.log(`Voice: ${all.length} packs, ${miss.length-fails.length} downloaded (${(bytes/1e6).toFixed(0)} MB), ${old} old ones deleted.`);
  if(fails.length){console.error(`${fails.length} packs are missing:\n`+fails.slice(0,20).join('\n'));process.exit(1)}
})().catch(e=>{console.error(e.message);process.exit(1)});
