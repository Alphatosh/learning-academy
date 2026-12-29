/* Answer-key check for Blend Bridge. Run from the repo root:  node reading-town/tests/blendkeys.js
   Checks every word against the decoding rules (a taught start blend or one sound, ONE short vowel, then one sound or
   a taught end blend; or one sound or blend, a vowel, one consonant and a magic e), every picture against a list of
   emoji from Emoji 11 or older (or a drawing with no letters in it), every magic-e pair (both real words, one block
   apart), then generates questions for every level, extra-block count and sound setting and checks that each has
   exactly one right answer: the word can be built (or reached with one change), extra blocks never let another real
   word be built, never sound like a block of the word, and that only whole words and letter names are spoken. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
global.window=global;global.matchMedia=()=>({matches:false});global.document={readyState:'loading',addEventListener(){},querySelectorAll:()=>[],documentElement:{dataset:{world:'read'}}};
require('../../shared/academy.js');require('../shared/reading.js');
const R=window.Reading,B=R.bridge,fails=[],short={};let n=0,nb=0,nc=0;
const bad=(m,q)=>{if(fails.length<40)fails.push(m+(q?' :: '+JSON.stringify({w:q.W.w,from:q.from,tiles:q.tiles}):''))};
const V='aeiou',DIG=['sh','ch','th','ck'],CONS=new Set('bcdfghjklmnprstvwz'.split(''));
/* Blends a word may use: the start blends taught in levels 1 and 2 (sk, sn and sm are named on the st card), the end
   blends of level 3. */
const START=new Set(['st','sp','sl','sw','sk','sn','sm','cl','fl','pl','bl','gl','br','cr','dr','fr','gr','tr']),END=new Set(['st','nd','mp','nk','lt','ft']);
/* Pictures allowed: emoji from Emoji 11 (2018) or older, so they show on older tablets. Version in brackets. */
const ALLOWED=new Map(Object.entries({'🛑':3,'🏒':1,'📚':1,'🛷':5,'🏊':1,'⏰':1,'👏':1,'📎':1,'🚩':1,'🔌':1,'➕':1,'🧱':11,'🦀':1,'🥁':3,'💧':1,
  '🐸':1,'😁':1,'🚚':1,'🛤️':1,'✊':1,'✋':1,'🏕️':1,'⛽':1,'😉':1,'🥤':5,'🤔':1,'🎁':1,'🎂':1,'✈️':1,'🍽️':1,'🐍':1,'⛸️':1,'🌲':1,
  '🚲':1,'9️⃣':1,'5️⃣':1,'🎵':1,'🦴':11,'🏠':1,'🌍':1,'🧢':5,'📌':1,'🥫':5,'🚰':1,'🐀':1}));
const BANNED=['🪵','🪱','🫒','🦭','🪀','🧃','🥱','🪁','🧊','🦯','🪢','🦨','🛝','🪴'];
/* Words that read differently from their letters, never allowed: a after w (swan), a before l (salt), s saying z. */
const TRICKY=/wa|al[^aeiou]|o[s]e$|[aeiou]se$/;
const isV=t=>V.includes(t),isC=t=>CONS.has(t)||t==='qu';
function decode(o){const F=B.FAMS[o.fam],t=o.tiles,why=[];
  if(!F)return['unknown family '+o.fam];
  if(t.join('')!==o.w)why.push('blocks do not spell it');
  if(t.some(x=>x.length>1&&!DIG.includes(x)&&x!=='qu'))why.push('a block that is not a letter, digraph or qu');
  if(/c[eiy]|g[eiy]/.test(o.w.replace(/^gift$/,'')))why.push('soft c or g');
  if(TRICKY.test(o.w))why.push('a vowel that does not say its short sound');
  for(let i=0;i<t.length-1;i++)if(t[i]===t[i+1])why.push('double letters');
  const vs=t.map((x,i)=>isV(x)?i:-1).filter(i=>i>=0);
  if(F.kind==='magic'){
    if(vs.length!==2||t[t.length-1]!=='e'||vs[0]!==t.length-3)why.push('not vowel, consonant, magic e');
    else{if(t[vs[0]]!==F.v)why.push('vowel is not '+F.v);const c=t[t.length-2];if(!CONS.has(c)||'rswxy'.includes(c))why.push('consonant before e is '+c);
      const on=t.slice(0,vs[0]);if(!(on.length===1&&(isC(on[0])||DIG.includes(on[0]))||on.length===2&&START.has(on.join(''))))why.push('start is '+on.join(''))}}
  else{if(vs.length!==1)return[...why,'needs exactly one vowel'];const v=vs[0],on=t.slice(0,v),co=t.slice(v+1);
    const one=a=>a.length===1&&(isC(a[0])||DIG.includes(a[0])),onOK=one(on)||on.length===2&&START.has(on.join('')),coOK=one(co)&&co[0]!=='qu'||co.length===2&&END.has(co.join(''));
    if(!onOK)why.push('start is '+on.join('+'));if(!coOK)why.push('end is '+co.join('+'));
    if(F.kind==='start'&&!F.bls.includes(on.join('')))why.push('does not start with '+F.label);
    if(F.kind==='end'&&!F.bls.includes(co.join('')))why.push('does not end with '+F.label);
    if(F.kind==='start'&&co.length>1)why.push('end blend before level 3')}
  return why}
