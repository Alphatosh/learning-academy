/* 🎙️ The Academy voice: recorded clips, so a room sounds the same on every tablet, phone and computer.
   The browser's built-in voice (speechSynthesis) uses whatever voices the device has, so it changes from device to device
   and is sometimes robotic or missing. A room with clips plays one recorded voice instead: Kokoro (an open-source voice
   model, Apache 2.0), voice af_heart, the same voice as Pip in the films. Clips are made ahead of time by
   shared/voice-make/make.py; nothing is sent anywhere when a child plays, and no account or key is needed.

   How a line is played: it is cut into pieces (each sentence, and the "or" between choices), and each piece is looked up.
   If every piece has a clip, they play one after another. If a sentence in the middle of a longer line has no clip, it is
   left out (its words are on the screen) rather than said in another voice. If what's missing is a question, a choice or
   most of the line, play() returns false and the room uses the built-in voice for the whole line, so one line never mixes
   two voices. If a clip can't load (offline before
   it was ever heard, say), the rest of the line goes to the built-in voice.

   Moving on: a room must never change the page while a line is still being said. V.after(fn, ms) is the one way to do that:
   it waits until the talking has finished, at every talking speed, and offers a Next button to a child who won't wait.

   Clips load only when they are first said, then the device keeps them, so a family downloads only what they hear, and a
   clip that was said once also works offline. A room's clips are kept in a few pack files (see load() below). With sw.js
   (registered here) a page that was used once also works offline, and the grown-ups' page can save every clip at once. Talking speed (Slow, Normal, Fast) is one setting for the whole device, set on the grown-ups' page.
   Load this file, then the room's voice/clips.js (which calls Voice.add), then the world's academy.js.
   The same file runs in Node (require('shared/voice.js')) for the build script and the tests: split() and key() only. */
