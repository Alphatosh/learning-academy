/* ⚙️ Simple Machines pictures, drawn as SVG and moved by the models in machines.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(what), model}
     kind: 'spot' | 'lever' | 'pulley' | 'ramp' | 'wheel' (a setup's own kind wins). opts: {label ('A'), squares (show the work as squares, for level 4)}
   Every lifting picture has the load on the left, Professor Newt pulling a yellow rope on the right, a green dotted line where the load has
   to get to, and two bars below: how hard he pulls (in blocks) and how much rope he has pulled (in metres). thing(id) draws a household machine. */
window.Scenes=(()=>{
const M=Machines,esc=Phys.esc,W=440,G=225,ROPE='#d99a1c',STEEL='#7c8798',WOOD='#c58a4a';
const cap=s=>s[0].toUpperCase()+s.slice(1);
const svg=(h,label,inner)=>`<svg class="scene" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const text=(x,y,t,size=18,anchor='start',extra='')=>`<text class="sc-text" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="800" ${extra}>${t}</text>`;

/* ---------- Pieces ---------- */
/* A load: a crate standing on 0,0 with its weight in blocks on it. */
const crate=(n,w=44)=>`<rect x="${-w/2}" y="-38" width="${w}" height="38" rx="5" fill="#d8733a" stroke="#7d3710" stroke-width="3"/><circle cx="0" cy="-19" r="14" fill="#fff"/><text x="0" y="-12.5" text-anchor="middle" font-family="Baloo 2,Nunito,sans-serif" font-weight="800" font-size="19" fill="#1d1f24">${n}</text>`;
/* Newt facing left, with his raised hand at x, and his feet at y. */
const newt=(x,y)=>`<g class="puller" transform="translate(${x+46} ${y-52}) scale(-.55 .55)">${Phys.Newt.inner()}</g>`;
const line=(x1,y1,x2,y2,w=4)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${ROPE}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
/* Rope that has been pulled, in a heap at x,y: one ring for each metre (a small one for part of a metre). */
function heap(x,y,m){let s='';for(let i=0;i<Math.ceil(m-1e-6);i++){const f=Math.min(1,m-i);s+=`<ellipse cx="${x}" cy="${y-4-i*4}" rx="${6+9*f}" ry="${2+2.5*f}" fill="none" stroke="${ROPE}" stroke-width="3"/>`}return s}
const goal=(x1,x2,y)=>`<path d="M${x1} ${y}H${x2}" stroke="#2f8a3d" stroke-width="4" stroke-dasharray="7 6"/>`;
const ground=(x=0)=>`<rect class="sc-ground" x="${x}" y="${G}" width="${W-x}" height="10"/>`;
const wheelPic=(r,cls='')=>`<g class="spin ${cls}"><circle r="${r}" fill="#dfe5ec" stroke="${STEEL}" stroke-width="4"/><path d="M${-r+3} 0H${r-3}M0 ${-r+3}V${r-3}" stroke="${STEEL}" stroke-width="3"/><circle r="3" fill="#26282e"/></g>`;

/* ---------- The bars ---------- pull: 14 px a block, or thinner blocks if there are more than 14; rope: 40 px a metre */
const BX=70,MET=40;
function bars(m,u){const n=m.need,BLK=Math.min(14,196/Math.max(u==null?0:n,m.limit||1)),gap=BLK>8?2:1,Y=247,R=279;let s=text(12,Y+14,'Pull')+text(12,R+14,'Rope');
  const cells=(k,fill,dash)=>{let r='';for(let i=0;i<Math.ceil(k-1e-6);i++)r+=`<rect x="${BX+i*BLK+gap/2}" y="${Y}" width="${Math.max(.5,Math.min(1,k-i)*BLK-gap)}" height="18" rx="2" fill="${fill}" ${dash?`stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="3 2"`:'stroke="rgba(0,0,0,.4)"'}/>`;return r};
  if(u==null){s+=m.limit==null?text(BX,Y+15,'?'):cells(m.limit,'none',1)+text(BX+m.limit*BLK+8,Y+15,`Newt’s hardest: ${M.blocks(m.limit)}`,16);return s+text(BX,R+15,'?')}
  if(!m.ok)return s+cells(n,'none',1)+cells(m.limit,'#e8412c')+text(BX+n*BLK+8,Y+15,`${M.num(m.limit)}, but it needs ${M.num(m.need)}`,16)+text(BX,R+15,'0 metres');
  return s+(m.limit!=null?cells(m.limit,'none',1):'')+cells(n,'#1f6fc0')+text(BX+Math.max(n,m.limit||0)*BLK+8,Y+15,M.blocks(m.need))
    +`<rect x="${BX}" y="${R+3}" width="${Math.max(1,m.rope*u*MET)}" height="12" rx="6" fill="${ROPE}" stroke="rgba(0,0,0,.4)"/>`+[...Array(Math.floor(m.rope*u+1e-6))].map((_,i)=>`<path d="M${BX+(i+1)*MET} ${R}v18" stroke="rgba(0,0,0,.55)" stroke-width="2"/>`).join('')+text(BX+m.rope*u*MET+8,R+15,u===1?M.metres(m.rope):'')}
/* Work as squares: as many rows as blocks of pull, as many columns as metres of rope. */
function squares(m,u){let s=text(12,254,'Work',18);if(u==null)return s+text(BX,254,'?');const cols=m.rope*u;
  for(let c=0;c<cols-1e-6;c++)for(let r=0;r<Math.ceil(m.need-1e-6);r++)s+=`<rect x="${BX+c*36}" y="${244+r*18}" width="${Math.min(1,cols-c)*36}" height="${Math.min(1,m.need-r)*18}" fill="#1f6fc0" stroke="#fff" stroke-width="2"/>`;
  if(u===1){const x=BX+m.rope*36+10;s+=text(x,262,`${M.blocks(m.need)} × ${M.num(m.rope)} m`,17)+text(x,284,`${m.rope<1?`${M.num(m.need)} half squares `:''}= ${M.num(m.work)} square${m.work===1?'':'s'}`,17)}return s}

/* ---------- The machines ---------- each returns {under: the still parts, draw(u, m) → the moving parts} */
function lever(s,m){const PX=26,L=64,PY=122,pv=L+s.p*PX,half=s.tie==='half',arm=(M.BOARD-s.p)*(half?.5:1),end=pv+arm*PX;
  return{hand:[end,202],still:`${ground()}<rect x="38" y="${PY+19}" width="52" height="${G-PY-19}" fill="${STEEL}" opacity=".55"/>${goal(4,L+30,PY-17)}`,
    draw(u){const deg=Math.asin((u-.5)/s.p)*180/Math.PI,a=deg*Math.PI/180,tx=pv+arm*PX*Math.cos(a),ty=PY+arm*PX*Math.sin(a);
      return line(tx,ty,end,202)+`<g transform="rotate(${deg} ${pv} ${PY})"><rect x="${L-24}" y="${PY-5}" width="${M.BOARD*PX+34}" height="10" rx="4" fill="${WOOD}" stroke="#6b4420" stroke-width="2"/><g transform="translate(${L} ${PY-5})">${crate(s.load)}</g><circle cx="${pv+arm*PX}" cy="${PY}" r="6" fill="${ROPE}" stroke="#6b4420" stroke-width="2"/></g>
        <path d="M${pv} ${PY+4}L${pv+20} ${G}H${pv-20}Z" fill="#e8412c" stroke="#7a1f14" stroke-width="3" stroke-linejoin="round"/>`}}}
function pulley(s){const n=s.n,D=n===1?44:26,R=D/2,U=50,x=i=>170-(n-1)*D/2+i*D,TY=44,YB=n===1?178:148,free=x(n);
  const pairs=from=>{const out=[];for(let i=from;i>=0;i-=2)out.push(i);return out},tops=pairs(n-1),bots=pairs(n-2);
  return{hand:[free,202],still:`${ground()}<rect x="${x(0)-34}" y="8" width="${free-x(0)+68}" height="12" rx="3" fill="${STEEL}"/>${goal(88,252,G-7-U)}`,
    draw(u){const yb=YB-u*U,turn=u*U*n/R*57.3;let r='';
      for(let i=0;i<n;i++)r+=line(x(i),i===0&&n%2===0?20:TY,x(i),yb); /* the supporting ropes; with an even number, the first is tied to the beam */
      r+=line(free,TY,free,202);
      r+=tops.map(i=>`<path d="M${x(i)+R} 18V${TY}" stroke="${STEEL}" stroke-width="5"/><g transform="translate(${x(i)+R} ${TY}) rotate(${turn})">${wheelPic(R)}</g>`).join('');
      const bar=n>1?`<path d="M${x(0)-4} ${yb+18}H${x(n-1)+4}" stroke="${STEEL}" stroke-width="7" stroke-linecap="round"/>`:'';
      r+=(n%2&&n>1?line(x(0),yb-4,x(0),yb+18):'')+bots.map(i=>`<path d="M${x(i)+R} ${yb}v18" stroke="${STEEL}" stroke-width="5"/><g transform="translate(${x(i)+R} ${yb}) rotate(${-turn})">${wheelPic(R)}</g>`).join('')+bar;
      const top=n===1?yb:yb+30;r+=`<path d="M170 ${n===1?yb-1:yb+18}V${top+4}" stroke="${n===1?ROPE:STEEL}" stroke-width="5"/><g transform="translate(170 ${top+40})">${crate(s.load)}</g>`;
      r+=[...Array(n)].map((_,i)=>`<g transform="translate(${x(i)} 76)"><circle r="10" fill="#fff" stroke="#7a4d00" stroke-width="2"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="800" font-family="Nunito,sans-serif" fill="#1d1f24">${i+1}</text></g>`).join('');
      return r}}}
function ramp(s){const U=44,X=300,top=G-U;
  if(s.len===1){const lx=258,ly=112;return{hand:[268,87],feet:ly,heapAt:[366,ly],still:`${ground()}<rect x="300" y="${ly}" width="140" height="${G-ly}" fill="${STEEL}" opacity=".5"/><rect x="282" y="${ly}" width="158" height="9" fill="${STEEL}"/>${goal(190,282,G-U)}`,
    draw(u){return line(268,87,lx+10,G-36-u*U)+`<g transform="translate(268 ${G-u*U})">${crate(s.load)}</g>`}}}
  const base=Math.sqrt(s.len*s.len-1)*U,x0=X-base,deg=Math.asin(1/s.len)*180/Math.PI;
  return{hand:[352,top-23],feet:top,heapAt:[414,top],still:`${ground()}<path d="M${x0} ${G}L${X} ${top}H${W}V${G}Z" fill="${WOOD}" stroke="#6b4420" stroke-width="3" stroke-linejoin="round"/>${goal(X-62,X+36,top-1)}`,
    draw(u){const x=x0+u*base,y=G-u*U;return line(X,top-16,352,top-23)+(u<1?line(x,y-16,X,top-16):'')+`<g transform="translate(${x} ${y}) rotate(${-deg*(u<1?1:.4)})"><g transform="translate(0 -9)">${crate(s.load,40)}</g><circle cx="-11" cy="-5" r="5" fill="#26282e"/><circle cx="11" cy="-5" r="5" fill="#26282e"/></g>`}}}
function wheel(s){const r=14,R=r*s.k,cx=200,cy=82,U=40;
  return{hand:[cx+R,202],still:`${ground()}<path d="M${cx} ${cy}L${cx-80} ${G}M${cx} ${cy}L${cx+22} ${G}" stroke="${WOOD}" stroke-width="8" stroke-linecap="round"/>${goal(90,196,G-7-U)}`,
    draw(u){const a=u*U/r*57.3,ly=G-7-u*U;return line(cx+R,cy,cx+R,202)+`<g transform="translate(${cx} ${cy}) rotate(${a})">${s.k>1?`<circle r="${R}" fill="#f2d7ae" stroke="${ROPE}" stroke-width="5"/><path d="M${-R} 0H${R}M0 ${-R}V${R}" stroke="#8a5a26" stroke-width="4"/>`:''}<circle r="${r}" fill="#8a5a26" stroke="#4d2f0e" stroke-width="2.5"/><path d="M${-r+3} 0H${r-3}" stroke="#f2d7ae" stroke-width="3"/></g>`
      +line(cx-r,cy,cx-r,ly-36)+`<g transform="translate(${cx-r} ${ly})">${crate(s.load,40)}</g>`}}}
const BUILD={lever,pulley,ramp,wheel};

function machine(kind,s,o){const m=M.run(kind,s),B=BUILD[kind](s,m),big=o.squares,H=big?Math.max(330,252+Math.ceil(m.need)*18):308,feet=B.feet||G,at=B.heapAt||[B.hand[0]-4,G];
  const html=svg(H,`${o.label?o.label+': ':''}${M.describe(kind,s)}. The load weighs ${M.blocks(s.load)}.${s.pull!=null?` The hardest Newt can pull is ${M.blocks(s.pull)}.`:''}`,
    `${B.still}<g class="mv"></g><g class="hp"></g>${newt(B.hand[0],feet)}<circle cx="${B.hand[0]}" cy="${feet-23}" r="5" fill="#3f9b4a" stroke="#21602a" stroke-width="2"/><g class="mt"></g>${o.label?text(12,28,esc(o.label),24):''}`);
  let el=null;const q=c=>el.querySelector(c);
  function draw(u,shown){q('.mv').innerHTML=B.draw(u);q('.hp').innerHTML=m.ok&&u>.03?heap(at[0],at[1],m.rope*u):'';q('.mt').innerHTML=(big?squares:bars)(m,shown?(m.ok?u:0):null)}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0,false)},
    run(){return Sim.play(m.end,t=>{draw(m.at(t).u,true);Phys.Sfx.roll(m.ok&&t<m.end?.3+.5*t/m.end:0)}).then(ok=>{Phys.Sfx.roll(0);return ok})},
    text(what){const L=o.label?o.label+': ':'';if(!m.ok)return cap(`${L}it stayed down. It needs a pull of ${M.blocks(m.need)}, and Newt can pull only ${M.blocks(m.limit)}`);
      return cap(`${L}${what==='work'?`${M.blocks(m.need)} × ${M.metres(m.rope)} = ${M.num(m.work)} squares of work`:`a pull of ${M.blocks(m.need)} and ${M.metres(m.rope)} of rope`}`)}}}

/* ---------- The six machines around the house ---------- 100 × 100 pictures; the machine part is class hi, and glows when it's found */
const TH={
  claw:'<rect x="6" y="80" width="88" height="14" fill="#c58a4a"/><path d="M27 80V62" stroke="#7c8798" stroke-width="5"/><g class="hi"><path d="M40 72L84 16" stroke="#8a5a26" stroke-width="10" stroke-linecap="round"/><path d="M22 62Q30 56 40 60L56 70Q58 80 48 80Q36 78 34 68Q30 64 22 66Z" fill="#7c8798" stroke="#3d4553" stroke-width="3" stroke-linejoin="round"/></g>',
  seesaw:'<path d="M50 56L64 90H36Z" fill="#e8412c" stroke="#7a1f14" stroke-width="3"/><g class="hi"><path d="M8 70L92 40" stroke="#1f6fc0" stroke-width="9" stroke-linecap="round"/><path d="M18 66V50M82 43V27" stroke="#26282e" stroke-width="5" stroke-linecap="round"/></g>',
  flag:'<path d="M36 94V12" stroke="#7c8798" stroke-width="7" stroke-linecap="round"/><path d="M52 24H90L80 38L90 52H52Z" fill="#e8412c" stroke="#7a1f14" stroke-width="3"/><g class="hi"><path d="M52 14V82Q48 88 44 82V14" fill="none" stroke="#d99a1c" stroke-width="3.5"/><circle cx="48" cy="13" r="8" fill="#dfe5ec" stroke="#3d4553" stroke-width="3"/><circle cx="48" cy="13" r="2" fill="#26282e"/></g>',
  crane:'<path d="M8 10H92" stroke="#f0b400" stroke-width="10"/><path d="M50 72V80Q50 92 60 90Q68 86 62 80" fill="none" stroke="#3d4553" stroke-width="6" stroke-linecap="round"/><g class="hi"><path d="M36 12V56M64 12V56" stroke="#d99a1c" stroke-width="4"/><circle cx="50" cy="56" r="15" fill="#dfe5ec" stroke="#3d4553" stroke-width="4"/><circle cx="50" cy="56" r="3" fill="#26282e"/></g>',
  wramp:'<path d="M66 90V48H94V90Z" fill="#9aa4b2"/><path d="M66 90V76H56V90Z" fill="#7c8798"/><g class="hi"><path d="M6 90L66 58V90Z" fill="#c58a4a" stroke="#6b4420" stroke-width="3" stroke-linejoin="round"/></g><path d="M10 72L66 38H92" fill="none" stroke="#1f6fc0" stroke-width="4" stroke-linecap="round"/>',
  slide:'<path d="M74 24V92M90 24V92M74 40H90M74 56H90M74 72H90" stroke="#7c8798" stroke-width="5" stroke-linecap="round"/><g class="hi"><path d="M78 24L22 82H8" fill="none" stroke="#e8412c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>',
  knob:'<rect x="22" y="6" width="56" height="88" rx="3" fill="#c58a4a" stroke="#6b4420" stroke-width="3"/><g class="hi"><path d="M50 52H70" stroke="#7c8798" stroke-width="8"/><circle cx="50" cy="52" r="17" fill="#f0b400" stroke="#8a6400" stroke-width="4"/><path d="M36 30A26 26 0 0 1 70 34M70 34L71 23M70 34L59 33" fill="none" stroke="#1d1f24" stroke-width="3.5" stroke-linecap="round"/></g>',
  steer:'<path d="M50 50L78 92" stroke="#7c8798" stroke-width="10" stroke-linecap="round"/><g class="hi"><circle cx="50" cy="46" r="34" fill="none" stroke="#3d4553" stroke-width="9"/><path d="M18 46H82M50 46V78" stroke="#3d4553" stroke-width="8"/><circle cx="50" cy="46" r="10" fill="#7c8798"/></g>',
  stop:'<rect x="60" y="6" width="16" height="70" fill="#c58a4a" stroke="#6b4420" stroke-width="3"/><path d="M4 92H96" stroke="#7c8798" stroke-width="6"/><g class="hi"><path d="M22 88V66L88 84V88Z" fill="#14958f" stroke="#0a4f4b" stroke-width="3" stroke-linejoin="round"/></g>',
  axe:'<path d="M26 92V60Q30 56 34 60L42 74L44 92Z M56 92L58 74L66 60Q70 56 74 60V92Z" fill="#c58a4a" stroke="#6b4420" stroke-width="3" stroke-linejoin="round"/><path d="M54 26L92 12" stroke="#8a5a26" stroke-width="8" stroke-linecap="round"/><g class="hi"><path d="M36 18H64L51 80H49Z" fill="#a9b4c2" stroke="#3d4553" stroke-width="3" stroke-linejoin="round"/></g>',
  bolt:'<path d="M28 10H72V28H28Z" fill="#7c8798" stroke="#3d4553" stroke-width="3" stroke-linejoin="round"/><path d="M24 62H76V80H24Z" fill="#7c8798" stroke="#3d4553" stroke-width="3" stroke-linejoin="round"/><g class="hi"><path d="M40 28H60V62H40ZM40 80H60V94H40Z" fill="#dfe5ec" stroke="#3d4553" stroke-width="3"/><path d="M39 40L61 33M39 49L61 42M39 58L61 51M39 90L61 83" stroke="#3d4553" stroke-width="3"/></g>',
  jar:'<path d="M26 44H74Q80 52 80 60V86Q80 94 72 94H28Q20 94 20 86V60Q20 52 26 44Z" fill="#e8412c" stroke="#7a1f14" stroke-width="3"/><g class="hi"><path d="M29 24H71V46H29Z" fill="#dfe5ec" stroke="#3d4553" stroke-width="3"/><path d="M29 34L71 28M29 42L71 36" stroke="#3d4553" stroke-width="3"/></g><path d="M24 6H76V18H24Z" fill="#1f6fc0" stroke="#123f70" stroke-width="3" stroke-linejoin="round"/>'};
/* Only on a card, not in the experiments */
TH.barrow='<path d="M20 38H72L60 64H32Z" fill="#14958f" stroke="#0a4f4b" stroke-width="3" stroke-linejoin="round"/><path d="M18 78L42 62H94" fill="none" stroke="#8a5a26" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 64V88" stroke="#7c8798" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="78" r="12" fill="#dfe5ec" stroke="#26282e" stroke-width="5"/>';
const thing=id=>`<svg class="thing" viewBox="0 0 100 100" aria-hidden="true">${TH[id]}</svg>`;
function spot(s,o){const m=M.spot(s),n=s.things.length,w=n===1?200:138,x0=(W-n*w-(n-1)*6)/2;
  const html=svg(206,s.things.map(id=>`${M.THINGS[id].name} ${M.THINGS[id].where}`).join(', '),s.things.map((id,i)=>`<g class="tc" transform="translate(${x0+i*(w+6)} 6)"><rect class="tcard" width="${w}" height="194" rx="14"/><g transform="translate(${w/2-50} 8)">${TH[id]}</g>${text(w/2,130,M.THINGS[id].name,n===1?18:15.5,'middle','style="fill:#1d1f24"')}<g class="tag2" visibility="hidden"><rect x="6" y="144" width="${w-12}" height="42" rx="10" fill="#1f6fc0"/><text x="${w/2}" y="171" text-anchor="middle" font-size="16" font-weight="800" font-family="Baloo 2,Nunito,sans-serif" fill="#fff">${M.KIND[M.THINGS[id].m].name}</text></g></g>`).join(''));
  let el=null;const draw=u=>el.querySelectorAll('.tc').forEach((g,i)=>{const on=u>=(i+1)/n-1e-6;g.classList.toggle('found',on);g.querySelector('.tag2').setAttribute('visibility',on?'visible':'hidden')});
  return{html,model:m,mount(box){el=box.querySelector('svg.scene')||box;draw(0)},run(){return Sim.play(m.end,t=>draw(m.at(t).u),{speed:1})},
    text(){return n===1?M.whyThing(s.things[0]):s.things.map(id=>`${M.THINGS[id].name}: ${M.KIND[M.THINGS[id].m].name}`).join('. ')}}}

function make(kind,setup,o={}){kind=setup.kind||kind;return kind==='spot'?spot(setup,o):machine(kind,setup,o)}
return{make,thing}})();
