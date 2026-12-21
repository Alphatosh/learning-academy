/* 🛝 Ramps & Forces pictures: the ramp, the push and the tug-of-war, drawn as SVG and moved by the models in forces.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(what), model}
     kind: 'ramp' | 'push' | 'tug'. opts: {label ('Cart A'), colour ('a' | 'b'), zone [from,to] m, ghosts [{d,n}], still (no ▶ yet)}
   The ramp isn't drawn to scale with the floor (a 1.2 m ramp would be tiny next to a 12 m floor); the floor's metre marks are. */
window.Scenes=(()=>{
const F=Forces,esc=Phys.esc;
const W=640,H=232,GY=178;
const COL={a:'#1f6fc0',b:'#e07a1f'};
const SURFCOL={ice:'#bfe6f7',wood:'#c58a4a',carpet:'#9b3b6a',grass:'#4f9a3a'};
/* Where each kind's floor starts and how many pixels make a metre. */
const FL={ramp:{x0:200,px:35},push:{x0:104,px:43},tug:{x0:220,px:40}};
/* The tug-of-war has its own, smaller picture (440 × 196), so the pullers stay big on a phone. */
const TW=440,TH=196,TGY=150,gy=kind=>kind==='tug'?TGY:GY;
const fx=(kind,m)=>FL[kind].x0+m*FL[kind].px;
const RL=140,PXM=RL/F.RAMP; /* the ramp: 140 px long on screen */

function cart(col,letter,bricks){let b='';for(let i=0;i<bricks;i++)b+=`<rect x="${-20+i*14}" y="-44" width="12" height="12" rx="2" fill="#c0392b" stroke="#7a1f14" stroke-width="2"/>`;
  return`<g class="cart">${b}<rect x="-26" y="-32" width="52" height="22" rx="6" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
    <text x="0" y="-16" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="15" fill="#fff">${letter}</text>
    <circle cx="-14" cy="-7" r="7" fill="#26282e"/><circle cx="14" cy="-7" r="7" fill="#26282e"/><circle cx="-14" cy="-7" r="2.5" fill="#ccc"/><circle cx="14" cy="-7" r="2.5" fill="#ccc"/></g>`}
function ticks(kind,from,to,every=1,label=2){let s='';for(let m=from;m<=to;m+=every){const x=fx(kind,m);s+=`<line class="sc-tick" x1="${x}" x2="${x}" y1="${gy(kind)+14}" y2="${gy(kind)+(m%label===0?26:21)}"/>`;
  if(m%label===0)s+=`<text class="sc-text" x="${x}" y="${gy(kind)+42}" text-anchor="middle" font-size="21">${m}${m===to?' m':''}</text>`}return s}
function zoneSvg(kind,z){if(!z)return'';const x1=fx(kind,z[0]),x2=fx(kind,z[1]),w=Math.max(10,x2-x1);
  return`<g class="zone"><rect x="${x1}" y="${gy(kind)-78}" width="${w}" height="78" fill="#3fb950" opacity=".22"/><rect x="${x1}" y="${gy(kind)-78}" width="${w}" height="78" fill="none" stroke="#2f8a3d" stroke-width="3" stroke-dasharray="7 5"/>
    <path d="M${(x1+x2)/2} ${gy(kind)-78} v-26 l20 7 -20 7" fill="#2f8a3d" stroke="#2f8a3d" stroke-width="3" stroke-linejoin="round"/></g>`}
function ghostSvg(kind,gs){return(gs||[]).map(g=>{const x=fx(kind,Math.max(kind==='tug'?-5.4:-0.2,Math.min(F.FLOOR+0.4,g.d)));
  return`<g class="ghost"><path d="M${x-9} ${gy(kind)-58} h18 l-9 13z" style="fill:var(--soft)"/><text class="sc-text" x="${x}" y="${gy(kind)-64}" text-anchor="middle" font-size="14" font-weight="700">${g.n}</text></g>`}).join('')}

function ramp(setup,o){const m=F.ramp(setup),hp=setup.books*F.BOOK*PXM,horiz=Math.sqrt(RL*RL-hp*hp),tx=FL.ramp.x0-horiz,ty=GY-hp,cos=horiz/RL,sin=hp/RL,deg=Math.atan2(hp,horiz)*180/Math.PI;
  const col=COL[o.colour||'a'],letter=o.letter||'',surf=F.SURF[setup.surf];
  let books='';for(let i=0;i<setup.books;i++)books+=`<rect x="${tx-38}" y="${GY-(i+1)*hp/setup.books}" width="40" height="${hp/setup.books-1}" rx="2" fill="${['#e8412c','#1f6fc0','#ffcf3d','#55a447','#7b4fd6','#e07a1f'][i%6]}" stroke="rgba(0,0,0,.35)"/>`;
  const posRamp=s=>{const a=s*PXM;return[FL.ramp.x0-a*cos,GY-a*sin]};
  /* Off the end of the floor: stop the picture just past 12 m. */
  const X=F.FLOOR+0.6,dec=m.v*m.v/(2*m.d);let end=m.end;if(m.d>X)end=m.tRamp+(m.v-Math.sqrt(m.v*m.v-2*dec*X))/dec;
  const [sx,sy]=posRamp(m.L);
  const html=`<svg class="scene" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${o.label?o.label+': ':''}a ramp ${setup.books} book${setup.books>1?'s':''} high onto a ${surf.name.toLowerCase()} floor${setup.bricks?`, the cart carries ${setup.bricks} brick${setup.bricks>1?'s':''}`:''}${setup.start===0.5?', starting halfway up':''}`)}">
    ${o.label?`<text class="sc-text" x="14" y="28" font-size="22" font-weight="800" font-family="Baloo 2,sans-serif">${esc(o.label)}</text>`:''}
    <rect class="sc-ground" x="0" y="${GY}" width="${FL.ramp.x0}" height="14"/><rect x="${FL.ramp.x0}" y="${GY}" width="${W-FL.ramp.x0}" height="14" fill="${SURFCOL[setup.surf]}"/>
    <text class="sc-text" x="${W-14}" y="${GY-8}" text-anchor="end" font-size="20" font-weight="700">${surf.icon} ${surf.name}</text>
    ${zoneSvg('ramp',o.zone)}${ticks('ramp',0,12)}
    ${books}<path class="sc-board" d="M${tx} ${ty} L${FL.ramp.x0} ${GY}" stroke-width="7" stroke-linecap="round"/>
    ${setup.start===0.5?`<circle cx="${posRamp(m.L)[0]}" cy="${posRamp(m.L)[1]}" r="6" fill="#ffcf3d" stroke="#8a6400" stroke-width="2"/>`:''}
    ${ghostSvg('ramp',o.ghosts)}
    <g class="mover" transform="translate(${sx} ${sy}) rotate(${deg})">${cart(col,letter,setup.bricks||0)}</g>
    <text class="sc-text offend" x="${W-14}" y="${GY-40}" text-anchor="end" font-size="17" font-weight="800" visibility="hidden">rolled off the end ➜</text></svg>`;
  let el=null;
  function draw(t){const p=m.at(t),g=el.querySelector('.mover');
    if(p.on==='ramp'){const [x,y]=posRamp(p.s);g.setAttribute('transform',`translate(${x} ${y}) rotate(${deg})`)}
    else{const off=p.x>F.FLOOR+0.4;g.setAttribute('transform',`translate(${fx('ramp',p.x)} ${GY})`);g.style.visibility=off?'hidden':'';el.querySelector('.offend').setAttribute('visibility',off?'visible':'hidden')}
    Phys.Sfx.roll(Math.min(1,p.v/3.5))}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box},
    run(){return Sim.play(end,draw).then(ok=>{Phys.Sfx.roll(0);return ok})},
    text(what){const L=o.label||'The cart';
      if(what==='first')return`${L} reached the bottom of the ramp in ${m.tRamp.toFixed(2)} seconds`;
      if(what==='fast')return`${L} was going ${m.v.toFixed(1)} metres per second at the bottom`;
      return m.d>F.FLOOR?`${L} rolled more than ${F.FLOOR} m, off the end of the floor`:`${L} rolled ${m.d.toFixed(1)} m along the floor`}}}

function push(setup,o){const m=F.push(setup),col=COL[o.colour||'a'],F0=F.PUSH[setup.push].n,surf=F.SURF[setup.surf||'wood'];
  const X=F.FLOOR+0.6,dec=surf.c*F.G;let end=m.end;
  if(m.moved&&m.d>X){const x1=0.5*m.a*F.TPUSH*F.TPUSH;end=F.TPUSH+(m.v-Math.sqrt(m.v*m.v-2*dec*(X-x1)))/dec}
  const aw=F0*3.5;
  const html=`<svg class="scene" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${o.label?o.label+': ':''}a cart${setup.bricks?` with ${setup.bricks} brick${setup.bricks>1?'s':''}`:', empty,'} on a ${surf.name.toLowerCase()} floor, ready for a ${F.PUSH[setup.push].name.toLowerCase()} of ${F0} newtons`)}">
    ${o.label?`<text class="sc-text" x="14" y="28" font-size="22" font-weight="800" font-family="Baloo 2,sans-serif">${esc(o.label)}</text>`:''}
    <rect class="sc-ground" x="0" y="${GY}" width="${FL.push.x0}" height="14"/><rect x="${FL.push.x0}" y="${GY}" width="${W-FL.push.x0}" height="14" fill="${SURFCOL[surf.id]}"/>
    <text class="sc-text" x="${W-14}" y="${GY-8}" text-anchor="end" font-size="20" font-weight="700">${surf.icon} ${surf.name}</text>
    ${zoneSvg('push',o.zone)}${ticks('push',0,12)}${ghostSvg('push',o.ghosts)}
    <g class="mover" transform="translate(${fx('push',0)} ${GY})">
      <g class="arrow"><rect x="${-30-aw}" y="-27" width="${aw}" height="12" fill="#e8412c"/><path d="M-30 -36 L-12 -21 L-30 -6Z" fill="#e8412c"/>
      <text class="sc-text" x="${-34-aw/2}" y="-44" text-anchor="middle" font-size="15" font-weight="800">push ${F0} N</text></g>
      ${cart(col,o.letter||'',setup.bricks||0)}</g>
    <text class="sc-text stuck" x="${fx('push',0)+40}" y="${GY-60}" font-size="17" font-weight="800" visibility="hidden">It didn’t move: the push was smaller than friction</text>
    <text class="sc-text offend" x="${W-14}" y="${GY-40}" text-anchor="end" font-size="17" font-weight="800" visibility="hidden">rolled off the end ➜</text></svg>`;
  let el=null;
  function draw(t){const p=m.at(t),g=el.querySelector('.mover'),off=p.x>F.FLOOR+0.4;g.setAttribute('transform',`translate(${fx('push',p.x)} ${GY})`);g.style.visibility=off?'hidden':'';
    el.querySelector('.arrow').style.visibility=p.pushing&&t<end?'':'hidden';el.querySelector('.offend').setAttribute('visibility',off?'visible':'hidden');
    if(!m.moved&&t>=end)el.querySelector('.stuck').setAttribute('visibility','visible');Phys.Sfx.roll(Math.min(1,p.v/4))}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box},
    run(){Phys.Sfx.play('push');return Sim.play(Math.max(end,0.6),draw).then(ok=>{Phys.Sfx.roll(0);return ok})},
    text(){const L=o.label||'The cart';return!m.moved?`${L} didn’t move at all`:m.d>F.FLOOR?`${L} rolled more than ${F.FLOOR} m, off the end`:`${L} rolled ${m.d.toFixed(1)} m`}}}

