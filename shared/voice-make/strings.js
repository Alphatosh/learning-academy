/* Every sentence-like string in a room's content (its levels, questions, reasons, goals), for rooms whose lines play
   can't easily reach. A room's voice/lines.js can export strings(require('../room.js')) plus its own fixed lines.
   Skips pictures (SVG), ids and single words; strips HTML tags and turns entities into plain text, as the pages do. */
const SKIP=/^(svg|d|path|pic|e|emoji|icon|id|key|skill|draw|img|src|cls|class|color|colour|fill)$/i;
const plain=t=>String(t).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
  .replace(/&#39;|&rsquo;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
function strings(o,out=new Set(),seen=new Set()){
  if(o==null)return out;
  if(typeof o==='string'){if(/\s/.test(o)&&!/<svg|^#|^\w+\(|[{};=]{2}/.test(o)){const t=plain(o);if(t&&/[a-z]/i.test(t))out.add(t)}return out}
  if(typeof o!=='object'||seen.has(o))return out;seen.add(o);
  for(const [k,v] of Object.entries(o))if(!SKIP.test(k))strings(v,out,seen);
  return out}
module.exports={strings,plain};
/* For content files written only for the browser (they set window.X): run them in a sandbox and collect what they set. */
function fromScripts(files){const vm=require('vm'),fs=require('fs');const sb={console,Math,JSON,Object,Array,String,Number,Set,Map,RegExp,Date,Symbol,Promise,parseInt,parseFloat,isNaN,isFinite,setTimeout(){},clearTimeout(){}};
  sb.window=sb;sb.self=sb;sb.globalThis=sb;sb.document={addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},createElement(){return{style:{},setAttribute(){},appendChild(){},addEventListener(){}}},documentElement:{dataset:{},classList:{toggle(){},add(){},remove(){}}},readyState:'loading'};
  sb.Academy={get:(k,d)=>d,set(){},shuffle:a=>a,pick:a=>a[0],rnd:a=>a,reduce:true};sb.atob=s=>Buffer.from(s,'base64').toString('binary');sb.addEventListener=()=>{};sb.matchMedia=()=>({matches:false});sb.localStorage={getItem(){return null},setItem(){}};sb.navigator={userAgent:''};
  vm.createContext(sb);const before=new Set(Object.keys(sb));
  for(const f of files){try{vm.runInContext(fs.readFileSync(f,'utf8'),sb,{filename:f})}catch(e){}}
  const out=new Set();for(const k of Object.keys(sb))if(!before.has(k))strings(sb[k],out);return out}
module.exports.fromScripts=fromScripts;
