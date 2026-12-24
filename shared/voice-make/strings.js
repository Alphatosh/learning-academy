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