(function(root){
const OR='\u0001',ABBR=/(^|\s)(St|Ms|Mr|Mrs|Dr|Mt)\.$/;   // "St. John's" and "Ms. Cog" stay one piece
/* A line → its pieces: each sentence, the "or" between choices, a lead-in ending in ": " before a capital, and each
   word of a list of short choices.
   "Which one will sink? The coin, or, The foil boat, or, Both of them?" →
   ["Which one will sink?","The coin","or","The foil boat","or","Both of them?"]. No lookbehind, for older iPads. */
function split(text){
  const t=String(text).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,' ').trim()
    .replace(/,\s+or,\s+/gi,' '+OR+' ').replace(/(^|\s)Or,\s+/g,'$1'+OR+' ');
  const out=[];let cur='';
  /* A list of short choices ("lemon, bus, elf?") is said word by word, so every order of the words is covered. */
  const push=()=>{const p=cur.trim();cur='';if(!key(p))return;   // nothing to say (a lone picture or full stop)
    const bits=p.split(', ');
    if(bits.length>1&&bits.every(b=>b.split(' ').length<=2))bits.forEach(b=>out.push(b));else out.push(p)};
  for(let i=0;i<t.length;i++){const c=t[i];
    if(c===OR){push();out.push('or');continue}
    cur+=c;if('.!?'.indexOf(c)>=0&&(i+1>=t.length||t[i+1]===' ')&&!(c==='.'&&ABBR.test(cur)))push();
    /* "Here is the reason: It is made of wood." → two pieces, so the reason is recorded once, not once per lead-in. */
    /* "Look at step 3: it sends Bolt up." is cut there too, and "Line 3: this repeat is empty.":
       any step or line goes with any reason. */
    else if(c===':'&&t[i+1]===' '&&(/[A-Z0-9]/.test(t[i+2]||'')||/^(Look at .*|Line \d+):$/.test(cur)))push()}
  push();return out}
/* A piece → its lookup key: lower case, letters, numbers and apostrophes only. */
const key=p=>String(p).toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();
/* Talking speed, for the whole device (not per player): how much faster or slower than normal clips and the built-in voice talk. */
const SPEEDS={slow:.8,normal:1,fast:1.15},SPEED_KEY='voice-speed',CACHE='academy-voice-v1';   // CACHE is sw.js's clip store

const V={split,key,SPEEDS,SPEED_KEY,CACHE};
if(typeof window==='undefined'){if(typeof module!=='undefined')module.exports=V;return}

let base='',clips=null,el=null,tok=0,timers=[],line=0,since=0;   // line: the token of the line being said (or loading), 0 when quiet
V.speedName=()=>{try{const v=localStorage.getItem(SPEED_KEY);return SPEEDS[v]?v:'normal'}catch(e){return 'normal'}};
V.speed=()=>SPEEDS[V.speedName()];
V.setSpeed=n=>{try{localStorage.setItem(SPEED_KEY,SPEEDS[n]?n:'normal')}catch(e){}};
/* Each clip is fetched, then played from memory: the same few lines join up without a gap. The newest 60 are kept in memory.
   A room's clips are kept together in a few packs (voice/pack-<hex>.mp3, made by shared/voice-make/pack.js), so the site
   has a few dozen voice files instead of thousands. Only a clip's own bytes are fetched from its pack (an HTTP Range
   request), so a family still downloads only what they hear. Each clip is then saved on the device (in CACHE) under its
   own name, voice/<10 hex>.mp3, so it plays offline next time; the grown-ups' page saves every clip the same way.
   If the site sends the whole pack instead of the part asked for, the clip is cut from it (and the pack is kept in memory
   for the next few clips). A clip that clips.js lists without a pack is fetched as a file of its own. */
const MP3='audio/mpeg',at=new Map(),whole=new Map(),blobs=new Map();let box;
const store=()=>{if(box===undefined){try{box=typeof caches!=='undefined'?caches.open(CACHE).catch(()=>null):Promise.resolve(null)}catch(e){box=Promise.resolve(null)}}return box};
const abs=u=>{try{return new URL(u,location.href).href}catch(e){return u}};
const typed=b=>typeof Blob!=='undefined'&&b instanceof Blob&&b.type!==MP3?b.slice(0,b.size,MP3):b;
async function clip(url){const p=at.get(url);
  if(!p){const r=await fetch(url);if(!r.ok)throw new Error('clip '+r.status);return r.blob()}
  const [pack,s,n]=p,c=await store(),key=abs(url);
  if(c)try{const hit=await c.match(key);if(hit)return typed(await hit.blob())}catch(e){}
  let b;
  if(whole.has(pack))b=(await whole.get(pack)).slice(s,s+n);
  else{const r=await fetch(pack,{headers:{Range:`bytes=${s}-${s+n-1}`}});if(!r.ok)throw new Error('clip '+r.status);
    if(r.status===206){b=await r.blob();if(b.size!=null&&b.size!==n)throw new Error('clip: wrong part of the pack')}
    else{const all=r.blob();whole.set(pack,all);all.catch(()=>whole.delete(pack));
      while(whole.size>2)whole.delete(whole.keys().next().value);b=(await all).slice(s,s+n)}}
  b=typed(b);
  if(c)try{c.put(key,new Response(b,{headers:{'Content-Type':MP3}})).catch(()=>{})}catch(e){}
  return b}
/* A slow or broken connection: give a clip 7 seconds, then ask once more, before the built-in voice has to take over. */
const inTime=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('clip: too slow')),ms);p.then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})});
const get=url=>inTime(clip(url),7000).catch(()=>inTime(clip(url),7000));
function load(url){if(blobs.has(url)){const b=blobs.get(url);blobs.delete(url);blobs.set(url,b);return b}
  const b=get(url).then(x=>URL.createObjectURL(x));
  b.catch(()=>blobs.delete(url));blobs.set(url,b);
  while(blobs.size>60){const [k,v]=blobs.entries().next().value;blobs.delete(k);v.then(u=>URL.revokeObjectURL(u),()=>{})}
  return b}
/* Offline copies: sw.js, next to the shared folder, keeps every page and clip once it has been used. */
try{const me=document.currentScript&&document.currentScript.src;V.sharedUrl=me?new URL('./',me).href:'';
  if(me&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register(new URL('../sw.js',me).href).catch(()=>{})}catch(e){}
const LEAD=.06,TAIL=.30;   // the quiet make.py puts before and after each clip
const clear=()=>{timers.forEach(clearTimeout);timers=[]};
const SILENT='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';   // a twentieth of a second of quiet
/* iPads and iPhones only let a page play sound after a tap. One audio player, woken on the first tap, is then
   allowed to play every clip after it, also the line said when a new page opens. */
function player(){if(!el&&typeof Audio!=='undefined'){el=new Audio();el.preload='auto'}return el}
let woke=false;
function wake(){const a=player();if(a&&!woke&&a.paused){woke=true;tok++;clear();a.onended=a.onerror=a.onplaying=null;a.src=SILENT;const p=a.play();if(p&&p.catch)p.catch(()=>{})}
  if(typeof removeEventListener==='function'){removeEventListener('pointerdown',wake,true);removeEventListener('keydown',wake,true)}}
if(typeof addEventListener==='function'){addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true)}   // (test pages run without them)

/* clips: {key: file name}. b: where the files are, from the page (usually 'voice/'). packs: [{f: pack file, c: [[clip file,
   bytes], ...]}], the clips in each pack in order (shared/voice-make/pack.js writes them into clips.js). */
