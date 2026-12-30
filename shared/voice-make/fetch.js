/* Puts the recorded voice packs in their rooms (<room>/voice/pack-<hex>.mp3), from the "recorded-voice" branch (store.js).
   Run from the repo root after a clone, or after pulling a change to the voice:  node shared/voice-make/fetch.js
   Only packs that are missing are downloaded, and every one is checked against its name. Packs that the app no longer uses
   are deleted. The site's publishing step runs this too. Exits with code 1 if a pack can't be had, so a site with no voice
   is never published. Without the packs the app still runs, in the device's own voice. */
const fs=require('fs'),path=require('path'),S=require('./store.js'),P=require('./pack.js');
try{const all=S.needed(),miss=all.filter(p=>{const f=path.join(S.ROOT,p.f);return !fs.existsSync(f)||!S.good(p,fs.readFileSync(f))}),fails=[];let bytes=0;
  if(miss.length){const V=S.open();try{
    if(!V.tip)throw new Error(`There is no ${S.BRANCH} branch to take the voice from.`);
    const have=miss.filter(p=>V.files.has(p.name));miss.forEach(p=>{if(!V.files.has(p.name))fails.push(p.f+': it is not on the voice branch')});
    if(have.length)V.git('checkout','-q','FETCH_HEAD','--',...new Set(have.map(p=>p.name)));   // one download for all of them
    for(const p of have){const d=fs.readFileSync(path.join(V.dir,p.name));if(!S.good(p,d)){fails.push(p.f+': its contents do not match its name');continue}
      const f=path.join(S.ROOT,p.f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.part',d);fs.renameSync(f+'.part',f);bytes+=d.length}}finally{V.close()}}
  /* old packs, once every new one is here */
  let old=0;if(!fails.length){const keep=new Set(all.map(p=>p.f));
    for(const room of P.rooms()){const d=path.join(S.ROOT,room,'voice');for(const f of fs.readdirSync(d))
      if(P.PACK.test(f)&&!keep.has(path.relative(S.ROOT,path.join(d,f)).split(path.sep).join('/'))){fs.unlinkSync(path.join(d,f));old++}}}
  console.log(`Voice: ${all.length} packs, ${miss.length-fails.length} downloaded (${(bytes/1e6).toFixed(0)} MB), ${old} old ones deleted.`);
  if(fails.length){console.error(`${fails.length} packs are missing:\n`+fails.slice(0,20).join('\n'));process.exit(1)}
}catch(e){console.error(e.message);process.exit(1)}
