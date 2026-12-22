/* 🧲 Magnets pictures: magnets on carts, a magnet over some things, clips held through a gap, the compass and the turning
   explorer, drawn as SVG and moved by the models in magnets.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(what), model}
     kind: 'poles' | 'mystery' | 'stick' | 'pull' | 'compass' | 'face'. opts: {label ('Magnet A'), colour ('a' | 'b')}
   Scenes.item(id): a small picture of one thing (no label of its own: the button or scene around it names it).
   Scenes.needle({turn, needle, letters, r}): the compass, as a <g> centred on 0,0 (also used beside the compass mazes).
   N ends are red and S ends are blue, and both always carry their letter, so colour is never the only clue. */
window.Scenes=(()=>{
const M=Magnets,esc=Phys.esc;
const W=440,RED='#d2342a',BLUE='#1f6fc0',STEEL='#98a2b0';
const LETTER='font-family="Baloo 2,sans-serif" font-weight="800"';
const svg=(h,label,inner)=>`<svg class="scene" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const text=(x,y,t,size=20,anchor='middle',cls='')=>`<text class="sc-text ${cls}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="800">${t}</text>`;
/* A bar magnet w × h centred on 0,0. ends 'NS' | 'SN' | 'Fe' (plain steel); hide: grey with ? marks. */
function bar(ends,w,h,hide){
  if(ends==='Fe')return`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="5" fill="${STEEL}" stroke="#4d5663" stroke-width="2.5"/><text x="0" y="${h*.2}" text-anchor="middle" ${LETTER} font-size="${h*.58}" fill="#1d1f24">steel</text>`;
  const half=(x,p)=>`<rect x="${x}" y="${-h/2}" width="${w/2}" height="${h}" fill="${hide?'#6a7180':p==='N'?RED:BLUE}"/><text x="${x+w/4}" y="${h*.27}" text-anchor="middle" ${LETTER} font-size="${h*.78}" fill="#fff">${hide?'?':p}</text>`;
  return`${half(-w/2,ends[0])}${half(0,ends[1])}<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="4" fill="none" stroke="#1d1f24" stroke-opacity=".55" stroke-width="2.5"/>`}

/* A wide, flat magnet with its poles on the top and bottom faces, so things stick to a pole and not to the middle. */
function slab(w,h){const band=(y,p)=>`<rect x="${-w/2}" y="${y}" width="${w}" height="${h/2}" fill="${p==='N'?RED:BLUE}"/>${(w>200?[-w*.3,0,w*.3]:[0]).map(x=>`<text x="${x}" y="${y+h*.42}" text-anchor="middle" ${LETTER} font-size="${h*.45}" fill="#fff">${p}</text>`).join('')}`;
  return`${band(-h/2,'S')}${band(0,'N')}<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="4" fill="none" stroke="#1d1f24" stroke-opacity=".55" stroke-width="2.5"/>`}

/* ---------- Two magnets on carts ---------- */
const poleName=e=>e==='Fe'?'a plain steel bar':`a magnet with ${e[0]} on the left and ${e[1]} on the right`;
function carts(s,o,m,hide){const GY=128,BW=116;
  const cart=(ends,h)=>`<rect x="-46" y="-30" width="92" height="12" rx="4" fill="#d9a05b" stroke="#7a5426" stroke-width="2"/><circle cx="-28" cy="-9" r="9" fill="#26282e"/><circle cx="28" cy="-9" r="9" fill="#26282e"/><circle cx="-28" cy="-9" r="3" fill="#ccc"/><circle cx="28" cy="-9" r="3" fill="#ccc"/><g class="bar" transform="translate(0 -50)">${bar(ends,BW,38,h)}</g>`;
  const html=svg(168,hide?`Two carts. The left cart carries ${poleName(s.a)}. The right magnet’s poles are hidden.`:`Two carts. The left cart carries ${poleName(s.a)}. The right cart carries ${poleName(s.b)}.`,
    `<rect class="sc-ground" x="0" y="${GY}" width="${W}" height="12"/><g class="ca">${cart(s.a)}</g><g class="cb">${cart(m.b||s.b,hide)}</g><g class="arr" visibility="hidden">${m.does==='still'?'':[[1,150],[-1,290]].map(([d,x])=>{const k=m.does==='together'?d:-d;return`<path d="M${x-k*26} 26 h${k*36} v-9 l${k*20} 15 ${-k*20} 15 v-9 h${-k*36}z" fill="#2f8a3d"/>`}).join('')}</g>`);
  let el=null;const REST=100,NEAR=BW/2+1,FAR=148;
  function draw(t){const u=m.at(t).x,x=m.does==='together'?REST+(NEAR-REST)*u:m.does==='apart'?REST+(FAR-REST)*u:REST;
    el.querySelector('.ca').setAttribute('transform',`translate(${220-x} ${GY})`);el.querySelector('.cb').setAttribute('transform',`translate(${220+x} ${GY})`)}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},
    async run(){el.querySelector('.arr').setAttribute('visibility','visible');const ok=await Sim.play(m.end,draw,{speed:1});
      if(ok&&hide){el.querySelector('.cb .bar').innerHTML=bar(m.b,BW,38);el.setAttribute('aria-label',`The right magnet had its ${m.b[0]} pole facing the left one.`)}
      if(ok&&m.does==='together')Phys.Sfx.play('tap');return ok},
    text(){const f=m.steel?`${m.fa==='e'?m.fb:m.fa} and plain steel`:`${m.fa} and ${m.fb}`;
      return m.does==='together'?`${f}: they pulled together (attract)`:m.does==='apart'?`${f}: they pushed apart (repel)`:'Steel and steel: nothing happened'}}}
