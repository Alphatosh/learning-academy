/* Hands-on Lab tool: Fraction bars.
   One or more bars, each one whole, stacked so they can be lined up. The child splits a bar into equal parts
   (tap a number next to "Parts"), colours parts (tap a part, or ＋ Colour one / − One less), and slides a bar
   back so its left end lines up with the others (drag it, or tap "Slide to line up").
   Colour always fills from the left, so the length of the colour is the size of the fraction.
   When a bar is split again, the colour keeps the same amount if it can: ½ split into 4 parts becomes 2⁄4.
   If the amount doesn't fit the new parts (½ in 3 parts), the colour is off and a dashed line shows where it was.
   Same parts as rings.js, blocks.js and line.js: draw it, let the child move things (tap, drag, keyboard),
   check it, report its state, and do a "watch me" move.

   LabTools.bars(el, setup, api) -> tool
     setup: {bars:[{d, n, split, shade, off, name, color}], parts, names, hideCounts, guide}
       d, n       the bar has d equal parts with the first n coloured (default 1 part, none coloured)
       split      the child can choose how many parts;  shade: the child can colour parts
       off        the bar starts slid right by this much of the width (0.1 to 0.24), to be lined up
       name       what Pip calls it (default "The bar", or "Top bar" / "Middle bar" / "Bottom bar")
       parts      the part buttons to show, e.g. [2,3,4,6,8] (default 1 to 8)
       names      write the unit fraction (¼) in every part
       hideCounts don't write the fractions (for "what fraction is coloured?" questions)
       guide      when the bars are lined up, draw a dashed line where each bar's colour ends
     api.nudge(text, el)  called right away when a move isn't allowed;  api.goal()  the current step's goal
   tool.check(goal) -> {ok, msg}   goal: {kind:'split', bar, n}        the bar has n equal parts
                                         {kind:'shade', bar, n, d}     the bar shows n⁄d (d parts, n coloured)
                                         {kind:'same', bar, as, d}     the bar shows the same amount as bar `as` (with d parts, if d is given)
                                         {kind:'lined'}                every bar's left end lines up
                                         {kind:'all', goals:[...]}     all of these
   tool.auto(goal)  -> Promise     "watch me": does the step slowly
   tool.highlight(kind) -> Promise  'parts' (numbers every part) | 'shaded' (numbers the coloured parts) | 'edges' (dashed lines where the colour ends)
   tool.lock(on), tool.state(), tool.focus(), tool.destroy()
   LabTools.frac(n, d)           a written fraction (HTML); read aloud as "3 quarters"
   LabTools.fracWords(n, d)      "3 quarters";  LabTools.partName(d, plural)  "quarter" / "quarters"
   LabTools.barsPic(items, opts) a picture of bars lined up: items [{n, d, label} or {parts:[widths], label}], opts {edges} */
