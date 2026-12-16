/* Hands-on Lab tool: Balance scale.
   Two pans on a beam. Each pan holds number weights (a 1 is a small cube, bigger numbers are bigger blocks) and maybe
   a mystery box 🎁 with a hidden number inside. The heavier side goes down; when both sides are the same amount the
   beam sits level: that's what "=" means. The child puts weights on a side (tap ＋1, ＋2 … or drag one onto the pan)
   and takes them off again (tap a weight they added, or − Take one off). Weights that are part of the question stay put.
   Same parts as rings.js, blocks.js, line.js, bars.js and array.js: draw it, let the child move things (tap, drag,
   keyboard), check it, report its state, and do a "watch me" move.

   LabTools.scale(el, setup, api) -> tool
     setup: {left:[...], right:[...], box, edit, supply, max, hideCounts}
       left, right  the weights on each side to start with: numbers, or '?' for the mystery box
       box          the number hidden in the mystery box
       edit         which side the child can change: 'left', 'right' or 'both' (leave out: nothing to change)
       supply       the weights to add (default [1]);  max: the most weights on one side (default 20)
       hideAdded    once the tool is locked (the question after building), show the amount the child added as ?
       hideCounts   don't write the sums or whether it balances (the scale still tips): for "is it true?" questions
     api.nudge(text, el)  called right away when a move isn't allowed;  api.goal()  the current step's goal
   tool.check(goal) -> {ok, msg}   goal: {kind:'balance'}            both sides are the same amount
                                         {kind:'side', side, n}      side 0 (left) or 1 (right) adds up to n
                                         {kind:'all', goals:[...]}
   tool.auto(goal)  -> Promise     "watch me": adds or takes off weights slowly
   tool.highlight(kind) -> Promise  'added' (counts the weights the child added: 1, 2, 3 …) | 'counton' (counts on from
                                    the weights that were there: 9, 10, 11 …) | 'totals' (shows each side's total) | 'open' (opens the box)
   tool.lock(on), tool.state(), tool.focus(), tool.destroy() */