const poles=(s,o)=>carts(s,o,M.poles(s),false);
const mystery=(s,o)=>carts(s,o,M.mystery(s),true);

/* ---------- Things (64 × 64, centred on 0,0) ---------- */
const O='stroke="#2b2f37" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"',ST='#b9c1cc',CU='#c9743a',AL='#dfe5ec',WD='#c58a4a';
const PIC={
  nail:`<path d="M-26 -8 v16 l5 -5 h36 l12 -3 -12 -3 h-36z" fill="#8b95a3" ${O}/>`,
  pan:`<path d="M10 4 L30 -12" stroke="#2b2f37" stroke-width="9" stroke-linecap="round"/><circle cx="-6" cy="6" r="22" fill="#4a515d" ${O}/><circle cx="-6" cy="6" r="15" fill="#626b79"/>`,
  shoe:`<path d="M-22 -22 Q-28 24 0 26 Q28 24 22 -22 L10 -22 Q14 12 0 13 Q-14 12 -10 -22Z" fill="#7d8794" ${O}/><g fill="#2b2f37"><circle cx="-17" cy="-6" r="2"/><circle cx="17" cy="-6" r="2"/><circle cx="-12" cy="12" r="2"/><circle cx="12" cy="12" r="2"/></g>`,
  clip:`<path d="M-20 4 V-6 Q-20 -14 -12 -14 H16 Q26 -14 26 -3 Q26 9 16 9 H-10 Q-15 9 -15 3 Q-15 -4 -9 -4 H14" fill="none" stroke="#6f7a88" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  coated:`<path d="M-20 4 V-6 Q-20 -14 -12 -14 H16 Q26 -14 26 -3 Q26 9 16 9 H-10 Q-15 9 -15 3 Q-15 -4 -9 -4 H14" fill="none" stroke="#7b4fd6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 4 v7" stroke="#6f7a88" stroke-width="5" stroke-linecap="round"/>`,
  bolt:`<path d="M-26 -12 h12 v24 h-12z" fill="${ST}" ${O}/><path d="M-14 -7 h38 v14 h-38z" fill="${ST}" ${O}/><path d="M-4 -7 l4 14 M5 -7 l4 14 M14 -7 l4 14" ${O}/>`,
  can:`<path d="M-18 -20 V20 Q0 29 18 20 V-20" fill="${ST}" ${O}/><path d="M-18 -8 Q0 0 18 -8 V12 Q0 20 -18 12Z" fill="#55a447" ${O}/><ellipse cx="0" cy="-20" rx="18" ry="7" fill="#e6eaf0" ${O}/>`,
  washer:`<circle r="22" fill="${ST}" ${O}/><circle r="10" style="fill:var(--card)" ${O}/>`,
  nickel:`<path d="M-26 -4 l8 -10 h36 l-8 10z" fill="#e9e6da" ${O}/><path d="M-26 -4 h36 v16 h-36z" fill="#cfcbbb" ${O}/><path d="M10 -4 l8 -10 v16 l-8 10z" fill="#b3ae9b" ${O}/>`,
  spoon:`<path d="M-2 4 L24 -18" stroke="#7a5426" stroke-width="10" stroke-linecap="round"/><path d="M-2 4 L24 -18" stroke="${WD}" stroke-width="6" stroke-linecap="round"/><ellipse cx="-11" cy="11" rx="15" ry="10" transform="rotate(-40 -11 11)" fill="${WD}" stroke="#7a5426" stroke-width="2.5"/>`,
  block:`<path d="M-22 -10 L0 -20 22 -10 0 0Z" fill="#e0ad72" ${O}/><path d="M-22 -10 V14 L0 24 V0Z" fill="${WD}" ${O}/><path d="M22 -10 V14 L0 24 V0Z" fill="#a9713a" ${O}/>`,
  cup:`<path d="M-18 -22 H18 L12 24 H-12Z" fill="#f2784b" ${O}/><path d="M-16 -8 H16" stroke="#fff" stroke-width="4"/>`,
  straw:`<path d="M-22 22 L10 -12 L26 -16" fill="none" stroke="#2b2f37" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M-22 22 L10 -12 L26 -16" fill="none" stroke="#ff9fc4" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`,
  foil:`<path d="M-26 -14 L-12 -20 2 -14 18 -20 26 -8 20 4 26 16 8 20 -4 15 -20 20 -24 6Z" fill="${AL}" ${O}/><path d="M-12 -20 L-6 0 -20 20 M2 -14 L-6 0 8 20 M18 -20 L8 0 26 16" fill="none" stroke="#9aa5b3" stroke-width="2"/>`,
  acan:`<path d="M-14 -24 h28 l4 7 v34 l-4 7 h-28 l-4 -7 v-34z" fill="${AL}" ${O}/><path d="M-18 -8 h36 v18 h-36z" fill="#14958f"/><path d="M-4 -24 h9" stroke="#2b2f37" stroke-width="5"/>`,
  pipe:`<path d="M-22 -9 H18 V9 H-22Z" fill="${CU}" ${O}/><ellipse cx="18" cy="0" rx="6" ry="9" fill="#7c3f17" ${O}/><path d="M-20 -4 H10" stroke="#eaa878" stroke-width="3"/>`,
  wire:`<g fill="none" stroke="${CU}" stroke-width="4"><ellipse cx="-8" rx="12" ry="20"/><ellipse cx="0" rx="12" ry="20"/><ellipse cx="8" rx="12" ry="20"/><path d="M12 19 Q24 22 28 10"/></g>`,
  key:`<circle cx="-14" r="12" fill="#d9b13b" ${O}/><circle cx="-14" r="4" style="fill:var(--card)" ${O}/><path d="M-2 -4 H26 V4 h-3 v7 h-6 v-7 h-4 v5 h-6 v-5 H-2z" fill="#d9b13b" ${O}/>`,
  marble:`<circle r="20" fill="#a9dcf2" ${O}/><path d="M-12 8 Q-2 -14 12 -8 Q2 2 6 13" fill="#1f6fc0" opacity=".75"/><circle cx="-8" cy="-9" r="4" fill="#fff"/>`,
  eraser:`<path d="M-26 0 L-8 -14 H24 L8 0Z" fill="#ffb3c4" ${O}/><path d="M-26 0 H8 V13 H-26Z" fill="#f07f9b" ${O}/><path d="M8 0 L24 -14 V0 L8 13Z" fill="#d45f7d" ${O}/>`,
  sock:`<path d="M-10 -24 H12 V4 Q12 10 6 14 L-10 24 Q-20 28 -24 20 Q-27 13 -18 7 L-10 1Z" fill="#7b4fd6" ${O}/><path d="M-10 -15 H12" stroke="#ffcf3d" stroke-width="5"/>`};
