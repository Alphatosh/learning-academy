/* Find the lines a room says by playing it: loads the page in a pretend browser (jsdom), taps things at random for a
   while, many times over, and writes down every line passed to the built-in voice. Lines already covered by clips are
   still written down, so the list is complete for the room.

   Usage, from the repo root:   node shared/voice-make/harvest.js reading-town/garden [runs] [taps]
   Writes <room>/voice/heard.json (sorted, merged with what was there), which make.py records along with any lines
   <room>/voice/lines.js lists by hand (for lines random play can't reach, such as every number in a sum).
   Needs jsdom (npm install jsdom), found next to this script, in NODE_PATH, or in /tmp/hv/node_modules.
   With --check it writes nothing and prints how many of the lines it heard have every piece recorded. */
const fs=require('fs'),path=require('path');
function need(m){for(const p of [m,path.join(__dirname,'node_modules',m),'/tmp/hv/node_modules/'+m])try{return require(p)}catch(e){}
  console.error('Needs '+m+': npm install '+m);process.exit(2)}
const {JSDOM,ResourceLoader,VirtualConsole}=need('jsdom');
const ROOT=path.join(__dirname,'..','..'),args=process.argv.slice(2).filter(a=>!a.startsWith('--')),check=process.argv.includes('--check');
const room=args[0].replace(/\/$/,''),RUNS=+(args[1]||12),TAPS=+(args[2]||700);
const BASE='http://academy.test/learning-academy/';

class Loader extends ResourceLoader{fetch(url,o){
  if(!url.startsWith(BASE))return Promise.resolve(Buffer.from(''));      // fonts, CDNs: nothing leaves this computer
  const f=path.join(ROOT,decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]));
  try{return Promise.resolve(fs.readFileSync(f))}catch(e){return Promise.resolve(Buffer.from(''))}}}

function stubs(w,heard){
  const fast=w.setTimeout.bind(w),slowI=w.setInterval.bind(w);
  w.setTimeout=(fn,ms,...a)=>fast(fn,Math.min(+ms||0,8),...a);
  w.setInterval=(fn,ms,...a)=>slowI(fn,Math.max(4,Math.min(+ms||0,8)),...a);
  w.requestAnimationFrame=fn=>fast(()=>fn(w.performance.now()),4);w.cancelAnimationFrame=()=>{};
  /* the page's clock runs as fast as its timers do, for waits measured with Date.now (Voice.after, guide.js) */
  const D0=Date.now(),RealDate=Date;w.Date.now=()=>D0+(RealDate.now()-D0)*150;
  w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){}});
  w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};
  w.HTMLElement.prototype.focus=function(){};
  const voice={name:'Test voice',lang:'en-US',localService:true,default:true};
  w.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
  w.speechSynthesis={speaking:false,pending:false,getVoices:()=>[voice],cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){},
    speak(u){heard.add(String(u.text));fast(()=>{u.onstart&&u.onstart({});u.onend&&u.onend({})},3)}};
  const ctx=()=>new Proxy(function(){},{get:(t,k)=>k==='canvas'?{width:300,height:150}:k==='measureText'?()=>({width:10}):
    k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern'?()=>({addColorStop(){}}):ctx(),apply:()=>ctx()});
  w.HTMLCanvasElement.prototype.getContext=function(){return ctx()};
  w.HTMLCanvasElement.prototype.toDataURL=()=>'data:,';
  /* Sound: a pretend Web Audio that does nothing, and media that ends at once. */
  const node=()=>new Proxy({},{get:(t,k)=>k==='connect'?()=>node():k==='then'?undefined:typeof k==='string'&&/^(start|stop|disconnect|setValueAtTime|linearRampToValueAtTime|exponentialRampToValueAtTime|setTargetAtTime|cancelScheduledValues|close|resume|suspend)$/.test(k)?()=>Promise.resolve():
    k==='currentTime'?w.performance.now()/1000:k==='state'?'running':k==='sampleRate'?44100:k==='destination'?node():k==='frequencyBinCount'?1024:
    /^get(Float|Byte)/.test(k)?()=>{}:/^create/.test(k)?()=>node():k==='getChannelData'?()=>new Float32Array(1024):node()});
  w.AudioContext=w.webkitAudioContext=function(){return node()};w.OfflineAudioContext=w.AudioContext;
  w.HTMLMediaElement.prototype.play=function(){fast(()=>this.dispatchEvent(new w.Event('ended')),3);return Promise.resolve()};
  w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};
  w.Element.prototype.animate=undefined;
  /* A room with clips says its lines through shared/voice.js: write those down too. */
  let VV;Object.defineProperty(w,'Voice',{configurable:true,get:()=>VV,set:v=>{VV=v;const p=v.play;v.play=(t,o)=>{heard.add(String(t));return p(t,o)}}});
  w.Element.prototype.setPointerCapture=function(){};w.Element.prototype.releasePointerCapture=function(){};
  w.navigator.mediaDevices={getUserMedia:()=>Promise.reject(new Error('no mic in the harvester'))};
  w.fetch=()=>Promise.reject(new Error('offline'));
  w.alert=w.confirm=w.prompt=()=>null;
  w.navigator.storage={persist:()=>Promise.resolve(true),persisted:()=>Promise.resolve(true)};
}

