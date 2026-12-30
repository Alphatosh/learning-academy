/* Globe Trotters map puzzle: drag each piece (a continent, or a province or territory) into its place on the map.
   GeoPuzzle.start(box, cfg) builds one SVG: the map with an empty spot for every piece, and a tray under it holding the
   piece to place. The piece is shown big in the tray and takes its real size when picked up. It snaps in when dropped
   close to its spot (cfg.tol, in map units), or when its spot is tapped (keyboard: Tab to a spot, then Enter).
   Too far away or the wrong spot: it slides back to the tray, and after cfg.hintAfter slips its spot glows.
   cfg: M (map data, as skye.js draws it), places {id:{w,col}}, ids (the pieces, in the order they come),
        joined (spots drawn with no borders between them, for Pros), fs (name size), under/over (extra drawing under and
        over the spots), lakeOver (lakes over the land, as on the Canada map), pinOf(id) (drawing beside a placed name),
        label (the map's name for screen readers), and the page's hooks:
        onNext(id, n, total) a new piece is in the tray; onPlace(id, slips) it went in; onMiss(id) a slip;
        onDone(slips) every piece is in. stop() calls the puzzle off (leaving the page).
   GeoPuzzle.lines(names) lists the lines a page says around it, for the recorded voice (names: what each piece is called aloud).
   No page code runs at load, so lines() also runs in Node. */