const item=id=>`<svg class="ipic" viewBox="-34 -32 68 64" aria-hidden="true">${PIC[id]}</svg>`;

/* ---------- A magnet comes down over some things ---------- */
function stick(s){const m=M.stick(s),n=s.items.length,xs=s.items.map((_,i)=>W/2+(i-(n-1)/2)*136),wrap=t=>{const w=t.split(' ');if(t.length<13)return[t];let a='';while(w.length>1&&(a+w[0]).length<t.length/2)a+=(a?' ':'')+w.shift();return[a||w.shift(),w.join(' ')]};
  const span=n>1?380:130,names=s.items.map(i=>M.ITEMS[i].name.toLowerCase());
  const html=svg(252,`A wide magnet, N side down, hangs above ${names.join(', ')}.`,`<rect class="sc-ground" x="0" y="194" width="${W}" height="10"/>
    ${s.items.map((id,i)=>`<g class="th" data-id="${id}"><g transform="translate(${xs[i]} 164) scale(1.05)">${PIC[id]}</g></g>${wrap(M.ITEMS[id].name).map((t,k)=>text(xs[i],222+k*20,esc(t),18)).join('')}`).join('')}
    <g class="mg"><path d="M${W/2} -140 V14" stroke="#6a7180" stroke-width="5"/><g transform="translate(${W/2} 32)">${slab(span,36)}</g></g>`);
  let el=null;const DOWN=84;
  /* flat things jump the last little way up to touch the magnet */
  const HOP={nail:20,clip:12,bolt:15,nickel:12,coated:11,washer:5,shoe:5};
  function draw(t){const u=m.at(t).t,y=u<.45?DOWN*Math.sin(u/.45*Math.PI/2):u<.6?DOWN:DOWN*(1-(u-.6)/.4);el.querySelector('.mg').setAttribute('transform',`translate(0 ${y})`);
    el.querySelectorAll('.th').forEach(g=>g.setAttribute('transform',`translate(0 ${u>.4&&m.up.includes(g.dataset.id)?Math.min(0,y-DOWN)*(u>.45?1:0)-(HOP[g.dataset.id]||0)*Math.min(1,(u-.4)/.08):0})`))}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return n===1?M.whyItem(s.items[0]).replace(/\.$/,''):`Picked up: ${m.up.length?m.up.map(i=>M.ITEMS[i].name.toLowerCase()).join(' and '):'nothing'}. Left behind: ${m.left.map(i=>M.ITEMS[i].name.toLowerCase()).join(' and ')||'nothing'}`}}}

