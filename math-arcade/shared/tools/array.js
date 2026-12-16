/* Hands-on Lab tool: Array builder.
   Dots in straight rows (across) and columns (down). The child builds an array with ＋/− next to Rows and Columns,
   or by tapping a dot (or dragging) to make it the bottom-right corner. They can turn the array on its side
   (3 rows of 4 becomes 4 rows of 3), and cut it into a top part and a bottom part (the break-apart trick:
   7 × 6 = 5 × 6 + 2 × 6) by tapping a dot in the row the cut goes under, or with ▲ / ▼.
   Same parts as rings.js, blocks.js, line.js and bars.js: draw it, let the child move things (tap, drag, keyboard),
   check it, report its state, and do a "watch me" move.

   LabTools.array(el, setup, api) -> tool
     setup: {rows, cols, build, max, turn, cut, at, total, hideCounts}
       rows, cols  the array to start with (default 1 × 1)
       build       the child can change the rows and columns (＋/−, tap a dot, or drag)
       max         the most rows and columns when building (default 10)
       turn        show the ↻ Turn it button
       cut         the child can cut the array into a top part and a bottom part;  at: start with the cut under this row
       total       write how many dots there are (3 × 4 = 12) in the caption
       hideCounts  write nothing about the array (for "how many rows?" and "which fact?" questions)
     api.nudge(text, el)  called right away when a move isn't allowed;  api.goal()  the current step's goal
   tool.check(goal) -> {ok, msg}   goal: {kind:'size', r, c}     r rows of c
                                         {kind:'turned'}         turned on its side from how it started
                                         {kind:'cut', top}       the cut is under row `top`
                                         {kind:'all', goals:[...]}
   tool.auto(goal)  -> Promise     "watch me": does the step slowly
   tool.highlight(kind) -> Promise  'rows' (count by the row: 6, 12, 18 …, starting again in the bottom part)
                                    'cols' (count by the column) | 'rownum' (numbers the rows 1, 2, 3) | 'colnum' | 'parts' (each part's total)
   tool.lock(on), tool.state(), tool.focus(), tool.destroy()
   LabTools.arrayPic(r, c, opts)   a still picture; opts {cut, labels} (labels: write each part's times fact beside it) */