for(const o of B.WORDS){for(const w of decode(o))bad(o.w+': '+w);if(!B.KNOWN.has(o.w))bad(o.w+' missing from KNOWN');if(B.RUDE.has(o.w))bad(o.w+' is on the rude list')}
/* Every family of every level has words; every level has 8–16. */
const counts=[];
for(const L of B.LEVELS){const ws=B.words(L.fams);counts.push(`${L.n}: ${ws.length}`);
  if(!L.mixed&&(ws.length<8||ws.length>16))bad(`level ${L.n} has ${ws.length} words`);
  for(const f of L.fams)if(!ws.some(o=>o.fam===f))bad(`level ${L.n} has no ${f} words`)}
/* Pictures: allowed emoji or a drawing without letters; no two words share one. */
const pics=new Map();
const usedPics=[...B.WORDS,...B.CHANGES.map(c=>B.CPICS[c.to])];
for(const o of usedPics){if(!o){bad('a change target has no picture');continue}
  const k=o.e||'d:'+o.d;if(pics.has(k)&&pics.get(k)!==o.w)bad(`${o.w} and ${pics.get(k)} share a picture`);pics.set(k,o.w);
  if(o.e){if(!ALLOWED.has(o.e))bad(o.w+': '+o.e+' is not in the allowed emoji list');else if(ALLOWED.get(o.e)>11)bad(o.w+': emoji newer than 11');
    if(BANNED.some(b=>o.e.includes(b)))bad(o.w+': banned emoji')}
  else if(!R.DRAW[o.d])bad(o.w+': no drawing '+o.d);else if(/<text/i.test(R.DRAW[o.d]))bad(o.w+': drawing has letters')}
/* Magic-e pairs. */
for(const c of B.CHANGES){const mag=c.add?c.to:c.from,sh=c.add?c.from:c.to;
  if(mag!==sh+'e')bad(`${c.from} → ${c.to} is not one magic e apart`);
  for(const w of [c.from,c.to])if(!B.KNOWN.has(w))bad(w+' (magic-e pair) is not a known word');
  const m=decode({w:mag,tiles:mag.split(''),fam:c.fam});if(m.length)bad(mag+': '+m.join(', '));
  const k=sh.indexOf(c.fam[0]),on=sh.slice(0,k);
  if(k<1||sh.length!==k+2||!CONS.has(sh[k+1])||!(on.length===1&&CONS.has(on)||START.has(on)))bad(sh+' is not a start sound or blend, short '+c.fam[0]+', consonant');
  if(!B.CPICS[c.to])bad(c.to+' has no picture')}
