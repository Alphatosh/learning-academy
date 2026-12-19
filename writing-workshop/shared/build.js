/* The sentence line for 🧩 Sentence Builder: word slots, an end-mark slot, the tile tray and the . ? tiles.
   Build(box, {tiles, slots, pic, see, marks:true, onChange, say})
   - Tap a tile in the tray: it goes into the first empty slot (or the empty slot you picked).
   - Tap a word in the sentence to pick it up (it lifts). Then tap another word to swap them, an empty slot to move it
     there, or the same word again to send it back to the tray.
   - Or drag a tile onto a slot (swaps if the slot is full), or drag a word back to the tray.
   - Tap . or ? to put an end mark at the end. Escape puts a picked-up word down.
   Everything is a button, so it all works with the keyboard and a screen reader.
   Returns {words(), mark(), full(), fill(words, mark), keep(flags), lock(), shown(), el}. */
window.Build=function(box,o){
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tiles=o.tiles.slice(),N=o.slots,slot=Array(N).fill(null);let mark=null,sel=null,locked=false,fixedMark=false,okFlags=[];
  box.innerHTML=`<div class="sb">
    ${o.pic?`<div class="sbpic" role="img" aria-label="Picture: ${esc(o.see)}">${o.pic}</div>`:''}
    <div class="line" role="group" aria-label="Your sentence"></div>
    <div class="tray" role="group" aria-label="Word tiles"></div>
    ${o.marks===false?'':'<div class="marks" role="group" aria-label="End marks"><button class="tile mk" data-m="." aria-label="Period">.</button><button class="tile mk" data-m="?" aria-label="Question mark">?</button></div>'}
  </div>`;
  const el=box.firstElementChild,line=el.querySelector('.line'),tray=el.querySelector('.tray');
  const say=w=>o.say&&o.say(w);
  const placed=i=>slot.includes(i);
  function paint(){
    line.innerHTML=slot.map((t,i)=>{const w=t==null?'':tiles[t],cls=['slot',t==null?'empty':'full',sel===i?'sel':'',okFlags[i]?'ok':''].join(' ');
      return`<button class="${cls}" data-s="${i}" aria-label="${t==null?`Space ${i+1}, empty`:`Space ${i+1}: ${esc(w)}`}${sel===i?', picked up':''}"${locked?' disabled':''}>${esc(w)}</button>`}).join('')
      +(o.marks===false?'':`<button class="slot mslot ${mark?'full':'empty'}" data-mark aria-label="End mark${mark?`: ${mark==='.'?'period':'question mark'}`:', empty'}"${locked||fixedMark?' disabled':''}>${mark||''}</button>`);
    tray.innerHTML=tiles.map((w,i)=>`<button class="tile${placed(i)?' used':''}" data-t="${i}"${placed(i)?' tabindex="-1" aria-hidden="true"':''}${locked?' disabled':''}>${esc(w)}</button>`).join('');
    tray.hidden=!!o.noTray||!tiles.length;
    el.querySelectorAll('.mk').forEach(b=>{b.disabled=locked||fixedMark;b.setAttribute('aria-pressed',b.dataset.m===mark)});
    const mk=el.querySelector('.marks');if(mk)mk.hidden=fixedMark;   /* a fix question's end mark is given */
    o.onChange&&o.onChange()}
  const focus=q=>{const b=el.querySelector(q);if(b&&!b.disabled)b.focus({preventScroll:true})};
  /* actions */
  function toTray(i){slot[i]=null;sel=null}
  function fromTray(t,at){if(placed(t))return;let i=at!=null?at:(sel!=null&&slot[sel]==null?sel:slot.indexOf(null));
    if(i<0){o.onFull&&o.onFull();return}if(slot[i]!=null)slot[i]=null;slot[i]=t;sel=null;say(tiles[t]);okFlags[i]=false;return i}
  function moveSlot(a,b){[slot[a],slot[b]]=[slot[b],slot[a]];okFlags[a]=okFlags[b]=false;sel=null}
  function clickSlot(i){if(locked)return;
    if(sel==null){if(slot[i]==null&&!tiles.some((_,t)=>!placed(t)))return;sel=i;if(slot[i]!=null)say(tiles[slot[i]]);paint();focus(`[data-s="${i}"]`);return}
    if(sel===i){if(slot[i]!=null&&tiles.length&&!o.noTray)toTray(i);else sel=null;paint();focus(`[data-s="${i}"]`);return}
    if(slot[sel]==null&&slot[i]==null){sel=i;paint();focus(`[data-s="${i}"]`);return}
    moveSlot(sel,i);paint();focus(`[data-s="${i}"]`)}
  function clickTile(t){if(locked)return;const i=fromTray(t);paint();
    const next=el.querySelector('.tray .tile:not(.used)');if(next)next.focus({preventScroll:true});else if(i!=null)focus('.mk')}
  function setMark(m){if(locked||fixedMark)return;mark=m;say(m==='.'?'period':'question mark');paint()}
  el.addEventListener('click',e=>{if(dragged){dragged=false;return}const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.s!=null)clickSlot(+b.dataset.s);else if(b.dataset.t!=null)clickTile(+b.dataset.t);
    else if(b.dataset.m)setMark(b.dataset.m);else if(b.hasAttribute('data-mark')&&mark&&!fixedMark){mark=null;paint()}});
  el.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel!=null){const i=sel;sel=null;paint();focus(`[data-s="${i}"]`)}});
  /* dragging (finger, mouse or pen) */
  let drag=null,dragged=false;
  el.addEventListener('pointerdown',e=>{if(locked||e.button>0)return;const b=e.target.closest('.tile:not(.used),.slot.full');if(!b||b.disabled||b.hasAttribute('data-mark'))return;
    drag={b,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)return;drag.on=true;const g=drag.b.cloneNode(true);g.className='tile ghost';g.removeAttribute('data-s');g.removeAttribute('data-t');
      document.body.appendChild(g);drag.g=g;drag.b.classList.add('lifting')}
    drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';e.preventDefault()};
  addEventListener('pointermove',onMove,{passive:false});
  const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;dragged=true;setTimeout(()=>dragged=false,0);
    d.g.remove();d.b.classList.remove('lifting');if(e.type==='pointercancel'||locked)return;
    const at=document.elementFromPoint(e.clientX,e.clientY),tgt=at&&at.closest('.sb .slot,.sb .tray,.sb .marks');if(!tgt||!el.contains(tgt))return;
    const B=d.b;
    if(B.dataset.m){if(tgt.hasAttribute('data-mark')||tgt.classList.contains('marks'))setMark(B.dataset.m);return}
    if(tgt.dataset.s!=null){const i=+tgt.dataset.s;if(B.dataset.t!=null){fromTray(+B.dataset.t,i)}   /* a word already there goes back to the tray */
      else moveSlot(+B.dataset.s,i);paint();return}
    if(tgt.classList.contains('tray')&&B.dataset.s!=null&&!o.noTray){toTray(+B.dataset.s);paint()}};
  addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
  paint();
  return{el,
    words:()=>slot.map(t=>t==null?null:tiles[t]),mark:()=>mark,
    full:()=>slot.every(t=>t!=null)&&(o.marks===false||!!mark),
    /* put given words in the slots (using the tiles), and the mark; fixed=true keeps the mark from changing */
    fill(ws,m,fixed){slot.fill(null);const used=new Set();ws.forEach((w,i)=>{const t=tiles.findIndex((x,k)=>x===w&&!used.has(k));if(t>=0){used.add(t);slot[i]=t}});
      if(m!==undefined)mark=m;fixedMark=!!fixed;sel=null;paint()},
    /* green for slots already right; the others go back to the tray (unless there is no tray) */
    keep(flags,back=true){okFlags=flags.slice();if(back)slot.forEach((t,i)=>{if(!flags[i])slot[i]=null});sel=null;paint()},
    clearMark(){if(!fixedMark){mark=null;paint()}},
    lock(cls){locked=true;sel=null;okFlags=[];paint();if(cls)line.classList.add(cls)},
    focusFirst(){const b=el.querySelector('.tray .tile:not(.used)')||el.querySelector('.slot');if(b)b.focus({preventScroll:true})},
    stop(){drag&&drag.g&&drag.g.remove();drag=null;removeEventListener('pointermove',onMove);removeEventListener('pointerup',endDrag);removeEventListener('pointercancel',endDrag)}};
};