window.LabTools=window.LabTools||{};
(()=>{
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const NAMES={1:['whole','wholes'],2:['half','halves'],3:['third','thirds'],4:['quarter','quarters'],5:['fifth','fifths'],6:['sixth','sixths'],
  7:['seventh','sevenths'],8:['eighth','eighths'],9:['ninth','ninths'],10:['tenth','tenths'],12:['twelfth','twelfths']};
const partName=(d,pl)=>{const w=NAMES[d];return w?w[pl?1:0]:d+(pl?'ths':'th')};
const fracWords=(n,d)=>`${n} ${partName(d,n!==1)}`;
/* the slash is a fraction slash (⁄), so the tutor's voice reads it as "3 quarters" (see spoken() in lab.js) */
const frac=(n,d)=>`<span class=fr><sup>${n}</sup><span class=fs>⁄</span><sub>${d}</sub></span>`;
const partsW=n=>n===1?'1 part':n+' parts';
const same=(a,b,c,d)=>a*d===b*c;  /* a⁄b = c⁄d */

function bars(el,setup,api={}){
  const list=setup.bars&&setup.bars.length?setup.bars:[{}];
  const ROW=list.length===1?['The bar']:list.length===2?['Top bar','Bottom bar']:list.map((_,i)=>i===0?'Top bar':i===list.length-1?'Bottom bar':'Middle bar');
  const choices=setup.parts||[1,2,3,4,5,6,7,8];
  /* if a bar starts slid away, every bar is a bit narrower, so there is room to slide */
  const WID=list.some(b=>b.off)?76:100;
  const B=list.map((b,i)=>{const d=b.d||1,n=Math.min(b.n||0,d);
    return{d,n,amt:[n,d],off:Math.min(b.off||0,(100-WID)/100),split:!!b.split,shade:!!b.shade,name:b.name||ROW[i],c:(b.color??i)%3}});
  let locked=false,dead=false,marks=null,focusNext=null,drag=null,skipClick=false,note='',busy=false;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};
  const goal=()=>api.goal&&api.goal();
  const lined=()=>B.every(b=>!b.off);
  /* the remembered amount fits these parts? */
  const fits=b=>(b.amt[0]*b.d)%b.amt[1]===0;

  /* ---- drawing ---- */
  function head(b){if(setup.hideCounts)return`<b>${b.name}</b>`;
    let t=`<b>${b.name}</b> · ${partsW(b.d)}`;
    if(b.d===1)t+=b.n?', coloured: the whole bar':'';
    else if(b.n)t+=`, ${b.n} coloured = ${frac(b.n,b.d)}`;
    else if(b.amt[0]&&!fits(b))t+=`. ${frac(b.amt[0],b.amt[1])} doesn’t fit ${partsW(b.d)}`;
    return t}
  function aria(b){return`${b.name}: one whole, cut into ${partsW(b.d)}${setup.hideCounts?'':`, ${b.n} coloured`}.${b.off?' It has slid to the right.':''}`}
  function row(b,i){const can=b.shade&&!locked,m=marks&&marks.num&&marks.num[i]||{};
    const parts=Array.from({length:b.d},(_,k)=>{const on=k<b.n,inner=`${setup.names&&!setup.hideCounts&&b.d>1?`<span class="fb-u">${frac(1,b.d)}</span>`:''}${m[k]!=null?`<span class="fb-m">${m[k]}</span>`:''}`;
      return b.shade?`<button class="fb-p${on?' on':''}" data-i="${i}" data-k="${k}" aria-label="Part ${k+1} of ${b.d}${on?', coloured':''}"${can?'':' tabindex="-1"'}>${inner}</button>`
        :`<span class="fb-p${on?' on':''}">${inner}</span>`}).join('');
    const ghost=!b.n&&b.amt[0]&&!fits(b)?`<i class="fb-ghost" style="left:${100*b.amt[0]/b.amt[1]}%"></i>`:'';
    let c='';
    if(!locked&&b.split)c+=`<div class="fb-seg" role="group" aria-label="${b.name}: how many equal parts"><span class="fb-l">Parts:</span>${choices.map(d=>`<button data-i="${i}" data-d="${d}" aria-pressed="${d===b.d}" aria-label="${partsW(d)}">${d}</button>`).join('')}</div>`;
    if(!locked&&b.shade)c+=`<button class="fb-b" data-i="${i}" data-add="1"${b.n>=b.d?' disabled':''}>＋ Colour one</button><button class="fb-b" data-i="${i}" data-add="-1"${b.n?'':' disabled'}>− One less</button>`;
    if(!locked&&b.off)c+=`<button class="fb-b fb-home" data-i="${i}" data-home="1">◀ Slide to line up</button>`;
    return`<div class="fb-row"><div class="fb-head">${head(b)}</div>
      <div class="fb-track"><div class="fb-bar fb-c${b.c}${b.off&&!locked?' fb-slide':''}" data-bar="${i}" style="width:${WID}%;margin-left:${b.off*100}%" role="${b.shade?'group':'img'}" aria-label="${aria(b)}">${parts}${ghost}</div></div>
      ${c?`<div class="fb-ctl">${c}</div>`:''}</div>`}
  /* dashed lines where each bar's colour ends (they line up when two fractions are equal) */
  function guides(){if(!(marks&&marks.edges)&&!(setup.guide&&lined()))return'';
    return B.map(b=>b.n?`<i class="fb-guide fb-c${b.c}" style="left:${b.off*100+WID*b.n/b.d}%"></i>`:'').join('')}
  function render(){if(dead)return;
    el.innerHTML=`<div class="fb${locked?' locked':''}"><div class="fb-cap" aria-live="polite">${note}</div>
      <div class="fb-bars">${B.map(row).join('')}${guides()}</div></div>`;
    /* keep keyboard focus where it was; if that button is now off (＋ at a full bar), use the next one in the list */
    if(focusNext){const fs=[].concat(focusNext,'.fb-ctl button');focusNext=null;let t=null;for(const f of fs){t=el.querySelector(f+':not(:disabled)');if(t)break}
      /* nothing left to press in the tool (a bar just slid home): go to the lesson's "I'm done" button */
      (t||el.closest('.lp')?.querySelector('.lp-done'))?.focus({preventScroll:true})}
    placeGuides()}
  function placeGuides(){
    /* the dashed lines run from the top of the first bar to the bottom of the last one */
    const gs=el.querySelectorAll('.fb-guide');if(gs.length){const box=el.querySelector('.fb-bars').getBoundingClientRect(),bs=el.querySelectorAll('.fb-bar'),
      top=bs[0].getBoundingClientRect().top-box.top-8,bot=box.bottom-bs[bs.length-1].getBoundingClientRect().bottom-8;
      gs.forEach(g=>{g.style.top=top+'px';g.style.bottom=bot+'px'})}}
  const changed=()=>{render();api.changed&&api.changed(state())};

  /* ---- moves ---- */
  function setParts(i,d,how){const b=B[i];if(b.d===d)return;b.d=d;
    if(fits(b)){b.n=b.amt[0]*d/b.amt[1];
      note=b.amt[0]?`Now ${partsW(d)}. The colour is the same amount: ${frac(b.amt[0],b.amt[1])} = ${frac(b.n,d)}.`:''}
    else{b.n=0;note=`${frac(b.amt[0],b.amt[1])} doesn’t fit ${partsW(d)}, so the colour is off. The dashed line shows where it was.`}
    focusNext=how==='key'?`[data-i="${i}"][data-d="${d}"]`:null;changed()}
  function setN(i,n,how,sel){const b=B[i],g=goal();n=Math.max(0,Math.min(b.d,n));if(n===b.n)return;
    if(g&&g.kind==='lined'&&!lined()){nudge('First slide the bar so the left ends line up.',el.querySelector('.fb-bars'));return}
    b.n=n;b.amt=[n,b.d];note='';
    const want=[].concat(g&&g.kind==='all'?g.goals:g||[]).find(x=>x.kind==='shade'&&x.bar===i);
    if(want&&b.d===want.d&&n>want.n)nudge(`That’s ${n} coloured. ${frac(want.n,want.d)} needs ${want.n}. Tap a coloured part to take it back.`,el.querySelector(`[data-bar="${i}"]`));
    focusNext=how==='key'?sel:null;changed()}
  /* tapping a part colours up to it; tapping the last coloured part takes it back */
  const tapPart=(i,k,how)=>setN(i,k===B[i].n-1?k:k+1,how,`[data-i="${i}"][data-k="${k}"]`);
  async function slideHome(i,how){const b=B[i];if(!b.off||busy)return;busy=true;
    const s=b.off;for(let t=1;t<=6&&!dead;t++){b.off=+(s*(1-t/6)).toFixed(4);render();await wait(45)}
    b.off=0;busy=false;note=lined()?'Lined up! Now the left ends match.':'';focusNext=how==='key'?['.fb-home','.fb-ctl button','button.fb-p']:null;changed()}

  el.addEventListener('click',e=>{if(dead)return;if(skipClick){skipClick=false;return}if(locked||busy)return;const how=e.detail===0?'key':'tap';
    const t=e.target.closest('button');
    if(t&&el.contains(t)&&t.dataset.i!=null){const i=+t.dataset.i;
      if(t.dataset.d){setParts(i,+t.dataset.d,how);return}
      if(t.dataset.add){setN(i,B[i].n+ +t.dataset.add,how,[`[data-i="${i}"][data-add="${t.dataset.add}"]`,`[data-i="${i}"][data-add]`]);return}
      if(t.dataset.home){slideHome(i,how);return}
      if(t.dataset.k!=null){tapPart(i,+t.dataset.k,how);return}}
    const bar=e.target.closest('.fb-bar');
    if(bar){const b=B[+bar.dataset.bar];
      if(b.off)nudge('Drag this bar to the left, or tap “Slide to line up”.',bar);
      else if(!b.shade&&B.some(x=>x.shade))nudge(`${b.name} is ready-made. Colour the other bar.`,bar)}});

  /* sliding a bar back with a finger or the mouse */
  el.addEventListener('pointerdown',e=>{if(dead||locked||busy||e.button>0)return;const bar=e.target.closest('.fb-slide');if(!bar)return;
    const i=+bar.dataset.bar;drag={i,x:e.clientX,y:e.clientY,off:B[i].off,id:e.pointerId,on:false,w:bar.parentNode.getBoundingClientRect().width||1,bar}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.abs(e.clientX-drag.x)<6)return;drag.on=true}
    e.preventDefault();const b=B[drag.i];b.off=Math.max(0,Math.min((100-WID)/100,drag.off+(e.clientX-drag.x)/drag.w));drag.bar.style.marginLeft=b.off*100+'%'};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;skipClick=true;setTimeout(()=>skipClick=false,60);
    const b=B[d.i];if(b.off<.035)b.off=0;note=!b.off&&lined()?'Lined up! Now the left ends match.':b.off?'Keep going, all the way to the left.':'';changed()};
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  /* turning a phone moves the bars: put the dashed lines back in place */
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(!dead)placeGuides()}):null;if(ro)ro.observe(el);

  /* ---- checking what was built ---- */
  function check(g){
    if(g.kind==='all'){for(const x of g.goals){const r=check(x);if(!r.ok)return r}return{ok:true}}
    if(g.kind==='lined'){const b=B.find(x=>x.off);return b?{ok:false,msg:`${b.name} doesn’t start where the others start. Slide it to the left until the left ends line up.`}:{ok:true}}
    const b=B[g.bar||0];
    if(g.kind==='split'){if(b.d===g.n)return{ok:true};
      return{ok:false,msg:`${b.name} has ${partsW(b.d)}. We need ${g.n} equal parts: tap <b>${g.n}</b> next to Parts.`}}
    if(g.kind==='shade'){if(b.d!==g.d)return{ok:false,msg:`${frac(g.n,g.d)} needs ${g.d} equal parts, and ${b.name.toLowerCase()} has ${partsW(b.d)}.`};
      if(b.n===g.n)return{ok:true};
      return{ok:false,msg:b.n<g.n?`${b.n} ${b.n===1?'part is':'parts are'} coloured. ${frac(g.n,g.d)} needs ${g.n}. Colour ${g.n-b.n} more.`
        :`${b.n} parts are coloured. That’s too many: ${frac(g.n,g.d)} needs ${g.n}.`}}
    if(g.kind==='same'){const a=B[g.as];
      if(g.d&&b.d!==g.d)return{ok:false,msg:`Split ${b.name.toLowerCase()} into ${g.d} equal parts first.`};
      if(same(b.n,b.d,a.n,a.d))return{ok:true};
      return{ok:false,msg:b.n*a.d<a.n*b.d?`The colour on ${b.name.toLowerCase()} is shorter than on ${a.name.toLowerCase()}. Colour more.`
        :`The colour on ${b.name.toLowerCase()} goes further than on ${a.name.toLowerCase()}. Colour less.`}}
    return{ok:false,msg:''}}

  /* ---- "watch me": the step done slowly ---- */
  async function auto(g){const was=locked;locked=true;note='';render();
    const step=async(f,ms=450)=>{if(dead)return;f();render();await wait(ms)};
    const toN=async(b,n)=>{while(b.n!==n&&!dead)await step(()=>{b.n+=Math.sign(n-b.n);b.amt=[b.n,b.d]},380)};
    const one=async g=>{if(dead||check(g).ok)return;
      if(g.kind==='all'){for(const x of g.goals)await one(x);return}
      if(g.kind==='lined'){for(const b of B)if(b.off){const s=b.off;for(let t=1;t<=8&&!dead;t++)await step(()=>{b.off=+(s*(1-t/8)).toFixed(4)},70);b.off=0}render();await wait(300);return}
      const b=B[g.bar||0];
      if(g.kind==='split'){await step(()=>{b.d=g.n;b.n=fits(b)?b.amt[0]*b.d/b.amt[1]:0},700);return}
      if(g.kind==='shade'){if(b.d!==g.d)await step(()=>{b.d=g.d;b.n=fits(b)?b.amt[0]*b.d/b.amt[1]:0},700);await toN(b,g.n);return}
      if(g.kind==='same'){const a=B[g.as];
        if(g.d&&b.d!==g.d)await step(()=>{b.d=g.d;b.n=fits(b)?b.amt[0]*b.d/b.amt[1]:0},700);
        if((a.n*b.d)%a.d===0)await toN(b,a.n*b.d/a.d)}};
    await one(g);await wait(400);locked=was;render();api.changed&&api.changed(state())}

  /* ---- counting on screen ---- */
  async function highlight(kind){marks={num:{}};
    if(kind==='parts'||kind==='shaded')for(let i=0;i<B.length;i++){const b=B[i],upto=kind==='parts'?b.d:b.n;marks.num[i]={};
      for(let k=0;k<upto&&!dead;k++){marks.num[i][k]=k+1;render();await wait(420)}await wait(300)}
    /* the dashed lines are a still picture, so they stay up even with reduced motion */
    if(kind==='edges'){marks.edges=true;render();await new Promise(r=>setTimeout(r,2400))}
    else await wait(700);
    marks=null;render()}

  const state=()=>({bars:B.map(b=>({d:b.d,n:b.n,off:b.off})),lined:lined()});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},
    focus(){el.querySelector('.fb-ctl button:not(:disabled)')?.focus({preventScroll:true})},
    destroy(){dead=true;ro&&ro.disconnect();window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);el.innerHTML=''}};
}

