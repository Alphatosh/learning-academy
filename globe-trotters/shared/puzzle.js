/* Globe Trotters map puzzle: drag each piece (a continent, or a province or territory) into its place on the map.
   GeoPuzzle.start(box, cfg) builds one SVG: the map with an empty spot for every piece, and a tray under it holding the
   piece to place. The piece is shown big in the tray and takes its real size when picked up. It snaps in when dropped
   close to its spot (cfg.tol, in map units), or when its spot is tapped (keyboard: Tab to a spot, then Enter).
   Too far away or the wrong spot: it slides back to the tray, and after cfg.hintAfter slips its spot glows.
   cfg: M (map data, as skye.js draws it), places {id:{w,col}}, ids (the pieces, in the order they come),
        joined (spots drawn with no borders between them, for Pros), fs (name size), under/over (extra drawing under and
        over the spots), lakeOver (lakes over the land, as on the Canada map), pinOf(id) (drawing beside a placed name),
        label (the map's name for screen readers), pre (how many pieces start in place: a head start), and the page's hooks:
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
/* The box the tray fits a piece to: its biggest part and the parts near it, so a far island (Fiji on the far edge of the
   world map, with Australia and Oceania) doesn't shrink the piece. d uses only M, L and Z with plain numbers. */
function core(d,W0){const parts=d.split('M').filter(Boolean).map(t=>{const n=t.match(/-?[\d.]+/g).map(Number),xs=n.filter((_,i)=>i%2===0),ys=n.filter((_,i)=>i%2===1);
    const b={x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)};b.a=(b.x1-b.x0)*(b.y1-b.y0);b.cx=(b.x0+b.x1)/2;b.cy=(b.y0+b.y1)/2;return b});
  const big=parts.reduce((m,b)=>b.a>m.a?b:m),near=parts.filter(b=>Math.hypot(b.cx-big.cx,b.cy-big.cy)<W0*0.3);
  const x0=Math.min(...near.map(b=>b.x0)),x1=Math.max(...near.map(b=>b.x1)),y0=Math.min(...near.map(b=>b.y0)),y1=Math.max(...near.map(b=>b.y1));
  return{x:x0,y:y0,width:x1-x0,height:y1-y0}}

