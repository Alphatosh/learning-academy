/* Hands-on Lab tool: Base-ten blocks.
   A place-value mat with a Tens side (ten rods) and a Ones side (one cubes). A ten rod is 10 cubes stuck together.
   The child builds numbers, trades 10 ones for a ten (carrying) and breaks a ten into 10 ones (borrowing).
   Same parts as rings.js: draw it, let the child move things (tap, drag, keyboard), check it, report its state,
   and do a "watch me" move.

   LabTools.blocks(el, setup, api) -> tool
     setup: {mode, tens, ones, tray:[t,o], hideCounts}
       mode   'build'  a supply of rods and cubes to add; tap a block on the mat to put it back
              'add'    a tray holds the number being added; move it onto the mat, then trade
              'trade'  only trading: 10 ones -> 1 ten, or 1 ten -> 10 ones
              'take'   tap blocks on the mat to take them away; break a ten when there aren't enough ones
       tens, ones  what is on the mat at the start;  tray: the blocks waiting in the tray ('add')
       hideCounts  don't show "Tens: 3" (for "what number is this?" questions)
     api.nudge(text, el)  called right away when a move isn't allowed
   tool.check(goal) -> {ok, msg}   goal: {kind:'build', n} | {kind:'tidy'} | {kind:'shape', t, o} | {kind:'merge'} (tray empty)
                                         {kind:'add'} (tray empty and no more than 9 ones) | {kind:'take', t, o}
   tool.auto(goal)  -> Promise     "watch me": does one helpful step
   tool.highlight(kind) -> Promise  'tens' | 'ones' | 'value': counts on screen
   tool.lock(on), tool.state(), tool.focus(), tool.destroy()
   LabTools.colsum(a, b, op)      the same sum written in columns, with the carried 1 or the borrowed ten (an SVG string) */