window.LabTools=window.LabTools||{};
(()=>{
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const rowsW=n=>n===1?'1 row':n+' rows',colsW=n=>n===1?'1 column':n+' columns',dotsW=n=>n===1?'1 dot':n+' dots';

function array(el,setup,api={}){
  const MAX=setup.max||10,build=!!setup.build,canTurn=!!setup.turn,canCut=!!setup.cut;
  const S={r:Math.max(1,Math.min(MAX,setup.rows||1)),c:Math.max(1,Math.min(MAX,setup.cols||1)),cut:0};
  if(setup.at)S.cut=Math.max(0,Math.min(setup.at,S.r-1));
  const start={r:S.r,c:S.c};
  let locked=false,dead=false,marks=null,focusNext=null,drag=null,skipClick=false,note='',busy=false;
  const nudge=(t,x)=>{api.nudge&&api.nudge(t,x)};
  const goal=()=>api.goal&&api.goal();
  const goals=k=>{const g=goal();return[].concat(g&&g.kind==='all'?g.goals:g||[]).filter(x=>x.kind===k)};

  /* ---- drawing ---- */
  function cap(){if(setup.hideCounts)return note;const {r,c,cut}=S,tot=setup.total;
    const part=n=>tot?`${n} × ${c} = <b>${n*c}</b>`:`${rowsW(n)} of ${c}`;
    const t=cut?`<span class="ar-pa">Top: ${part(cut)}</span> · <span class="ar-pb">Bottom: ${part(r-cut)}</span>`
      :`<b>${rowsW(r)} of ${c}</b>${tot?` = ${r} × ${c}`:''}`;  /* the whole product is never written: lessons ask for it */
    return t+(note?`<br><span class="ar-note">${note}</span>`:'')}
  function aria(){const {r,c,cut}=S;if(setup.hideCounts)return'An array of dots in rows and columns.';
    return`An array of dots: ${rowsW(r)} of ${c}${setup.hideCounts?'':`, ${dotsW(r*c)} in all`}.`+(cut?` It is cut under row ${cut}: ${rowsW(cut)} on top and ${rowsW(r-cut)} below.`:'')}
  function render(){if(dead)return;
    const live=!locked,gr=build&&live&&S.r<MAX?1:0,gc=build&&live&&S.c<MAX?1:0,R=S.r+gr,C=S.c+gc;let cells='';
    for(let i=0;i<R;i++){
      if(S.cut&&i===S.cut)cells+=`<i class="ar-cut" aria-hidden="true"></i>`;
      for(let j=0;j<C;j++){const on=i<S.r&&j<S.c,m=marks&&marks[i+','+j];
        cells+=`<span class="ar-d${on?' on '+(S.cut&&i>=S.cut?'pb':'pa'):' gh'}" data-r="${i}" data-c="${j}">${m!=null?`<b class="ar-m">${m}</b>`:''}</span>`}}
    let ctl='';
    if(live&&build)ctl+=['r','c'].map(k=>{const n=S[k],w=k==='r'?'Rows':'Columns',one=k==='r'?'row':'column';
      return`<div class="ar-seg" role="group" aria-label="${w}"><span class="ar-l">${w}</span><button data-d${k}="-1" aria-label="One ${one} less"${n>1?'':' disabled'}>−</button><b class="ar-n" aria-live="polite">${n}</b><button data-d${k}="1" aria-label="One more ${one}"${n<MAX?'':' disabled'}>＋</button></div>`}).join('');
    if(live&&canTurn)ctl+=`<button class="ar-b" data-turn="1"><span aria-hidden="true">↻</span> Turn it</button>`;
    if(live&&canCut)ctl+=`<div class="ar-seg" role="group" aria-label="Cut the array"><span class="ar-l"><span aria-hidden="true">✂</span> Cut</span><button class="ar-b" data-cut="-1"${S.cut?'':' disabled'}><span aria-hidden="true">▲</span> Higher</button><button class="ar-b" data-cut="1"${S.cut<S.r-1?'':' disabled'}><span aria-hidden="true">▼</span> Lower</button></div>`;
    el.innerHTML=`<div class="ar${locked?' locked':''}${build&&live?' ar-build':''}${canCut&&live?' ar-cutting':''}"><div class="ar-cap" aria-live="polite">${cap()}</div>
      <div class="ar-box"><div class="ar-grid" style="--n:${C}" role="img" aria-label="${aria()}">${cells}</div></div>
      ${ctl?`<div class="ar-ctl">${ctl}</div>`:''}</div>`;
    if(focusNext){const fs=[].concat(focusNext,'.ar-ctl button');focusNext=null;let t=null;for(const f of fs){t=el.querySelector(f+':not(:disabled)');if(t)break}
      (t||el.closest('.lp')?.querySelector('.lp-done'))?.focus({preventScroll:true})}}
  const changed=()=>{render();api.changed&&api.changed(state())};

  /* ---- moves ---- */
  /* going past the size the step asks for gets a nudge right away */
  function over(){for(const g of goals('size')){
    if(S.r===g.c&&S.c===g.r&&g.r!==g.c)return`That’s ${rowsW(S.r)} of ${S.c}. We need ${rowsW(g.r)} of ${g.c}. Rows go across, and columns go down.`;
    if(S.r>g.r)return`That’s ${rowsW(S.r)}. We need ${g.r}. Tap − next to Rows.`;
    if(S.c>g.c)return`That’s ${S.c} in each row. We need ${g.c}. Tap − next to Columns.`}return''}
  function setSize(r,c,how,sel){r=Math.max(1,Math.min(MAX,r));c=Math.max(1,Math.min(MAX,c));if(r===S.r&&c===S.c)return;
    const grew=r>S.r||c>S.c;S.r=r;S.c=c;S.cut=Math.min(S.cut,S.r-1);note='';
    focusNext=how==='key'?sel:null;changed();
    if(grew&&how!=='drag'){const m=over();if(m)nudge(m,el.querySelector('.ar-grid'))}}
  /* the numbers change first, so "I'm done" pressed during the animation already sees the turned array */
  async function turn(how){if(busy)return;busy=true;const g=el.querySelector('.ar-grid');[S.r,S.c]=[S.c,S.r];S.cut=0;
    if(g&&!reduce()){g.classList.add('ar-turn');await wait(560)}
    busy=false;note=`Turned! Now it’s ${rowsW(S.r)} of ${S.c}. Same dots.`;
    focusNext=how==='key'?'[data-turn]':null;changed()}
  function setCut(n,how,sel){n=Math.max(0,Math.min(S.r-1,n));if(n===S.cut)return;S.cut=n;note='';focusNext=how==='key'?sel:null;changed()}

  /* the click that ends a drag is skipped (a key press never is) */
  el.addEventListener('click',e=>{if(dead)return;const how=e.detail===0?'key':'tap';if(skipClick&&how==='tap'){skipClick=false;return}if(locked||busy)return;
    const b=e.target.closest('button');
    if(b&&el.contains(b)){
      if(b.dataset.dr){setSize(S.r+ +b.dataset.dr,S.c,how,[`[data-dr="${b.dataset.dr}"]`,'[data-dr]']);return}
      if(b.dataset.dc){setSize(S.r,S.c+ +b.dataset.dc,how,[`[data-dc="${b.dataset.dc}"]`,'[data-dc]']);return}
      if(b.dataset.turn){turn(how);return}
      if(b.dataset.cut){setCut(S.cut+ +b.dataset.cut,how,[`[data-cut="${b.dataset.cut}"]`,'[data-cut]']);return}}
    const d=e.target.closest('.ar-d');if(!d)return;const i=+d.dataset.r,j=+d.dataset.c;
    if(build){setSize(i+1,j+1,'tap');return}
    if(canCut){if(i>=S.r)return;if(i===S.r-1){nudge(`The cut goes under the row you tap. Tap a row higher up.`,el.querySelector('.ar-grid'));return}
      setCut(i+1,'tap');return}
    if(canTurn)nudge('Tap <b>↻ Turn it</b> to turn the array.',el.querySelector('.ar-grid'))});

  /* building by dragging: the dot under the finger is the bottom-right corner */
  const cellAt=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t||!el.contains(t))return null;return t.closest('.ar-d')};
  el.addEventListener('pointerdown',e=>{if(dead||locked||busy||!build||e.button>0)return;const d=e.target.closest('.ar-d');if(!d)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,on:false}});
  const onMove=e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true}
    e.preventDefault();const d=cellAt(e.clientX,e.clientY);if(!d)return;let r=+d.dataset.r+1,c=+d.dataset.c+1;
    /* a new ghost row appears under the finger as the array grows; while a size goal is on, a drag stops at its size */
    const g=goals('size')[0];if(g){r=Math.min(r,Math.max(g.r,S.r));c=Math.min(c,Math.max(g.c,S.c))}setSize(r,c,'drag')};
  const onUp=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;skipClick=true;setTimeout(()=>skipClick=false,60);
    const m=over();if(m)nudge(m,el.querySelector('.ar-grid'))};
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);

  /* ---- checking what was built ---- */
  function check(g){
    if(g.kind==='all'){for(const x of g.goals){const r=check(x);if(!r.ok)return r}return{ok:true}}
    if(g.kind==='size'){if(S.r===g.r&&S.c===g.c)return{ok:true};
      if(S.r===g.c&&S.c===g.r)return{ok:false,msg:`That’s ${rowsW(S.r)} of ${S.c}. We need ${rowsW(g.r)} of ${g.c}. Rows go across, and columns go down.`};
      if(S.r!==g.r)return{ok:false,msg:`The array has ${rowsW(S.r)}. We need ${rowsW(g.r)}.`};
      return{ok:false,msg:`Each row has ${dotsW(S.c)}. We need ${g.c} in each row.`}}
    if(g.kind==='turned'){if(S.r===start.c&&S.c===start.r&&start.r!==start.c)return{ok:true};
      return{ok:false,msg:`It’s still ${rowsW(S.r)} of ${S.c}. Tap <b>↻ Turn it</b> to turn the array.`}}
    if(g.kind==='cut'){if(S.cut===g.top)return{ok:true};
      if(!S.cut)return{ok:false,msg:`There’s no cut yet. Tap a dot in row ${g.top}: the cut goes under it.`};
      return{ok:false,msg:`The top part has ${rowsW(S.cut)}. We need ${g.top}. Move the cut ${S.cut<g.top?'lower':'higher'}.`}}
    return{ok:false,msg:''}}

  /* ---- "watch me": the step done slowly ---- */
  async function auto(g){const was=locked;locked=true;note='';render();
    const step=async(f,ms=380)=>{if(dead)return;f();render();await wait(ms)};
    const one=async g=>{if(dead||check(g).ok)return;
      if(g.kind==='all'){for(const x of g.goals)await one(x);return}
      if(g.kind==='size'){while(S.r!==g.r&&!dead)await step(()=>{S.r+=Math.sign(g.r-S.r);S.cut=Math.min(S.cut,S.r-1)});
        while(S.c!==g.c&&!dead)await step(()=>{S.c+=Math.sign(g.c-S.c)});return}
      if(g.kind==='turned'){const gr=el.querySelector('.ar-grid');if(gr&&!reduce()){gr.classList.add('ar-turn');await wait(560)}
        await step(()=>{[S.r,S.c]=[S.c,S.r];S.cut=0},500);return}
      if(g.kind==='cut'){while(S.cut!==g.top&&!dead)await step(()=>{S.cut+=Math.sign(g.top-S.cut)},450)}};
    await one(g);await wait(400);locked=was;render();api.changed&&api.changed(state())}

  /* ---- counting on screen ---- */
  async function highlight(kind){marks={};const {r,c,cut}=S;
    const put=async(k,v,ms=520)=>{if(dead)return;marks[k]=v;render();await wait(ms)};
    if(kind==='rows')for(let i=0;i<r;i++)await put(`${i},${c-1}`,c*(i-(cut&&i>=cut?cut:0)+1));
    if(kind==='cols')for(let j=0;j<c;j++)await put(`${r-1},${j}`,r*(j+1));
    if(kind==='rownum')for(let i=0;i<r;i++)await put(`${i},0`,i+1);
    if(kind==='colnum')for(let j=0;j<c;j++)await put(`0,${j}`,j+1);
    if(kind==='parts'){if(cut)await put(`${cut-1},${c-1}`,cut*c,700);await put(`${r-1},${c-1}`,(r-cut)*c,700)}
    await wait(900);marks=null;render()}

  const state=()=>({rows:S.r,cols:S.c,cut:S.cut,turned:S.r===start.c&&S.c===start.r&&start.r!==start.c});
  render();
  return{check,auto,highlight,state,lock(on){locked=!!on;render()},
    focus(){el.querySelector('.ar-ctl button:not(:disabled)')?.focus({preventScroll:true})},
    destroy(){dead=true;window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);el.innerHTML=''}};
}