V.add=(b,c,packs)=>{base=b;clips=Object.assign(clips||{},c);
  (packs||[]).forEach(p=>{let s=0;p.c.forEach(([f,n])=>{at.set(b+f,[b+p.f,s,n]);s+=n})})};
V.ready=()=>!!clips&&!!player();
V.has=text=>!!clips&&split(text).every(p=>clips[key(p)]);
/* Play a line. o.onend: called when it's over (or stopped by an error). o.rate: 1 is normal.
   o.onstart() and o.onboundary({name:'word',charIndex}) work as they do for the built-in voice.
   o.fallback(rest): say these words with the built-in voice if a clip fails. Returns false when too much is missing.
   V.left: the sentences left out of the last line. */
const enough=(all,ps,o)=>ps.length===all.length||(ps.length*2>=all.length&&!o.onboundary&&!all.includes('or')&&!all.some(p=>!clips[key(p)]&&/\?\W*$/.test(p)));
V.play=(text,o={})=>{V.last=String(text);V.left=[];if(!V.ready())return false;const all=split(text),ps=all.filter(p=>clips[key(p)]),files=ps.map(p=>clips[key(p)]);
  if(!files.length||!enough(all,ps,o))return false;V.left=all.filter(p=>!clips[key(p)]);
  const a=player(),me=line=++tok,rate=(o.rate||1)*V.speed();let i=0,began=false;since=Date.now();
  /* Read-along (Story Library): clips carry no word timings, so each word is lit at the share of its piece's time that
     the letters before it take, which is close for a calm, even voice. Each word's place is found in the line as given. */
  const at=[],re=/\S+/g;let m;while((m=re.exec(String(text))))at.push(m.index);
  const first=[];{let w=0;ps.forEach(p=>{first.push(w);w+=p==='or'?1:p.split(' ').length})}
  const marks=j=>{clear();if(!o.onboundary)return;const p=ps[j],d=a.duration;if(!isFinite(d)||d<=LEAD+TAIL)return;
    const ws=p==='or'?['or']:p.split(' '),n=ws.join('').length||1;let c=0;
    ws.forEach((w,k)=>{const t=(LEAD+(d-LEAD-TAIL)*c/n)/rate,ci=at[first[j]+k];c+=w.length;
      if(ci!=null)timers.push(setTimeout(()=>{if(me===tok)o.onboundary({name:'word',charIndex:ci})},t*1000))})};
  a.onplaying=()=>{if(me!==tok)return;if(!began){began=true;if(o.onstart)o.onstart({})}marks(i-1)};
  files.forEach(f=>load(base+f));   // start fetching every piece now, so they join up without a gap
  const end=()=>{if(me!==tok)return;line=0;a.onended=a.onerror=a.onplaying=null;if(o.onend)o.onend()};
  const fail=()=>{if(me!==tok)return;tok++;line=0;const rest=ps.slice(Math.max(0,i-1)).filter(p=>p!=='or').join(' ');
    if(o.fallback&&rest)o.fallback(rest);else if(o.onend)o.onend()};
  const next=()=>{if(me!==tok)return;if(i>=files.length){end();return}
    load(base+files[i++]).then(u=>{if(me!==tok)return;a.src=u;a.playbackRate=rate;a.defaultPlaybackRate=rate;
      try{a.preservesPitch=true;a.webkitPreservesPitch=true}catch(e){}
      const p=a.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='NotAllowedError'){if(me===tok)end()}else if(me===tok)fail()})},
      ()=>fail())};
  a.onended=()=>next();a.onerror=()=>fail();
  a.pause();next();return true};
V.stop=()=>{tok++;line=0;clear();if(el){el.onended=el.onerror=el.onplaying=null;try{el.pause()}catch(e){}}};
V.speaking=()=>!!el&&!el.paused&&!el.ended&&el.src!==SILENT;
/* Is a line being said, or about to be (still loading), in the recorded voice or the device's own? Some devices leave
   speechSynthesis.speaking on for ever, so a line that seems to last over 45 seconds no longer counts. */
let synthSince=0,asked=0;
V.busy=()=>{const t=Date.now(),sy=typeof speechSynthesis!=='undefined'&&(speechSynthesis.speaking||speechSynthesis.pending);
  if(!sy)synthSince=0;else if(!synthSince||t-asked>2000)synthSince=t;asked=t;
  return !!(line&&line===tok&&t-since<45000)||!!(sy&&t-synthSince<45000)};
/* For a chain of lines (a question, then each choice): call fn if a device's own voice never says that it has finished.
   Call it right after saying a line. If anything else is said, or the line is hushed, the chain is over and fn isn't called. */
V.guard=fn=>{const me=tok;let idle=0;const id=setInterval(()=>{if(me!==tok){clearInterval(id);return}
  idle=V.busy()?0:idle+1;if(idle>=3){clearInterval(id);fn()}},300);return id};