window.LabTools=window.LabTools||{};
(()=>{
const ROD='<svg viewBox="0 0 22 152" aria-hidden="true" focusable="false">'+Array.from({length:10},(_,k)=>`<rect x="1" y="${1+k*15}" width="20" height="15" rx="2" class="cell"/>`).join('')+'</svg>';
const CUBE='<svg viewBox="0 0 26 26" aria-hidden="true" focusable="false"><rect x="1" y="1" width="24" height="24" rx="4" class="cell"/></svg>';
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const tW=n=>n===1?'1 ten':n+' tens',oW=n=>n===1?'1 one':n+' ones';
const MAXT=9,MAXO=19;

function blocks(el,setup,api={}){
  const mode=setup.mode||'build';
  const S={t:setup.tens||0,o:setup.ones||0,tray:setup.tray?{t:setup.tray[0],o:setup.tray[1]}:null,taken:{t:0,o:0}};
  let locked=false,dead=false,marks=null,fresh=null,focusNext=null,drag=null,skipClick=false;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};
  const value=()=>S.t*10+S.o;
  const trayFull=()=>!!(S.tray&&(S.tray.t||S.tray.o));
  const canUp=()=>!(mode==='add'&&trayFull()),canDown=()=>mode==='build'||mode==='trade'||mode==='take';

  /* one block as a button. where: mat | tray | taken; kind: t | o */
  function blk(where,kind,k){const n=marks&&marks[where+kind]&&marks[where+kind][k];
    const what=kind==='t'?'Ten rod':'One cube';
    const act=where==='tray'?'Move it to the mat':where==='taken'?'Put it back on the mat':mode==='build'?'Take it off the mat':mode==='take'?'Take it away':'';
    const inert=where==='mat'&&(mode==='add'||mode==='trade');
    return`<button class="bt-${kind}${fresh===where+kind&&k===0?' bt-new':''}"${inert?' tabindex="-1"':''} data-from="${where}" data-kind="${kind}" aria-label="${what}${where==='mat'?'':where==='tray'?' in the tray':' taken away'}.${act?' '+act:''}"${n!=null?` data-n="${n}"`:''}>${kind==='t'?ROD:CUBE}</button>`}
  const many=(where,kind,n)=>{let s='';for(let k=0;k<n;k++)s+=blk(where,kind,k);return s};
  function side(where,t,o,cls=''){return`<div class="bt-side bt-s-${where}${cls}">
      <div class="bt-col" data-to="${where}-t"><div class="bt-h">Tens${setup.hideCounts&&where==='mat'?'':`: <b>${t}</b>`}</div>
        <div class="bt-rods" role="group" aria-label="Tens: ${setup.hideCounts&&where==='mat'?'ten rods':tW(t)}">${many(where,'t',t)||'<span class="bt-empty">none</span>'}</div></div>
      <div class="bt-col${where==='mat'&&o>9?' bt-many':''}" data-to="${where}-o"><div class="bt-h">Ones${setup.hideCounts&&where==='mat'?'':`: <b>${o}</b>`}</div>
        <div class="bt-cubes" role="group" aria-label="Ones: ${setup.hideCounts&&where==='mat'?'one cubes':oW(o)}">${many(where,'o',o)||'<span class="bt-empty">none</span>'}</div>
        ${where==='mat'&&o>9&&canUp()&&mode!=='take'&&!locked?'<p class="bt-warn">10 or more ones: you can trade!</p>':''}</div></div>`}

  function render(){if(dead)return;
    const sup=mode==='build'&&!locked?`<div class="bt-supply" data-to="supply"><span class="bt-lbl">Get blocks:</span>
        <button class="bt-get" data-get="t" data-from="supply" data-kind="t"><span aria-hidden="true">${ROD}</span>＋ Ten</button>
        <button class="bt-get" data-get="o" data-from="supply" data-kind="o"><span aria-hidden="true">${CUBE}</span>＋ One</button></div>`:'';
    const tray=S.tray?`<div class="bt-box"><div class="bt-cap">Tray: <b>${S.tray.t||S.tray.o?`${tW(S.tray.t)} and ${oW(S.tray.o)}`:'empty'}</b></div>${S.tray.t||S.tray.o?side('tray',S.tray.t,S.tray.o):''}</div>`:'';
    const taken=mode==='take'?`<div class="bt-box bt-gone" data-to="taken"><div class="bt-cap">Taken away: <b>${tW(S.taken.t)} and ${oW(S.taken.o)}</b></div>${S.taken.t||S.taken.o?side('taken',S.taken.t,S.taken.o):''}</div>`:'';
    const needT=()=>{const g=api.goal&&api.goal();return mode!=='take'||!!(g&&g.kind==='take'&&g.t-S.taken.t>S.t)};
    const tr=locked?'':`${canUp()&&needT()?`<button class="bt-tr" data-trade="up"${S.o<10?' disabled':''}>Trade 10 ones → 1 ten</button>`:''}${canDown()&&mode!=='build'?`<button class="bt-tr" data-trade="down"${S.t<1?' disabled':''}>Break 1 ten → 10 ones</button>`:''}`;
    el.innerHTML=`<div class="bt${locked?' locked':''}">${sup}${tray}
      <div class="bt-mat"><div class="bt-cap" aria-live="polite">Mat${setup.hideCounts?'':`: <b>${tW(S.t)} and ${oW(S.o)}</b>`}</div>${side('mat',S.t,S.o)}</div>
      ${tr?`<div class="bt-trades">${tr}</div>`:''}${taken}</div>`;
    if(locked)el.querySelectorAll('button').forEach(b=>b.disabled=true);
    fresh=null;
    if(focusNext){const f=focusNext;focusNext=null;(el.querySelector(f)||firstBtn())?.focus({preventScroll:true})}}
  const firstBtn=()=>el.querySelector('.bt-s-tray button:not(:disabled)')||(mode==='trade'||mode==='add'?el.querySelector('.bt-tr:not(:disabled)'):null)||el.querySelector('.bt-get,.bt-mat button:not(:disabled),.bt-tr:not(:disabled)');

  const changed=()=>{render();api.changed&&api.changed(state())};
  function trade(dir,how){if(locked)return false;
    if(dir==='up'){if(!canUp())return false;if(S.o<10){nudge(`You need 10 ones to trade. There ${S.o===1?'is':'are'} only ${S.o}.`,el.querySelector('[data-to="mat-o"]'));return false}
      if(S.t>=MAXT){nudge('The tens side is full!');return false}S.o-=10;S.t++;fresh='matt'}
    else{if(!canDown())return false;const g=api.goal&&api.goal();
      if(mode==='take'&&g&&g.kind==='take'&&S.o>=g.o-S.taken.o&&g.o-S.taken.o>0){nudge('You have enough ones already! Take them away.',el.querySelector('[data-to="mat-o"]'));return false}
      if(S.t<1){nudge('There are no tens to break.',el.querySelector('[data-to="mat-t"]'));return false}
      if(S.o+10>MAXO+10){nudge('That’s plenty of ones!');return false}S.t--;S.o+=10;fresh='mato'}
    focusNext=how==='key'?`[data-trade="${dir}"]:not(:disabled)`:null;changed();return true}
  /* move one block. from: supply | tray | mat | taken;  to: mat | supply | taken */
  function move(from,kind,to,how){if(locked)return false;
    if(from==='supply'&&to==='mat'){if(kind==='t'&&S.t>=MAXT){nudge('That’s 9 tens, the most that fit. Take some away if you have too many.');return false}
      if(kind==='o'&&S.o>=MAXO){nudge('That’s lots of ones! Trade 10 of them for a ten.');return false}S[kind]++;fresh='mat'+kind}
    else if(from==='tray'&&to==='mat'){if(!S.tray[kind])return false;if(kind==='t'&&S.t>=MAXT){nudge('The tens side is full!');return false}S.tray[kind]--;S[kind]++;fresh='mat'+kind}
    else if(from==='mat'&&to==='supply'&&mode==='build'){if(!S[kind])return false;S[kind]--}
    else if(from==='mat'&&to==='taken'&&mode==='take'){if(!S[kind])return false;const g=api.goal&&api.goal();
      if(g&&g.kind==='take'&&S.taken[kind]>=g[kind]){nudge(kind==='t'?`You only need to take away ${tW(g.t)}.`:`You only need to take away ${oW(g.o)}.`,el.querySelector('.bt-gone'));return false}
      S[kind]--;S.taken[kind]++;
      if(g&&g.kind==='take'&&kind==='o'&&!S.o&&S.taken.o<g.o)setTimeout(()=>nudge(`No ones left, but you need to take away ${g.o-S.taken.o} more. Break a ten into 10 ones!`),0)}
    else if(from==='taken'&&to==='mat'){if(!S.taken[kind])return false;S.taken[kind]--;S[kind]++}
    else if(from==='mat'&&to==='mat')return false;
    else{if(from==='mat'&&mode==='add')nudge('These blocks are on the mat already. Move the tray blocks, or trade 10 ones for a ten.');
      else if(from==='mat'&&mode==='trade')nudge('Use the trade buttons below the mat. You can also drag 1 cube onto the Tens side, or a rod onto the Ones side.');return false}
    focusNext=how==='key'?(from==='supply'?`[data-get="${kind}"]`:`[data-from="${from}"][data-kind="${kind}"]`):null;
    changed();return true}
  const tapTo=from=>from==='supply'||from==='tray'||from==='taken'?'mat':mode==='build'?'supply':mode==='take'?'taken':'none';

  /* tap and keyboard */
  el.addEventListener('click',e=>{if(skipClick){skipClick=false;return}if(locked)return;const how=e.detail===0?'key':'tap';
    const tr=e.target.closest('[data-trade]');if(tr){trade(tr.dataset.trade,how);return}
    const b=e.target.closest('[data-from]');if(b){const f=b.dataset.from;move(f,b.dataset.kind,tapTo(f),how)}});

  /* dragging (mouse, pen and touch). Drop a cube on the Tens side to trade, a rod on the Ones side to break it. */
  const dropAt=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t||!el.contains(t))return null;const d=t.closest('[data-to]');return d?d.dataset.to:null};
  el.addEventListener('pointerdown',e=>{if(locked||e.button>0)return;const b=e.target.closest('[data-from]');if(!b)return;
    drag={b,from:b.dataset.from,kind:b.dataset.kind,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;
      drag.g=document.createElement('div');drag.g.className='bt-ghost bt-ghost-'+drag.kind;drag.g.innerHTML=drag.kind==='t'?ROD:CUBE;document.body.appendChild(drag.g);drag.b.classList.add('bt-lift')}
    e.preventDefault();drag.g.style.transform=`translate(${e.clientX-14}px,${e.clientY-(drag.kind==='t'?40:14)}px)`;
    const edge=56;if(e.clientY>innerHeight-edge)scrollBy(0,14);else if(e.clientY<edge)scrollBy(0,-14);
    const to=dropAt(e.clientX,e.clientY);el.querySelectorAll('.bt-over').forEach(x=>x.classList.remove('bt-over'));
    if(to)el.querySelector(`[data-to="${to}"]`)?.classList.add('bt-over')};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;
    d.g.remove();d.b.classList.remove('bt-lift');el.querySelectorAll('.bt-over').forEach(x=>x.classList.remove('bt-over'));skipClick=true;setTimeout(()=>skipClick=false,60);
    const to=dropAt(e.clientX,e.clientY);if(!to)return;const [zone,col]=to.split('-');
    if(d.from==='mat'&&zone==='mat'){if(d.kind==='o'&&col==='t')trade('up','drag');else if(d.kind==='t'&&col==='o')trade('down','drag');return}
    if(zone==='mat')move(d.from,d.kind,'mat','drag');else if(zone==='supply'||zone==='taken')move(d.from,d.kind,zone,'drag')};
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);

  /* checking what was built */
  function check(g){
    if(g.kind==='build'){const T=Math.floor(g.n/10),O=g.n%10;
      if(value()===g.n&&S.o<=9)return{ok:true};
      if(S.o>9)return{ok:false,msg:value()===g.n?`That’s ${g.n}! But there are ${S.o} ones. Trade 10 ones for a ten.`:`There are ${S.o} ones. Trade 10 ones for a ten first.`};
      if(S.t!==T)return{ok:false,msg:`You have ${tW(S.t)}. ${g.n} needs ${tW(T)}.`};
      return{ok:false,msg:`You have ${oW(S.o)}. ${g.n} needs ${oW(O)}.`}}
    if(g.kind==='tidy')return S.o<=9?{ok:true}:{ok:false,msg:`There are ${S.o} ones. Trade 10 of them for a ten.`};
    if(g.kind==='shape'){if(S.t===g.t&&S.o===g.o)return{ok:true};
      return{ok:false,msg:S.t>g.t?`There ${S.t===1?'is':'are'} still ${tW(S.t)}. Break a ten into 10 ones.`:S.t<g.t?`Now there ${S.t===1?'is':'are'} only ${tW(S.t)}. Trade 10 ones back for a ten.`:'Not quite.'}}
    if(g.kind==='merge')return S.tray&&(S.tray.t||S.tray.o)?{ok:false,msg:'There are still blocks in the tray. Move them all onto the mat.'}:{ok:true};
    if(g.kind==='add'){if(S.tray&&(S.tray.t||S.tray.o))return{ok:false,msg:'There are still blocks in the tray. Move them all onto the mat.'};
      return S.o<=9?{ok:true}:{ok:false,msg:`There are ${S.o} ones. That’s 10 or more, so trade 10 ones for a ten.`}}
    if(g.kind==='take'){const nt=g.t-S.taken.t,no=g.o-S.taken.o;
      if(!nt&&!no)return{ok:true};
      if(no>0&&S.o<no)return{ok:false,msg:`You need to take away ${oW(no)} more, but there ${S.o===1?'is':'are'} only ${S.o}. Break a ten into 10 ones!`};
      if(no>0)return{ok:false,msg:`Take away ${oW(no)} more.`};
      if(nt>S.t)return{ok:false,msg:`You need to take away ${tW(nt)} more, but there ${S.t===1?'is':'are'} only ${S.t}. Trade 10 ones back into a ten.`};
      return{ok:false,msg:`Take away ${tW(nt)} more.`}}
    return{ok:false,msg:''}}

  /* "watch me": one helpful step, shown slowly */
  async function auto(g){const was=locked;const go=async f=>{if(dead)return;locked=false;f();locked=true;render();await wait(380)};
    locked=true;render();
    if(g.kind==='build'){const T=Math.floor(g.n/10),O=g.n%10;
      if(S.o>9)await go(()=>{S.o-=10;S.t++;fresh='matt'});
      if(S.t!==T){while(S.t!==T&&!dead)await go(()=>{S.t+=S.t<T?1:-1})}
      else while(S.o!==O&&!dead)await go(()=>{S.o+=S.o<O?1:-1})}
    else if(g.kind==='tidy'||g.kind==='add'||g.kind==='merge'){
      if(S.tray&&(S.tray.t||S.tray.o)){while(S.tray.t&&!dead)await go(()=>{S.tray.t--;S.t++});while(S.tray.o&&!dead)await go(()=>{S.tray.o--;S.o++})}
      else while(S.o>9&&!dead)await go(()=>{S.o-=10;S.t++;fresh='matt'})}
    else if(g.kind==='shape'){if(S.t>g.t)await go(()=>{S.t--;S.o+=10;fresh='mato'});else if(S.t<g.t&&S.o>=10)await go(()=>{S.o-=10;S.t++;fresh='matt'})}
    else if(g.kind==='take'){const no=g.o-S.taken.o,nt=g.t-S.taken.t;
      if(nt>S.t&&S.o>=10+Math.max(0,no))await go(()=>{S.o-=10;S.t++;fresh='matt'});
      else if(no>S.o&&S.t>0)await go(()=>{S.t--;S.o+=10;fresh='mato'});
      else if(no>0)while(S.taken.o<g.o&&S.o&&!dead)await go(()=>{S.o--;S.taken.o++});
      else while(S.taken.t<g.t&&S.t&&!dead)await go(()=>{S.t--;S.taken.t++})}
    locked=was;render();api.changed&&api.changed(state())}

  /* counting out loud on screen: tens by 10s, ones by 1s, or the whole number */
  async function highlight(kind){marks={matt:{},mato:{}};
    if(kind==='tens'||kind==='value')for(let k=0;k<S.t;k++){marks.matt[k]=(k+1)*10;render();await wait(650)}
    if(kind==='ones'||kind==='value')for(let k=0;k<S.o;k++){marks.mato[k]=kind==='value'?S.t*10+k+1:k+1;render();await wait(500)}
    await wait(900);marks=null;render()}

  const state=()=>({tens:S.t,ones:S.o,value:value(),tray:S.tray?[S.tray.t,S.tray.o]:null,taken:[S.taken.t,S.taken.o]});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},focus(){firstBtn()?.focus({preventScroll:true})},
    destroy(){dead=true;window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);el.innerHTML=''}};
}