function puller(x,n,col,face){return`<g transform="translate(${x} ${TGY})"><ellipse cx="0" cy="-22" rx="20" ry="22" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
  <circle cx="${face*6-5}" cy="-30" r="3" fill="#1d1f24"/><circle cx="${face*6+5}" cy="-30" r="3" fill="#1d1f24"/>
  <rect x="-15" y="-58" width="30" height="20" rx="9" fill="#fff" stroke="rgba(0,0,0,.3)"/><text x="0" y="-43" text-anchor="middle" font-size="14" font-weight="800" fill="#1d1f24" font-family="Baloo 2,sans-serif">${n} N</text></g>`}
function tug(setup,o){const m=F.tug(setup);
  const team=(arr,side)=>arr.map((n,i)=>puller(side*(70+i*48),n,side<0?'#7b4fd6':'#14958f',side)).join('');
  const arrowL=m.L*12,arrowR=m.R*12;
  const html=`<svg class="scene" viewBox="0 0 ${TW} ${TH}" role="img" aria-label="${esc(`Tug of war. Left team: ${setup.left.join(' N and ')} N, ${m.L} N in all. Right team: ${setup.right.length?setup.right.join(' N and ')+' N, '+m.R+' N in all':'nobody yet'}.`)}">
    <rect class="sc-ground" x="0" y="${TGY}" width="${TW}" height="14"/>
    ${zoneSvg('tug',o.zone)}${ticks('tug',-5,5,1,1)}
    <line x1="${fx('tug',0)}" x2="${fx('tug',0)}" y1="${TGY-90}" y2="${TGY}" class="sc-tick" stroke-width="2" stroke-dasharray="4 4"/>
    
    ${ghostSvg('tug',o.ghosts)}
    <g class="mover" transform="translate(${fx('tug',0)} 0)">
      <line x1="${-70-(setup.left.length-1)*48-10}" x2="${70+Math.max(0,setup.right.length-1)*48+10}" y1="${TGY-24}" y2="${TGY-24}" stroke="#8a6a3a" stroke-width="5"/>
      ${team(setup.left,-1)}${team(setup.right,1)}
      <rect x="-28" y="${TGY-50}" width="56" height="50" rx="6" fill="#d9a05b" stroke="#7a5426" stroke-width="3"/><path d="M-28 ${TGY-25} h56" stroke="#7a5426" stroke-width="2"/>
      <g class="forces">${m.L?`<rect x="${-arrowL-6}" y="${TGY-120}" width="${arrowL}" height="10" fill="#7b4fd6"/><path d="M${-arrowL-6} ${TGY-124} l-16 9 16 9z" fill="#7b4fd6"/><text class="sc-text" x="${-arrowL/2-6}" y="${TGY-130}" text-anchor="middle" font-size="17" font-weight="800">${m.L} N</text>`:''}
      ${m.R?`<rect x="6" y="${TGY-102}" width="${arrowR}" height="10" fill="#14958f"/><path d="M${6+arrowR} ${TGY-106} l16 9 -16 9z" fill="#14958f"/><text class="sc-text" x="${6+arrowR/2}" y="${TGY-78}" text-anchor="middle" font-size="17" font-weight="800">${m.R} N</text>`:''}</g>
    </g></svg>`;
  let el=null;
  function draw(t){const p=m.at(t);el.querySelector('.mover').setAttribute('transform',`translate(${fx('tug',p.x)} 0)`);Phys.Sfx.roll(m.net?Math.min(1,Math.abs(m.net)/5)*(t<m.end?1:0):0)}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box},
    run(){return Sim.play(m.end,draw).then(ok=>{Phys.Sfx.roll(0);return ok})},
    text(){return m.net===0?`Balanced: ${m.L} N left and ${m.R} N right. The box stayed still.`
      :`Unbalanced: ${m.L} N left and ${m.R} N right. The net force is ${Math.abs(m.net)} N to the ${m.net>0?'right':'left'}, so the box moved ${m.net>0?'right':'left'}.`}}}

const KINDS={ramp,push,tug};
function make(kind,setup,o={}){return KINDS[kind](setup,o)}
return{make,COL}})();
