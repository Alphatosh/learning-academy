/* Does the voice get to finish? Plays rooms in a pretend browser (jsdom) with a pretend clock, where every recorded clip
   lasts as long as the real one, and listens to what a child would hear. Run from the repo root:
     node tests/voiceflow.js                      every room with recorded lines (a few minutes)
     node tests/voiceflow.js measure-lab/ruler    one room, or several
   Options: --speed=slow|normal|fast (the grown-ups' talking speed), --lag=ms (how long a clip takes to load, 150 at first),
     --taps=n, --seed=n, --json, --list (every line heard, in order).
   The pretend child waits until the voice stops, then taps something. Two things are counted as faults:
     cut      a line stopped before its end by the page itself (a timer moved on), not by a tap;
     robot    a line said by the device's built-in voice, because a piece of it has no recording.
   And one thing is listed, but isn't a fault: left, a sentence left out of a longer line because it has no recording.
   --save adds every device-voice line it hears to the room's voice/heard.json, so make.py records it next time.
   Needs jsdom 26 (npm install jsdom@26), found as shared/voice-make/harvest.js finds it. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
function need(m){for(const p of [m,'/tmp/hv/node_modules/'+m])try{return require(p)}catch(e){}console.error('Needs '+m+': npm install '+m+'@26');process.exit(2)}
const {JSDOM,ResourceLoader,VirtualConsole}=need('jsdom');
const opt=(k,d)=>{const a=process.argv.find(x=>x.startsWith('--'+k+'='));return a?a.slice(k.length+3):d},flag=k=>process.argv.includes('--'+k);
const SPEED=opt('speed','normal'),LAG=+opt('lag',150),TAPS=+opt('taps',500),SEED=+opt('seed',7),BASE='http://academy.test/learning-academy/',BPS=5000;   // clips are 40 kbit/s
class Loader extends ResourceLoader{fetch(u){if(!u.startsWith(BASE))return Promise.resolve(Buffer.from(''));
  try{return Promise.resolve(fs.readFileSync(path.join(ROOT,decodeURIComponent(u.slice(BASE.length).split(/[?#]/)[0]))))}catch(e){return Promise.resolve(Buffer.from(''))}}}
const tick=()=>new Promise(r=>setImmediate(r)),beat=async()=>{for(let i=0;i<3;i++)await new Promise(r=>setTimeout(r,2))};   // jsdom changes the page's address a moment after a tap

async function play(room,o={}){
  const speed=o.speed||SPEED,lag=o.lag==null?LAG:o.lag,out={room,lines:0,cut:[],robot:[],left:[],order:[]};
  const html=fs.readFileSync(path.join(ROOT,room,'index.html'),'utf8');
  let now=0,q=[],ids=0,inTap=false,byTap=null,cur=null;   // cur: the line being said {t, end}
  const add=(fn,ms,rep)=>{const id=++ids;q.push({id,at:now+Math.max(0,+ms||0),fn,rep});return id},del=id=>{q=q.filter(x=>x.id!==id)};
  const stopped=why=>{if(cur&&!cur.done){cur.done=true;const left=cur.left();if(!inTap&&left>450)out.cut.push({line:cur.t,left:Math.round(left),by:why||''})}cur=null};
  const vc=new VirtualConsole();
  const dom=new JSDOM(html,{url:BASE+room+'/index.html'+(o.hash||''),runScripts:'dangerously',resources:new Loader(),pretendToBeVisual:false,virtualConsole:vc,beforeParse(w){
    w.addEventListener('hashchange',()=>{if(byTap===w.location.hash){byTap=null;inTap=true;setImmediate(()=>inTap=false)}});
    w.localStorage.setItem('academy-profiles',JSON.stringify({v:1,list:[{id:'p1',avatar:'fox',name:''}],current:'p1',next:2,adopted:{}}));w.sessionStorage.setItem('academy-player','p1');
    w.localStorage.setItem('voice-speed',speed);
    w.setTimeout=(f,ms,...a)=>add(()=>typeof f==='function'&&f(...a),ms);w.clearTimeout=w.clearInterval=del;w.setInterval=(f,ms,...a)=>add(()=>f(...a),ms,Math.max(16,+ms||0));
    w.requestAnimationFrame=f=>add(()=>f(now),16);w.cancelAnimationFrame=del;w.performance.now=()=>now;const D0=Date.now();w.Date.now=()=>D0+now;
    w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.focus=function(){};
    const E=w.Element.prototype;E.scrollIntoView=E.setPointerCapture=E.releasePointerCapture=function(){};E.animate=undefined;
    /* the built-in voice: about 13 letters a second */
    let utt=null;w.SpeechSynthesisUtterance=class{constructor(t){this.text=t;this.rate=1}};
    w.speechSynthesis={get speaking(){return !!utt},pending:false,getVoices:()=>[{name:'Robot',lang:'en-US',localService:true}],addEventListener(){},removeEventListener(){},pause(){},resume(){},
      cancel(){if(utt){del(utt.id);const u=utt;utt=null;if(cur&&cur.u===u.u)stopped('cancel')}},
      speak(u){const ms=u.text.length*75/(u.rate||1),end=now+ms,me={u};utt=me;stopped('robot voice');cur={t:u.text,u,left:()=>end-now};out.lines++;out.robot.push(u.text);out.order.push('🤖 '+u.text);
        me.id=add(()=>{if(utt!==me)return;utt=null;if(cur&&cur.u===u)cur=null;u.onend&&u.onend({})},ms);u.onstart&&u.onstart({})}};
    /* a clip lasts as long as its bytes say; its blob address carries the length */
    w.URL.createObjectURL=b=>'blob:'+(b.n||b.size||0);w.URL.revokeObjectURL=()=>{};
    w.fetch=(u,x)=>new Promise((ok,no)=>add(()=>{const r=x&&x.headers&&x.headers.Range&&x.headers.Range.match(/bytes=(\d+)-(\d+)/);
      if(!r)return no(new Error('offline'));const n=r[2]-r[1]+1;ok({ok:true,status:206,blob:async()=>({n,size:n,slice(){return this}})})},lag));
    w.Audio=class{constructor(){this.paused=true;this.ended=false;this.playbackRate=1;this.duration=NaN;this._s=''}
      set src(s){this.stop_();this._s=s;this.duration=s.startsWith('blob:')?+s.slice(5)/BPS:.05}get src(){return this._s}
      stop_(){if(this.id){del(this.id);this.id=0}this.paused=true}
      play(){this.paused=false;this.ended=false;const ms=this.duration*1000/this.playbackRate;this.until=now+ms;this.id=add(()=>{this.id=0;this.paused=true;this.ended=true;this.onended&&this.onended({})},ms);this.onplaying&&this.onplaying({});return Promise.resolve()}
      pause(){this.stop_()}removeAttribute(){}addEventListener(){}load(){}};
    let VV;Object.defineProperty(w,'Voice',{configurable:true,get:()=>VV,set:v=>{VV=v;const P=v.play,S=v.stop;let el=null;const A0=w.Audio;w.Audio=class extends A0{constructor(){super();el=this}};
      v.play=(t,x={})=>{const line={t:String(t)},parts=v.split(line.t).map(p=>out.clips[v.key(p)]);const total=parts.reduce((s,f)=>s+(out.bytes[f]||0),0)/BPS*1000/(v.speed()*(x.rate||1));
        const prev=cur;let ended=false;const y={...x,onstart:e=>{line.on=now;x.onstart&&x.onstart(e)},onend:e=>{ended=true;line.done=true;if(cur===line)cur=null;x.onend&&x.onend(e)},fallback:r=>{line.done=true;if(cur===line)cur=null;x.fallback&&x.fallback(r)}};
        line.left=()=>line.on==null?total:Math.max(0,line.on+total-now);cur=line;const ok=P(t,y);
        if(!ok){cur=prev;return ok}cur=prev;stopped('next line: '+line.t.slice(0,60));if(!ended)cur=line;out.lines++;out.order.push(line.t);for(const l of v.left||[])out.left.push({line:line.t,left:l});return ok};
      v.stop=()=>{if(cur&&!cur.u)stopped('hush');return S()}}});
    const node=()=>new Proxy({},{get:(t,k)=>k==='connect'?()=>node():k==='then'?undefined:/^(start|stop|disconnect|close|resume|suspend|.*AtTime|cancelScheduledValues)$/.test(String(k))?()=>Promise.resolve():k==='currentTime'?now/1000:k==='state'?'running':k==='sampleRate'?44100:/^create|destination/.test(String(k))?(k==='destination'?node():()=>node()):node()});
    w.AudioContext=w.webkitAudioContext=function(){return node()};w.HTMLCanvasElement.prototype.getContext=()=>node();
    w.navigator.mediaDevices={getUserMedia:()=>Promise.reject(new Error('no mic'))};w.alert=w.confirm=w.prompt=()=>null}});
  /* clip lengths, from the room's clips.js */
  {const c=JSON.parse(JSON.stringify(require(path.join(ROOT,'shared','voice-make','pack.js')).read(path.join(ROOT,room,'voice'))));out.clips=c.clips;out.bytes={};
    for(const p of c.packs)for(const [f,n] of p.c)out.bytes[f]=n}
  const w=dom.window,d=w.document;
  await new Promise(r=>{w.addEventListener('load',r);setTimeout(r,4000)});await tick();
  const A=w.Academy||w.Arcade||w.Lab;
  const step=async()=>{q.sort((a,b)=>a.at-b.at||a.id-b.id);const e=q.shift();if(!e)return false;now=Math.max(now,e.at);if(e.rep)q.push({...e,at:now+e.rep});try{e.fn()}catch(x){}await tick();await tick();return true};
  /* run the clock until the voice has been quiet for `quiet` ms (or a long time has gone by) */
  const settle=async(quiet=700)=>{const t0=now;let since=now;while(now-t0<60000){if(cur)since=now;if(now-since>=quiet)return;const nx=q.length?Math.min(...q.map(x=>x.at)):Infinity;if(!cur&&nx>since+quiet){now=since+quiet;return}if(!await step())return}};
  /* a tap on a link changes the address, and the page hears of it a moment later: that is still the tap */
  const moved=()=>{byTap=w.location.hash};
  const tap=async e=>{inTap=true;try{const P=w.PointerEvent||w.MouseEvent;for(const t of['pointerdown','pointerup'])e.dispatchEvent(new P(t,{bubbles:true,pointerId:1}));e.click()}catch(x){}await tick();await beat();moved();inTap=false};
  const api={w,d,out,settle,tap,step,get now(){return now},speaking:()=>!!cur,go:async h=>{inTap=true;w.location.hash=h;await beat();moved();inTap=false}};
  try{if(A&&A.set)A.set('unlock',true)}catch(e){}
  await settle();
  if(o.script)await o.script(api);
  else{let s=SEED;const R=n=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/65536)%n};
    const routes=new Set();for(let n=1;n<=9;n++)for(const x of['-practice','-play'])routes.add('#'+n+x);
    for(let i=0;i<TAPS;i++){d.querySelectorAll('a[href^="#"]').forEach(a=>routes.add(a.getAttribute('href')));
      if(i%45===0){await api.go([...routes][R(routes.size)]);await settle();continue}
      const all=[...d.querySelectorAll('button,a[href^="#"],[role=button],.tile,.it,[data-id]')].filter(e=>!e.disabled&&!e.closest('[hidden]')&&!e.closest('.topbar')&&!e.matches('.spk,.voice-next')&&!/All levels|Sound|🔊/.test(e.textContent));
      const here=all.filter(e=>e.tagName!=='A');const L=here.length&&R(12)?here:all;if(L.length)await tap(L[R(L.length)]);await settle()}}
  w.close();return out}
