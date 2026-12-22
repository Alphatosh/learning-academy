/* 🔦 Light & Shadows pictures, drawn as SVG and moved by the models in light.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(what), model}
     kind: 'cards' | 'through' | 'shadow' | 'move' | 'sun' | 'sundir' | 'sunmove' | 'mirror' | 'board'. opts: {label ('Shadow A')}
   Pieces the games use too: room() and puppet() for Shadow Match, day() for the Sun's shadows, tiles() and beam() for Laser Mirrors.
   Lamp and laser pictures are always a dark room, so the light shows up in light and dark mode; sky pictures are always day. */
window.Scenes=(()=>{
const L=Light,esc=Phys.esc,W=440,RAD=Math.PI/180;
let uid=0;
const svg=(h,label,inner,cls='')=>`<svg class="scene ${cls}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const dark=(h,label,inner)=>svg(h,label,`<rect width="${W}" height="${h}" fill="#141a28"/>${inner}`,'dk');
const text=(x,y,t,size=18,anchor='middle',cls='li-w')=>`<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}">${t}</text>`;
/* A small lamp, its bulb centred on 0,0 and shining to the right. */
const lamp=`<path d="M-20 -13 h15 v26 h-15z" fill="#8a96a8" stroke="#dfe5ec" stroke-width="2"/><circle class="bulb" r="8" fill="#5a606d" stroke="#dfe5ec" stroke-width="2"/>`;
const laser=`<rect x="-46" y="-13" width="46" height="26" rx="6" fill="#c4301d" stroke="#ffd9d2" stroke-width="2"/><rect x="-4" y="-6" width="8" height="12" rx="2" fill="#ffd9d2"/>`;
const starShape=r=>{let d='';for(let i=0;i<10;i++){const a=(i*36-90)*RAD,q=i%2?r*.45:r;d+=`${i?'L':'M'}${(Math.cos(a)*q).toFixed(1)} ${(Math.sin(a)*q).toFixed(1)}`}return d+'Z'};
const lit=(el,on)=>el.querySelectorAll('.bulb').forEach(b=>b.setAttribute('fill',on?'#ffe066':'#5a606d'));

/* ---------- Three cards with holes ---------- */
function cards(s){const m=L.cards(s),H=220,CY=170,U=62,X=k=>44+k*90,Y=h=>CY-h*U,id='cd'+(++uid);
  const holes=s.holes.map(h=>`<rect x="-5" y="${-h*U-9}" width="10" height="18" fill="#141a28"/>`);
  const mid=s.holes.every(h=>h===0)?'all at the same height as the lamp':s.holes.every((h,i)=>h>(s.holes[i-1]||0))?'each one is a bit higher than the one before, starting above the lamp':s.holes.map((h,i)=>`card ${i+1}’s hole is ${h===0?'level with the lamp':h>0?'above the lamp':'below the lamp'}`).join(', ');
  const top=h=>Math.max(8,Math.min(200,Y(h)));
  const seg=m.rays.map(([lo,hi],k)=>`<path d="M${X(k)} ${top(lo*k)}L${X(k+1)} ${top(lo*(k+1))}L${X(k+1)} ${top(hi*(k+1))}L${X(k)} ${top(hi*k)}Z" fill="#ffe066" opacity="${k?.95:.35}"/>`).join('');
  const spot=m.stop?'':`<rect x="${X(4)-1}" y="${Y(m.rays[3][1]*4)}" width="9" height="${(m.rays[3][1]-m.rays[3][0])*4*U}" fill="#fff6b8"/>`;
  const html=dark(H,`A lamp, three cards with holes, and a screen. The holes: ${mid}.`,`<defs><clipPath id="${id}"><rect class="wipe" x="40" y="0" width="0" height="${H}"/></clipPath></defs>
    <rect x="0" y="204" width="${W}" height="16" fill="#39435a"/><g clip-path="url(#${id})">${seg}</g>
    ${s.holes.map((h,i)=>`<g transform="translate(${X(i+1)} ${CY})"><rect x="-5" y="-146" width="10" height="180" rx="2" fill="#c58a4a"/>${holes[i]}<path d="M-5 ${-h*U-9}h10M-5 ${-h*U+9}h10" stroke="#fff" stroke-width="2"/></g>`).join('')}
    <g class="lt" clip-path="url(#${id})">${m.rays.slice(1).map(([lo,hi],k)=>`<rect x="${X(k+1)-5}" y="${Y(hi*(k+1))}" width="10" height="${(hi-lo)*(k+1)*U}" fill="#ffe066"/>`).join('')}${spot}</g>
    <rect x="${X(4)+8}" y="16" width="10" height="188" fill="#dfe5ec"/><g transform="translate(${X(0)} ${CY})">${lamp}</g>${text(X(4)+18,H-4,'screen',15,'end')}`);
  let el=null;const reach=X(m.stop||4)-40+(m.stop?-5:10);
  function draw(t){el.querySelector('.wipe').setAttribute('width',Math.max(0,m.at(t).u*reach))}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){lit(el,true);return Sim.play(m.end,draw,{speed:1})},
    text(){return m.stop?`Card ${m.stop} stopped the light`:'The light went through all three holes and reached the screen'}}}

