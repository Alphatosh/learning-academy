/* Answer-key check for Builder's Yard. Run from the repo root:  node reading-town/tests/yardkeys.js
   Checks every word against the plan's accuracy rules, then generates questions for every level, extra-block
   count and sound setting, and checks that each can be built exactly as the picture's word, that extra blocks never
   make another real word, never sound like a block of the word, and that only whole words and letter names are spoken. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
global.window=global;global.matchMedia=()=>({matches:false});global.document={readyState:'loading',addEventListener(){},querySelectorAll:()=>[],documentElement:{dataset:{world:'read'}}};
require('../../shared/academy.js');require('../shared/reading.js');
const R=window.Reading,Y=R.yard,fails=[],short={};let n=0;
const bad=(m,q)=>{if(fails.length<40)fails.push(m+(q?' :: '+JSON.stringify({w:q.W.w,tiles:q.tiles}):''))};
const V='aeiou',DIG=['sh','ch','th','ck'];
/* The plan's word table (plans/reading-town-plan.md §3). */
const PLAN={1:'cat hat bat van map can rat pan',2:'pig pin six lip wig bib zip',3:'dog fox box log mop pot top',4:'sun bus bug cup nut mug rug',
  5:'bed hen net pen web leg ten',7:'ship fish chip chin bath moth duck sock'};
for(const [lvn,ws] of Object.entries(PLAN)){const L=Y.LEVELS.find(x=>x.n===+lvn),have=Y.words(L.fams,false).map(o=>o.w).sort().join(' ');
  if(have!==ws.split(' ').sort().join(' '))bad(`level ${lvn} words ${have} differ from the plan`)}
const mixed=Y.LEVELS.find(x=>x.n===6);if(Y.words(mixed.fams,false).length!==36)bad('mixed level should hold all 36 vowel words');
for(const o of Y.WORDS){
  if(o.tiles.join('')!==o.w)bad('blocks do not spell '+o.w);
  if(!Y.KNOWN.has(o.w))bad(o.w+' missing from KNOWN');
  if(V.includes(o.fam)){
    if(o.w.length!==3||V.includes(o.w[0])||o.w[1]!==o.fam||V.includes(o.w[2]))bad(o.w+' is not consonant, short '+o.fam+', consonant');
    if(o.tiles.length!==3)bad(o.w+' needs 3 single blocks')}
  else{if(!o.tiles.includes(o.fam))bad(o.w+' needs one '+o.fam+' block');
    if(o.tiles.filter(t=>t.length>1).length!==1)bad(o.w+' must have exactly one digraph block');
    if(o.tiles.filter(t=>V.includes(t)).length!==1)bad(o.w+' needs one short vowel')}
  /* hard c and g only; no blends (two consonant blocks side by side). */
  for(let i=0;i<o.tiles.length-1;i++)if(!V.includes(o.tiles[i])&&!V.includes(o.tiles[i+1]))bad(o.w+' has a blend');
  if(/c[ei]|g[ei]/.test(o.w))bad(o.w+' has a soft c or g')}
/* With the sound off, every level still has words, and every vowel level has at least 3 plain pictures. */
for(const L of Y.LEVELS){const p=Y.words(L.fams,true);if(!p.length)bad('level '+L.n+' has no plain pictures');
  if(L.n<=5&&p.length<3)bad('level '+L.n+' has fewer than 3 plain pictures')}
/* What tapping a block says: a letter name (or two) then a whole word. Never a lone sound like "sh" or "uh". */
const tilesAll=new Set([...'abcdefghijklmnopqrstuvwxyz'].filter(c=>c!=='q'),...DIG);
const spokenOK=s=>s.replace(/[.,]/g,'').split(' ').every(t=>/^[A-Z]$/.test(t)||/^[A-Z][a-z]+$/.test(t)||/^[a-z]{3,}$/.test(t)||/^[a-z]+(-[a-z]+)+$/.test(t)||['as','in','at','the','end','of'].includes(t));
for(const t of tilesAll){if(t.length===1&&!R.LETTERS[t])continue;const s=Y.tileSay(t);if(!s||!spokenOK(s))bad('block '+t+' says "'+s+'"');if(Y.tileSound(t))bad('block '+t+' sound spoken in words-only mode')}
for(const f of Object.keys(Y.FAMS)){const t=Y.learn(f);if(!spokenOK(t.say.replace(/!/g,'')))bad('learn '+f+' says "'+t.say+'"')}
/* Questions */
for(const L of Y.LEVELS)for(const extra of [0,1,2])for(const plain of [false,true])for(let i=0;i<4000;i++){
  const q=Y.question({lv:L,extra,last:null,plain});n++;const W=q.W;
  if(!L.fams.includes(W.fam))bad('word outside level',q);
  if(plain&&W.hard)bad('hard picture with the sound off',q);
  if(q.slots!==W.tiles.length)bad('slot count',q);
  if(q.tiles.length!==W.tiles.length+q.extra.length)bad('block count',q);
  if(q.extra.length>extra||q.extra.length<Math.min(extra,1))bad('expected '+extra+' extra blocks',q);if(q.extra.length<extra)short[W.w]=1;
  const rest=q.tiles.slice();for(const t of W.tiles){const k=rest.indexOf(t);if(k<0){bad('word cannot be built',q);break}rest.splice(k,1)}
  for(const t of q.extra){if(W.tiles.some(x=>x===t||Y.sameSound(x,t)||x.includes(t)))bad('extra block '+t+' clashes',q)}
  const base=Y.buildable(W.tiles,W.tiles.length),all=Y.buildable(q.tiles,W.tiles.length);
  for(const s of all)if(!base.has(s))bad('extra blocks let '+s+' be built',q);
  if(!all.has(W.w))bad('target not buildable',q);
  if(!/^Build the word \w+\. \w+\.$/.test(q.speak))bad('speak '+q.speak,q);
  if(!q.explain.includes(W.tiles.map(t=>`<b>${t}</b>`).join(' · ')))bad('explanation',q);
  if(q.skill!=='read.build.'+W.fam)bad('skill id',q)}
/* "Sound, then a word" style: letters the grown-up didn't mark wrong are sounded when blending; digraphs never. */
store['academy-read-soundstyle']=JSON.stringify('sound');store['academy-read-soundcheck']=JSON.stringify({s:'bad'});
if(Y.tileSound('m')!=='mmm'||Y.tileSound('s')!==''||Y.tileSound('sh')!=='')bad('sound style blending');
console.log(`Words that can only take one extra block: ${Object.keys(short).join(', ')||'none'}.`);
console.log(`${n} questions checked. ${fails.length?'PROBLEMS:\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);
