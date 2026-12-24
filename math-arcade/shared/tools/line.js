/* Hands-on Lab tool: Drag number line.
   Hoppy the frog sits on a number line. The child makes jumps: tap a jump button, drag Hoppy to a number,
   or tap a number on the line. Every jump is drawn as an arc with its size (+1, +5, −1).
   Same parts as rings.js and blocks.js: draw it, let the child move things (tap, drag, keyboard), check it,
   report its state, and do a "watch me" move.

   LabTools.line(el, setup, api) -> tool
     setup: {from, to, start, steps, dir, snap, every, place, jumps}
       from, to  the ends of the line (default 0 to 20);  start: where Hoppy starts (default `from`)
       steps     jump buttons, e.g. [1] or [5] (default [1])
       dir       which buttons to show: 'fwd' | 'back' | 'both' (default 'both')
       snap      dragging and tapping land on start + a multiple of this (default 1; 5 for jumps of 5)
       every     put number labels on multiples of this (default: as many as fit)
       place     just put Hoppy on a number: moves don't draw jumps
       hideCounts  don't show where Hoppy is or how many jumps (for "what number?" questions)
       jumps     jumps already made when the tool appears, e.g. [5,5,5] (they can't be undone)
       den       a fraction line: it counts in parts of 1⁄den, so from, to, start, steps, jumps and every goal's n and by
                 are numbers of parts (den:4, to:4 is the line from 0 to 1 cut into quarters). Wholes are labelled 0, 1, 2,
                 the other ticks as fractions (2⁄4, not ½), and Hoppy's bubble, the jumps and the buttons say fractions too.
       labels    'wholes': on a fraction line, label only 0, 1 (and 2), so a child counts the parts instead of reading them
       half      draw a dashed line at ½ (the middle of 0 to 1 on a fraction line), labelled ½
       bar       draw a fraction bar lying along the line from 0 to 1, cut into den parts with `bar` of them coloured
                 (bar:0 for none), and dashed lines from its cuts down to the ticks
     api.nudge(text, el)  called right away when a move isn't allowed;  api.goal()  the current step's goal
   tool.check(goal) -> {ok, msg}   goal: {kind:'at', n, name}      Hoppy is on n (name: what the help calls it, e.g. 'Halfway')
                                         {kind:'move', by}         from the start, hop `by` (+ forward, − back)
                                         {kind:'skip', size, n}    jumps of `size` only, ending on n
   tool.auto(goal)  -> Promise     "watch me": does one helpful step
   tool.highlight(kind) -> Promise  'hops' (numbers the jumps 1, 2, 3) | 'skip' (the landing numbers: 5, 10, 15)
   tool.lock(on), tool.state(), tool.focus(), tool.destroy()
   LabTools.dots(a, b, op)        the same sum as dots: a yellow and b blue ('+'), or a dots with b crossed out ('−')
   LabTools.groups(g, size)       g rings with `size` dots in each, counted by size (5, 10, 15) */
