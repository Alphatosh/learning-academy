/* The tracing pad: draws a letter on the 4-line guide with start dots and stroke arrows, takes finger, mouse or pen
   tracing (Pointer Events), and checks each stroke with Writing.Tracer when the pen lifts.
   Pad(box, glyph, {band, guides:'full'|'dot'|'ghost'|'none', locked, onPass, onFail(reason, stroke), onPartial, onDone, onTap})
   guides: full = road, dashed centre line, numbered start dots and arrows; dot = road and the next start dot only;
   ghost = a faint road only; none = a faint road and no tracing (used by "Where do you start?"). */
window.Pad=(()=>{
const Wr=window.Writing,A=window.Academy,STEP=Wr.STEP;
const f=n=>Math.round(n*10)/10;
const dOf=pts=>'M'+pts.map(p=>f(p[0])+' '+f(p[1])).join(' L');
const NS='http://www.w3.org/2000/svg';

function Pad(box,g,o={}){
  const band=o.band==='pro'?'pro':'rookie',T=Wr.TOL[band],tr=Wr.Tracer(g,band);
  const top=-18,bot=g.desc?162:120,H=bot-top,ROAD=f(T.path*1.7);
  let guides=o.guides||'full',pid=null,pen=[],inkD='',inkBase='',raf=0,demoRun=0,demoBusy=false,frozen=false;
  box.innerHTML=`<div class="pad${guides==='none'?' locked':''}" style="--ar:${120/H}">
    <svg viewBox="-10 ${top} 120 ${H}" role="img" aria-label="Tracing space for ${g.label}. ${g.variants[0].map((s,i)=>`Stroke ${i+1}: ${s.talk}`).join(' ')}">
      <g aria-hidden="true">
        <path class="gl" d="M-10 0H110"/><path class="gl mid" d="M-10 50H110"/><path class="gl" d="M-10 100H110"/>${g.desc?'<path class="gl desc" d="M-10 150H110"/>':''}
        <g class="L-road"></g><g class="L-done"></g><path class="prog" stroke-width="${f(ROAD*.62)}"/><g class="L-marks"></g><g class="L-demo"></g>
        <path class="ink"/><g class="L-keep"></g>
      </g></svg></div>`;
  const pad=box.querySelector('.pad'),svg=pad.querySelector('svg'),q=c=>svg.querySelector(c);
  const Lroad=q('.L-road'),Ldone=q('.L-done'),Lmarks=q('.L-marks'),Ldemo=q('.L-demo'),Lkeep=q('.L-keep'),ink=q('.ink'),prog=q('.prog');

  /* ---------- drawing ---------- */
  function arrows(s,placed){if(s.dot||s.cross&&guides!=='full')return'';let h='';const n=s.pts.length,every=Math.max(14,Math.round(34/STEP));
    for(let i=Math.round(16/STEP);i<n-3;i+=every){const p=s.pts[i];
      if(Wr.dist(p,s.pts[0])<10||placed.some(x=>Wr.dist(x,p)<14))continue;placed.push(p);
      const a=s.pts[Math.max(0,i-2)],b=s.pts[Math.min(n-1,i+2)],ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
      h+=`<path class="arrow" d="M-3.2 -4 L2.2 0 L-3.2 4" transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(ang)})"/>`;if(placed.length>40)break}
    return h}
  function render(){const v=tr.variant,k=tr.done?v.length:tr.k;let road='',done='',marks='';const placed=[],dots=[];
    v.forEach((s,i)=>{
      if(i<k){done+=s.dot?`<circle class="doneD" cx="${f(s.pts[0][0])}" cy="${f(s.pts[0][1])}" r="4.5"/>`:`<path class="doneS" d="${dOf(s.pts)}"/>`;return}
      const faint=guides==='ghost'||guides==='none';
      road+=s.dot?`<circle class="road dot${faint?' faint':''}" cx="${f(s.pts[0][0])}" cy="${f(s.pts[0][1])}" r="${f(ROAD/2)}"/>`:`<path class="road${faint?' faint':''}" stroke-width="${ROAD}" d="${dOf(s.pts)}"/>`;
      if(guides==='full'&&!s.dot)marks+=`<path class="center" d="${dOf(s.pts)}"/>`;
      if(guides==='full')marks+=arrows(s,placed);
      if(guides==='full'||(guides==='dot'&&i===k)){const p=s.pts[0],same=dots.find(d=>Wr.dist(d,p)<9);dots.push(p);
        /* a stroke that starts where an earlier one did gets its number moved to the side */
        const lp=same?[p[0]+(p[0]<50?-9:9),p[1]+7]:p;
        marks+=`<g class="sdot ${i===k?'now':'later'}">${same&&i!==k?'':`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${i===k?6.5:5}"/>`}${same&&i!==k?`<circle cx="${f(lp[0])}" cy="${f(lp[1])}" r="5"/>`:''}<text x="${f(lp[0])}" y="${f(lp[1])}">${i+1}</text></g>`}});
    Lroad.innerHTML=road;Ldone.innerHTML=done;
    /* the next stroke's dot is drawn last, on top */
    Lmarks.innerHTML=marks;const now=Lmarks.querySelector('.sdot.now');if(now)Lmarks.appendChild(now);
    prog.setAttribute('d',!tr.done&&tr.stroke&&!tr.stroke.dot?dOf(tr.stroke.pts):'');setProg(tr.partial?Wr.match(tr.stroke,tr.partial,T).reach:0)}
  /* a zero-length dash with round ends would still draw a dot at the start, giving the start away: hide it */
  function setProg(reach){prog.style.display=reach>0?"":"none";prog.style.strokeDasharray=`${f(reach*STEP)} 99999`}
  function keepAt(p){Lkeep.innerHTML=p?`<circle class="keep" cx="${f(p[0])}" cy="${f(p[1])}" r="7"/>`:''}

  /* ---------- tracing ---------- */
  const locked=()=>frozen||guides==='none'||demoBusy||tr.done||(o.locked&&o.locked());
  function toSvg(e){const m=svg.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return[p.x,p.y]}
  function add(e){const p=toSvg(e);if(!p)return;const l=pen[pen.length-1];if(l&&Wr.dist(l,p)<0.4)return;inkD+=(pen.length?' L':' M')+f(p[0])+' '+f(p[1]);pen.push(p)}
  function live(){raf=0;if(!pen.length||tr.done)return;const s=tr.stroke;if(s.dot)return;
    const m=Wr.match(s,tr.partial?tr.partial.concat(pen):pen,T);setProg(m.start||tr.partial?m.reach:0);ink.setAttribute('d',inkD)}
  svg.addEventListener('pointerdown',e=>{if(locked()||pid!=null||!e.isPrimary||e.button>0)return;e.preventDefault();
    pid=e.pointerId;try{svg.setPointerCapture(pid)}catch(_){}
    if(!tr.partial)inkD='';inkBase=inkD;ink.classList.remove('bad','gone');pen=[];add(e);ink.setAttribute('d',inkD);A.hush()});
  svg.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;e.preventDefault();
    (e.getCoalescedEvents?e.getCoalescedEvents():[e]).forEach(add);if(!raf)raf=requestAnimationFrame(live)});
  /* drop the line just drawn, keeping a Rookie's half-done stroke */
  const drop=()=>{inkD=inkBase;ink.setAttribute('d',inkD);pen=[];setProg(tr.partial?Wr.match(tr.stroke,tr.partial,T).reach:0)};
  const up=e=>{if(e.pointerId!==pid)return;pid=null;cancelAnimationFrame(raf);raf=0;if(!pen.length||tr.done||frozen)return;
    /* the browser took the touch away (a scroll, a call, a system gesture): not the child's try */
    if(e.type==='pointercancel'){drop();return}
    const s=tr.stroke;ink.setAttribute('d',inkD);
    /* a tap on a line (not a dot) isn't a try: remind them to slide (a half-done stroke is kept) */
    if(!s.dot&&Wr.plen(pen)<3){drop();if(o.onTap)o.onTap();return}
    const r=tr.attempt(pen);pen=[];
    if(r.pass){inkD='';ink.setAttribute('d','');keepAt(null);render();if(r.done){if(o.onDone)o.onDone()}else if(o.onPass)o.onPass();return}
    if(r.partial){keepAt(r.stop);if(o.onPartial)o.onPartial();return}
    keepAt(null);ink.classList.add('bad');setTimeout(()=>ink.classList.add('gone'),700);setProg(0);A.shake(pad);
    if(o.onFail)o.onFail(r.reason,s)};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  /* stop iOS from scrolling or zooming while tracing */
  svg.addEventListener('touchstart',e=>{if(!locked())e.preventDefault()},{passive:false});
  svg.addEventListener('touchmove',e=>{if(!locked())e.preventDefault()},{passive:false});

  /* ---------- showing the strokes ---------- */
  /* Animate strokes from..to-1 with a moving dot. opts.slow, opts.speak. Resolves when finished (or stopped). */
  function demo(from=0,to,opts={}){const v=tr.variant;to=to==null?v.length:to;stop();const id=++demoRun;demoBusy=true;Ldemo.innerHTML='';
    const speed=opts.slow?42:85,still=A.reduce;
    return new Promise(res=>{let i=from;
      const end=()=>{if(id===demoRun){demoBusy=false;setTimeout(()=>{if(id===demoRun)Ldemo.innerHTML=''},opts.keep?60000:900)}res()};
      const nextStroke=()=>{if(id!==demoRun)return res();if(i>=to)return end();const s=v[i++];
        if(opts.speak)A.say(s.talk);
        /* each stroke's words are said to the end before the next stroke starts */
        const nextAfter=ms=>opts.speak&&window.Voice?Voice.after(nextStroke,ms,{skip:false}):setTimeout(nextStroke,ms);
        if(s.dot){Ldemo.insertAdjacentHTML('beforeend',`<circle class="demoD" cx="${f(s.pts[0][0])}" cy="${f(s.pts[0][1])}" r="5"/>`);return nextAfter(still?900:650)}
        const path=document.createElementNS(NS,'path'),dot=document.createElementNS(NS,'circle');path.setAttribute('class','demoS');path.setAttribute('d',dOf(s.pts));
        dot.setAttribute('class','pen');dot.setAttribute('r','5.5');Ldemo.append(path,dot);
        if(still){path.style.strokeDasharray='';const e=s.pts[s.pts.length-1];dot.setAttribute('cx',e[0]);dot.setAttribute('cy',e[1]);return nextAfter(1300)}
        const len=s.len,t0=performance.now();
        const step=t=>{if(id!==demoRun)return res();const d=Math.min(len,(t-t0)/1000*speed),j=Math.min(s.pts.length-1,Math.round(d/STEP)),p=s.pts[j];
          path.style.strokeDasharray=`${f(d)} 99999`;dot.setAttribute('cx',f(p[0]));dot.setAttribute('cy',f(p[1]));
          if(d<len)requestAnimationFrame(step);else nextAfter(450)};
        requestAnimationFrame(step)};
      setTimeout(nextStroke,250)})}
  function stop(){demoRun++;demoBusy=false;Ldemo.innerHTML=''}
  /* Draw strokes 0..i still (no movement): the keyboard "one stroke at a time" view. */
  function show(i){stop();const v=tr.variant;Ldemo.innerHTML=v.slice(0,i+1).map(s=>s.dot?`<circle class="demoD" cx="${f(s.pts[0][0])}" cy="${f(s.pts[0][1])}" r="5"/>`:`<path class="demoS" d="${dOf(s.pts)}"/>`).join('')
    +(v[i]&&!v[i].dot?`<circle class="pen" r="5.5" cx="${f(v[i].pts[v[i].pts.length-1][0])}" cy="${f(v[i].pts[v[i].pts.length-1][1])}"/>`:'')}
  function setGuides(gd){guides=gd;pad.classList.toggle('locked',gd==='none');render()}
  /* stop taking tracing (after Skip) */
  function freeze(){frozen=true;pid=null}
  function reset(){stop();tr.reset();inkD='';inkBase='';pen=[];ink.setAttribute('d','');keepAt(null);render()}
  function restart(){const t2=Wr.Tracer(g,band);Object.assign(tr,{k:0,live:t2.live,done:false,partial:null,fails:0,strokeFails:0});frozen=false;reset()}
  render();
  return{el:pad,svg,tr,g,render,demo,stop,show,setGuides,reset,restart,freeze,get guides(){return guides},
    /* position of a drawing point as a share of the pad's box, for buttons laid over it */
    place:p=>({left:(p[0]+10)/120*100,top:(p[1]-top)/H*100})}}
return Pad})();