/* Move on when the talking has finished: calls fn after at least ms, and not before the voice has been quiet for a moment.
   If the talking goes on for a while, a Next button comes up, so a child can move on early. o.skip:false leaves it out.
   Returns a timer id: clearTimeout(id) calls the whole thing off. With the sound off it is a plain timer. */
let nextBtn=null,nextId=0;
const noNext=()=>{if(nextBtn){nextBtn.remove();nextBtn=null}nextId=0};
V.after=(fn,ms,o={})=>{const t0=Date.now();let quiet=0;
  const go=()=>{clearInterval(id);if(nextId===id)noNext();fn()};
  const id=setInterval(()=>{const t=Date.now(),b=V.busy();if(b)quiet=0;else if(!quiet)quiet=t;
    if(t-t0>=ms&&!b&&(t-quiet>=200||quiet-t0<120)){go();return}
    if(b&&o.skip!==false&&t-t0>=Math.max(ms,1200)&&nextId!==id){noNext();nextId=id;const n=nextBtn=document.createElement('button');n.type='button';n.className='voice-next';n.textContent='Next \u279C';
      n.style.cssText='position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;min-height:56px;padding:12px 30px;border:3px solid #fff;border-radius:999px;background:#1d4f91;color:#fff;font:800 1.2rem "Baloo 2",system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer';
      n.onclick=()=>{V.stop();try{speechSynthesis.cancel()}catch(e){}go()};document.body.appendChild(n);
      const gone=setInterval(()=>{if(nextBtn!==n){clearInterval(gone)}else if(!V.busy()){clearInterval(gone);noNext()}},250)}},60);
  return id};
if(typeof addEventListener==='function')addEventListener('hashchange',noNext);
/* The grown-ups' page: save every clip of every room on this device, or remove them. shared/voice-files.json lists every
   pack and the clips in it; a pack is fetched whole only if some of its clips aren't saved yet, then cut into its clips,
   each saved under its own name. onstep(done,total) reports progress in clips. Resolves to {saved, failed, full, total}. */
V.saveAll=async(onstep,signal)=>{
  const listUrl=new URL('voice-files.json',V.sharedUrl).href,J=await (await fetch(listUrl)).json(),packs=J.packs,total=J.clips;
  const root=new URL('../',V.sharedUrl).href;await V.dropOld(J);const c=await caches.open(CACHE);let done=0,failed=0,k=0,full=false;
  const step=()=>{if(onstep)onstep(done,total)};
  async function worker(){while(k<packs.length){if(signal&&signal.aborted)return;const p=packs[k++],dir=root+p.f.replace(/[^/]*$/,'');
    const miss=[];let s=0,left=p.c.length;
    for(const [f,n] of p.c){if(await c.match(dir+f)){done++;left--}else miss.push([dir+f,s,n]);s+=n}step();
    if(!miss.length)continue;
    try{const r=await fetch(root+p.f);if(!r.ok)throw new Error('pack '+r.status);const all=await r.blob();
      for(const [u,s,n] of miss){if(signal&&signal.aborted)return;
        await c.put(u,new Response(all.slice(s,s+n,MP3),{headers:{'Content-Type':MP3}}));done++;left--;step()}}
    catch(e){failed+=left;done+=left;step();if(e&&e.name==='QuotaExceededError'){full=true;k=packs.length}}}}   // the device is full: stop
  await Promise.all([worker(),worker(),worker()]);return{saved:done-failed,failed,full,total}};
/* Clips that a newer recording has replaced are of no more use: take them off this device. J: voice-files.json. Resolves to
   how many went. The grown-ups' page does it when it opens, and saving every voice does it first. */
V.dropOld=async J=>{try{if(!J||!J.packs||!J.packs.length)return 0;const root=new URL('../',V.sharedUrl).href,keep=new Set();
  for(const p of J.packs){const dir=root+p.f.replace(/[^/]*$/,'');for(const [f] of p.c)keep.add(dir+f)}
  const c=await caches.open(CACHE);let n=0;for(const r of await c.keys())if(r.url.startsWith(root)&&/\/voice\/[0-9a-f]{10}\.mp3$/.test(r.url)&&!keep.has(r.url)){await c.delete(r);n++}return n}catch(e){return 0}};
V.removeAll=async()=>{box=undefined;try{return await caches.delete(CACHE)}catch(e){return false}};
V.savedCount=async()=>{try{const c=await caches.open(CACHE);return (await c.keys()).filter(r=>/\/voice\/[0-9a-f]{10}\.mp3$/.test(r.url)).length}catch(e){return 0}};
root.Voice=V;
})(typeof window!=='undefined'?window:this);