window.LabTools=window.LabTools||{};
(()=>{
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const hopW=n=>n===1?'1 hop':n+' hops',jumpW=n=>n===1?'1 jump':n+' jumps';
const sgn=d=>d>0?'+'+d:'−'+(-d);
/* Hoppy the frog, standing on the line at (0,0) */
const FROG=`<ellipse cx="0" cy="-3" rx="17" ry="4" class="nl-shadow"/><ellipse cx="-11" cy="-4" rx="7" ry="4" class="nl-f2"/><ellipse cx="11" cy="-4" rx="7" ry="4" class="nl-f2"/>
<ellipse cx="0" cy="-15" rx="15" ry="11" class="nl-f1"/><ellipse cx="0" cy="-11" rx="9" ry="5.5" class="nl-f3"/>
<circle cx="-7" cy="-26" r="6" class="nl-f1"/><circle cx="7" cy="-26" r="6" class="nl-f1"/><circle cx="-7" cy="-27" r="4" fill="#fff"/><circle cx="7" cy="-27" r="4" fill="#fff"/>
<circle cx="-6.3" cy="-27" r="2" fill="#14261a"/><circle cx="7.7" cy="-27" r="2" fill="#14261a"/><path d="M-5 -18 Q0 -14 5 -18" stroke="#174d22" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;

function line(el,setup,api={}){
  const lo=setup.from??0,hi=setup.to??20,place=!!setup.place,snap=setup.snap||1,dir=setup.dir||'both',steps=setup.steps||[1];
  /* a fraction line (den): numbers are counts of parts, written as fractions (LabTools.frac comes from bars.js) */
  const den=setup.den||0,whole=v=>!den||v%den===0;
  const fr=v=>whole(v)?String(den?v/den:v):LabTools.frac(v,den);                       /* HTML: the caption, buttons, nudges */
  const txt=v=>whole(v)?String(den?v/den:v):`${v}⁄${den}`;                               /* SVG text: the bubble, the jumps */
  const words=v=>whole(v)?String(den?v/den:v):LabTools.fracWords(v,den);                /* the picture's label for screen readers */
  const S={start:setup.start??lo,path:[]};
  for(const j of setup.jumps||[])S.path.push((S.path.length?S.path[S.path.length-1]:S.start)+j);
  const fixed=S.path.length;
  let locked=false,dead=false,marks=null,focusNext=null,drag=null,skipClick=false,W=0;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};
  const pos=()=>S.path.length?S.path[S.path.length-1]:S.start;
  const jumps=()=>S.path.map((p,k)=>p-(k?S.path[k-1]:S.start));
  const goal=()=>api.goal&&api.goal();

  /* ---- drawing ---- */
  const PAD=28,Y=150,H=232;
  const width=()=>Math.max(280,Math.round(el.clientWidth||600));
  const unit=()=>(W-2*PAD)/(hi-lo);
  const X=v=>PAD+(v-lo)*unit();
  /* label as many numbers as fit, keeping at least ~24px between them; prefer multiples of `every` */
  function labelStep(){const u=unit(),base=setup.every||1;
    /* a fraction line labels every part if they fit, else every 2nd part …, and at least the wholes */
    if(den){if(setup.labels==='wholes')return den;for(let k=1;k<den;k++)if(den%k===0&&k*u>=30)return k;return den}
    for(const c of[1,2,5,10,20,50].map(k=>k*base))if(c*u>=24&&c%base===0)return c;return(hi-lo)}
    /* a stacked fraction in the picture: the top number on baseline y, a short bar, the bottom number under it */
  const stack=(x,y,n,d=den)=>`<text x="${x}" y="${y}" text-anchor="middle">${n}</text><line x1="${x-9}" y1="${y+5}" x2="${x+9}" y2="${y+5}"/><text x="${x}" y="${y+22}" text-anchor="middle">${d}</text>`;
  const fracLab=(x,v,on)=>`<g class="nl-lab nl-fl${on?' on':''}">${stack(x,Y+30,v)}</g>`;
  function svg(dragAt){const u=unit(),ls=labelStep(),p=dragAt??pos(),J=jumps();let s='';
    s+=`<rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    s+=`<line x1="${PAD-10}" y1="${Y}" x2="${W-PAD+10}" y2="${Y}" class="nl-line"/>`;
    for(let v=lo;v<=hi;v++){const lab=den?v%ls===0:(v-lo)%ls===0||v===hi&&(hi-lo)%ls===0,on=v===p&&!setup.hideCounts,big=den&&whole(v)?13:lab?9:5;
      if(u>=5||lab)s+=`<line x1="${X(v)}" y1="${Y-big}" x2="${X(v)}" y2="${Y+big}" class="nl-tick"/>`;
      if(lab)s+=den&&!whole(v)?fracLab(X(v),v,on):`<text x="${X(v)}" y="${Y+32}" class="nl-lab${on?' on':''}" text-anchor="middle">${txt(v)}</text>`}
    /* a fraction bar lying along 0 to 1, so the bar's cuts line up with the ticks */
    if(den&&setup.bar!=null){const top=Y-112,bh=44,x0=X(0),x1=X(den);
      for(let k=0;k<den;k++)s+=`<rect x="${X(k)}" y="${top}" width="${X(k+1)-X(k)}" height="${bh}" class="fb-pr${k<setup.bar?' on fb-c0':''}"/>`;
      s+=`<rect x="${x0}" y="${top}" width="${x1-x0}" height="${bh}" rx="5" class="fb-po"/>`;
      for(let k=0;k<=den;k++)s+=`<line x1="${X(k)}" y1="${top+bh+3}" x2="${X(k)}" y2="${Y-16}" class="nl-cut"/>`}
    /* the middle of 0 to 1 on a fraction line, as a dashed line labelled ½ */
    if(den&&setup.half){const hx=X(den/2);s+=`<line x1="${hx}" y1="${Y-54}" x2="${hx}" y2="${Y+6}" class="nl-half"/><g class="nl-hl">${stack(hx,Y-82,1,2)}</g>`}
    if(!place)s+=`<circle cx="${X(S.start)}" cy="${Y}" r="7" class="st"/>`;
    /* the jumps as arcs */
    let from=S.start;J.forEach((d,k)=>{const a=X(from),b=X(from+d),m=(a+b)/2,span=Math.abs(b-a),h=Math.max(18,Math.min(90,span*.55+10));
      s+=`<path class="nl-arc${d<0?' back':''}" d="M${a} ${Y-3} Q${m} ${Y-3-2*h} ${b} ${Y-3}"/>`;
      if(span>=(den?42:26))s+=den&&!whole(d)?`<g class="nl-al nl-af${d<0?' back':''}"><text x="${m-11}" y="${Y-h-19}" text-anchor="middle">${d<0?'−':'+'}</text>${stack(m+5,Y-h-32,Math.abs(d))}</g>`
        :`<text x="${m}" y="${Y-h-12}" class="nl-al${d<0?' back':''}" text-anchor="middle">${sgnF(d)}</text>`;
      /* on a narrow line the hop numbers take turns between two rows so they don't cover each other */
      const n=marks&&marks.jump&&marks.jump[k],tight=span<32;if(n!=null)s+=badge(m,Y-h-24-(tight&&k%2?30:0),n,tight?13:15);
      const L=marks&&marks.land&&marks.land[k];if(L!=null)s+=badge(b,Y+60,L);
      from+=d});
    /* Hoppy, and the number bubble in its own lane at the top so it never covers a jump */
    const bx=X(p);
    s+=`<g class="nl-hop${drag&&drag.on?' nl-grab':''}" transform="translate(${bx} ${Y})"><rect x="-24" y="-46" width="48" height="56" fill="transparent"/>${FROG}
      ${setup.hideCounts?'':`<g class="nl-bub" transform="translate(0 ${20-Y})">${whole(p)?`<rect x="-19" y="-15" width="38" height="28" rx="14"/><text y="6" text-anchor="middle">${txt(p)}</text>`
        :`<rect x="-19" y="-18" width="38" height="46" rx="14"/><g class="nl-bf">${stack(0,-1,p)}</g>`}</g>`}</g>`;
    return`<svg class="nl-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label(p)}">${s}</svg>`}
  const sgnF=d=>den?(d>0?'+':'−')+txt(Math.abs(d)):sgn(d);
  const badge=(x,y,n,r=15)=>`<g class="nl-badge"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y+6}" text-anchor="middle">${n}</text></g>`;
  function label(p){const J=jumps(),hops=J.every(d=>Math.abs(d)===1);
    let t=`Number line from ${words(lo)} to ${words(hi)}${den?`, cut into ${LabTools.partName(den,true)}`:''}.${setup.hideCounts?'':` Hoppy is on ${words(p)}.`}`;
    if(den&&setup.half)t+=' A dashed line shows one half.';
    if(den&&setup.bar!=null)t+=` A fraction bar cut into ${LabTools.partName(den,true)} lies along it from 0 to 1${setup.bar?`, with ${setup.bar} coloured`:''}.`;
    if(J.length)t+=hops?` Hoppy started on ${words(S.start)} and made ${J.length===1?'1 hop':J.length+' hops'}${den?` of 1 ${LabTools.partName(den)}`:''} ${J[0]>0?'forward':'back'}.`
      :` Hoppy started on ${words(S.start)} and made these jumps: ${J.map(sgnF).join(', ')}.`;
    return t}
  function caption(){const J=jumps(),p=pos();
    if(setup.hideCounts)return`Hoppy started on <b>${fr(S.start)}</b>`;
    if(place||!J.length)return`Hoppy is on <b>${fr(p)}</b>`;
    const same=J.every(d=>d===J[0]);
    return`Hoppy is on <b>${fr(p)}</b> · ${same&&Math.abs(J[0])===1?`${hopW(J.length)}${den?` of ${fr(1)}`:''} ${J[0]>0?'forward':'back'}`:same?`${jumpW(J.length)} of ${fr(Math.abs(J[0]))}`:jumpW(J.length)}`}

  function buttons(){if(locked)return'';const p=pos();let b='';
    const back=dir==='back'||dir==='both',fwd=dir==='fwd'||dir==='both';
    for(const k of steps){const w=k===1?'Hop':'Jump';
      if(back)b+=`<button class="nl-b back" data-j="${-k}"${p-k<lo?' disabled':''} aria-label="${w} back ${words(k)}">← ${w} −${fr(k)}</button>`;
      if(fwd)b+=`<button class="nl-b" data-j="${k}"${p+k>hi?' disabled':''} aria-label="${w} forward ${words(k)}">${w} +${fr(k)} →</button>`}
    if(!place)b+=`<button class="nl-b undo" data-undo${S.path.length>fixed?'':' disabled'}>↶ Undo</button>`;
    return`<div class="nl-btns">${b}</div>`}

  function render(){if(dead)return;W=width();
    el.innerHTML=`<div class="nl-t${locked?' locked':''}"><div class="nl-cap" aria-live="polite">${caption()}</div>
      <div class="nl-box" tabindex="-1">${svg()}</div>${buttons()}</div>`;
    /* keep keyboard focus on the same button; at the end of the line rest on the line itself, never on Undo */
    if(focusNext){const f=focusNext;focusNext=null;(el.querySelector(f+':not(:disabled)')||el.querySelector('.nl-b:not(:disabled):not(.undo)')||el.querySelector('.nl-box'))?.focus({preventScroll:true})}}
  const firstBtn=()=>el.querySelector('.nl-b:not(:disabled):not(.undo)')||el.querySelector('.nl-b:not(:disabled)');
  /* while dragging, only Hoppy moves */
  function paintDrag(v){const box=el.querySelector('.nl-box');if(box)box.innerHTML=svg(v)}

  /* ---- moves ---- */
  const changed=()=>{render();api.changed&&api.changed(state())};
  function jumpTo(dst,how){if(locked)return false;const p=pos(),d=dst-p,g=goal();
    if(!d)return false;
    if(dst<lo||dst>hi){nudge('That’s the end of the line!',el.querySelector('.nl-box'));return false}
    if(place){S.start=dst;focusNext=how==='key'?`[data-j="${d>0?Math.abs(d):-Math.abs(d)}"]`:null;changed();return true}
    /* going back to a number Hoppy already stood on (after going too far, say) just takes those jumps back */
    const was=[S.start,...S.path].lastIndexOf(dst);
    if(g&&(g.kind==='move'||g.kind==='skip')&&was>=fixed&&was<S.path.length&&Math.sign(d)!==(g.kind==='skip'?1:Math.sign(g.by))){
      S.path.length=was;focusNext=how==='key'?`[data-j="${d}"]`:null;changed();return true}
    if(g&&g.kind==='move'&&Math.sign(d)!==Math.sign(g.by)){
      nudge(g.by>0?'To add, Hoppy hops forward, to the bigger numbers.':'To take away, Hoppy hops back, to the smaller numbers.',el.querySelector('.nl-box'));return false}
    if(g&&g.kind==='skip'){
      if(d<0){nudge(`Jump forward, to the bigger numbers. Every jump is ${g.size}.`,el.querySelector('.nl-box'));return false}
      if(d!==g.size){nudge(d%g.size===0?`One jump at a time! From ${fr(p)}, one jump of ${fr(g.size)} lands on ${fr(p+g.size)}.`:`Every jump is ${fr(g.size)}. From ${fr(p)}, a jump of ${fr(g.size)} lands on ${fr(p+g.size)}.`,el.querySelector('.nl-box'));return false}}
    /* with hop buttons of 1, a drag or tap of several numbers is made as single hops, so every hop can be counted */
    if(steps.length===1&&steps[0]===1&&Math.abs(d)>1){const s1=Math.sign(d);for(let v=p+s1;v!==dst+s1;v+=s1)S.path.push(v)}
    else S.path.push(dst);
    focusNext=how==='key'?`[data-j="${d}"]`:null;changed();return true}
  function undo(how){if(locked||S.path.length<=fixed)return;S.path.pop();focusNext=how==='key'?'[data-undo]':null;changed()}

  /* where on the line a pointer is, snapped to start + a multiple of snap */
  function valueAt(cx){const svgEl=el.querySelector('.nl-svg');if(!svgEl)return pos();const r=svgEl.getBoundingClientRect();
    const x=(cx-r.left)*W/r.width,raw=lo+(x-PAD)/unit(),base=place?lo:pos(),v=base+Math.round((raw-base)/snap)*snap;
    return Math.max(lo,Math.min(hi,v))}

  /* tap and keyboard */
  el.addEventListener('click',e=>{if(dead)return;if(skipClick){skipClick=false;return}if(locked)return;const how=e.detail===0?'key':'tap';
    const b=e.target.closest('[data-j]');if(b){jumpTo(pos()+ +b.dataset.j,how);return}
    if(e.target.closest('[data-undo]')){undo(how);return}
    if(e.target.closest('.nl-hop'))return;
    if(e.target.closest('.nl-svg')){const v=valueAt(e.clientX);if(v!==pos())jumpTo(v,'tap')}});

  /* dragging Hoppy (mouse, pen and touch) */
  el.addEventListener('pointerdown',e=>{if(dead||locked||e.button>0)return;if(!e.target.closest('.nl-hop'))return;
    e.preventDefault();drag={x:e.clientX,y:e.clientY,on:false,id:e.pointerId,v:pos()}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.on=true}
    e.preventDefault();const v=valueAt(e.clientX);if(v!==drag.v){drag.v=v;paintDrag(v)}};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;
    skipClick=true;setTimeout(()=>skipClick=false,60);
    if(d.v===pos()||!jumpTo(d.v,'drag'))render()};
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  /* redraw when the screen changes size (turning a phone) */
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(!dead&&!drag&&Math.abs(width()-W)>4)render()}):null;
  if(ro)ro.observe(el);

  /* ---- checking what was built ---- */
  function check(g){const p=pos(),J=jumps(),moved=p-S.start;
    if(g.kind==='at'){if(p===g.n)return{ok:true};
      /* g.name names the place when the step mustn't give the number away ("Halfway") */
      const nm=g.name||fr(g.n);
      return{ok:false,msg:p<g.n?`Hoppy is on ${fr(p)}. ${nm} is further along, toward the bigger numbers.`:`Hoppy is on ${fr(p)}. ${nm} is further back, toward the smaller numbers.`}}
    if(g.kind==='move'){const t=S.start+g.by,n=Math.abs(g.by),verb=g.by>0?'Adding':'Taking away';
      if(p===t)return{ok:true};
      if(!J.length)return{ok:false,msg:`Hoppy hasn’t hopped yet. Start on ${fr(S.start)} and make ${hopW(n)} ${g.by>0?'forward':'back'}.`};
      const on=den?`Hoppy is on ${fr(p)}, after ${hopW(Math.abs(moved))}.`:`Hoppy made ${hopW(Math.abs(moved))}.`;
      /* a fraction line says where Hoppy is, and how many hops of one part the goal is: "¾ is 3 hops from 0" */
      const need=den?`${fr(t)} is ${hopW(n)} from ${fr(S.start)}.`:`${verb} ${fr(n)} needs ${hopW(n)}.`;
      if(Math.sign(t-p)===Math.sign(g.by))return{ok:false,msg:`${on} ${need}`};
      return{ok:false,msg:den?`${on} That’s too far: ${need} Tap Undo.`:`${on} That’s too many: ${verb.toLowerCase()} ${n} needs ${hopW(n)}. Tap Undo.`}}
    if(g.kind==='skip'){if(p===g.n&&J.every(d=>d===g.size))return{ok:true};
      if(!J.length)return{ok:false,msg:`Hoppy hasn’t jumped yet. The first jump of ${fr(g.size)} lands on ${fr(S.start+g.size)}.`};
      if(p<g.n)return{ok:false,msg:`Hoppy is on ${fr(p)}. Keep jumping by ${fr(g.size)} until Hoppy reaches ${fr(g.n)}.`};
      return{ok:false,msg:`Hoppy went past ${fr(g.n)}. Tap Undo.`}}
    return{ok:false,msg:''}}

  /* ---- "watch me": one helpful step, shown slowly ---- */
  async function auto(g){const was=locked;locked=true;render();
    const go=async(f,ms=450)=>{if(dead)return;f();render();await wait(ms)};
    if(g.kind==='at'){while(pos()!==g.n&&!dead){const d=Math.sign(g.n-pos());await go(()=>{if(place)S.start+=d;else S.path.push(pos()+d)},Math.abs(g.n-pos())>8?110:220)}}
    else if(g.kind==='move'){const t=S.start+g.by,s=Math.sign(g.by);
      while(S.path.length>fixed&&(Math.sign(t-pos())===-s||jumps().some(d=>Math.sign(d)!==s))&&!dead)await go(()=>S.path.pop(),300);
      while(pos()!==t&&!dead)await go(()=>S.path.push(pos()+s))}
    else if(g.kind==='skip'){
      while(S.path.length>fixed&&(pos()>g.n||jumps().some(d=>d!==g.size))&&!dead)await go(()=>S.path.pop(),300);
      if(pos()<g.n)await go(()=>S.path.push(pos()+g.size),600)}
    locked=was;render();api.changed&&api.changed(state())}

  /* ---- counting out loud on screen ---- */
  async function highlight(kind){const J=jumps();marks={jump:{},land:{}};
    if(kind==='hops')for(let k=0;k<J.length;k++){marks.jump[k]=k+1;render();await wait(600)}
    if(kind==='skip'){let v=S.start;for(let k=0;k<J.length;k++){v+=J[k];marks.land[k]=v;render();await wait(650)}}
    await wait(900);marks=null;render()}

  const state=()=>({start:S.start,pos:pos(),jumps:jumps()});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},focus(){firstBtn()?.focus({preventScroll:true})},
    destroy(){dead=true;ro&&ro.disconnect();window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);el.innerHTML=''}};
}

