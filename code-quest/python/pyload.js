/* Python Path: gets real Python (Pyodide, free and open source) into this page, with progress, and runs children's code.
   Loaded only on python/index.html. The first visit downloads about 14 MB (less where the CDN packs it) from a CDN (jsDelivr, with its npm mirror as
   a second try); after that the browser keeps a copy, so it's quick. Nothing is sent anywhere: the code runs here.
   PyLoad.start()        begin (or join) loading; resolves true when Python is ready, false if it couldn't load
   PyLoad.on(fn)         fn({state:'idle'|'loading'|'ready'|'failed', got, total, why}) on every change (and now); off(fn) stops it
   PyLoad.run(src, pz)   kidpy.kid_run → {ok, trace, stop, out, err, stmts, uses, warn} (see kidpy.py)
   PyLoad.check(src)     kidpy.kid_check → {stmts, uses, err}: read the code without running it
   PyLoad.hint(sol, n)   kidpy.kid_hint → the start of an answer (the Snake Hint)
   How the progress works: the big files are fetched here first, counting bytes as they arrive; Pyodide then asks for
   the same addresses and the browser hands them over from its cache. (If a browser doesn't keep them, for example with
   the cache turned off, Pyodide downloads them again while the bar waits at 99%; it still works, just slower.) */
window.PyLoad=(()=>{
const VER='0.26.4';
const BASES=[`https://cdn.jsdelivr.net/pyodide/v${VER}/full/`,`https://cdn.jsdelivr.net/npm/pyodide@${VER}/`];
/* Sizes once unpacked, from jsDelivr's list for this version (they add up to 13.8 MB). Update them with VER. */
const FILES=[['pyodide.asm.wasm',10088051],['python_stdlib.zip',2341872],['pyodide.asm.js',1229099],['pyodide-lock.json',106335]];
const STALL=25000; /* give up on an address if nothing arrives for this long */
let st={state:'idle',got:0,total:FILES.reduce((s,f)=>s+f[1],0),why:''},py=null,loading=null;const fns=[];
function tell(o){Object.assign(st,o);fns.forEach(f=>{try{f({...st})}catch(e){}})}
function on(f){fns.push(f);f({...st})}
function off(f){const i=fns.indexOf(f);if(i>=0)fns.splice(i,1)}
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=()=>ok();s.onerror=()=>no(new Error('script'));document.head.appendChild(s)})}
async function fetchAll(base){const got={},size={};FILES.forEach(([n,e])=>{got[n]=0;size[n]=e});
  const sum=()=>{tell({got:Object.values(got).reduce((a,b)=>a+b,0),total:Object.values(size).reduce((a,b)=>a+b,0)})};
  /* One stop for the whole batch: if one file fails, the others stop downloading too. */
  const ctl=new AbortController();
  await Promise.all(FILES.map(async([name])=>{let t=setTimeout(()=>ctl.abort(),STALL);
    try{const r=await fetch(base+name,{signal:ctl.signal});if(!r.ok)throw new Error(name+' '+r.status);
      /* content-length may be the packed size, so it only ever makes the guess bigger. */
      const len=+r.headers.get('content-length');if(len>size[name])size[name]=len;
      if(!r.body||!r.body.getReader){const b=await r.arrayBuffer();got[name]=size[name]=b.byteLength;sum();return}
      const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;got[name]+=value.length;if(got[name]>size[name])size[name]=got[name]*1.05;
        clearTimeout(t);t=setTimeout(()=>ctl.abort(),STALL);sum()}
      size[name]=got[name];sum()}catch(e){ctl.abort();throw e}finally{clearTimeout(t)}}))}
async function tryBase(base){await fetchAll(base);
  if(!window.loadPyodide)await script(base+'pyodide.js');
  const p=await Promise.race([window.loadPyodide({indexURL:base,stdout:()=>{},stderr:()=>{}}),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),90000))]);
  p.runPython(window.KIDPY);return p}
function start(){if(loading)return loading;
  if(typeof WebAssembly!=='object'||!window.fetch||!window.Promise){tell({state:'failed',why:'old'});return loading=Promise.resolve(false)}
  tell({state:'loading',got:0,why:''});
  loading=(async()=>{for(const base of BASES){try{py=await tryBase(base);tell({state:'ready',got:st.total});return true}catch(e){console.warn('Python Path: Pyodide did not load from',base,e)}}
    tell({state:'failed',why:navigator.onLine===false?'offline':'net'});loading=null;return false})();
  return loading}
const lit=s=>JSON.stringify(String(s)); /* a JSON string is also a Python string */
function call(fn,...args){if(!py)throw new Error('Python is not ready');return JSON.parse(py.runPython(`${fn}(${args.map(a=>typeof a==='number'?a:lit(a)).join(', ')})`))}
const run=(src,pz)=>call('kid_run',src,JSON.stringify(pz));
const check=src=>call('kid_check',src);
const hint=(sol,n)=>py?py.runPython(`kid_hint(${lit(sol)}, ${n|0})`):'';
return{start,on,off,run,check,hint,get ready(){return st.state==='ready'},get state(){return st.state},VER}})();