/* ---------- Light meets a sheet of something ---------- */
const LOOK={window:['#bfe6f5',.45],box:['#d9ecff',.4],water:['#4aa8e0',.5],frost:['#dfeaf2',.8],tracing:['#f4f1e4',.88],wax:['#efe3c0',.88],wood:['#a9713a',1],card:['#c99a5e',1],foil:['#b9c1cc',1],brick:['#b5523b',1]};
function through(s){const m=L.through(s),n=s.mats.length,R=n>1?88:120,H=n*R+8,id='th'+(++uid);
  const row=(mt,i)=>{const k=m.kinds[i],y=i*R+R*.6,[c,o]=LOOK[mt],thick=mt==='foil'?5:mt==='brick'||mt==='water'?38:/tracing|wax/.test(mt)?6:16,x0=214,x1=x0+thick,h=26;
    const out=k==='clear'?`<rect x="${x1}" y="${y-9}" width="${372-x1}" height="18" fill="#ffe066"/>`:k==='frosted'?`<path d="M${x1} ${y-9}L372 ${y-h}V${y+h}L${x1} ${y+9}Z" fill="#ffe066" opacity=".22"/>`:'';
    const spot=k==='clear'?`<circle cx="398" cy="${y}" r="12" fill="#fff6b8"/>`:k==='frosted'?`<circle cx="398" cy="${y}" r="24" fill="url(#g${id})"/>`:'';
    return`<g clip-path="url(#${id})"><rect x="50" y="${y-9}" width="${x0-50}" height="18" fill="#ffe066"/>${k==='clear'?`<rect x="${x0}" y="${y-9}" width="${thick}" height="18" fill="#ffe066"/>`:''}${out}</g>
      <rect x="${x0}" y="${y-30}" width="${thick}" height="60" rx="2" fill="${c}" opacity="${o}"/><rect x="${x0}" y="${y-30}" width="${thick}" height="60" rx="2" fill="none" stroke="#fff" stroke-width="1.5"/>
      <rect x="372" y="${y-28}" width="52" height="56" rx="4" fill="#39435a" stroke="#8a96a8" stroke-width="1.5"/><g class="spots" opacity="0">${spot}</g>
      <g transform="translate(42 ${y})">${lamp}</g>${text(62,y-20,esc(L.MATS[mt].name),18,'start')}`};
  const html=dark(H,`${n>1?`${n} lamps, each shining`:'A lamp shining'} at a sheet with a screen behind it: ${s.mats.map(x=>L.MATS[x].name.toLowerCase()).join(', ')}.`,
    `<defs><clipPath id="${id}"><rect class="wipe" x="40" y="0" width="0" height="${H}"/></clipPath><radialGradient id="g${id}"><stop offset="0" stop-color="#ffe066" stop-opacity=".7"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient></defs>${s.mats.map(row).join('')}`);
  let el=null;function draw(t){const u=m.at(t).u;el.querySelector('.wipe').setAttribute('width',u*334);el.querySelectorAll('.spots').forEach(g=>g.setAttribute('opacity',u>=1?1:0))}
  const SAW={clear:'a clear, bright spot',frosted:'a soft, blurry glow',solid:'no light'};
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){lit(el,true);return Sim.play(m.end,draw,{speed:1})},
    text(){return n===1?`${L.MATS[s.mats[0]].name}: ${SAW[m.kinds[0]]}. It’s ${L.KIND[m.kinds[0]].word}`:s.mats.map((x,i)=>`${L.MATS[x].name}: ${SAW[m.kinds[i]]}`).join('. ')}}}

