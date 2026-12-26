/* Recorded-voice check for 🛁 Sink or Float. Run from the repo root:  node science-explorers/tests/floatvoice.js
   It checks that:
   - every plain line float/index.html passes to A.say('...') is in float/voice/lines.js, and every line there has a clip
     for each of its pieces (so the room never falls back to the device's voice halfway through a game);
   - thousands of fresh experiments and Bath-time Sort games only say lines that have clips;
   - every clip named in voice/clips.js is in one of the room's voice packs, and the packs hold no clip that nothing uses;
   - shared/voice.js plays the pieces of a line in order, stops when asked, says the rest with the built-in voice if a
     clip fails to load, and returns false (so the built-in voice says the line) when a piece has no clip.
   Exits with code 1 if anything fails. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..'),DIR=path.join(ROOT,'science-explorers','float');
const F=require('../float/float.js'),V=require('../../shared/voice.js'),LINES=require('../float/voice/lines.js'),CLIPS=require('../float/voice/clips.js');
const fails=[];let checks=0;
const ok=(c,m)=>{checks++;if(!c&&fails.length<60)fails.push(m)};
const has=t=>V.split(t).every(p=>CLIPS[V.key(p)]);

/* Plain lines in the page. */
const html=fs.readFileSync(path.join(DIR,'index.html'),'utf8'),set=new Set(LINES);
for(const m of html.matchAll(/A\.say\('([^']+)'\)/g))ok(set.has(m[1]),`index.html says a line lines.js doesn't list: ${m[1]}`);
for(const m of html.matchAll(/(?:const |,)line='([^']+)'/g))ok(set.has(m[1]),`index.html says a line lines.js doesn't list: ${m[1]}`);
for(const l of LINES)ok(has(l),`no clip for a piece of: ${l}`);

/* Fresh games, made the way the page makes them. */
for(const L of F.LEVELS)for(const n of [2,3])for(let k=0;k<1500;k++){const q=F.question({level:L.n,n}),w=q.why;
  ok(has(q.say),`no clip: ${q.say}`);ok(has('Surprise! '+q.result+' '+w.q+' '+w.opts.join(' Or, ')),`no clip: ${q.result} ${w.q}`);
  ok(has('Not quite. Here is the reason: '+w.opts[w.a]),`no clip: ${w.opts[w.a]}`)}
for(const L of F.LEVELS)for(let k=0;k<300;k++){const g=F.sortGame(L.n);
  while(!g.done){const id=g.heap[0],bad=F.outcome(id)==='float'?'sink':'float';const r=g.drop(id,bad);
    ok(has(`Not quite. ${r.result} ${r.why} Try it in the other one.`),`no clip: ${r.result} ${r.why}`);
    ok(has(F.ITEM[id].short),`no clip: ${F.ITEM[id].short}`);const r2=g.drop(id,F.outcome(id));ok(has(`Yes! ${r2.result}`),`no clip: ${r2.result}`)}}

/* Files: the room's clips are kept in packs (shared/voice-make/pack.js). */
const PK=require('../../shared/voice-make/pack.js').read(path.join(DIR,'voice'));
for(const f of Object.values(CLIPS))ok(PK.at.has(f),`clips.js names a clip no pack holds: ${f}`);
const used=new Set(Object.values(CLIPS));for(const f of PK.at.keys())ok(used.has(f),`a pack holds an unused clip: ${f}`);
for(const p of PK.packs)ok(fs.existsSync(path.join(DIR,'voice',p.f)),`missing pack: ${p.f}`);
ok(JSON.stringify(V.split('Which one will sink? The coin, or, The foil boat, or, Both of them?'))===
  JSON.stringify(['Which one will sink?','The coin','or','The foil boat','or','Both of them?']),'split: a question with choices');
ok(JSON.stringify(V.split('Why? It is wood. Or, It is metal.'))===JSON.stringify(['Why?','It is wood.','or','It is metal.']),'split: reasons with Or');

/* The player, with a pretend audio element: each new src "plays" and ends at once, or fails for a file named in FAIL. */
const played=[],spoken=[];let FAIL=new Set(),auto=true,last=null;
class Audio{constructor(){this.paused=true;last=this}
  play(){if(this.src.startsWith('data:'))return Promise.resolve();played.push(this.src);this.paused=false;const s=this.src;
    if(auto)setTimeout(()=>{if(this.src!==s)return;this.paused=true;if(FAIL.has(s))this.onerror&&this.onerror();else this.onended&&this.onended()},1);return Promise.resolve()}
  pause(){this.paused=true}}
/* Clips are fetched from their pack (a Range request for their bytes), then played from memory (a blob URL); here a
   clip's "blob URL" is its own path, worked out from the pack and the bytes asked for. */
const LS={},WHO={};for(const [f,[pf,st,n]] of PK.at)WHO['voice/'+pf+'|bytes='+st+'-'+(st+n-1)]='voice/'+f;
const win={Audio,fetch:(u,o)=>{const who=WHO[u+'|'+(o&&o.headers&&o.headers.Range)];
    return Promise.resolve(who?{ok:true,status:206,blob:()=>Promise.resolve(who)}:{ok:false,status:404})},URL:{createObjectURL:b=>b,revokeObjectURL(){}},
  localStorage:{getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)}},addEventListener(){},removeEventListener(){},setTimeout,clearTimeout};win.window=win;