/* a picture of bars lined up, one under the other: {n, d} (d equal parts, n coloured from the left) or
   {parts:[widths], n} (parts of different sizes, to show what "not equal" looks like). opts.edges: dashed lines where the colour ends */
function barsPic(items,opts={}){const W=600,X=opts.labels===false?14:54,BW=W-X-14,RH=74,H=items.length*RH+10;let s='',e='';
  items.forEach((it,r)=>{const y=10+r*RH,ws=it.parts||Array(it.d).fill(1),tot=ws.reduce((a,b)=>a+b,0),n=it.n||0,c=(it.color??r)%3;let x=X;
    if(it.label!=null)s+=`<text x="${X-14}" y="${y+38}" class="fb-pl" text-anchor="end">${it.label}</text>`;
    ws.forEach((w,k)=>{const pw=BW*w/tot;s+=`<rect x="${x}" y="${y}" width="${pw}" height="54" class="fb-pr${k<n?' on fb-c'+c:''}"/>`;x+=pw});
    s+=`<rect x="${X}" y="${y}" width="${BW}" height="54" rx="6" class="fb-po"/>`;
    if(opts.edges&&n){const ex=X+BW*ws.slice(0,n).reduce((a,b)=>a+b,0)/tot;e+=`<line x1="${ex}" y1="2" x2="${ex}" y2="${H-2}" class="fb-pe fb-c${c}"/>`}});
  const lab=items.map((it,r)=>`${it.label!=null?'Bar '+it.label+': ':''}${it.parts?`${it.parts.length} parts that are not the same size`:`${partsW(it.d)}, ${it.n||0} coloured`}`).join('. ');
  return`<svg viewBox="0 0 ${W} ${H}" class="vis fbpic" role="img" aria-label="${lab}.">${s}${e}</svg>`}

Object.assign(window.LabTools,{bars,barsPic,frac,fracWords,partName});
})();