(function(W){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEA='#4f8fcc',SPOT='#f3ede2',EDGE='#9c8f7a',TRAY='#efe2cc',NS='http://www.w3.org/2000/svg';
/* what the page says: the question for each piece, a slip, a slip with the glowing hint */
const ask=n=>`Where does ${n} go? Drag it to its place on the map.`;
const SLIP='Not quite. Try again.',HINT='Not quite. Look for the glowing spot.';
const lines=names=>[...names.map(ask),SLIP,HINT];
const fitOf=(bw,bh,W0,H0)=>Math.min(W0*0.86/bw,H0*0.8/bh,4);

function start(box,c){
  const M=c.M,P=c.places,ids=c.ids.slice(),TH=Math.round(M.h*0.3),H=M.h+TH,tol=c.tol||40,hintAfter=c.hintAfter||1;
  const lake=M.lake?`<path d="${M.lake}" fill="${SEA}" pointer-events="none"/>`:'';
  const spot=id=>c.joined?`fill="${SPOT}" stroke="${SPOT}" stroke-width="1"`:`fill="${SPOT}" stroke="${EDGE}" stroke-width="1.6" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"`;
  /* as big as fits: the whole puzzle, tray included, stays on one screen */
  const r=(M.w/H).toFixed(3),fit=`display:block;width:100%;max-width:min(100%,calc((100vh - 140px)*${r}));max-width:min(100%,calc((100dvh - 140px)*${r}));margin:0 auto`;
  box.innerHTML=`<svg class="wmap pz" style="${fit}" viewBox="0 0 ${M.w} ${H}" role="group" aria-label="${esc(c.label||'Map puzzle')}">`
    +`<path d="${M.sphere}" fill="${SEA}"/>`+(c.under||'')+(c.lakeOver?'':lake)
    +`<g class="pz-spots">${ids.map((id,i)=>`<path class="pz-spot" data-r="${id}" d="${M.cont[id]}" ${spot(id)} stroke-linejoin="round" tabindex="0" role="button" aria-label="Empty spot ${i+1}"/>`).join('')}</g>`
    +`<g class="pz-hint" pointer-events="none"></g><g class="pz-placed" pointer-events="none"></g>`+(c.lakeOver?lake:'')
    +`<path d="${M.sphere}" fill="none" stroke="#2c5f8f" stroke-width="2" pointer-events="none"/>`+(c.over||'')
    +`<g class="pz-names" pointer-events="none"></g>`
    +`<rect class="pz-tray" x="0" y="${M.h}" width="${M.w}" height="${TH}" fill="${TRAY}"/>`
    +`<g class="pz-piece" role="img" aria-label="Puzzle piece"><path stroke="#1d1f24" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g></svg>`;
  const svg=box.querySelector('svg'),piece=svg.querySelector('.pz-piece'),pp=piece.firstChild,$s=s=>svg.querySelector(s);
  let cur=0,slips=0,here=0,drag=null,T={x:0,y:0,s:1},home={x:0,y:0,s:1},off=false,busy=false;
  const set=t=>{T=t;piece.style.transform=`translate(${t.x}px,${t.y}px) scale(${t.s})`};
  const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
  const id=()=>ids[cur];
  function next(){if(off)return;busy=false;here=0;$s('.pz-hint').innerHTML='';
    if(cur>=ids.length){piece.style.display='none';c.onDone&&c.onDone(slips);return}
    const k=id();pp.setAttribute('d',M.cont[k]);pp.setAttribute('fill',P[k].col);piece.style.display='';piece.setAttribute('aria-label','Puzzle piece: '+P[k].w);
    piece.classList.add('pz-still');const b=pp.getBBox(),s=fitOf(b.width,b.height,M.w,TH);
    home={x:M.w/2-s*(b.x+b.width/2),y:M.h+TH/2-s*(b.y+b.height/2),s};set(home);void piece.getBoundingClientRect();piece.classList.remove('pz-still');
    c.onNext&&c.onNext(k,cur+1,ids.length)}
  function place(){busy=true;const k=id();set({x:0,y:0,s:1});
    setTimeout(()=>{if(off)return;piece.style.display='none';
      $s('.pz-placed').insertAdjacentHTML('beforeend',`<path d="${M.cont[k]}" fill="${P[k].col}" stroke="#1d1f24" stroke-width="1.4" stroke-linejoin="round" vector-effect="non-scaling-stroke" class="pz-in"/>`);
      const sp=$s(`.pz-spot[data-r="${k}"]`);sp.setAttribute('tabindex','-1');sp.setAttribute('aria-label',P[k].w);sp.style.pointerEvents='none';
      const L=M.label[k];if(L)$s('.pz-names').insertAdjacentHTML('beforeend',(c.pinOf?c.pinOf(k):'')+`<text x="${L[0]}" y="${L[1]}" text-anchor="middle" dominant-baseline="middle" paint-order="stroke" stroke="#ffffff" stroke-width="6" stroke-linejoin="round" fill="#1d1f24" font-size="${c.fs||24}" font-weight="800" font-family="'Baloo 2',Nunito,sans-serif">${esc(P[k].w)}</text>`);
      const n=here;cur++;c.onPlace&&c.onPlace(k,n)},matchMedia('(prefers-reduced-motion: reduce)').matches?60:340)}
  function slip(){slips++;here++;set(home);c.onMiss&&c.onMiss(id());
    if(here>=hintAfter){const d=M.cont[id()];$s('.pz-hint').innerHTML=`<path class="pz-glow" d="${d}" fill="#ffe27a" stroke="#e0a400" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}
    return here>=hintAfter}
  /* dragging: the piece keeps the same point under the finger as it grows to its real size */
  piece.addEventListener('pointerdown',e=>{if(off||busy||drag)return;e.preventDefault();try{piece.setPointerCapture(e.pointerId)}catch(_){}
    const p=pt(e),L={x:(p.x-T.x)/T.s,y:(p.y-T.y)/T.s};drag={L,pid:e.pointerId,p0:p,moved:false};piece.classList.add('pz-drag');set({x:p.x-L.x,y:p.y-L.y,s:1})});
  piece.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;const p=pt(e);if(Math.hypot(p.x-drag.p0.x,p.y-drag.p0.y)>8)drag.moved=true;set({x:p.x-drag.L.x,y:p.y-drag.L.y,s:1})});
  const up=e=>{if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;piece.classList.remove('pz-drag');
    if(Math.hypot(T.x,T.y)<=tol)place();
    else if(!d.moved){set(home);c.onTapPiece&&c.onTapPiece(id())}   // a tap on the piece: say the question again
    else c.onSlip&&c.onSlip(slip())};
  piece.addEventListener('pointerup',up);piece.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pid){drag=null;piece.classList.remove('pz-drag');set(home)}});
  /* tapping a spot (or Enter on it) puts the piece there */
  const tapSpot=el=>{if(off||busy||drag||!el)return;if(el.dataset.r===id())place();else c.onSlip&&c.onSlip(slip())};
  svg.addEventListener('click',e=>tapSpot(e.target.closest('.pz-spot')));
  svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.pz-spot')){e.preventDefault();tapSpot(e.target.closest('.pz-spot'))}});
  next();
  return{next,stop(){off=true},svg}}

Object.assign(W,{start,lines,ask,SLIP,HINT});
})(typeof window!=='undefined'?(window.GeoPuzzle=window.GeoPuzzle||{}):module.exports);