/* ---------- Shadows on a wall ---------- 1 cm = 2.9 units, both ways, so the straight lines are true */
const CM=2.9,X0=24,GY=286,RH=318;
/* cardboard shapes, 100 tall, standing on 0,0 */
const SHAPE={rabbit:'<ellipse cx="0" cy="-22" rx="25" ry="22"/><circle cx="6" cy="-51" r="16"/><ellipse cx="-1" cy="-80" rx="6.5" ry="20" transform="rotate(-8 -1 -80)"/><ellipse cx="13" cy="-80" rx="6.5" ry="20" transform="rotate(10 13 -80)"/><circle cx="-26" cy="-15" r="8"/>',
  cat:'<path d="M-22 0 Q-30 -46 -8 -56 L-15 -100 L-1 -84 H11 L25 -100 L22 -66 Q20 -54 14 -50 Q28 -30 24 0Z"/><path d="M-20 -4 Q-46 -10 -38 -46" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
  tree:'<path d="M-6 0 V-30 H6 V0Z"/><path d="M0 -100 L22 -66 H12 L30 -38 H16 L34 -14 H-34 L-16 -38 H-30 L-12 -66 H-22Z"/>',
  mouse:'<path d="M-24 0 Q-30 -48 0 -56 Q30 -48 24 0Z"/><circle cx="-18" cy="-76" r="21"/><circle cx="18" cy="-76" r="21"/><circle cx="0" cy="-58" r="19"/>'};
const COLOUR={rabbit:'#e9b8d0',cat:'#f2a65a',tree:'#7fce8a',mouse:'#b9c1cc'};
const puppet=(who,hcm,squash=1)=>`<g transform="scale(${hcm*CM/100*squash} ${hcm*CM/100})">${SHAPE[who]}</g>`;
/* The room: a lamp on the floor, a cardboard shape, and a wall turned a little toward us so its shadow shows.
   paint(el, {lamp, obj, on (0–1), before (cm), goal (cm)}) redraws it. */
function room(who,label,extra=''){const id='rm'+(++uid),wx=X0+L.WALL*CM,top=20;
  return dark(RH,label,`<defs><clipPath id="${id}"><rect x="0" y="${top}" width="${W}" height="${GY-top}"/></clipPath></defs>
    <rect y="${GY}" width="${W}" height="${RH-GY}" fill="#39435a"/><rect class="wall" x="${wx}" y="${top}" width="62" height="${GY-top}" fill="#4a556e"/>
    <g clip-path="url(#${id})"><path class="glow" fill="#ffe066"/><rect class="wlit" x="${wx}" y="${top}" width="62" height="${GY-top}" fill="#ffe9a0"/><path class="dim" fill="#141a28"/><g class="shd" color="#1b2233" fill="#1b2233"></g><path class="ray" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" fill="none"/></g>
    <path class="was" stroke="#141a28" stroke-width="10"/><path class="was" stroke="#ff9f43" stroke-width="4" stroke-dasharray="4 5"/><path class="goal" stroke="#141a28" stroke-width="11"/><path class="goal" stroke="#62d070" stroke-width="5" stroke-dasharray="9 6"/>
    <g class="lamp">${lamp}</g><g class="pup" color="${COLOUR[who]}" fill="${COLOUR[who]}">${puppet(who,L.WHO[who].h)}</g>${text(wx+31,RH-9,'wall',17)}${extra}`)}
function paint(el,who,o){const q=s=>el.querySelector(s),m=L.shadow({who,lamp:o.lamp,obj:o.obj}),wx=X0+L.WALL*CM,lx=X0+m.lamp*CM,ox=X0+m.obj*CM,ly=GY-8,on=o.on;
  /* the lamp's middle sits 8 units off the floor; the light is drawn from the floor under it, as in the model */
  q('.lamp').setAttribute('transform',`translate(${lx} ${ly})`);q('.pup').setAttribute('transform',`translate(${ox} ${GY})`);lit(el,on>0);
  const far=lx+(wx-lx)*Math.min(1,on),spread=k=>GY-k*3;
  q('.glow').setAttribute('d',`M${lx} ${GY}L${far} ${spread(far-lx)}V${GY}Z`);q('.glow').setAttribute('opacity',on>0?.3:0);
  const done=on>=1,ty=GY-m.tall*CM,oy=GY-m.h*CM;q('.wlit').setAttribute('opacity',done?.95:0);
  q('.dim').setAttribute('d',`M${ox} ${oy}L${wx} ${ty}V${GY}H${ox}Z`);q('.dim').setAttribute('opacity',done?.75:0);
  q('.ray').setAttribute('d',done?`M${lx} ${GY}L${wx} ${ty}`:'');
  q('.shd').innerHTML=done?`<g transform="translate(${wx+31} ${GY})">${puppet(who,m.tall,.5)}</g>`:'';
  const line=c=>c==null?'':`M${wx-8} ${GY-c*CM}h78`;el.querySelectorAll('.was').forEach(p=>p.setAttribute('d',line(o.before)));el.querySelectorAll('.goal').forEach(p=>p.setAttribute('d',line(o.goal)));return m}