vm.createContext(win);vm.runInContext(fs.readFileSync(path.join(ROOT,'shared','voice.js'),'utf8'),win);
vm.runInContext(fs.readFileSync(path.join(DIR,'voice','clips.js'),'utf8'),win);
const W=win.Voice,wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  ok(W.ready(),'player: clips are loaded');
  const q='Which one will sink? The coin, or, The foil boat, or, Both of them?';ok(W.has(q),'player: has a pair question');
  let ended=0;ok(W.play(q,{onend:()=>ended++}),'player: plays a line with clips');await wait(40);
  ok(played.join()===V.split(q).map(p=>'voice/'+CLIPS[V.key(p)]).join(),'player: plays the pieces in order: '+played.join());
  ok(ended===1,'player: onend once at the end');
  ok(W.play('A line nobody recorded.')===false,'player: returns false when a piece has no clip');
  played.length=0;ended=0;auto=false;W.play(q,{onend:()=>ended++});await wait(5);W.stop();last.onended&&last.onended();await wait(10);
  ok(played.length===1&&ended===0,'player: stop() stops the line');
  auto=true;played.length=0;const t='Good prediction! Now tap Into the tub to find out.';FAIL=new Set(['voice/'+CLIPS[V.key('Now tap Into the tub to find out.')]]);
  W.play(t,{fallback:r=>spoken.push(r)});await wait(40);
  ok(spoken.join('|')==='Now tap Into the tub to find out.','player: a clip that fails is said by the built-in voice: '+spoken.join('|'));
  /* Talking speed (grown-ups' page) sets how fast clips play, on top of a room's own rate. */
  ok(W.speedName()==='normal'&&W.speed()===1,'speed: normal when nothing is set');
  W.setSpeed('slow');auto=true;played.length=0;W.play('Yes!',{rate:1});await wait(10);
  ok(W.speedName()==='slow'&&last.playbackRate===0.8,'speed: Slow plays clips at 0.8 ('+last.playbackRate+')');
  W.setSpeed('fast');W.play('Yes!',{rate:.5});await wait(10);ok(Math.abs(last.playbackRate-.575)<1e-9,'speed: Fast times the room rate ('+last.playbackRate+')');
  W.setSpeed('nonsense');ok(W.speedName()==='normal','speed: an unknown name falls back to Normal');
  console.log(`Sink or Float voice: ${Object.keys(CLIPS).length} clips for ${LINES.length} lines. ${checks} checks, ${fails.length} failed.`);
  if(fails.length){console.log(fails.join('\n'));process.exit(1)}})();