/* ---------- Clips held through a gap ---------- */
const GAPCOL={paper:'#fffdf4',card:'#cfa06a',plastic:'#9fd8e8',wood:'#a9713a',air:'none'};
const CLIP=`<path d="M-9 2 V-3 Q-9 -6 -6 -6 H7 Q11 -6 11 -1 Q11 4 7 4 H-5 Q-7 4 -7 1 Q-7 -2 -4 -2 H6" fill="none" stroke-width="2.4" stroke-linecap="round" class="sc-clip"/>`;
const gapWords=s=>{const g=M.GAP[s.mat],one=s.n!=null;return s.mat==='air'?`${M.pull(s).gap} mm of air`:one?`${s.n} ${s.n>1?g.many:g.one}, ${Math.round(M.pull(s).gap*10)/10} mm`:`${s.mm} mm of ${g.name.toLowerCase()}`};
function pull(s,o){const m=M.pull(s),g=M.GAP[s.mat],top=86,px=Math.max(5,m.gap*3),bot=top+px,sheets=s.n!=null&&s.mat!=='air'?s.n:1,FL=262;
  const big=s.mag==='strong',mw=big?180:120,mh=big?46:34,H=276;
  let gap='';if(s.mat==='air')gap=`<path d="M72 ${top} V${bot} M62 ${top} h20 M62 ${bot} h20" class="sc-tick"/>`;
  else for(let i=0;i<sheets;i++)gap+=`<rect x="${W/2-140}" y="${top+i*px/sheets}" width="280" height="${px/sheets}" fill="${GAPCOL[s.mat]}" stroke="#4a3a22" stroke-width="1.5"/>`;
  const cx=i=>W/2+(i%8-3.5)*33,rest=i=>[cx(i),FL-10-Math.floor(i/8)*13],held=i=>[cx(i),bot+9+Math.floor(i/8)*13];
  const html=svg(H,`${o.label?o.label+': ':''}a ${big?'strong':'small'} magnet above ${gapWords(s)}, with ${M.CLIPS} steel paper clips below.`,
    `${o.label?text(12,24,esc(o.label),21,'start'):''}<rect class="sc-ground" x="0" y="${FL}" width="${W}" height="14"/>
    ${gap}<g transform="translate(${W/2} ${top-mh/2-1})">${bar('NS',mw,mh)}</g>${text(W-10,24,esc(gapWords(s)),18,'end')}
    ${Array.from({length:M.CLIPS},(_,i)=>`<g class="cl">${CLIP}</g>`).join('')}`);
  let el=null;
  function draw(t){const u=m.at(t).u;el.querySelectorAll('.cl').forEach((c,i)=>{const a=rest(i),b=held(i),k=i<m.clips?u*u:0;c.setAttribute('transform',`translate(${a[0]+(b[0]-a[0])*k} ${a[1]+(b[1]-a[1])*k})`)})}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){const n=m.clips;return`${o.label||'The magnet'} held ${n===0?'no clips':n===1?'1 clip':`${n} clips`}${n===M.CLIPS?' (all of them)':''}`}}}