module.exports={play};
if(require.main===module)(async()=>{process.on('uncaughtException',()=>{});process.on('unhandledRejection',()=>{});
  let rooms=process.argv.slice(2).filter(a=>!a.startsWith('--')).map(a=>a.replace(/\/$/,''));
  if(!rooms.length)for(const w of fs.readdirSync(ROOT))if(!/^(\.|shared|videos|tests|voice)/.test(w)&&fs.statSync(path.join(ROOT,w)).isDirectory())for(const r of fs.readdirSync(path.join(ROOT,w)))if(fs.existsSync(path.join(ROOT,w,r,'voice','clips.js')))rooms.push(w+'/'+r);
  let bad=0;for(const r of rooms){const o=await play(r);const uniq=a=>[...new Map(a.map(x=>[typeof x==='string'?x:x.line,x])).values()];
    bad+=o.cut.length+o.robot.length;
    if(flag('save')&&o.robot.length+o.left.length){const f=path.join(ROOT,r,'voice','heard.json');let old=[];try{old=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){}
      fs.writeFileSync(f,JSON.stringify([...new Set([...old,...o.robot.filter(l=>l.trim()),...o.left.map(x=>x.line)])].sort(),null,1)+'\n')}if(flag('list'))console.log(o.order.join('\n'));
    if(flag('json'))console.log(JSON.stringify({room:r,lines:o.lines,cut:o.cut,robot:o.robot,left:o.left}));
    else{console.log(`${o.cut.length||o.robot.length?'✗':'✓'} ${r}: ${o.lines} lines heard, ${o.cut.length} cut short, ${o.robot.length} in the device's voice`);
      uniq(o.cut).slice(0,5).forEach(c=>console.log(`    cut ${c.left/1000}s early: ${c.line.slice(0,110)}   [${c.by}]`));uniq(o.robot).slice(0,5).forEach(t=>console.log('    device voice: '+t.slice(0,140)));[...new Set(o.left.map(x=>x.left))].slice(0,5).forEach(t=>console.log('    left out: '+t.slice(0,140)))}}
  process.exit(bad&&!flag('save')?1:0)})();