process.on('uncaughtException',()=>{});process.on('unhandledRejection',()=>{});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(heard,seed){
  const vc=new VirtualConsole();   // page errors are expected in a pretend browser; keep quiet
  const html=fs.readFileSync(path.join(ROOT,room,'index.html'),'utf8');
  const dom=new JSDOM(html,{url:BASE+room+'/',runScripts:'dangerously',resources:new Loader(),pretendToBeVisual:true,virtualConsole:vc,
    beforeParse:w=>stubs(w,heard)});
  const w=dom.window;await new Promise(r=>{w.addEventListener('load',r);setTimeout(r,3000)});await sleep(30);
  /* Open every level, and the grown-up's choices, the way the unlock box does. */
  /* Every save key with "unlock" in it that the page's scripts read (each world names its own). */
  let src=html;for(const sc of w.document.querySelectorAll('script[src]')){try{src+=fs.readFileSync(path.join(ROOT,decodeURIComponent(new URL(sc.src).pathname.replace('/learning-academy/',''))),'utf8')}catch(e){}}
  const keys=new Set(['unlock',...[...src.matchAll(/get\(['"]([\w-]*unlock[\w-]*)['"]/g)].map(m=>m[1])]);
  try{const A=[w.Academy,w.Arcade,w.Lab].find(x=>x&&x.set);if(A)keys.forEach(k=>A.set(k,true));w.dispatchEvent(new w.HashChangeEvent('hashchange'))}catch(e){}
  let rnd=seed;const R=n=>{rnd=(rnd*1103515245+12345)%2147483648;return rnd%n};
  const routes=new Set();for(let n=1;n<=9;n++)for(const x of ['','-practice','-play','-learn'])routes.add('#'+n+x);
  for(let i=0;i<TAPS;i++){
    const d=w.document;
    d.querySelectorAll('a[href^="#"]').forEach(a=>routes.add(a.getAttribute('href')));
    if(R(40)===0&&routes.size){w.location.hash=[...routes][R(routes.size)];await sleep(6);continue}
    const all=[...d.querySelectorAll('button,a[href^="#"],[role=button],[tabindex="0"],.it,.tile,.card[data-id],[data-id],input[type=checkbox],input[type=radio],input[type=range],input[type=number],select,input[type=text],input:not([type]),textarea')]
      .filter(e=>!e.disabled&&!e.closest('[hidden]')&&!e.hasAttribute('hidden'));
    if(!all.length){await sleep(10);continue}
    const e=all[R(all.length)];
    try{
      if(e.tagName==='INPUT'&&/^(range|number)$/.test(e.type)){const lo=+(e.min||0),hi=+(e.max||100),st=+(e.step)||1;
        e.value=String(lo+st*R(Math.floor((hi-lo)/st)+1));e.dispatchEvent(new w.Event('input',{bubbles:true}));e.dispatchEvent(new w.Event('change',{bubbles:true}))}
      else if(e.tagName==='SELECT'){if(e.options.length){e.selectedIndex=R(e.options.length);e.dispatchEvent(new w.Event('change',{bubbles:true}))}}
      else if(e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&/^(text|)$/.test(e.type||''))){e.value=['cat','The dog ran.','Sam','a',''][R(5)];e.dispatchEvent(new w.Event('input',{bubbles:true}));e.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}
      else{const P=w.PointerEvent||w.MouseEvent;e.dispatchEvent(new P('pointerdown',{bubbles:true,pointerId:1}));e.dispatchEvent(new P('pointerup',{bubbles:true,pointerId:1}));e.click()}
    }catch(err){}
    await sleep(R(4)===0?6:1)}
  w.close()}

(async()=>{
  const heard=new Set();
  const S0=process.env.SEED?+process.env.SEED:Date.now()%99991;   // new games each time (SEED=n to repeat one)
  for(let r=0;r<RUNS;r++){await run(heard,7919*(r+1)+S0);process.stderr.write(`run ${r+1}/${RUNS}: ${heard.size} lines\n`)}
  const out=path.join(ROOT,room,'voice','heard.json');
  if(check){const V=require(path.join(ROOT,'shared','voice.js'));let C={};try{C=require(path.join(ROOT,room,'voice','clips.js'))}catch(e){}
    const miss=[...heard].filter(l=>!V.split(l).every(p=>C[V.key(p)]));
    console.log(`${room}: ${heard.size-miss.length} of ${heard.size} lines heard have every piece recorded`);miss.slice(0,40).forEach(l=>console.log('  no clip: '+l));return}
  fs.mkdirSync(path.dirname(out),{recursive:true});
  let old=[];try{old=JSON.parse(fs.readFileSync(out,'utf8'))}catch(e){}
  const all=[...new Set([...old,...heard])].filter(l=>l.trim()).sort();
  fs.writeFileSync(out,JSON.stringify(all,null,1)+'\n');console.log(`${room}: ${all.length} lines in voice/heard.json (${heard.size} heard this time)`);
  process.exit(0)})();