function start(box,c){
  const M=c.M,P=c.places,ids=c.ids.slice(),TH=Math.round(Math.max(M.h*0.3,M.w*0.2)),H=M.h+TH,tol=c.tol||40,hintAfter=c.hintAfter||1;
  const lake=M.lake?`<path d="${M.lake}" fill="${SEA}" pointer-events="none"/>`:'';
  /* A shape is drawn twice: a wide edge copy, then the shape on top, so only its outer edge shows (not the borders of the
     countries inside a continent). Spots for Rookies get an edge each; for Pros (joined) all edges come first, so only the
     coast shows and no borders inside the land. */
  const edge=(d,col,w)=>`<path d="${d}" fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" vector-effect="non-scaling-stroke" pointer-events="none"/>`;
  const top=(d,col,more='',w=0.8)=>`<path d="${d}" fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"${more}/>`;
  const spotTop=(id,i)=>top(M.cont[id],SPOT,` class="pz-spot" data-r="${id}" tabindex="0" role="button" aria-label="Empty spot ${i+1}"`,c.joined?2:0.8);
  const spots=c.joined?ids.map(id=>edge(M.cont[id],EDGE,2.2)).join('')+ids.map(spotTop).join(''):ids.map((id,i)=>edge(M.cont[id],EDGE,2.2)+spotTop(id,i)).join('');
  /* as big as fits: the whole puzzle, tray included, stays on one screen */
  const r=(M.w/H).toFixed(3),fit=`display:block;width:100%;max-width:min(100%,calc((100vh - 240px)*${r}));max-width:min(100%,calc((100dvh - 240px)*${r}));margin:0 auto`;
  box.innerHTML=`<svg class="wmap pz" style="${fit}" viewBox="0 0 ${M.w} ${H}" role="group" aria-label="${esc(c.label||'Map puzzle')}">`
    +`<path d="${M.sphere}" fill="${SEA}"/>`+(c.under||'')+(c.lakeOver?'':lake)
    +`<g class="pz-spots">${spots}</g>`
    +`<g class="pz-hint" pointer-events="none"></g><g class="pz-placed" pointer-events="none"></g>`+(c.lakeOver?lake:'')
    +`<path d="${M.sphere}" fill="none" stroke="#2c5f8f" stroke-width="2" pointer-events="none"/>`+(c.over||'')
    +`<g class="pz-names" pointer-events="none"></g>`
    +`<rect class="pz-tray" x="0" y="${M.h}" width="${M.w}" height="${TH}" fill="${TRAY}"/>`
    +`<g class="pz-piece" role="img" aria-label="Puzzle piece"><rect class="pz-hit" fill="#ffffff" fill-opacity="0.001"/><path fill="#1d1f24" stroke="#1d1f24" stroke-width="3.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path stroke-width="0.8" stroke-linejoin="round"/></g></svg>`;
  const svg=box.querySelector('svg'),piece=svg.querySelector('.pz-piece'),[pe,pp]=piece.querySelectorAll('path'),hit=piece.querySelector('.pz-hit'),$s=s=>svg.querySelector(s);
  let cur=0,slips=0,here=0,drag=null,T={x:0,y:0,s:1},home={x:0,y:0,s:1},off=false,busy=false;
  const set=t=>{T=t;piece.style.transform=`translate(${t.x}px,${t.y}px) scale(${t.s})`};
  const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
  const id=()=>ids[cur];
  function next(){if(off)return;busy=false;here=0;$s('.pz-hint').innerHTML='';
    if(cur>=ids.length){piece.style.display='none';/* the whole map is done: no empty tray under it */const n=svg.viewBox.baseVal;n.height=M.h;$s('.pz-tray').remove();c.onDone&&c.onDone(slips);return}
    const k=id();pe.setAttribute('d',M.cont[k]);pp.setAttribute('d',M.cont[k]);pp.setAttribute('fill',P[k].col);pp.setAttribute('stroke',P[k].col);piece.style.display='';piece.setAttribute('aria-label','Puzzle piece: '+P[k].w);
    piece.classList.add('pz-still');const b=core(M.cont[k],M.w),s=fitOf(b.width,b.height,M.w,TH);
    /* an invisible box around the piece's main part, so a thin or small piece is easy to pick up with a finger */
    const pad=Math.max(b.width,b.height)*0.12;hit.setAttribute('x',b.x-pad);hit.setAttribute('y',b.y-pad);hit.setAttribute('width',b.width+2*pad);hit.setAttribute('height',b.height+2*pad);
    home={x:M.w/2-s*(b.x+b.width/2),y:M.h+TH/2-s*(b.y+b.height/2),s};set(home);void piece.getBoundingClientRect();piece.classList.remove('pz-still');
    c.onNext&&c.onNext(k,cur+1,ids.length)}
  function place(){busy=true;const k=id();set({x:0,y:0,s:1});
    setTimeout(()=>{if(off)return;piece.style.display='none';
      $s('.pz-placed').insertAdjacentHTML('beforeend',edge(M.cont[k],'#1d1f24',2.6)+top(M.cont[k],P[k].col));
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
    /* close enough counts: the allowance is at least about a fingertip on screen, so a small phone screen isn't harder,
       and letting go with the finger over the right spot counts too */
    const r=svg.getBoundingClientRect(),u=r.width/svg.viewBox.baseVal.width||1,near=Math.max(tol,34/u);
    const over=document.elementsFromPoint?document.elementsFromPoint(e.clientX,e.clientY).some(el=>el.classList&&el.classList.contains('pz-spot')&&el.dataset.r===id()):false;
    if(Math.hypot(T.x,T.y)<=near||(d.moved&&over))place();
    else if(!d.moved){set(home);c.onTapPiece&&c.onTapPiece(id())}   // a tap on the piece: say the question again
    else c.onSlip&&c.onSlip(slip())};
  /* On a phone or tablet the browser would take a finger on the piece as scrolling the page and cancel the drag (touch-action
     isn't honoured on shapes inside an SVG in every browser), so touches on the piece don't scroll, and nor does a drag. */
  piece.addEventListener('touchstart',e=>{if(!off&&!busy)e.preventDefault()},{passive:false});
  svg.addEventListener('touchmove',e=>{if(drag)e.preventDefault()},{passive:false});
  piece.addEventListener('pointerup',up);piece.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pid){drag=null;piece.classList.remove('pz-drag');set(home)}});
  /* tapping a spot (or Enter on it) puts the piece there */
  const tapSpot=el=>{if(off||busy||drag||!el)return;if(el.dataset.r===id())place();else c.onSlip&&c.onSlip(slip())};
  svg.addEventListener('click',e=>tapSpot(e.target.closest('.pz-spot')));
  svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.pz-spot')){e.preventDefault();tapSpot(e.target.closest('.pz-spot'))}});
  /* a head start: the first pieces are already in their places */
  for(let i=0;i<(c.pre||0)&&cur<ids.length-1;i++){const k=id();$s('.pz-placed').insertAdjacentHTML('beforeend',edge(M.cont[k],'#1d1f24',2.6)+top(M.cont[k],P[k].col));
    const sp=$s(`.pz-spot[data-r="${k}"]`);sp.setAttribute('tabindex','-1');sp.setAttribute('aria-label',P[k].w);sp.style.pointerEvents='none';
    const L=M.label[k];if(L)$s('.pz-names').insertAdjacentHTML('beforeend',(c.pinOf?c.pinOf(k):'')+`<text x="${L[0]}" y="${L[1]}" text-anchor="middle" dominant-baseline="middle" paint-order="stroke" stroke="#ffffff" stroke-width="6" stroke-linejoin="round" fill="#1d1f24" font-size="${c.fs||24}" font-weight="800" font-family="'Baloo 2',Nunito,sans-serif">${esc(P[k].w)}</text>`);cur++}
  next();
  return{next,stop(){off=true},svg}}