/* The same sum written in columns. '+': the carried ten is a small 1 over the tens. '−': the tens digit is crossed out,
   one less is written above it, and the ones get a small 1 in front (one ten broken into 10 ones). */
function colsum(a,b,op){const plus=op==='+',r=plus?a+b:a-b,aT=Math.floor(a/10),aO=a%10,bT=Math.floor(b/10),bO=b%10;
  const carry=plus&&aO+bO>9,borrow=!plus&&aO<bO,W=300,H=250,xT=150,xO=210,y1=110,y2=165,y3=228,xH=r>99?90:null;
  let s=`<text x="${xT}" y="30" class="nt ch" text-anchor="middle">tens</text><text x="${xO}" y="30" class="nt ch" text-anchor="middle">ones</text>`;
  s+=`<text x="${xT}" y="${y1}" class="nt cd${borrow?' cx':''}" text-anchor="middle">${aT||''}</text><text x="${xO}" y="${y1}" class="nt cd" text-anchor="middle">${aO}</text>`;
  if(borrow)s+=`<line x1="${xT-16}" y1="${y1+4}" x2="${xT+16}" y2="${y1-38}" class="cs"/><text x="${xT}" y="${y1-46}" class="nt cb" text-anchor="middle">${aT-1}</text><text x="${xO-28}" y="${y1-30}" class="nt cb" text-anchor="middle">1</text>`;
  if(carry)s+=`<text x="${xT}" y="${y1-46}" class="nt cb" text-anchor="middle">1</text>`;
  s+=`<text x="70" y="${y2}" class="nt cd" text-anchor="middle">${plus?'+':'−'}</text><text x="${xT}" y="${y2}" class="nt cd" text-anchor="middle">${bT||''}</text><text x="${xO}" y="${y2}" class="nt cd" text-anchor="middle">${bO}</text>`;
  s+=`<line x1="50" y1="${y2+18}" x2="250" y2="${y2+18}" class="nl"/>`;
  if(xH)s+=`<text x="${xH}" y="${y3}" class="nt cd cr" text-anchor="middle">${Math.floor(r/100)}</text>`;
  s+=`<text x="${xT}" y="${y3}" class="nt cd cr" text-anchor="middle">${r>9?Math.floor(r/10)%10:''}</text><text x="${xO}" y="${y3}" class="nt cd cr" text-anchor="middle">${r%10}</text>`;
  const lab=plus?`${a} plus ${b} written in columns.${carry?` The ones make ${aO+bO}, so 1 ten is carried to the tens.`:''} The answer is ${r}.`
    :`${a} minus ${b} written in columns.${borrow?` There aren’t enough ones, so 1 ten is broken into 10 ones: ${aT} tens becomes ${aT-1}, and ${aO} ones becomes ${aO+10}.`:''} The answer is ${r}.`;
  return`<svg viewBox="0 0 ${W} ${H}" class="vis colsum" role="img" aria-label="${lab}">${s}</svg>`}

window.LabTools.blocks=blocks;window.LabTools.colsum=colsum;
})();