const cmText=c=>`${Math.round(c)} cm`;
function shadow(s,o){const m=L.shadow(s),nm=L.WHO[s.who].name,html=room(s.who,`${o.label?o.label+': ':''}a lamp on the floor, a cardboard ${nm} ${m.obj-m.lamp} cm from it, and a wall ${L.WALL-m.lamp} cm from the lamp.`,o.label?text(12,28,esc(o.label),21,'start'):'');
  let el=null;const draw=t=>paint(el,s.who,{lamp:m.lamp,obj:m.obj,on:m.at(t).u});
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return`${o.label||'The shadow'}: ${cmText(m.tall)} tall. The ${nm} is ${m.h} cm`}}}
/* Lamp already on: the first shadow shows, then things move. An orange dashed line keeps the first height. */
function move(s){const m=L.move(s),nm=L.WHO[s.who].name,html=room(s.who,`A lamp on the floor is shining at a cardboard ${nm}, which makes a shadow ${cmText(m.a.tall)} tall on the wall.`);
  let el=null;const mix=(a,b,u)=>a+(b-a)*u;
  function draw(t){const u=m.at(t).u;paint(el,s.who,{lamp:mix(m.a.lamp,m.b.lamp,u),obj:mix(m.a.obj,m.b.obj,u),on:1,before:m.a.tall})}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return`The shadow went from ${cmText(m.a.tall)} to ${cmText(m.b.tall)} (the orange line shows where it started)`}}}

