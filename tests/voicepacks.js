/* The recorded voice, played from its packs over a real web server, in Node (no browser needed).
   Run from the repo root:  node tests/voicepacks.js        (ONLY=<text> checks only rooms whose path has that text)
   shared/voice.js runs as it does on a page, with a pretend audio player and a pretend offline store (the browser's
   Cache Storage). For every room, it checks that:
   - every clip plays, and plays exactly the bytes that clips.js says its pack holds, fetched as a part of the pack (an
     HTTP Range request), so a room downloads only what it says;
   - a clip that was said once plays again with the internet off, and one never said falls back to the built-in voice;
   - on a web server that sends whole files and ignores Range, every clip still plays right, and each pack is fetched
     only a few times;
   - the grown-ups' page's "Save every voice" saves every clip of every room (shared/voice-files.json), counts them,
     makes every room talk with the internet off, and "Remove saved voices" removes them.
   Exits with code 1 if anything fails. */
const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),P=require('../shared/voice-make/pack.js'),ONLY=process.env.ONLY;
let fails=0,checks=0;const ok=(c,m)=>{checks++;if(!c){fails++;if(fails<40)console.log('  FAIL '+m)}};

/* The site, with or without Range requests; it can also be "offline". */
const mode={range:true,offline:false},hits={range:0,whole:0,packs:new Map()};
const server=http.createServer((q,r)=>{if(mode.offline){r.socket.destroy();return}
  const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  const size=fs.statSync(f).size,type=f.endsWith('.mp3')?'audio/mpeg':f.endsWith('.json')?'application/json':'application/octet-stream';
  const m=mode.range&&/^bytes=(\d+)-(\d+)$/.exec(q.headers.range||'');
  if(/pack-/.test(f))hits.packs.set(f,(hits.packs.get(f)||0)+(m?0:1));
  if(m){hits.range++;const a=+m[1],b=Math.min(+m[2],size-1);
    r.writeHead(206,{'content-type':type,'content-range':`bytes ${a}-${b}/${size}`,'content-length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(r);return}
  hits.whole++;r.writeHead(200,{'content-type':type,'content-length':size});fs.createReadStream(f).pipe(r)});

/* The browser's Cache Storage, kept in memory: one store for every page, like one device. */
class Box{constructor(){this.m=new Map()}
  async match(u){const r=this.m.get(typeof u==='string'?u:u.url);return r?new Response(r.body,{headers:r.headers}):undefined}
  async put(u,res){this.m.set(typeof u==='string'?u:u.url,{body:Buffer.from(await res.arrayBuffer()),headers:{'content-type':res.headers.get('content-type')}})}
  async keys(){return [...this.m.keys()].map(url=>({url}))}}
const device=new Map();
const caches={open:async n=>{if(!device.has(n))device.set(n,new Box());return device.get(n)},delete:async n=>device.delete(n),has:async n=>device.has(n)};

/* A page: shared/voice.js, then the room's clips.js, with a pretend audio player that writes down what it plays. */
function page(BASE,url){const urls=new Map();let n=0;const played=[];
  class Audio{constructor(){this.paused=true;this.src=''}
    play(){if(this.src.startsWith('data:'))return Promise.resolve();const b=urls.get(this.src);this.paused=false;
      b.arrayBuffer().then(x=>{played.push({buf:Buffer.from(x),type:b.type});setTimeout(()=>{this.paused=true;this.onplaying&&this.onplaying();this.onended&&this.onended()},0)});
      return Promise.resolve()}
    pause(){this.paused=true}}
  const LS={},loc=new URL(url,BASE);
  const win={Audio,Blob,Response,caches,setTimeout,clearTimeout,console,location:loc,navigator:{},addEventListener(){},removeEventListener(){},
    document:{currentScript:{src:new URL('shared/voice.js',BASE).href}},localStorage:{getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)}},
    fetch:(u,o)=>fetch(new URL(u,loc),o),URL:Object.assign(function(u,b){return new URL(u,b)},{createObjectURL:b=>{const k='blob:'+(++n);urls.set(k,b);return k},revokeObjectURL:k=>urls.delete(k)})};
  win.window=win;vm.createContext(win);
  vm.runInContext(fs.readFileSync(path.join(ROOT,'shared','voice.js'),'utf8'),win);
  return{V:win.Voice,win,played,clips:src=>vm.runInContext(fs.readFileSync(src,'utf8'),win)}}

/* Say one clip (by its piece's words) and wait for it: what played, or what the built-in voice was asked to say. */
function say(pg,text){text=text||'\u{1F389}';   // a clip with no words in its key is said for a picture, like 🎉
  return new Promise(res=>{let back=null;const r=pg.V.play(text,{onend:()=>res({played:pg.played.pop(),back}),fallback:t=>{back=t;res({back})}});
  if(r===false)res({missing:true})})}

(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${server.address().port}/`;
  const rooms=P.rooms().filter(r=>!ONLY||r.includes(ONLY));let said=0;
  for(const room of rooms){const dir=path.join(ROOT,room,'voice'),R=P.read(dir),at=room==='.'?'grown-ups.html':room+'/index.html';
    const want=f=>{const [pf,s,n]=R.at.get(f);return fs.readFileSync(path.join(dir,pf)).subarray(s,s+n)};
    const keys=Object.keys(R.clips),half=keys.filter((k,i)=>i%2===0);
    /* 1. online, with Range requests: say half the room's clips */
    mode.range=true;mode.offline=false;hits.range=0;hits.whole=0;
    let pg=page(BASE,at);pg.clips(path.join(dir,'clips.js'));let bad=0;
    for(const k of half){const r=await say(pg,k);said++;const w=want(R.clips[k]);
      if(!r.played||!r.played.buf.equals(w)||r.played.type!=='audio/mpeg'){bad++;if(bad<3)ok(false,`${room}: "${k}" didn't play its own clip`)}
      else ok(w[0]===0x49&&w[1]===0x44&&w[2]===0x33||w[0]===0xff,`${room}: "${k}" isn't an MP3`)}
    ok(!bad,`${room}: every clip said plays its own bytes (${bad} didn't)`);
    ok(hits.whole===0&&hits.range===half.length,`${room}: each clip is fetched as a part of its pack (${hits.range} parts, ${hits.whole} whole files)`);
    await new Promise(r=>setTimeout(r,20));
    /* 2. offline, a fresh page on the same device: clips said before play; the others go to the built-in voice */
    mode.offline=true;pg=page(BASE,at);pg.clips(path.join(dir,'clips.js'));bad=0;let back=0;
    for(const [i,k] of keys.entries()){const r=await say(pg,k);
      if(i%2===0){if(!r.played||!r.played.buf.equals(want(R.clips[k])))bad++}else if(!r.played)back++}   // ("or" alone has nothing left to say)
    ok(!bad,`${room}: offline, every clip said before still plays (${bad} didn't)`);
    ok(back===keys.length-half.length,`${room}: offline, clips never said fall back to the built-in voice (${back} of ${keys.length-half.length})`);
    /* 3. a web server that sends the whole file whatever is asked: clips still right, each pack fetched a few times at most */
    mode.offline=false;mode.range=false;hits.packs.clear();await caches.delete('academy-voice-v1');
    pg=page(BASE,at);pg.clips(path.join(dir,'clips.js'));bad=0;
    for(const k of keys){const r=await say(pg,k);said++;if(!r.played||!r.played.buf.equals(want(R.clips[k])))bad++}
    ok(!bad,`${room}: with no Range support, every clip still plays its own bytes (${bad} didn't)`);
    const most=Math.max(0,...hits.packs.values());ok(most<=3,`${room}: with no Range support, each pack is fetched whole ${most} times at most`);
    await caches.delete('academy-voice-v1')}

  /* 4. the grown-ups' page saves every voice, then every room talks offline; then the saved voices are removed */
  if(!ONLY){mode.offline=false;mode.range=true;const J=JSON.parse(fs.readFileSync(path.join(ROOT,'shared','voice-files.json'),'utf8'));
    const g=page(BASE,'grown-ups.html');let steps=0,last=0;
    const r=await g.V.saveAll((d,t)=>{steps++;ok(d>=last&&t===J.clips,'save: progress only goes up, out of every clip');last=d});
    ok(r.saved===J.clips&&!r.failed&&!r.full,`save: every clip saved (${r.saved} of ${J.clips}, ${r.failed} failed)`);
    ok(last===J.clips,'save: progress reaches the end');ok(await g.V.savedCount()===J.clips,`save: counts ${await g.V.savedCount()} saved`);
    const again=await g.V.saveAll(()=>{});ok(again.saved===J.clips,'save: a second save finds every clip already saved');
    mode.offline=true;let bad=0,n=0;
    for(const room of P.rooms()){const dir=path.join(ROOT,room,'voice'),R=P.read(dir),pg=page(BASE,room==='.'?'grown-ups.html':room+'/index.html');pg.clips(path.join(dir,'clips.js'));
      const keys=Object.keys(R.clips).filter((k,i)=>i%7===0);
      for(const k of keys){const x=await say(pg,k);n++;const [pf,s,len]=R.at.get(R.clips[k]);
        if(!x.played||!x.played.buf.equals(fs.readFileSync(path.join(dir,pf)).subarray(s,s+len)))bad++}}
    ok(!bad,`save: offline after saving, every room talks (${n-bad} of ${n} clips played)`);
    /* a newer recording: the clips it replaced go, and nothing else */
    mode.offline=false;{const J2=JSON.parse(JSON.stringify(J)),gone=J2.packs.pop();ok(await g.V.dropOld(J2)===gone.c.length&&await g.V.savedCount()===J.clips-gone.c.length,'new voice: exactly the replaced clips are taken off the device');ok(await g.V.dropOld({packs:[]})===0,'new voice: an empty list removes nothing')}
    mode.offline=false;await g.V.removeAll();ok(await g.V.savedCount()===0,'remove: no voices saved after removing')}

  server.close();
  console.log(`Voice packs: ${rooms.length} rooms, ${said} clips said. ${checks} checks, ${fails} failed.`);
  process.exit(fails?1:0)})().catch(e=>{console.log(e);process.exit(1)});