/* a still picture of an array. opts.cut: a dashed cut under that row; opts.labels: each part's times fact beside it */
function arrayPic(r,c,opts={}){const cut=opts.cut&&opts.cut<r?opts.cut:0,S=32,X=16,Y=16,gap=cut?22:0,lab=opts.labels;
  if(opts.and){/* two arrays side by side in one picture, so the dots are the same size */
    /* each fact is written under its array, and there's a gap between the two */
    const [r2,c2]=opts.and,a=arrayPic(r,c),b=arrayPic(r2,c2),wh=x=>x.match(/viewBox="0 0 (\S+) (\S+)"/).slice(1).map(Number),
      [w1,h1]=wh(a),[w2,h2]=wh(b),G=40,H=Math.max(h1,h2)+(lab?40:0),inner=x=>x.replace(/^<svg[^>]*>|<\/svg>$/g,''),
      fact=(rr,cc,x,w)=>lab?`<text x="${x+w/2}" y="${H-10}" class="ap-l" text-anchor="middle">${rr} × ${cc} = ${rr*cc}</text>`:'';
    return`<svg viewBox="0 0 ${w1+G+w2} ${H}" class="vis arpic" style="max-width:${w1+G+w2}px" role="img" aria-label="Two arrays: ${rowsW(r)} of ${c}, and ${rowsW(r2)} of ${c2}.">${inner(a)}<g transform="translate(${w1+G} 0)">${inner(b)}</g>${fact(r,c,0,w1)}${fact(r2,c2,w1+G,w2)}</svg>`}
  const W=X*2+c*S+(lab?190:0),H=Y*2+r*S+gap;let s='';
  for(let i=0;i<r;i++)for(let j=0;j<c;j++){const y=Y+i*S+(cut&&i>=cut?gap:0)+S/2;s+=`<circle cx="${X+j*S+S/2}" cy="${y}" r="11" class="ap-d ${cut&&i>=cut?'pb':'pa'}"/>`}
  if(cut){const y=Y+cut*S+gap/2;s+=`<line x1="${X-6}" y1="${y}" x2="${X+c*S+6}" y2="${y}" class="ap-cut"/>`}
  const fact=(n,top)=>`<text x="${X+c*S+18}" y="${top+n*S/2+9}" class="ap-l">${n} × ${c} = ${n*c}</text>`;
  if(lab){if(cut){s+=fact(cut,Y);s+=fact(r-cut,Y+cut*S+gap)}else s+=fact(r,Y)}
  const al=`An array: ${rowsW(r)} of ${c}`+(cut?`, cut into ${rowsW(cut)} of ${c} and ${rowsW(r-cut)} of ${c}`:'')+'.';
  return`<svg viewBox="0 0 ${W} ${H}" class="vis arpic" style="max-width:${W}px" role="img" aria-label="${al}">${s}</svg>`}

Object.assign(window.LabTools,{array,arrayPic});
})();