/* ---------- The Sun's shadow ---------- looking toward the midday Sun: east on the left, west on the right */
const MX=220,MY=262,PM=72; /* the foot of the stick, and how long 1 m is */
const ground=([e,n])=>[MX-e*PM,MY+n*PM*.6];
function day(label,extra=''){return svg(328,label,`<rect width="${W}" height="328" fill="#bfe3fb"/><rect y="232" width="${W}" height="96" fill="#cfe3a8"/><path d="M0 232h${W}" stroke="#8fae5c" stroke-width="3"/>
    ${text(10,322,'east',17,'start','li-k')}${text(W-10,322,'west',17,'end','li-k')}<path class="was" stroke="#a34700" stroke-width="5" stroke-dasharray="5 5"/><path class="sh" stroke="#2b3445" stroke-width="15" stroke-linecap="round"/>
    <path class="ray" stroke="#b45e10" stroke-width="2" stroke-dasharray="7 6"/><path d="M${MX} ${MY}v${-PM}" stroke="#7a4a1c" stroke-width="8" stroke-linecap="round"/>
    <g class="flag"></g><g class="sun"><circle r="20" fill="#ffc21a" stroke="#d98a00" stroke-width="3"/>${[...Array(8)].map((_,i)=>`<path d="M0 -26v-8" transform="rotate(${i*45})" stroke="#d98a00" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>${text(W-10,28,'',20,'end','li-k clk')}${extra}`,'day')}
/* hour may be a fraction while time runs; on 0–1 fades the Sun and its shadow in. */
function paintDay(el,hour,on,o={}){const q=s=>el.querySelector(s),m=L.sun(hour),[tx,ty]=ground(m.tip),px=MX,py=MY-PM,d=Math.hypot(px-tx,py-ty),D=146,sx=px+(px-tx)/d*D,sy=py+(py-ty)/d*D;
  q('.sun').setAttribute('transform',`translate(${sx} ${sy})`);q('.sun').setAttribute('opacity',on>0?1:0);
  q('.sh').setAttribute('d',on>0?`M${MX} ${MY}L${MX+(tx-MX)*on} ${MY+(ty-MY)*on}`:'');/* at midday the light comes from straight behind the stick, so its line stops at the top and leaves the shadow clear */
  q('.ray').setAttribute('d',on>=1?`M${sx} ${sy}L${Math.abs(tx-MX)<9?`${px} ${py}`:`${tx} ${ty}`}`:'');
  if(o.before!=null){const [bx,by]=ground(L.sun(o.before).tip);q('.was').setAttribute('d',`M${bx-9} ${by}h18M${bx} ${by-9}v18`)}
  if(o.clock!=null)q('.clk').textContent=o.clock;return m}
/* The flag stands just beside the ring, so it never hides the end of the shadow. */
const flagAt=tip=>{const [x,y]=ground(tip);return`<ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="none" stroke="#c4301d" stroke-width="4"/><path d="M${x+20} ${y}v-40" stroke="#1d1f24" stroke-width="4"/><path d="M${x+20} ${y-40}l24 9 -24 9z" fill="#c4301d" stroke="#1d1f24" stroke-width="2"/>`};
const long=m=>m.long<1?`${Math.round(m.long*100)} cm`:`${(Math.round(m.long*10)/10).toFixed(1)} m`;
const side=m=>Math.abs(m.tip[0])<.01?'':m.tip[0]<0?', pointing to the west side':', pointing to the east side';
function sun(s,o={}){const m=L.sun(s.hour),html=day(`${o.label?o.label+': ':''}a stick 1 metre tall standing on flat ground, at ${L.hourName(s.hour)}.`,o.label?text(12,28,esc(o.label),21,'start','li-k'):'');
  let el=null;const draw=t=>paintDay(el,s.hour,m.at(t).u,{clock:L.hourShort(s.hour)});
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return`${o.label||L.hourName(s.hour).replace(/^m/,'M')}: the shadow is ${long(m)} long${side(m)}`}}}
function sunmove(s){const m=L.sunmove(s),html=day(`A stick 1 metre tall and its shadow at ${L.hourName(s.from)}: ${long(m.a)} long.`);let el=null;
  function draw(t){const h=s.from+(s.to-s.from)*m.at(t).u;paintDay(el,h,1,{before:s.from,clock:L.hourShort(s.from<s.to?Math.floor(h+1e-9):Math.ceil(h-1e-9))})}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return`The shadow went from ${long(m.a)} at ${L.hourName(s.from)} to ${long(m.b)} at ${L.hourName(s.to)}`}}}

/* ---------- A laser and a flat mirror ---------- */
function mirror(s){const m=L.mirror(s),H=276,CX=W/2,CY=238,R=172,pt=(a,r)=>[CX+Math.sin(a*RAD)*r,CY-Math.cos(a*RAD)*r],[lx,ly]=pt(-s.in,R),[ex,ey]=pt(m.out,R+20),stars=s.stars||[];
  const arc=(a,sg)=>{if(!a)return'';const r=60,[x,y]=pt(sg*a,r),[tx,ty]=pt(sg*a/2,r+(a<30?64:22));return`<path d="M${CX} ${CY-r}A${r} ${r} 0 0 ${sg>0?1:0} ${x} ${y}" fill="none" stroke="#9fd0ff" stroke-width="3"/>${text(tx,ty+6,a+'°',19)}`};
  const html=dark(H,`A laser shining at a flat mirror on the floor${s.in?`, at ${s.in} degrees from a dotted line that sticks straight out of the mirror`:', straight along the dotted line that sticks out of it'}.${stars.length?` Stars A, B and C wait on the other side; A is nearest the dotted line and C is nearest the floor.`:''}`,
    `<rect x="60" y="${CY}" width="320" height="10" fill="#bfe6f5"/><rect x="60" y="${CY+10}" width="320" height="12" fill="#5b6675"/>${text(CX,H-3,'mirror',15)}<path d="M${CX} ${CY}V18" stroke="#c3ccd8" stroke-width="2.5" stroke-dasharray="3 8" stroke-linecap="round"/>
    ${stars.map((a,i)=>{const [x,y]=pt(a,R);return`<g class="star" data-i="${i}" transform="translate(${x} ${y})"><path d="${starShape(20)}" fill="#39435a" stroke="#ffcf3d" stroke-width="2.5"/></g>${(([u,v])=>text(u,v+7,'ABC'[i],21))(pt(a+(a>60?-1:0),R+34))}`}).join('')}
    <path class="in" stroke="#ff5a45" stroke-width="5" stroke-linecap="round"/><path class="out" stroke="#ff5a45" stroke-width="5" stroke-linecap="round"/><g>${arc(s.in,-1)}</g><g class="aout" visibility="hidden">${arc(Math.round(m.out),1)}</g>
    <g transform="translate(${lx} ${ly}) rotate(${90-s.in})">${laser}</g>`);
  let el=null;
  function draw(t){const u=m.at(t).u,a=Math.min(1,u*2),b=Math.max(0,u*2-1),q=c=>el.querySelector(c),dx=s.in===0?6:0; /* straight back: drawn just beside the way in, so both show */
    const [hx,hy]=pt(m.out,m.hit>=0?R:R-6);q('.in').setAttribute('d',a?`M${lx-dx} ${ly}L${lx-dx+(CX-lx)*a} ${ly+(CY-ly)*a}`:'');q('.out').setAttribute('d',b?`M${CX+dx} ${CY}L${CX+dx+(hx-CX)*b} ${CY+(hy-CY)*b}`:'');
    q('.aout').setAttribute('visibility',u>=1?'visible':'hidden');el.querySelectorAll('.star').forEach(g=>g.firstChild.setAttribute('fill',u>=1&&+g.dataset.i===m.hit?'#ffcf3d':'#39435a'))}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return s.in===0?'In at 0°, out at 0°: straight back the way it came':`In at ${s.in}°, out at ${Math.round(m.out)}°${m.hit>=0?`: it hit star ${'ABC'[m.hit]}`:''}`}}}

/* ---------- Boards ---------- C units a square, seen from above */
const C=60,midOf=([x,y])=>[x*C+C/2,y*C+C/2];
const mirrorPic=(a,fixed)=>`<g class="mrr" transform="rotate(${-a})"><rect x="-25" y="-5" width="50" height="10" rx="3" fill="${fixed?'#8a96a8':'#d6f1ff'}" stroke="${fixed?'#fff':'#1f6fc0'}" stroke-width="2.5"/>${fixed?'<circle cx="-17" r="3.5" fill="#1d1f24"/><circle cx="17" r="3.5" fill="#1d1f24"/>':''}</g>`;
const crystal=on=>`<path d="M0 -21L16 -5 0 21 -16 -5Z" fill="${on?'#ffe066':'#2c5a7a'}" stroke="${on?'#fff':'#9fdcff'}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-16 -5H16M0 -21L-6 -5 0 21 6 -5Z" fill="none" stroke="${on?'#a36f00':'#9fdcff'}" stroke-width="1.5"/>`;
/* Everything on the board that never moves (the child's mirrors are left out). */
function tiles(bd){const w=bd.rows[0].length,h=bd.rows.length;let s=`<rect width="${w*C}" height="${h*C}" fill="#141a28"/>`;
  for(let x=1;x<w;x++)s+=`<path d="M${x*C} 0V${h*C}" stroke="#2c3650" stroke-width="1.5"/>`;for(let y=1;y<h;y++)s+=`<path d="M0 ${y*C}H${w*C}" stroke="#2c3650" stroke-width="1.5"/>`;
  bd.rows.forEach((r,y)=>[...r].forEach((c,x)=>{const [cx,cy]=midOf([x,y]),g=t=>{s+=`<g transform="translate(${cx} ${cy})">${t}</g>`};
    if(c==='#')g(`<rect x="-28" y="-28" width="56" height="56" rx="4" fill="#8a5a34" stroke="#d9a05b" stroke-width="2"/><path d="M-28 -9H28M-28 10H28M-8 -28V-9M12 -9V10M-8 10V28" stroke="#d9a05b" stroke-width="2"/>`);
    if(c==='G')g('<rect x="-26" y="-26" width="52" height="52" rx="4" fill="#7fc4e8" opacity=".28"/><rect x="-26" y="-26" width="52" height="52" rx="4" fill="none" stroke="#a9e2ff" stroke-width="2.5"/><path d="M-18 4L4 -18M-10 14L14 -10" stroke="#fff" stroke-width="2.5" opacity=".8" stroke-linecap="round"/>');
    if(c==='F')g('<rect x="-26" y="-26" width="52" height="52" rx="4" fill="#cdd8e4"/><g fill="#7d8da1">'+[[-16,-16],[0,-14],[16,-17],[-9,-3],[9,-2],[-17,9],[1,10],[17,9],[-8,20],[10,20]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3"/>`).join('')+'</g>')}));
  L.crystals(bd).forEach(p=>{const [x,y]=midOf(p);s+=`<g class="cry" data-p="${p}" transform="translate(${x} ${y})">${crystal(false)}</g>`});return s}
