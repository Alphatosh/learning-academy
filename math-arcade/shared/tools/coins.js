/* Hands-on Lab tool: Canadian coins on a counter tray.
   Five coins, drawn as simple original pictures (not copies of real coins): the nickel 5¢, the dime 10¢ (the smallest
   coin, but worth more than a nickel), the quarter 25¢, the loonie $1 (gold, with 11 sides) and the toonie $2 (silver
   outside, gold inside). Canada stopped making 1¢ coins, so every amount here is a multiple of 5¢.
   The child puts coins on the tray (tap a coin in the purse, or drag it onto the tray), takes them off again (tap a coin
   on the tray, or drag it off), and trades coins for others worth the same (2 nickels → 1 dime, 4 quarters → 1 loonie),
   like trading 10 ones for a ten with the base-ten blocks. The tray shows its total.
   Same parts as rings.js, blocks.js, line.js, bars.js, array.js and scale.js: draw it, let the child move things (tap,
   drag, keyboard), check it, report its state, and do a "watch me" move.

   LabTools.coins(el, setup, api) -> tool
     setup: {tray, purse, fixed, trade, hideTotal, names, blank, price, paid, ways}
       tray       the coins on the tray to start with, as values: [25, 10, 10, 5]
       purse      the coins the child can add, as values: [5, 10, 25] (leave out: none)
       fixed      the starting coins can't be taken off (they can still be traded)
       trade      trade buttons: true for every trade up (2 nickels → 1 dime …), or a list of ids from TRADES
       hideTotal  don't show the total (for "how much money?" questions)
       names      write each coin's name under it;  blank: coins show no value (to know them by size and colour)
       price      a price tag (cents);  paid: what was paid (cents): the tray then holds the change, counted up from the price
       ways       instead of a tray, rows of coins labelled Way A, Way B … (for "which way uses the fewest coins?")
     api.nudge(text, el)  called right away when a move isn't allowed;  api.goal()  the current step's goal
   tool.check(goal) -> {ok, msg}   goal: {kind:'amount', n, not:[[coins]…]}   the tray holds n cents (and isn't one of the ways in not)
                                         {kind:'fewest', n}                   n cents with the fewest coins the purse allows
                                         {kind:'shape', c:{value: count}}     exactly that many of each of those coins (trading)
   tool.auto(goal)  -> Promise     "watch me": puts coins on, takes them off or trades, slowly, until the goal is met
   tool.highlight(kind) -> Promise  'count' (biggest coin first, then count on: 25¢, 35¢, 45¢) | 'countup' (from the price,
                                    smallest coin first: $1.40, $1.50, $1.75, $2) | 'names'
   tool.lock(on), tool.state(), tool.focus(), tool.destroy()
   LabTools.coinMath   money(), coinName(), describe(), fewest(), value() and the coin and trade tables, for lessons and tests
   LabTools.coinRow(values, labels, aria)  a row of coins with a word under each (an SVG string) */