/* ---------- Compass ---------- */
function needle({turn=0,needle:a=0,letters=true,r=70}={}){
  const marks=['N','E','S','W'].map((c,i)=>{const t=i*90*Math.PI/180;return letters?`<text x="${Math.sin(t)*r*.76}" y="${-Math.cos(t)*r*.76+r*.1}" text-anchor="middle" ${LETTER} font-size="${r*.29}" class="sc-text">${c}</text>`:`<path d="M0 ${-r*.9} V${-r*.72}" transform="rotate(${i*90})" class="sc-tick"/>`}).join('');
  return`<circle r="${r}" class="sc-dial"/><g class="case" transform="rotate(${turn})">${marks}<path d="M0 ${-r*1.13} l${r*.09} ${r*.13} h${-r*.18}z" fill="#e07a1f"/></g>
    <g class="ndl" transform="rotate(${a})"><path d="M0 ${-r*.6} L${r*.13} 0 H${-r*.13}Z" fill="${RED}" stroke="#7d1710" stroke-width="1.5"/><path d="M0 ${r*.6} L${r*.13} 0 H${-r*.13}Z" class="sc-tail"/><circle r="${r*.07}" fill="#ffcf3d" stroke="#6b4800" stroke-width="1.5"/></g>`}
function compass(s){const m=M.compass(s),mg=s.mag,CX=W/2,CY=138,side=mg&&(mg.side==='E'?1:-1),shift=mg?-side*62:0;
  /* the short way round, so the needle swings like a real one */
  const goal=(m.needle+180)%360-180,letters=mg?`${mg.side==='E'?mg.pole+M.other(mg.pole):M.other(mg.pole)+mg.pole}`:'';
  const html=svg(236,`A compass. The red end of the needle points north, to the top of the picture.${mg?` A magnet waits on the ${mg.side==='E'?'right':'left'}, with its ${mg.pole} pole facing the compass.`:''}`,
    `${text(CX+shift,24,'⬆ north',20)}<g transform="translate(${CX+shift} ${CY})">${needle({r:82})}</g>
    ${mg?`<g class="mg">${bar(letters,130,42)}</g>`:''}`);
  let el=null;
  function draw(t){const u=m.at(t).u,e=u*u*(3-2*u),wob=u<1?Math.sin(u*18)*7*(1-u):0;
    el.querySelector('.case').setAttribute('transform',`rotate(${m.turn*e})`);
    if(mg){const near=Math.min(1,u/.6);el.querySelector('.mg').setAttribute('transform',`translate(${CX+shift+side*(300-142*near)} ${CY})`)}
    const k=mg?Math.max(0,(u-.35)/.65):0;el.querySelector('.ndl').setAttribute('transform',`rotate(${goal*k*k*(3-2*k)+(m.turn||mg?wob:0)})`)}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return mg?`The red end swung ${mg.pole==='S'?'toward':'away from'} the magnet’s ${mg.pole} pole`:m.turn?`The case turned ${m.turn===90?'a quarter turn':m.turn===180?'half a turn':'three quarters of a turn'}. The red end still points north`:'The red end points north'}}}