/* Things drawn on top of the beam: the laser and the fixed mirrors. */
function over(bd){let s='';bd.rows.forEach((r,y)=>[...r].forEach((c,x)=>{const [cx,cy]=midOf([x,y]),i='>^<v'.indexOf(c);
  if(i>=0)s+=`<g transform="translate(${cx} ${cy}) rotate(${-i*90}) translate(23 0)">${laser}</g>`;if(c==='/'||c==='\\')s+=`<g transform="translate(${cx} ${cy})">${mirrorPic(c==='/'?45:135,true)}</g>`}));return s}
/* The beam as an SVG path, u (0–1) of the way along. It stops at the face of whatever stopped it. */
function beam(bd,tr,u=1){const pts=tr.path.map(midOf),n=pts.length,a=pts[n-2],b=pts[n-1],k=tr.end==='edge'?.55:tr.end==='back'?.35:.5;pts[n-1]=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  let len=0;const seg=pts.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]);len+=l;return l});let left=len*u,d=`M${pts[0]}`;const reached=new Set([tr.path[0].join()]);
  for(let i=0;i<seg.length&&left>0;i++){const f=Math.min(1,left/seg[i]),p=pts[i],q=pts[i+1];d+=`L${p[0]+(q[0]-p[0])*f} ${p[1]+(q[1]-p[1])*f}`;if(f===1)reached.add(tr.path[i+1].join());left-=seg[i]}
  return{d:u>0?d:'',reached,scatter:u>=1&&tr.end==='frosted'?[pts[n-1],tr.dir]:null}}