window.LabTools=window.LabTools||{};
(()=>{
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const NAME=['left side','right side'],Name=['Left side','Right side'];
const wSize=v=>Math.min(44+Math.max(0,v-1)*4,104);

function scale(el,setup,api={}){
  const ed=setup.edit,canEdit=[ed==='left'||ed==='both',ed==='right'||ed==='both'];
  const supply=setup.supply||[1],MAXW=setup.max||20,BOX=setup.box||0;
  const mk=(v,fixed)=>v==='?'?{v:BOX,box:true,fixed:true}:{v:+v,fixed};
  const S=[(setup.left||[]).map(v=>mk(v,true)),(setup.right||[]).map(v=>mk(v,true))];
  let locked=false,dead=false,marks=null,focusNext=null,drag=null,skipClick=false,note='',shown=0;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};
  const goal=()=>api.goal&&api.goal();
  const goals=()=>{const g=goal();return[].concat(g&&g.kind==='all'?g.goals:g||[])};
  const tot=s=>S[s].reduce((a,w)=>a+w.v,0);
  const added=s=>S[s].filter(w=>!w.fixed);
  const hasBox=s=>S[s].some(w=>w.box&&!(marks&&marks.open));
  const only=()=>canEdit[0]&&!canEdit[1]?0:canEdit[1]&&!canEdit[0]?1:-1;   /* the one side the child changes, or -1 */

  /* ---- drawing ---- */
  const veil=()=>setup.hideAdded&&locked&&!marks;
  function expr(s){const f=S[s].filter(w=>w.fixed).map(w=>w.box&&!(marks&&marks.open)?'?':w.v),a=added(s).reduce((x,w)=>x+w.v,0);
    const t=[...f,...(added(s).length?[`<u>${veil()?'?':a}</u>`]:[])];return t.length?t.join(' + '):'0'}
  function cap(){if(setup.hideCounts)return note;const L=tot(0),R=tot(1),bal=L===R;
    return`<span class="sc-ex">${expr(0)}</span> <b class="sc-rel ${bal?'eq':'ne'}">${bal?'=':'≠'}</b> <span class="sc-ex">${expr(1)}</span>
      <span class="sc-st">${bal?'Balanced!':`The ${NAME[L>R?0:1]} is heavier.`}</span>${note?`<br><span class="sc-note">${note}</span>`:''}`}
  function desc(s){const ws=S[s];if(!ws.length)return'nothing';
    const f=ws.map(w=>w.box&&!(marks&&marks.open)?'a mystery box':String(w.v));return f.join(', ')+(setup.hideCounts||hasBox(s)?'':`. Total ${tot(s)}`)}
  function aria(){const L=tot(0),R=tot(1);
    return`Balance scale. Left side: ${desc(0)}. Right side: ${desc(1)}. `+(L===R?'It balances: the beam is level.':`The ${NAME[L>R?0:1]} is lower, so it is heavier.`)}
  function weight(w,s,k){const lab=w.box&&!(marks&&marks.open)?'?':w.v,m=marks&&marks.num&&marks.num[s+','+k];
    const cls=`sc-w${w.v===1&&!w.box?' w1':''}${w.box?' box':''}${w.box&&marks&&marks.open?' open':''}${w.fixed?'':' mine'}`,st=w.box?'':` style="width:${wSize(w.v)}px"`;
    const inner=`<span>${lab}</span>${m!=null?`<b class="sc-m">${m}</b>`:''}`;
    if(!locked&&canEdit[s]&&!w.fixed)return`<button class="${cls}"${st} data-s="${s}" data-k="${k}" aria-label="${w.v} on the ${NAME[s]}. Take it off">${inner}</button>`;
    return`<span class="${cls}"${st} data-s="${s}" data-k="${k}">${inner}</span>`}
  /* where the beam and pans sit: deg tips it (the heavier side lower); the pans ride on the beam's ends, a quarter of the width from the middle */
  const degOf=()=>{const d=tot(0)-tot(1);return d?Math.sign(d)*Math.min(11,4+Math.abs(d)*.8):0};
  const pose=(deg,w)=>{const dy=(w||320)*.25*Math.sin(deg*Math.PI/180);return{beam:`rotate(${-deg}deg)`,l:`translateY(${dy}px)`,r:`translateY(${-dy}px)`}};
  function render(){if(dead)return;const L=tot(0),R=tot(1);
    /* each drawing starts where the beam was (shown), then moves; measuring before the new HTML is in keeps it from jumping back to level */
    const w=el.clientWidth,from=pose(shown,w);
    const pans=[0,1].map(s=>{const t=setup.hideCounts&&!(marks&&marks.totals)?'':hasBox(s)||veil()&&added(s).length?'?':tot(s);
      return`<div class="sc-side${canEdit[s]&&!locked?' sc-ed':''}" data-side="${s}" style="transform:${s?from.r:from.l}"><div class="sc-load">${S[s].map((w,k)=>weight(w,s,k)).join('')||'<span class="sc-empty">empty</span>'}</div>
        <div class="sc-plate"></div><div class="sc-post"></div>${t!==''?`<span class="sc-tot">${t}</span>`:''}</div>`}).join('');
    let ctl='';
    if(!locked)for(const s of [0,1])if(canEdit[s])ctl+=`<div class="sc-sup" role="group" aria-label="${Name[s]}: add or take off weights"><span class="sc-l">${Name[s]}:</span>
      ${supply.map(v=>`<button class="sc-b" data-add="${v}" data-s="${s}" aria-label="Put ${v} on the ${NAME[s]}"${S[s].length<MAXW?'':' disabled'}>＋${v}</button>`).join('')}
      <button class="sc-b sc-off" data-take="1" data-s="${s}"${added(s).length?'':' disabled'}>− Take one off</button></div>`;
    el.innerHTML=`<div class="sc${locked?' locked':''}"><div class="sc-cap" aria-live="polite">${cap()}</div>
      <div class="sc-stage" role="img" aria-label="${aria()}"><div class="sc-pans">${pans}</div>
        <div class="sc-beam" style="transform:${from.beam}"></div><svg class="sc-stand" viewBox="0 0 100 60" aria-hidden="true"><path d="M50 4 L82 58 H18Z"/><circle cx="50" cy="8" r="7"/></svg></div>
      ${ctl?`<div class="sc-ctl">${ctl}</div>`:''}</div>`;
    /* the stage holds buttons, so it can't be one picture: give it the group role when it has any */
    if(el.querySelector('.sc-stage button'))el.querySelector('.sc-stage').setAttribute('role','group');
    tilt(true);
    if(focusNext){const fs=[].concat(focusNext,'.sc-ctl button');focusNext=null;let t=null;for(const f of fs){t=el.querySelector(f+':not(:disabled)');if(t)break}
      (t||el.closest('.lp')?.querySelector('.lp-done'))?.focus({preventScroll:true})}}
  /* tip the beam: the heavier side goes down. The pans sit on the ends of the beam, a quarter of the width from the middle. */
  function tilt(fresh){const st=el.querySelector('.sc-stage');if(!st)return;const deg=degOf(),p=pose(deg,el.clientWidth);
    const go=()=>{const sides=st.querySelectorAll('.sc-side'),beam=st.querySelector('.sc-beam');if(!beam)return;beam.style.transform=p.beam;sides[0].style.transform=p.l;sides[1].style.transform=p.r};
    if(fresh&&shown!==deg&&!reduce())requestAnimationFrame(()=>{if(!dead&&st.isConnected)go()});else go();
    shown=deg}
  const changed=()=>{render();api.changed&&api.changed(state())};

  /* ---- moves ---- */
  function overMsg(s){const o=1-s;
    for(const g of goals()){
      if(g.kind==='balance'&&only()===s&&tot(s)>tot(o))return`Too much! Now the ${NAME[s]} is heavier: it went down. Take a weight off.`;
      if(g.kind==='side'&&g.side===s&&tot(s)>g.n)return`That’s more than ${g.n} on the ${NAME[s]}. Take a weight off.`}return''}
  function add(s,v,how){if(!canEdit[s])return;if(S[s].length>=MAXW){nudge('That’s plenty of weights on that side!',el.querySelector(`[data-side="${s}"]`));return}
    S[s].push({v,fixed:false});note='';focusNext=how==='key'?[`[data-add="${v}"][data-s="${s}"]`,`button[data-s="${s}"]`]:null;changed();
    const m=overMsg(s);if(m)nudge(m,el.querySelector(`[data-side="${s}"]`))}
  function take(s,k,how,sel){const w=S[s][k];if(!w||w.fixed)return;S[s].splice(k,1);note='';
    focusNext=how==='key'?[].concat(sel||[],`.sc-w.mine[data-s="${s}"]`,`[data-take][data-s="${s}"]`,`[data-add][data-s="${s}"]`):null;changed()}
  const lastMine=s=>{for(let k=S[s].length-1;k>=0;k--)if(!S[s][k].fixed)return k;return-1};

  /* the click that ends a drag is skipped (a key press never is) */
  el.addEventListener('click',e=>{if(dead)return;const how=e.detail===0?'key':'tap';if(skipClick&&how==='tap'){skipClick=false;return}if(locked)return;
    const b=e.target.closest('button');
    if(b&&el.contains(b)&&b.dataset.s!=null){const s=+b.dataset.s;
      if(b.dataset.add){add(s,+b.dataset.add,how);return}
      if(b.dataset.take){take(s,lastMine(s),how,`[data-take][data-s="${s}"]`);return}
      if(b.dataset.k!=null){take(s,+b.dataset.k,how);return}}
    const w=e.target.closest('.sc-w');
    if(w){const s=+w.dataset.s,x=S[s][+w.dataset.k];
      if(x&&x.box)nudge('That’s the mystery box. Work out what number is inside!',w);
      else if(only()>=0)nudge(`That weight is part of the question. Change the ${NAME[only()]}.`,w);return}
    const side=e.target.closest('.sc-side');
    if(side&&only()>=0&&+side.dataset.side!==only())nudge(`Put weights on the ${NAME[only()]}: use the buttons under the scale.`,side)});

  /* dragging a weight from the buttons onto a pan */
  const sideAt=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t||!el.contains(t))return null;const s=t.closest('.sc-side');return s?+s.dataset.side:null};
  el.addEventListener('pointerdown',e=>{if(dead||locked||e.button>0)return;const b=e.target.closest('[data-add]');if(!b||b.disabled)return;
    drag={s:+b.dataset.s,v:+b.dataset.add,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;
      drag.g=document.createElement('div');drag.g.className='sc-ghost';drag.g.innerHTML=`<span class="sc-w${drag.v===1?' w1':''}" style="width:${wSize(drag.v)}px"><span>${drag.v}</span></span>`;document.body.appendChild(drag.g)}
    e.preventDefault();drag.g.style.transform=`translate(${e.clientX-22}px,${e.clientY-22}px)`;
    const s=sideAt(e.clientX,e.clientY);el.querySelectorAll('.sc-over').forEach(x=>x.classList.remove('sc-over'));
    if(s!=null&&canEdit[s])el.querySelector(`[data-side="${s}"]`).classList.add('sc-over')};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;d.g.remove();
    el.querySelectorAll('.sc-over').forEach(x=>x.classList.remove('sc-over'));skipClick=true;setTimeout(()=>skipClick=false,60);
    const s=sideAt(e.clientX,e.clientY);if(s==null)return;
    if(!canEdit[s]){nudge(`Put weights on the ${NAME[only()>=0?only():d.s]}.`,el.querySelector(`[data-side="${s}"]`));return}add(s,d.v,'drag')};
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  /* turning a phone changes the width: tip the beam again to match */
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(!dead)tilt(false)}):null;if(ro)ro.observe(el);

  /* ---- checking what was built ---- */
  function check(g){
    if(g.kind==='all'){for(const x of g.goals){const r=check(x);if(!r.ok)return r}return{ok:true}}
    if(g.kind==='balance'){const L=tot(0),R=tot(1);if(L===R)return{ok:true};const s=only(),h=L>R?0:1;
      if(s<0)return{ok:false,msg:`The ${NAME[h]} is heavier. Make both sides the same amount.`};
      return{ok:false,msg:h===s?`The ${NAME[s]} is heavier now: it went down. Take a weight off.`:`The ${NAME[s]} is lighter: it’s up in the air. Put more weight on it.`}}
    if(g.kind==='side'){const t=tot(g.side);if(t===g.n)return{ok:true};
      return{ok:false,msg:t<g.n?`The ${NAME[g.side]} has ${t}. We need ${g.n}. Put more on.`:`The ${NAME[g.side]} has ${t}. That’s more than ${g.n}. Take a weight off.`}}
    return{ok:false,msg:''}}

  /* ---- "watch me": weights on and off, slowly ---- */
  async function auto(g){const was=locked;locked=true;note='';render();
    const step=async f=>{if(dead)return;f();render();await wait(450)};
    /* make side s add up to n: take off what's too much, then add the biggest weights that fit */
    const reach=async(s,n)=>{while(tot(s)>n&&lastMine(s)>=0&&!dead)await step(()=>S[s].splice(lastMine(s),1));
      let g=0;while(tot(s)<n&&S[s].length<MAXW&&g++<40&&!dead){const v=[...supply].sort((a,b)=>b-a).find(v=>v<=n-tot(s));if(!v)break;await step(()=>S[s].push({v,fixed:false}))}};
    const one=async g=>{if(dead||check(g).ok)return;
      if(g.kind==='all'){for(const x of g.goals)await one(x);return}
      if(g.kind==='side'){await reach(g.side,g.n);return}
      if(g.kind==='balance'){const s=only()>=0?only():tot(0)<tot(1)?0:1;await reach(s,tot(1-s))}};
    await one(g);await wait(400);locked=was;render();api.changed&&api.changed(state())}

  /* ---- counting on screen ---- */
  async function highlight(kind){const put=async(s,k,v,ms=560)=>{if(dead)return;marks.num[s+','+k]=v;render();await wait(ms)};
    if(kind==='added'||kind==='counton'){marks={num:{}};
      for(const s of [0,1]){if(!added(s).length)continue;let run=kind==='counton'?S[s].filter(w=>w.fixed).reduce((a,w)=>a+w.v,0):0;
        for(let k=0;k<S[s].length;k++)if(!S[s][k].fixed){run+=kind==='counton'?S[s][k].v:1;await put(s,k,run)}}
      /* the last count stays up for a moment, even with reduced motion */
      await new Promise(r=>setTimeout(r,1500))}
    /* the totals and the opened box are still pictures, so they stay up for a moment even with reduced motion */
    if(kind==='totals'){marks={num:{},totals:true};render();await new Promise(r=>setTimeout(r,2600))}
    if(kind==='open'){marks={num:{},open:true,totals:true};render();await new Promise(r=>setTimeout(r,2800))}
    marks=null;render()}

  const state=()=>({left:tot(0),right:tot(1),balanced:tot(0)===tot(1),added:[0,1].map(s=>added(s).reduce((a,w)=>a+w.v,0))});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},
    focus(){el.querySelector('.sc-ctl button:not(:disabled)')?.focus({preventScroll:true})},
    destroy(){dead=true;if(drag&&drag.g)drag.g.remove();drag=null;ro&&ro.disconnect();window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);el.innerHTML=''}};
}

Object.assign(window.LabTools,{scale});
})();
