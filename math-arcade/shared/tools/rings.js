/* Hands-on Lab tool: Counters & rings.
   The child moves fish from the pond into rings (tap a fish, or drag it) to make groups.
   Every Lab tool has the same parts: draw it, let the child move things (touch, mouse, keyboard),
   check what was built, report its state, and do a "watch me" move.

   LabTools.rings(el, setup, api) -> tool
     setup: {fish, size, rings, add, maxRings, filled}
       fish   how many fish start in the pond
       size   how many fish fit in a ring (leave out for fair sharing: no limit)
       rings  how many rings to start with;  add: the child can make and remove rings
       filled start with every ring full (for questions about a finished picture)
     api.nudge(text, el)  called right away when a move isn't allowed
   tool.check(goal) -> {ok, msg}   goal: 'equal' | 'groups' | 'share'
   tool.auto(goal)  -> Promise     "watch me": does one helpful step
   tool.highlight(kind) -> Promise  'groups' | 'skip' | 'left' | 'each': counts on screen
   tool.lock(on), tool.state(), tool.focus(), tool.destroy()
   LabTools.jumps(total, size)     the same idea as jumps on a number line (an SVG string) */
window.LabTools=window.LabTools||{};
(()=>{
const FISH='<svg viewBox="0 0 44 30" aria-hidden="true" focusable="false"><path d="M31 15 L43 4 L41 15 L43 26Z" class="fin"/><ellipse cx="18" cy="15" rx="17" ry="12" class="bod"/><path d="M15 5 q5 10 0 20" class="gill"/><circle cx="9" cy="12" r="2.8" class="eye"/></svg>';
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const fishWord=n=>n===1?'1 fish':n+' fish';

function rings(el,setup,api={}){
  const S={pond:setup.fish,rings:Array(setup.rings||0).fill(0),size:setup.size||0,add:!!setup.add,max:setup.maxRings||6};
  if(setup.filled&&S.size)S.rings=S.rings.map(()=>{const n=Math.min(S.size,S.pond);S.pond-=n;return n});
  let sel=0,locked=false,focusNext=null,drag=null,skipClick=false,marks=null,dead=false;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};

  function render(){if(dead)return;
    const R=S.rings,ringsHTML=R.map((n,i)=>{const full=S.size&&n>=S.size;
      return`<div class="rt-ring${!locked&&i===sel&&!full?' sel':''}${full?' full':''}" data-to="${i}">
        <div class="rt-hole" role="group" aria-label="Ring ${i+1}: ${fishWord(n)}">${Array.from({length:n},(_,k)=>`<button class="rt-fish" data-from="${i}" aria-label="Fish in ring ${i+1}. Move it back to the pond"${mark('r'+i,k)}>${FISH}</button>`).join('')}</div>
        <button class="rt-rl" data-sel="${i}" aria-pressed="${!locked&&i===sel}" aria-label="Ring ${i+1}, ${fishWord(n)}${S.size?' of '+S.size:''}.${locked?'':' Choose this ring'}">Ring ${i+1} · <b>${n}</b>${S.size?`<span>/${S.size}</span>`:''}</button>
        ${S.add&&!locked&&n===0?`<button class="rt-x" data-rm="${i}" aria-label="Take away ring ${i+1}">✕</button>`:''}
        ${marks&&marks.ring&&marks.ring[i]!=null?`<span class="rt-badge">${marks.ring[i]}</span>`:''}</div>`}).join('');
    el.innerHTML=`<div class="rt${locked?' locked':''}">
      <div class="rt-pond" data-to="pond"><div class="rt-cap" aria-live="polite">Pond: <b>${fishWord(S.pond)}</b></div>
        <div class="rt-fishes" role="group" aria-label="Pond with ${fishWord(S.pond)}">${Array.from({length:S.pond},(_,k)=>`<button class="rt-fish" data-from="pond" aria-label="Fish in the pond.${R.length?' Put it in ring '+(sel+1):''}"${mark('pond',k)}>${FISH}</button>`).join('')||'<span class="rt-empty">empty</span>'}</div></div>
      <div class="rt-rings">${ringsHTML}${S.add&&!locked&&R.length<S.max?`<button class="rt-add" data-add>＋ New ring</button>`:''}
</div></div>`;
    el.querySelectorAll('.rt-fish,.rt-rl,.rt-x,.rt-add').forEach(b=>{if(locked)b.disabled=true});
    if(focusNext){const f=focusNext;focusNext=null;const t=f==='pond'?el.querySelector('.rt-pond .rt-fish'):f==='add'?el.querySelector('.rt-add'):el.querySelector(`[data-sel="${f}"]`);
      (t||el.querySelector('.rt-pond .rt-fish')||el.querySelector('.rt-rl')||el.querySelector('.rt-add'))?.focus({preventScroll:true})}}
  const mark=(where,k)=>marks&&marks[where]&&marks[where][k]!=null?` data-n="${marks[where][k]}"`:'';

  const firstOpen=()=>S.rings.findIndex(n=>!S.size||n<S.size);
  function move(from,to,how){if(locked||from===to)return false;
    if(to!=='pond'){
      if(!S.rings.length){nudge(S.add?'First make a ring: tap ＋ New ring.':'There are no rings yet.');return false}
      if(S.size&&S.rings[to]>=S.size){const all=firstOpen()<0;
        nudge(all&&S.add?`Every ring has ${S.size}. Tap ＋ New ring to make another group!`:all?`Every ring has ${S.size} already!`:`That ring already has ${S.size}! Tap another ring.`,el.querySelector(`[data-to="${to}"]`));return false}}
    if(from==='pond'){if(S.pond<1)return false;S.pond--}else{if(S.rings[from]<1)return false;S.rings[from]--}
    if(to==='pond')S.pond++;else S.rings[to]++;
    if(to!=='pond'&&S.size&&S.rings[to]>=S.size){const o=firstOpen();if(o>=0)sel=o}
    focusNext=how==='key'?(from==='pond'?(S.pond?'pond':to):from):null;
    render();api.changed&&api.changed(state());return true}
  function addRing(how){if(locked||S.rings.length>=S.max){if(S.rings.length>=S.max)nudge(`That's plenty of rings!`);return}
    S.rings.push(0);sel=S.rings.length-1;focusNext=how==='key'?(S.pond?'pond':sel):null;render()}
  function removeRing(i){if(locked||S.rings[i])return;S.rings.splice(i,1);sel=Math.max(0,Math.min(sel,S.rings.length-1));focusNext='add';render()}

  /* tap and keyboard */
  el.addEventListener('click',e=>{if(skipClick){skipClick=false;return}if(locked)return;
    const how=e.detail===0?'key':'tap',t=e.target;
    const f=t.closest('.rt-fish');if(f){const from=f.dataset.from;
      if(from==='pond')move('pond',Math.min(sel,Math.max(0,S.rings.length-1)),how);else move(+from,'pond',how);return}
    const s=t.closest('[data-sel]');if(s){sel=+s.dataset.sel;focusNext=how==='key'?(S.pond?'pond':sel):null;render();return}
    const x=t.closest('[data-rm]');if(x){removeRing(+x.dataset.rm);return}
    if(t.closest('[data-add]')){addRing(how);return}
    const r=t.closest('.rt-ring');if(r){sel=+r.dataset.to;render()}});

  /* dragging (mouse, pen and touch) */
  const dropAt=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t||!el.contains(t))return null;const d=t.closest('[data-to]');return d?d.dataset.to:null};
  el.addEventListener('pointerdown',e=>{if(locked||e.button>0)return;const f=e.target.closest('.rt-fish');if(!f)return;
    drag={f,from:f.dataset.from,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;
      drag.g=document.createElement('div');drag.g.className='rt-ghost';drag.g.innerHTML=FISH;document.body.appendChild(drag.g);drag.f.classList.add('rt-lift')}
    e.preventDefault();drag.g.style.transform=`translate(${e.clientX-22}px,${e.clientY-15}px)`;
    /* near the top or bottom of a small screen, scroll so far-away rings can be reached */
    const edge=56;if(e.clientY>innerHeight-edge)scrollBy(0,14);else if(e.clientY<edge)scrollBy(0,-14);
    const to=dropAt(e.clientX,e.clientY);el.querySelectorAll('.rt-over').forEach(x=>x.classList.remove('rt-over'));
    if(to!=null)el.querySelector(`[data-to="${to}"]`)?.classList.add('rt-over')};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;
    d.g.remove();d.f.classList.remove('rt-lift');el.querySelectorAll('.rt-over').forEach(x=>x.classList.remove('rt-over'));skipClick=true;setTimeout(()=>skipClick=false,60);
    const to=dropAt(e.clientX,e.clientY);if(to==null)return;
    const from=d.from==='pond'?'pond':+d.from,dest=to==='pond'?'pond':+to;if(dest!=='pond')sel=dest;move(from,dest,'drag')};
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);

  /* checking what was built */
  function check(goal){const R=S.rings,z=S.size;
    if(!R.length)return{ok:false,msg:S.add?'There are no rings yet. Tap ＋ New ring to make one.':'There are no rings.'};
    if(goal==='equal'){const i=R.findIndex(n=>n!==z);return i<0?{ok:true}:{ok:false,ring:i,msg:`Ring ${i+1} has ${R[i]}. It needs ${z}.`}}
    if(goal==='groups'){
      const e=R.findIndex(n=>n===0);
      const p=R.findIndex(n=>n>0&&n<z);
      if(p>=0)return S.pond+R[p]>=z?{ok:false,ring:p,msg:`Ring ${p+1} has ${R[p]}. Fill it up to ${z}.`}
        :{ok:false,ring:p,msg:`Ring ${p+1} has only ${R[p]}. That's not a full group of ${z}, so those fish go back to the pond. They're left over.`};
      if(S.pond>=z)return{ok:false,msg:`There ${S.pond===1?'is':'are'} still ${fishWord(S.pond)} in the pond. You can make another group of ${z}!`};
      if(e>=0)return{ok:false,ring:e,msg:`Ring ${e+1} is empty. Tap its ✕ to take it away.`};
      return{ok:true}}
    if(goal==='share'){const lo=Math.min(...R),hi=Math.max(...R);
      if(S.pond>=R.length)return{ok:false,msg:`There ${S.pond===1?'is':'are'} still ${fishWord(S.pond)} in the pond. Give each ring one more.`};
      if(lo!==hi)return{ok:false,ring:R.indexOf(lo),msg:`Not fair yet: one ring has ${hi} and one has ${lo}.`};
      return{ok:true}}
    return{ok:false,msg:''}}

  /* "watch me": one helpful step, shown slowly */
  async function auto(goal){const was=locked;locked=true;render();const z=S.size,step=async(f,t)=>{if(dead)return;locked=false;move(f,t);locked=true;render();await wait(380)};
    if(goal==='share'){const R=S.rings;
      if(S.pond>=R.length){for(let i=0;i<R.length&&S.pond;i++){sel=i;await step('pond',i)}}
      else{let g=0;while(Math.max(...R)!==Math.min(...R)&&g++<40){const hi=R.indexOf(Math.max(...R)),lo=R.indexOf(Math.min(...R));
        if(S.pond&&R[lo]<Math.max(...R)){await step('pond',lo)}else await step(hi,lo)}}}
    else{let i=S.rings.findIndex(n=>n>0&&n<z);
      if(i>=0&&goal==='groups'&&S.pond+S.rings[i]<z){while(S.rings[i]>0)await step(i,'pond')}
      else{if(i<0)i=S.rings.findIndex(n=>n===0&&S.pond>=z);
        if(i<0&&goal==='groups'&&S.pond>=z&&S.rings.length<S.max){S.rings.push(0);i=S.rings.length-1;render();await wait(300)}
        if(i>=0){sel=i;while(S.rings[i]<z&&S.pond>0)await step('pond',i)}
        else if(goal==='groups'){const e=S.rings.indexOf(0);if(e>=0){S.rings.splice(e,1);render();await wait(300)}}}}
    locked=was;const o=firstOpen();if(o>=0)sel=o;render()}

  /* counting out loud on screen */
  async function highlight(kind){marks={};const R=S.rings;
    if(kind==='groups'||kind==='skip'){marks.ring={};let k=0;for(let i=0;i<R.length;i++){if(!R[i])continue;k++;marks.ring[i]=kind==='skip'?R.slice(0,i+1).reduce((a,b)=>a+b,0):k;render();await wait(650)}}
    if(kind==='left'){marks.pond={};for(let k=0;k<S.pond;k++){marks.pond[k]=k+1;render();await wait(550)}}
    if(kind==='each'&&R.length){marks.r0={};for(let k=0;k<R[0];k++){marks.r0[k]=k+1;render();await wait(550)}}
    await wait(900);marks=null;render()}

  const state=()=>({pond:S.pond,rings:S.rings.slice(),size:S.size});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},focus(){(el.querySelector('.rt-pond .rt-fish')||el.querySelector('.rt-add')||el.querySelector('.rt-rl'))?.focus({preventScroll:true})},
    destroy(){dead=true;window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);el.innerHTML=''}};
}