/* ---------- Which way are you facing? ---------- seen from above; north is at the top once the test has run */
function face(s){const m=M.face(s),rel=s.rel!=null,CX=W/2,CY=132;
  const who=`<ellipse rx="42" ry="24" fill="#14958f" stroke="#0b5c58" stroke-width="2.5"/><circle r="20" fill="#7a4a22" stroke="#4d2c10" stroke-width="2.5"/><path d="M-9 -17 L0 -29 9 -17Z" fill="#f2c9a0" stroke="#4d2c10" stroke-width="2"/>`;
  const html=svg(274,rel?'An explorer seen from above, facing the top of the picture, holding a compass. The red end of the needle points back at the explorer.':'An explorer seen from above, facing north, the top of the picture, holding a compass.',
    `<g class="nth"${rel?' visibility="hidden"':''}>${text(CX,24,'⬆ north',20)}</g><g class="all">
    <g class="me" transform="translate(${CX} ${CY})"><g transform="translate(0 14)">${who}</g><g class="cmp" transform="translate(0 -58)"><g>${needle({letters:false,r:36})}</g></g></g></g>
    <g class="res" visibility="hidden">${text(CX,264,`facing ${M.dirName(m.dir).toLowerCase()}`,22)}</g>`);
  let el=null;
  function draw(t){const u=m.at(t).u,e=u*u*(3-2*u),h=(m.h>180?m.h-360:m.h)*e;
    el.querySelector('.me').setAttribute('transform',`translate(${CX} ${CY}) rotate(${h})`);
    /* the needle keeps pointing at real north: up, or (before the picture turns) wherever the question says */
    el.querySelector('.ndl').setAttribute('transform',`rotate(${rel?s.rel:-h})`);
    const done=t>=m.end;el.querySelector('.res').setAttribute('visibility',done?'visible':'hidden');if(rel)el.querySelector('.nth').setAttribute('visibility',done?'visible':'hidden')}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return rel?`We turned the picture so north is at the top: you’re facing ${M.dirName(m.dir).toLowerCase()}`:`You’re facing ${M.dirName(m.dir).toLowerCase()}`}}}

const KINDS={poles,mystery,stick,pull,compass,face};
function make(kind,setup,o={}){return KINDS[kind](setup,o)}
return{make,item,bar,slab,needle,gapWords}})();