/* A soft fan of light past a frosted pane's face */
const fan=sc=>sc?`<path transform="translate(${sc[0]}) rotate(${-sc[1]})" d="M0 0L46 -26M0 0L52 -9M0 0L52 9M0 0L46 26" stroke="#ff8a78" stroke-width="4" stroke-linecap="round" opacity=".7"/>`:'';
function paintBeam(el,bd,tr,u){const b=beam(bd,tr,u);el.querySelector('.beam').setAttribute('d',b.d);el.querySelector('.fan').innerHTML=fan(b.scatter);
  el.querySelectorAll('.cry').forEach(g=>{const on=b.reached.has(g.dataset.p)&&u>0;if((g.dataset.on==='1')!==on){g.dataset.on=on?'1':'0';g.innerHTML=crystal(on)}})}
const beamLayer='<path class="beam" fill="none" stroke="#ff5a45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="fan"></g>';
const LEAN={0:'lying flat, like this: —',45:'leaning like this: /',90:'upright, like this: |',135:'leaning like this: \\'},LEANA={0:'lying flat, left to right',45:'leaning to the right, like a forward slash',90:'standing upright, top to bottom',135:'leaning to the left, like a backslash'};
const GOING={R:'to the right',L:'to the left',U:'up',D:'down'};
function board(s){const m=L.board(s),w=s.bd.rows[0].length*C,h=s.bd.rows.length*C,ms=L.mirrors(s.bd),k=Math.min(1,W/w),ox=(W-w)/2;
  const html=dark(h,`A board seen from above. A laser shines to the right. ${ms.map((p,i)=>`${ms.length>1?`Mirror ${i+1}`:'The mirror'} is ${LEANA[s.set[i]]}`).join('. ')}.`,
    `<g transform="translate(${ox} 0)">${tiles(s.bd)}${beamLayer}${ms.map((p,i)=>`<g transform="translate(${midOf(p)})">${mirrorPic(s.set[i])}</g>`).join('')}${over(s.bd)}</g>`);
  let el=null;const draw=t=>paintBeam(el,s.bd,m,m.at(t).u);
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){return m.stopped==='out'?`The light left the board going ${GOING[m.out]}`:m.stopped==='back'?'The mirror sent the light straight back to the laser':m.stopped==='edge'?'The light hit the mirror’s thin edge and stopped':'The light stopped'}}}

const KINDS={cards,through,shadow,move,sun,sundir:sun,sunmove,mirror,board};
function make(kind,setup,o={}){return KINDS[kind](setup,o)}
return{make,room,paint,day,paintDay,flagAt,long,side,cmText,tiles,over,mirrorPic,paintBeam,beamLayer,midOf,C,LEANA,GOING}})();