/* The same groups as jumps along a number line: jumps of `size` from 0, then single hops for any left over. */
function jumps(total,size){const g=Math.floor(total/size),r=total-g*size,hi=Math.max(total,g*size)+1,W=640,H=150,pad=24,Y=100,
    sx=v=>pad+v*(W-2*pad)/hi,every=hi>16?5:hi>10?2:1;
  let s=`<line x1="${pad}" y1="${Y}" x2="${W-pad}" y2="${Y}" class="nl"/>`;
  for(let v=0;v<=hi;v++){s+=`<line x1="${sx(v)}" y1="${Y-6}" x2="${sx(v)}" y2="${Y+6}" class="nl"/>`;
    if(v%every===0||v%size===0&&v<=g*size||v===total)s+=`<text x="${sx(v)}" y="${Y+34}" class="nt jt" text-anchor="middle">${v}</text>`}
  for(let i=0;i<g;i++){const a=sx(i*size),b=sx((i+1)*size),m=(a+b)/2;s+=`<path class="hop" d="M${a} ${Y-5} Q${m} ${Y-70} ${b} ${Y-5}"/><text x="${m}" y="${Y-46}" class="nt jt" text-anchor="middle">+${size}</text>`}
  for(let i=0;i<r;i++){const a=sx(g*size+i),b=sx(g*size+i+1),m=(a+b)/2;s+=`<path class="hop left" d="M${a} ${Y-5} Q${m} ${Y-30} ${b} ${Y-5}"/>`}
  s+=`<circle cx="${sx(0)}" cy="${Y}" r="7" class="st"/><circle cx="${sx(total)}" cy="${Y}" r="8" class="en"/>`;
  const lab=`Number line: ${g} jumps of ${size} from 0 to ${g*size}`+(r?`, then ${r} small hop${r>1?'s':''} to ${total}`:'');
  return`<svg viewBox="0 0 ${W} ${H}" class="vis" role="img" aria-label="${lab}">${s}</svg>`}

window.LabTools.rings=rings;window.LabTools.jumps=jumps;
})();