window.LabTools=window.LabTools||{};
(()=>{
const VAL=[200,100,25,10,5];
const NAME={5:'nickel',10:'dime',25:'quarter',100:'loonie',200:'toonie'};
const SIZE={5:58,10:48,25:66,100:68,200:74};
const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const MAXC=20;

/* ---------- money words ---------- */
/* 35 -> "35¢", 100 -> "$1", 235 -> "$2.35" */
function money(c){if(c<100)return c+'¢';const d=Math.floor(c/100),r=c%100;return r?`$${d}.${String(r).padStart(2,'0')}`:`$${d}`}
const coinName=(v,n=1)=>n===1?NAME[v]:NAME[v]+'s';
const cw=(v,n)=>`${n} ${coinName(v,n)}`;
const value=list=>list.reduce((a,v)=>a+v,0);
function countsOf(list){const c={};for(const v of VAL)c[v]=0;for(const v of list)c[v]++;return c}
/* "2 quarters and 1 dime", biggest coin first */
function describe(list){const c=countsOf(list),p=VAL.filter(v=>c[v]).map(v=>cw(v,c[v]));
  return p.length<2?p[0]||'no coins':p.slice(0,-1).join(', ')+' and '+p[p.length-1]}
/* the fewest coins that make n cents from these coins (worked out exactly, biggest coins first), or null */
function fewest(n,kinds=VAL){if(n<0||n%5)return null;const ks=[...kinds].sort((a,b)=>b-a),m=n/5,best=[0],from=[0];
  for(let k=1;k<=m;k++){best[k]=Infinity;for(const v of ks){const j=k-v/5;if(j>=0&&best[j]+1<best[k]){best[k]=best[j]+1;from[k]=v}}}
  if(best[m]===Infinity)return null;const out=[];for(let k=m;k>0;k-=from[k]/5)out.push(from[k]);return out.sort((a,b)=>b-a)}
/* "start with the biggest coin that fits": the same as fewest() for Canadian coins (tests/coinkeys.js checks it) */
function greedy(n,kinds=VAL){const out=[];let left=n;for(const v of [...kinds].sort((a,b)=>b-a))while(left>=v){out.push(v);left-=v}return left?null:out}
/* trades: give `give` coins of one kind, get `get` coins worth the same */
const TRADES={
  nd:{give:[5,2],get:[10,1]},nq:{give:[5,5],get:[25,1]},qL:{give:[25,4],get:[100,1]},dL:{give:[10,10],get:[100,1]},LT:{give:[100,2],get:[200,1]},
  dn:{give:[10,1],get:[5,2]},qn:{give:[25,1],get:[5,5]},Lq:{give:[100,1],get:[25,4]},TL:{give:[200,1],get:[100,2]}};
const UP=['nd','nq','qL','dL','LT'];
const tradeWords=id=>{const t=TRADES[id],up=t.give[1]>t.get[1];return`${up?'Trade':'Break'} ${cw(...t.give)} → ${cw(...t.get)}`};
const payName=c=>c===100?'a loonie ($1)':c===200?'a toonie ($2)':c===500?'a $5 bill':money(c);
const same=(a,b)=>{const x=countsOf(a),y=countsOf(b);return VAL.every(v=>x[v]===y[v])};

/* ---------- the pictures ---------- */
const TXT=(t,y,s)=>`<text x="50" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" font-family="'Baloo 2',Nunito,sans-serif" fill="#2b2f36">${t}</text>`;
const reeds=(r,c)=>`<circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="2 3"/>`;
const gon=(n,r)=>Array.from({length:n},(_,k)=>{const a=-Math.PI/2+k*2*Math.PI/n;return`${(50+r*Math.cos(a)).toFixed(1)},${(50+r*Math.sin(a)).toFixed(1)}`}).join(' ');
function face(v,blank){const lab=blank?'':v<100?TXT(v+'¢',v===5?60:59,v===10?34:30):'';
  switch(v){
    case 5:return`<circle cx="50" cy="50" r="48" fill="#cfd4db" stroke="#858c97" stroke-width="3"/><circle cx="50" cy="50" r="38" fill="none" stroke="#a6adb8" stroke-width="2.5"/>
      <path d="M30 70 q10 -7 20 0 t20 0" fill="none" stroke="#a6adb8" stroke-width="3" stroke-linecap="round"/>${lab}`;
    case 10:return`<circle cx="50" cy="50" r="48" fill="#dfe2e7" stroke="#858c97" stroke-width="3"/>${reeds(44,'#a6adb8')}${lab}`;
    case 25:return`<circle cx="50" cy="50" r="48" fill="#d9dde3" stroke="#858c97" stroke-width="3"/>${reeds(44,'#a6adb8')}<circle cx="50" cy="50" r="34" fill="none" stroke="#a6adb8" stroke-width="2.5"/>
      <path d="M50 18 l3 6 l-3 -2 l-3 2z M50 82 l3 -6 l-3 2 l-3 -2z" fill="#a6adb8"/>${lab}`;
    case 100:return`<polygon points="${gon(11,48)}" fill="#e8b830" stroke="#9c7210" stroke-width="3" stroke-linejoin="round"/><polygon points="${gon(11,38)}" fill="none" stroke="#c4951c" stroke-width="2.5"/>
      ${blank?'<circle cx="50" cy="50" r="7" fill="#c4951c"/>':TXT('$1',62,36)}`;
    case 200:return`<circle cx="50" cy="50" r="48" fill="#d3d7de" stroke="#858c97" stroke-width="3"/><circle cx="50" cy="50" r="30" fill="#e8b830" stroke="#9c7210" stroke-width="2.5"/>
      ${blank?'<circle cx="50" cy="50" r="7" fill="#c4951c"/>':TXT('$2',61,30)}`}
  return''}
const svg=(v,blank,cls='')=>`<svg viewBox="0 0 100 100" class="cn-svg${cls}" aria-hidden="true" focusable="false">${face(v,blank)}</svg>`;

/* a row of coins with a word under each, as one picture: coinRow([25,10,5],['25¢','35¢','40¢'],'Count on: …') */
function coinRow(vals,labels=[],aria=''){const gap=10,ws=vals.map(v=>SIZE[v]),W=ws.reduce((a,w)=>a+w+gap,gap),H=Math.max(...ws,48)+(labels.length?40:12);
  let x=gap,g='';vals.forEach((v,k)=>{const w=ws[k],y=(H-(labels.length?40:12)-w)/2+6;
    g+=`<g transform="translate(${x} ${y}) scale(${w/100})">${face(v)}</g>`;
    if(labels[k]!=null)g+=`<text x="${x+w/2}" y="${H-10}" class="nt" text-anchor="middle" style="font-size:22px">${labels[k]}</text>`;x+=w+gap});
  return`<svg viewBox="0 0 ${W} ${H}" class="vis cn-row" style="max-width:${Math.min(W*1.15,640)}px" role="img" aria-label="${aria||describe(vals)}">${g}</svg>`}

/* ---------- the tool ---------- */
function coins(el,setup,api={}){
  const purse=setup.purse||[],trades=setup.trade===true?UP:(setup.trade||[]),ways=setup.ways||null;
  const price=setup.price,paid=setup.paid;
  let uid=0;const mk=(v,fixed)=>({v,fixed,id:++uid});
  const S={c:(setup.tray||[]).map(v=>mk(v,!!setup.fixed))};
  let locked=false,dead=false,marks=null,order=null,names=!!setup.names,fresh=null,focusNext=null,drag=null,skipClick=false;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};
  const goal=()=>api.goal&&api.goal();
  const vals=()=>S.c.map(x=>x.v);
  const total=()=>value(vals());
  const count=v=>S.c.filter(x=>x.v===v).length;
  const q=s=>el.querySelector?el.querySelector(s):null;

  /* ---- drawing ---- */
  function coinEl(x,k,canTake){const m=marks&&marks[x.id],lab=`${NAME[x.v][0].toUpperCase()+NAME[x.v].slice(1)}, ${money(x.v)}`;
    const inner=`${svg(x.v,setup.blank)}${m!=null?`<b class="cn-m">${m}</b>`:''}`,cls=`cn-c cn-${x.v}${fresh===x.id?' cn-new':''}`;
    const c=canTake?`<button class="${cls}" data-k="${k}" aria-label="${lab}. Take it off the tray">${inner}</button>`:`<span class="${cls}">${inner}</span>`;
    return names?`<span class="cn-slot">${c}<span class="cn-nm">${NAME[x.v]}</span></span>`:c}
  function cap(){const t=total();
    if(paid!=null){if(setup.hideTotal)return S.c.length?`Change on the tray`:`How much change?`;
      return`Change: <b>${money(t)}</b> <span class="cn-up">Counting up: ${money(price)} + ${money(t)} = <b>${money(price+t)}</b>${price+t===paid?' ✓':''}</span>`}
    return setup.hideTotal?'Counter tray':`Counter tray: <b>${money(t)}</b>`}
  function aria(){const t=total();return`Counter tray: ${S.c.length?describe(vals()):'empty'}.${setup.hideTotal?'':` Total ${money(t)}.`}`}
  function render(){if(dead)return;
    const shop=price!=null||paid!=null?`<div class="cn-shop">${price!=null?`<span class="cn-tag"><span aria-hidden="true">🏷️</span> Price: <b>${money(price)}</b></span>`:''}${paid!=null?`<span class="cn-tag cn-paid">You paid: <b>${payName(paid)}</b></span>`:''}</div>`:'';
    let body='';
    if(ways)body=`<div class="cn-ways">${ways.map((w,k)=>`<div class="cn-way" role="img" aria-label="Way ${'ABCD'[k]}: ${describe(w)}, ${money(value(w))}"><b class="cn-wl">Way ${'ABCD'[k]}</b><span class="cn-wc">${w.map(v=>`<span class="cn-c cn-${v}">${svg(v)}</span>`).join('')}</span></div>`).join('')}</div>`;
    else{const canTake=!locked;const list=order?order.map(k=>[S.c[k],k]):S.c.map((x,k)=>[x,k]);
      const items=list.map(([x,k])=>coinEl(x,k,canTake&&!order&&!x.fixed)).join('');
      body=`<div class="cn-cap" aria-live="polite">${cap()}</div>
        <div class="cn-tray" data-zone="tray" role="${items.includes('<button')?'group':'img'}" aria-label="${aria()}">${items||'<span class="cn-empty">The tray is empty</span>'}</div>`}
    const pur=!locked&&purse.length?`<div class="cn-purse" data-zone="purse"><span class="cn-l">Your coins:</span>${purse.map(v=>`<button class="cn-get" data-add="${v}" aria-label="Put a ${NAME[v]}, ${money(v)}, on the tray"${S.c.length<MAXC?'':' disabled'}>${svg(v,false,' cn-sm')}<span>＋ ${money(v)}</span></button>`).join('')}</div>`:'';
    const tr=!locked&&trades.length?`<div class="cn-trades">${trades.map(id=>`<button class="cn-tr" data-trade="${id}"${count(TRADES[id].give[0])>=TRADES[id].give[1]?'':' disabled'}>${tradeWords(id)}</button>`).join('')}</div>`:'';
    el.innerHTML=`<div class="cn${locked?' locked':''}">${shop}${body}${pur}${tr}</div>`;
    fresh=null;
    if(focusNext){const f=focusNext;focusNext=null;(q(f+':not(:disabled)')||q('.cn-get:not(:disabled)')||q('.cn-tr:not(:disabled)'))?.focus?.({preventScroll:true})}}
  const changed=()=>{render();api.changed&&api.changed(state())};

  /* ---- moves ---- */
  function overMsg(){const g=goal();if(!g||(g.kind!=='amount'&&g.kind!=='fewest'))return'';const t=total();if(t<=g.n)return'';
    return paid!=null?`That’s past ${money(paid)}: ${money(price)} + ${money(t)} = ${money(price+t)}. Tap a coin on the tray to take it off.`
      :`Too much! The tray has ${money(t)}. We need ${money(g.n)}. Tap a coin on the tray to take it off.`}
  function add(v,how){if(locked||!purse.includes(v))return false;if(S.c.length>=MAXC){nudge('The tray is full! Take some coins off, or trade for bigger coins.',q('.cn-tray'));return false}
    const x=mk(v,false);S.c.push(x);fresh=x.id;focusNext=how==='key'?`[data-add="${v}"]`:null;changed();const m=overMsg();if(m)nudge(m,q('.cn-tray'));return true}
  function take(k,how){if(locked)return false;const x=S.c[k];if(!x)return false;
    if(x.fixed){nudge(trades.length?'These coins are part of the question. Use the trade buttons to swap them.':'These coins are part of the question.',q('.cn-tray'));return false}
    S.c.splice(k,1);focusNext=how==='key'?'.cn-tray button':null;changed();return true}
  /* a trade takes coins of one kind off and puts the coins they're worth where the first one was */
  function trade(id,how){if(locked)return false;const t=TRADES[id];if(!t)return false;const [gv,gn]=t.give,[nv,nn]=t.get;
    if(count(gv)<gn){nudge(`You need ${cw(gv,gn)} to trade. The tray has ${count(gv)===0?'none':count(gv)}.`,q('.cn-tray'));return false}
    if(S.c.length-gn+nn>MAXC){nudge('That’s too many coins for the tray!');return false}
    const idx=[];for(let k=S.c.length-1;k>=0&&idx.length<gn;k--)if(S.c[k].v===gv)idx.push(k);
    const at=Math.min(...idx),fixed=idx.every(k=>S.c[k].fixed);for(const k of idx)S.c.splice(k,1);
    const put=Array.from({length:nn},()=>mk(nv,fixed));S.c.splice(Math.min(at,S.c.length),0,...put);fresh=put[0].id;
    focusNext=how==='key'?`[data-trade="${id}"]`:null;changed();return true}

  el.addEventListener('click',e=>{if(dead)return;const how=e.detail===0?'key':'tap';if(skipClick&&how==='tap'){skipClick=false;return}if(locked)return;
    const b=e.target.closest('button');
    /* a coin that's part of the question isn't a button: say how to change it */
    if(!b){if(e.target.closest('.cn-tray .cn-c'))nudge(trades.length?'These coins are part of the question. Use the trade buttons to swap them.':'These coins are part of the question.',q('.cn-tray'));return}
    if(!el.contains(b))return;
    if(b.dataset.add){add(+b.dataset.add,how);return}
    if(b.dataset.trade){trade(b.dataset.trade,how);return}
    if(b.dataset.k!=null)take(+b.dataset.k,how)});

  /* dragging (mouse, pen and touch): a purse coin onto the tray puts it on; a tray coin off the tray takes it off */
  const zoneAt=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t||!el.contains(t))return'out';const z=t.closest('[data-zone]');return z?z.dataset.zone:'out'};
  el.addEventListener('pointerdown',e=>{if(dead||locked||e.button>0)return;const b=e.target.closest('[data-add],.cn-tray [data-k]');if(!b||b.disabled)return;
    drag={add:b.dataset.add?+b.dataset.add:null,k:b.dataset.k!=null?+b.dataset.k:null,b,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;const v=drag.add||S.c[drag.k]?.v;if(!v){drag=null;return}
      drag.v=v;drag.g=document.createElement('div');drag.g.className='cn-ghost';drag.g.innerHTML=`<span class="cn-c cn-${v}">${svg(v,setup.blank)}</span>`;document.body.appendChild(drag.g);drag.b.classList.add('cn-lift')}
    e.preventDefault();drag.g.style.transform=`translate(${e.clientX-SIZE[drag.v]/2}px,${e.clientY-SIZE[drag.v]/2}px)`;
    const edge=56;if(e.clientY>innerHeight-edge)scrollBy(0,14);else if(e.clientY<edge)scrollBy(0,-14);
    const z=zoneAt(e.clientX,e.clientY);el.querySelectorAll('.cn-over').forEach(x=>x.classList.remove('cn-over'));
    if(z==='tray'&&drag.add)q('.cn-tray')?.classList.add('cn-over')};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;
    d.g.remove();d.b.classList.remove('cn-lift');el.querySelectorAll('.cn-over').forEach(x=>x.classList.remove('cn-over'));skipClick=true;setTimeout(()=>skipClick=false,60);
    const z=zoneAt(e.clientX,e.clientY);if(d.add&&z==='tray')add(d.add,'drag');else if(d.k!=null&&z!=='tray')take(d.k,'drag')};
  if(typeof window.addEventListener==='function'){window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp)}

  /* ---- checking what was built ---- */
  function short(g){const t=total();
    if(paid!=null)return t<g.n?`${money(price)} + ${money(t)} = ${money(price+t)}. Keep counting up to ${money(paid)}.`
      :`${money(price)} + ${money(t)} = ${money(price+t)}. That’s past ${money(paid)}. Take a coin off.`;
    return t<g.n?`The tray has ${money(t)}. We need ${money(g.n)}. Put on more coins.`:`The tray has ${money(t)}. We need ${money(g.n)}. That’s too much, so take a coin off.`}
  const kinds=()=>purse.length?purse:VAL;
  function check(g){const t=total();
    if(g.kind==='amount'){if(t!==g.n)return{ok:false,msg:short(g)};
      if(g.not&&g.not.some(w=>same(w,vals())))return{ok:false,msg:`That’s ${money(g.n)}, but it’s the same way as Pip’s. Try different coins!`};return{ok:true}}
    if(g.kind==='fewest'){if(t!==g.n)return{ok:false,msg:short(g)};const f=fewest(g.n,kinds());
      if(f&&S.c.length>f.length)return{ok:false,msg:`That’s ${money(g.n)} with ${S.c.length} coins. You can do it with fewer! ${trades.length?'Try a trade, or s':'S'}tart with the biggest coin that fits.`};return{ok:true}}
    if(g.kind==='shape'){const bad=Object.entries(g.c).find(([v,n])=>count(+v)!==n);if(!bad)return{ok:true};
      const id=trades.find(id=>{const T=TRADES[id];return count(T.give[0])>=T.give[1]&&(g.c[T.give[0]]??Infinity)<count(T.give[0])});
      return{ok:false,msg:id?`Not yet. Tap <b>${tradeWords(id)}</b>.`:`Not quite. We want ${Object.entries(g.c).map(([v,n])=>cw(+v,n)).join(' and ')}.`}}
    return{ok:false,msg:''}}

  /* ---- "watch me": coins on, off or traded, slowly, until it's right ---- */
  function target(g){const ks=kinds();
    if(g.kind==='fewest')return fewest(g.n,ks);
    if(g.kind==='amount'){
      /* keep the child's coins when they fit (when it's too much, keep the small ones that fit), then add the fewest for the rest */
      let keep=vals();if(total()>g.n){keep=S.c.filter(x=>x.fixed).map(x=>x.v);let t=value(keep);
        for(const v of S.c.filter(x=>!x.fixed).map(x=>x.v).sort((a,b)=>a-b))if(t+v<=g.n){keep.push(v);t+=v}}
      const rest=fewest(g.n-value(keep),ks),out=rest&&keep.concat(rest);
      if(out&&!(g.not&&g.not.some(w=>same(w,out))))return out;
      /* the same way as Pip's: the fewest-coin way that's different */
      return otherWay(g.n,ks,g.not||[])}
    return null}
  async function auto(g){const was=locked;locked=true;render();
    const step=async f=>{if(dead)return;f();render();await wait(420)};
    if(g.kind==='shape'){for(let guard=0;guard<12&&!dead&&!check(g).ok;guard++){
        const id=trades.find(id=>{const T=TRADES[id];return count(T.give[0])>=T.give[1]&&(g.c[T.give[0]]??Infinity)<count(T.give[0])});
        if(!id)break;await step(()=>{locked=false;trade(id,'auto');locked=true})}}
    else{const T=target(g);if(T){const want=countsOf(T);
      /* take off what isn't wanted (never a question coin), then put on what's missing, biggest coin first */
      for(const v of VAL)while(count(v)>want[v]&&!dead){let k=-1;for(let j=S.c.length-1;j>=0;j--)if(S.c[j].v===v&&!S.c[j].fixed){k=j;break}if(k<0)break;await step(()=>S.c.splice(k,1))}
      for(const v of VAL)while(count(v)<want[v]&&S.c.length<MAXC&&!dead)await step(()=>{const x=mk(v,false);S.c.push(x);fresh=x.id})}}
    await wait(300);locked=was;render();api.changed&&api.changed(state())}

  /* ---- counting on screen ---- */
  async function highlight(kind){if(ways||!S.c.length&&kind!=='names')return;
    if(kind==='names'){names=true;render();await new Promise(r=>setTimeout(r,2400));names=!!setup.names;render();return}
    const up=kind==='countup'&&price!=null,idx=S.c.map((x,k)=>k).sort((a,b)=>up?S.c[a].v-S.c[b].v:S.c[b].v-S.c[a].v);
    order=idx;marks={};let run=up?price:0;render();
    for(const k of idx){if(dead)return;run+=S.c[k].v;marks[S.c[k].id]=money(run);render();await wait(700)}
    /* the last count stays up for a moment, even with reduced motion */
    await new Promise(r=>setTimeout(r,1600));marks=null;order=null;render()}

  const state=()=>({total:total(),count:S.c.length,coins:vals()});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},
    focus(){(q('.cn-get:not(:disabled)')||q('.cn-tr:not(:disabled)')||q('.cn-tray button'))?.focus?.({preventScroll:true})},
    destroy(){dead=true;if(drag&&drag.g)drag.g.remove();drag=null;if(typeof window.removeEventListener==='function'){window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp)}el.innerHTML=''}};
}

/* the way with the fewest coins that isn't one of the ways in `not` (for "make it a different way") */
function otherWay(n,kinds,not){const ks=[...kinds].sort((a,b)=>b-a);let best=null;
  const go=(k,left,list)=>{if(best&&list.length>=best.length)return;if(!left){if(!not.some(w=>same(w,list)))best=list.slice();return}
    if(k>=ks.length)return;const v=ks[k];for(let c=Math.floor(left/v);c>=0;c--)go(k+1,left-c*v,list.concat(Array(c).fill(v)))};
  go(0,n,[]);return best}

window.LabTools.coins=coins;window.LabTools.coinRow=coinRow;
window.LabTools.coinMath={VAL,NAME,SIZE,TRADES,UP,money,coinName,cw,describe,value,countsOf,fewest,greedy,otherWay,same,tradeWords,payName};
})();