/* The same sum as dots, in rows of 10 split into fives (like a ten frame).
   '+': a yellow dots, then b blue dots.  '−': a dots, and the last b are crossed out. */
function dots(a,b,op){const plus=op!=='−',n=plus?a+b:a,rows=Math.ceil(n/10),R=17,G=44,W=10*G+30,H=rows*G+16;let s='';
  for(let k=0;k<n;k++){const r=Math.floor(k/10),c=k%10,x=24+c*G+(c>=5?14:0),y=8+R+r*G+2;
    const gone=!plus&&k>=a-b,cls=plus?(k<a?'da':'db'):(gone?'dg':'da');
    s+=`<circle cx="${x}" cy="${y}" r="${R}" class="${cls}"/>`;
    if(gone)s+=`<path d="M${x-10} ${y-10} L${x+10} ${y+10} M${x+10} ${y-10} L${x-10} ${y+10}" class="dx"/>`}
  const lab=plus?`${a} yellow dots and ${b} blue dots: ${a+b} in all.`:`${a} dots, with ${b} crossed out: ${a-b} left.`;
  return`<svg viewBox="0 0 ${W} ${H}" class="vis dots" role="img" aria-label="${lab}">${s}</svg>`}

/* g rings, each with `size` dots, and the running count under each ring (5, 10, 15) */
function groups(g,size){const CW=118,W=Math.max(g*CW+20,240),H=166,per=size<=5?3:4,rows=Math.ceil(size/per);let s='';
  for(let i=0;i<g;i++){const cx=10+CW/2+i*CW,cy=64;
    s+=`<ellipse cx="${cx}" cy="${cy}" rx="52" ry="50" class="rg"/>`;
    for(let k=0;k<size;k++){const r=Math.floor(k/per),c=k%per,n=Math.min(per,size-r*per);
      const x=cx+(c-(n-1)/2)*22,y=cy+(r-(rows-1)/2)*22;s+=`<circle cx="${x}" cy="${y}" r="9" class="da"/>`}
    s+=`<text x="${cx}" y="${cy+90}" class="nt jt" text-anchor="middle">${(i+1)*size}</text>`}
  return`<svg viewBox="0 0 ${W} ${H}" class="vis ringpic" role="img" aria-label="${g} rings with ${size} in each. Counting by ${size}s: ${Array.from({length:g},(_,k)=>(k+1)*size).join(', ')}.">${s}</svg>`}

window.LabTools.line=line;window.LabTools.dots=dots;window.LabTools.groups=groups;
})();