for(const w of B.RUDE)if(!B.KNOWN.has(w))bad('rude word '+w+' not blocked');
/* What is spoken: letter names (single capitals) and whole words, never a lone sound or blend like "st" or "nk". */
const spokenOK=s=>s.replace(/[.,!?]/g,'').split(/\s+/).filter(Boolean).every(t=>/^[A-Z]$/.test(t)||(/^[A-Za-z]+$/.test(t)&&(/[aeiouy]/i.test(t)||t.length===1)));
const tilesAll=new Set([...'abcdefghijklmnoprstuvwz'],'qu','th','ck');
for(const L of B.LEVELS)for(const t of tilesAll){const s=B.tileSay(t,L);if(!s||!spokenOK(s))bad(`block ${t} says "${s}"`)}
if(!/quiet/.test(B.tileSay('e',B.LEVELS[3]))||/quiet/.test(B.tileSay('e',B.LEVELS[0])))bad('e is only called quiet where magic e is taught');
for(const f of Object.keys(B.FAMS)){const t=B.learn(f);if(!spokenOK(t.say))bad(`learn ${f} says "${t.say}"`)}
/* Questions */
for(const L of B.LEVELS){const lw=B.words(L.fams);let kinds={build:0,change:0};
 for(const extra of [0,1,2])for(const plain of [false,true])for(let i=0;i<500;i++){
  const q=B.question({lv:L,extra,last:null,plain});n++;const W=q.W;kinds[q.kind]++;
  if(!L.fams.includes(q.fam))bad('family outside level',q);
  if(q.skill!=='read.blend.'+q.fam)bad('skill id',q);
  if(q.showWord!==(plain&&!!W.hard))bad('word frame with the sound off',q);
  if(q.extra.length>extra)bad('too many extra blocks',q);if(q.extra.length<extra)short[(q.from?q.from+'→':'')+W.w]=1;
  if(!spokenOK(q.speak)||!spokenOK(q.explainSay))bad('speaks "'+q.speak+'" / "'+q.explainSay+'"',q);
  if(q.kind==='build'){nb++;
    if(q.fam!==W.fam)bad('family',q);if(q.slots!==W.tiles.length)bad('slot count',q);
    if(q.tiles.length!==W.tiles.length+q.extra.length)bad('block count',q);
    const rest=q.tiles.slice();for(const t of W.tiles){const k=rest.indexOf(t);if(k<0){bad('word cannot be built',q);break}rest.splice(k,1)}
    for(const t of q.extra)if(W.tiles.some(x=>x===t||x.includes(t)||R.yard.sameSound(x,t)))bad('extra block '+t+' clashes',q);
    const base=B.buildable(W.tiles,q.slots),all=B.buildable(q.tiles,q.slots);
    for(const s of all)if(!base.has(s))bad('extra blocks let '+s+' be built',q);
    if(!all.has(W.w))bad('target not buildable',q);
    for(const o of lw)if(o.w!==W.w&&all.has(o.w))bad('another picture of this level, '+o.w+', can be built',q);
    if(!/^Build the word \w+\. \w+\.$/.test(q.speak))bad('speak '+q.speak,q);
    if(!q.explain.includes(W.tiles.map(t=>`<b>${t}</b>`).join(' · ')))bad('explanation',q)}
  else{nc++;const C=q.C;
    if(!L.magic)bad('change question outside magic e',q);
    if(q.slots!==Math.max(C.from.length,C.to.length))bad('slot count',q);
    if(q.start.filter(Boolean).join('')!==C.from)bad('start blocks',q);
    if(C.add&&(q.start[q.slots-1]!==null||q.tiles.filter(t=>t==='e').length!==1))bad('add: last slot empty and one e block',q);
    if(!C.add&&q.tiles.includes('e'))bad('take away: no e block in the pile',q);
    for(const t of q.extra)if([...C.from,...C.to].some(x=>x===t||R.yard.sameSound(x,t)))bad('extra block '+t+' clashes',q);
    const reach=B.oneChange(q.start,q.tiles),real=[...reach].filter(w=>B.KNOWN.has(w));
    if(!reach.has(C.to))bad('target cannot be made with one change',q);
    if(real.length!==1||real[0]!==C.to)bad('one change can also make '+real.filter(w=>w!==C.to).join(', '),q);
    if(!/^This says \w+\. Change one block to make \w+\. \w+\.$/.test(q.speak))bad('speak '+q.speak,q)}}
 if(L.magic&&kinds.change<300)bad(`level ${L.n} has only ${kinds.change} change questions`)}
/* The family on every Learn card can be found from its hash route (families may contain _ but never -). */
for(const f of Object.keys(B.FAMS))if(f.includes('-'))bad('family id '+f+' has a dash');
console.log(`Words per level: ${counts.join(', ')}. Magic-e pairs: ${B.CHANGES.length}. Known words: ${B.KNOWN.size}.`);
console.log(`Words that could take fewer extra blocks than asked: ${Object.keys(short).join(', ')||'none'}.`);
console.log(`${n} questions checked (${nb} build, ${nc} change). ${fails.length?'PROBLEMS:\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);