/* The puzzle screen a room shows (same in every room): the piece count, Skye and the question, the puzzle, and the
   "done" card with stars. r: A (Academy), stage (element), cfg for start(), sayName(id) (what the piece is called aloud),
   key (where the best stars are saved), skill(id) (the miss to count on a slip), stars(slips), title and doneLine
   (the "done" card's heading and the line under it), after(fn) (moving on once the voice is quiet), buddy (Skye's SVG),
   and save(stars) for a room that keeps its own best stars (one puzzle per level): it returns {html, say, next} to add a
   sticker, a line and a "Next" link ({href, name}) to the "done" card, and then key isn't used. */
/* the puzzle's look, added to the page once */
const CSS=`.pz{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.pz .pz-piece{transition:transform .32s ease;cursor:grab;touch-action:none;transform-origin:0 0;filter:drop-shadow(0 6px 6px rgba(0,0,0,.28))}
.pz .pz-piece.pz-drag,.pz .pz-piece.pz-still{transition:none}.pz .pz-piece.pz-drag{cursor:grabbing}
.pz .pz-spot{cursor:pointer}.pz .pz-spot:focus{outline:none}.pz .pz-spot:focus-visible{fill:#ffe9a8;stroke:#ffe9a8}
.pz-glow{animation:pzglow 1.1s ease-in-out infinite alternate}@keyframes pzglow{from{opacity:.35}to{opacity:.95}}
.pzcount{font:800 20px 'Baloo 2',sans-serif;margin:0}
@media(prefers-reduced-motion:reduce){.pz .pz-piece{transition:none}.pz-glow{animation:none;opacity:.8}}`;
function room(r){if(!document.getElementById('pzcss')){const st=document.createElement('style');st.id='pzcss';st.textContent=CSS;document.head.appendChild(st)}
const A=r.A,$=s=>r.stage.querySelector(s),Bud=window.Buddy&&r.buddy?window.Buddy:null,fx=(k,n)=>{if(window.Fx)window.Fx[k](n)};
  const face=(m,ms)=>{if(Bud)Bud.mood($('#doneBuddy')||$('#qSkye'),m,ms)};
  r.stage.innerHTML=`<div class="card qcard">
    <p class="pzcount" id="pzCount"></p>
    <div class="prompt" id="qPrompt">${Bud?Bud.html(r.buddy,'Skye the snow goose: hear the question again').replace('<button','<button id="qSkye"'):''}<button class="spk" id="qSay" aria-label="Hear the question">🔊</button><p id="qText"></p></div>
    <div id="pzMap" style="width:100%"></div>
    <p class="hint" id="pzHint">Drag the piece onto the map, or tap the spot where it goes.</p>
    <div class="done" id="done" hidden></div></div>`;
  let ask='',placed=0,p=null;const say=()=>A.say(ask);$('#qSay').onclick=say;const sb=$('#qSkye');if(sb)sb.onclick=()=>{fx('pop');face('happy',900);say()};
  p=start($('#pzMap'),{...r.cfg,
    onNext:(id,n,t)=>{face('idle');$('#pzCount').textContent=`Piece ${n} of ${t}`;ask=W.ask(r.sayName(id));$('#qText').textContent=ask;say()},
    onTapPiece:say,
    onPlace:id=>{face('happy');fx('right',placed++);A.say(r.cfg.places[id].w);r.after(()=>p.next(),A.reduce?700:1100)},
    onMiss:id=>A.miss(r.skill(id)),
    onSlip:hint=>{face('think',60000);fx('wrong');A.say(hint?HINT:SLIP)},
    onDone:slips=>{const st=r.stars(slips);A.addStars(st);const ex=r.save?r.save(st)||{}:(A.set(r.key,Math.max(A.get(r.key,0),st)),{});
      ['#qPrompt','#pzCount','#pzHint'].forEach(k=>$(k).hidden=true);
      const d=$('#done'),ss=`star${st>1?'s':''}`;d.innerHTML=`<h2>${esc(r.title)}</h2><div class="bigstars" role="img" aria-label="${st} of 3 stars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div>
        <p>${esc(r.doneLine)} You earned ${st} ${ss}.${st<3?` ${esc(r.better)}`:''}</p>${ex.html||''}
        <div class="row" style="justify-content:center">${ex.next?`<a class="btn acc" href="${ex.next.href}">Next: ${esc(ex.next.name)} &rarr;</a>`:''}<button class="btn ${ex.next?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Back to Globe Trotters</a></div>`;
      d.hidden=false;A.confetti();fx('done');
      if(Bud){d.insertAdjacentHTML('afterbegin',Bud.html(r.buddy,'Skye the snow goose, dancing').replace('<button','<button id="doneBuddy" tabindex="-1"'));face('dance')}
      A.say(`${r.title} You earned ${st} ${ss}.`+(ex.say?' '+ex.say:''));$('#again').onclick=()=>{r.again();r.stage.scrollIntoView({block:'start'})};d.scrollIntoView({block:'nearest'})}});
  r.stage.scrollIntoView({block:'start'});return p}
/* the "done" line said aloud, for the recorded voice */
const doneLines=title=>[1,2,3].map(n=>`${title} You earned ${n} star${n>1?'s':''}.`);

Object.assign(W,{start,room,lines,doneLines,ask,SLIP,HINT});
})(typeof window!=='undefined'?(window.GeoPuzzle=window.GeoPuzzle||{}):module.exports);
