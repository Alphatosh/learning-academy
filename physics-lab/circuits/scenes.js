/* 💡 Circuits pictures, drawn as SVG and lit by the models in circuits.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(), model}
     kind: 'light' | 'which' | 'bright' (one circuit), 'change' | 'parted' (a circuit that changes while it's on), 'mats' (three testers). opts: {label ('Circuit A')}
   Pieces the game uses too: bulb(), battery(), arm() (a switch), stuff() (things from MATS), dots() (moving electricity) and town().
   The pictures are always dark, so a glowing bulb shows up in light and dark mode. How bright a bulb looks comes only from the model. */
window.Scenes=(()=>{
const M=Circuits,esc=Phys.esc,W=440,WIRE='#e39a5c',LIVE='#ffd84a';
const text=(x,y,t,size=17,anchor='middle')=>`<text class="ci-w" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}">${t}</text>`;
const line=(d,c=WIRE,w=5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* Electricity: dots that move along a path. shift: how far they've moved. */
const dots=(d,shift)=>`<path d="${d}" fill="none" stroke="${LIVE}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.1 15" stroke-dashoffset="${(-shift).toFixed(1)}"/>`;
/* How big and strong the glow is: 1 bright, about half dim, a third very dim. */
const glow=(b,r)=>b>0?[2.7,2.1,1.6].map((k,i)=>`<circle r="${(r*(1+(k-1)*Math.sqrt(b))).toFixed(1)}" fill="#ffe066" opacity="${([.1,.16,.28][i]*b).toFixed(3)}"/>`).join(''):'';
const mix=(a,b,u)=>'#'+[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*u).toString(16).padStart(2,'0')).join('');
/* A bulb in its holder, on a wire through 0,0. b: its share of the push; null: the holder is empty. */
function bulb(b,name=''){const y=-20,holder='<path d="M-20 0H-11M11 0H20" stroke="#dfe5ec" stroke-width="5"/><rect x="-13" y="-8" width="26" height="15" rx="4" fill="#8a96a8" stroke="#dfe5ec" stroke-width="2"/>';
  if(b==null)return holder+text(0,-16,'empty',15);
  return`<g transform="translate(0 ${y-3})">${glow(b,17)}<circle r="17" fill="${b>0?mix([110,92,48],[255,240,150],Math.min(1,b)):'#39435a'}" stroke="#dfe5ec" stroke-width="2.5"/><path d="M-6 13L-6 -1L-2 5L2 -1L6 5V13" fill="none" stroke="${b>0?'#b35c00':'#9aa5b8'}" stroke-width="2.5" stroke-linejoin="round"/></g>${holder}${name?text(0,27,name,17):''}`}
/* A battery lying along the wire, + on the left. up: it will be turned to stand up, so its − is drawn to come out level. */
const cell=up=>`<rect x="-44" y="-19" width="88" height="38" rx="6" fill="#2b2f3a" stroke="#dfe5ec" stroke-width="2.5"/><path d="M-44 -13a6 6 0 0 1 6 -6H-14V19H-38a6 6 0 0 1 -6 -6Z" fill="#e39a2c"/><rect x="-51" y="-8" width="8" height="16" rx="2" fill="#dfe5ec"/><path d="M-29 -7V7M-36 0H-22" stroke="#1d1f24" stroke-width="4"/><path d="${up?'M29 -7V7':'M22 0H36'}" stroke="#fff" stroke-width="4"/>`,battery=cell(false);
/* A switch: a metal arm that comes down to join two posts. */
const arm=(open,w=26)=>`<path d="M${-w} 0L${open?`${w*.62} ${-w*.95}`:`${w} 0`}" stroke="#dfe5ec" stroke-width="7" stroke-linecap="round"/><circle cx="${-w}" r="6.5" fill="#62d070" stroke="#fff" stroke-width="2"/><circle cx="${w}" r="6.5" fill="${open?'#141a28':'#62d070'}" stroke="#fff" stroke-width="2"/>`;
/* Something from MATS, about 92 long, across 0,0. */
const bar=(f,s,h=20,extra='')=>`<rect x="-46" y="${-h/2}" width="92" height="${h}" rx="4" fill="${f}" stroke="${s}" stroke-width="2"/>${extra}`;
const STUFF={copper:bar('#d67a3c','#ffd0ab',20,'<path d="M-40 -4H40" stroke="#ffc39a" stroke-width="3"/>'),clip:'<path d="M-46 0H-30M46 0H30M-22 -11H28a9 11 0 0 1 0 22H-28a7 8 0 0 1 0 -16H20" fill="none" stroke="#c9d2de" stroke-width="5" stroke-linecap="round"/>',
  foil:'<path d="M-46 -11L-30 -14L-12 -9L8 -14L28 -10L46 -13V11L26 14L6 9L-14 14L-30 10L-46 13Z" fill="#cfd6df" stroke="#fff" stroke-width="2"/><path d="M-30 -12L-22 9M-6 -10L2 9M20 -10L30 10" stroke="#93a0b2" stroke-width="2"/>',
  key:'<circle cx="-30" r="15" fill="none" stroke="#e0b84a" stroke-width="8"/><path d="M-14 0H46M28 0V13M40 0V11" stroke="#e0b84a" stroke-width="7"/>',
  ruler:bar('#6fb7ff','#d6ebff',24,'<path d="M-36 -12v9M-24 -12v6M-12 -12v9M0 -12v6M12 -12v9M24 -12v6M36 -12v9" stroke="#0f3157" stroke-width="2"/>'),stick:bar('#a9713a','#e0b380',16,'<path d="M-38 -2H-8M4 3H38" stroke="#6f4416" stroke-width="2"/>'),
  band:'<rect x="-46" y="-12" width="92" height="24" rx="12" fill="none" stroke="#ff7f8f" stroke-width="6"/>',glass:bar('rgba(191,230,245,.35)','#d6f1ff',18,'<path d="M-36 -3H30" stroke="#fff" stroke-width="3"/>'),
  string:'<path d="M-46 0Q-34 -14 -23 0T0 0T23 0T46 0" fill="none" stroke="#f1e6cf" stroke-width="6" stroke-linecap="round"/>',
  bare:'<path d="M-46 0H46" stroke="#5a8fd6" stroke-width="15"/><path d="M-22 -4H24M-24 4H22" stroke="#f0a067" stroke-width="7" stroke-linecap="round"/>',coated:'<path d="M-46 -8H18M46 8H-18" stroke="#5a8fd6" stroke-width="14" stroke-linecap="round"/>',
  rail:bar('#8d99aa','#e6ebf2',18,'<path d="M-46 0H46" stroke="#4c5666" stroke-width="3"/>'),plank:bar('#8a5a2b','#e0b380',24,'<path d="M-42 -5Q-20 -9 0 -5T42 -5M-42 5Q-20 1 0 5T42 5" fill="none" stroke="#3f260c" stroke-width="3"/><circle cx="-34" r="3" fill="#dfe5ec"/><circle cx="34" r="3" fill="#dfe5ec"/>'),tube:bar('#4aa8e0','#d6ebff',20,'<path d="M-40 -4H40" stroke="#bfe6f5" stroke-width="3"/>')};
STUFF.pipe=STUFF.copper+'<path d="M-32 -12V12M32 -12V12" stroke="#ffe0c4" stroke-width="6"/>';
const stuff=id=>STUFF[id];

/* ---------- One circuit ----------
   Battery at the bottom, rows across the top. at: {y: each row's height, B: the bottom, H: the picture's height}. */
const LX=52,RX=388;
const size=s=>{const step=88,top=70,y=s.rows.map((_,i)=>top+i*step),B=y[y.length-1]+92;return{y,B,H:B+(s.same?56:s.main&&s.main.some(p=>p.startsWith('m:'))?52:36)}};
const HALF={bulb:20,out:20,open:26,closed:26},half=p=>HALF[p]||46;
const spots=l=>l.map((_,i)=>LX+(RX-LX)*(i+1)/(l.length+1));
function part(p,x,y,b,name){return`<g transform="translate(${x} ${y})">${p==='bulb'||p==='out'?bulb(p==='out'?null:b,name):p==='open'||p==='closed'?arm(p==='open')+text(0,28,p,16):stuff(p.slice(2))+text(0,33,esc(M.MATS[p.slice(2)].name),15)}</g>`}
/* A wire along y from x1 to x2, leaving out the parts on it. */
const along=(y,x1,x2,list,xs)=>{let d='',x=x1;list.forEach((p,i)=>{d+=`M${x} ${y}H${xs[i]-half(p)}`;x=xs[i]+half(p)});return d+`M${x} ${y}H${x2}`};
/* s: the setup, m: its model, on: 0 (off) to 1, go: how far the electricity has moved, o: {label} */
function inner(s,m,on,go,o={}){const {y,B,H}=size(s),last=y.length-1,main=s.main||[],mx=main.map((_,i)=>main.length===1?300:290+i*60),bx=main.length?150:220,cut=s.cut||'',out=[],f=[];
  const put=(d,flow,extra)=>{out.push(line(d));if(flow>0&&on>0)f.push(dots(extra||d,go*flow))};
  const gap=(x,y0,vert)=>out.push(`<path d="${vert?`M${x-9} ${y0-17}h18M${x-9} ${y0+17}h18`:`M${x-17} ${y0-9}v18M${x+17} ${y0-9}v18`}" stroke="#ff8a78" stroke-width="4" stroke-linecap="round"/>`+(vert?text(x+(x<200?16:-16),y0+6,'gap',17,x<200?'start':'end'):text(x,y0-18,'gap')));
  const up=m.rows.map((_,k)=>m.rows.slice(0,k+1).reduce((a,r)=>a+r.flow,0)); /* what the sides carry above row k+1 */
  /* the left side, from the battery up */
  const lb=B-46;if(cut==='left'){put(`M${bx-51} ${B}H${LX}V${lb+17}`,0);put(`M${LX} ${lb-17}V${y[last]}`,0);gap(LX,lb,true)}else put(`M${bx-51} ${B}H${LX}V${y[last]}`,m.flow);
  for(let k=last;k>0;k--){put(`M${LX} ${y[k]}V${y[k-1]}`,up[k-1]);if(cut!=='missing')put(`M${RX} ${y[k-1]}V${y[k]}`,up[k-1])}
  /* the rows */
  s.rows.forEach((r,k)=>{const xs=spots(r),fl=m.rows[k].flow;let d=along(y[k],LX,RX,r,xs);
    if(k===0&&cut==='top'){const g=RX-60;d=along(y[k],LX,g-17,r,xs)+`M${g+17} ${y[k]}H${RX}`;gap(g,y[k],false)}
    if(cut==='missing')d=`M${LX} ${y[k]}H${xs[0]-half(r[0])}`;
    put(d,fl,`M${LX} ${y[k]}H${RX}`);r.forEach((p,i)=>out.push(part(p,xs[i],y[k],m.rows[k].on[i]*on,o.names&&p==='bulb'?String(++o.n):'')))});
  /* the right side, back down to the battery */
  const end=main.length?along(B,RX,bx+44,[],[]):'';
  if(s.same)put(`M${RX} ${y[last]}V${B+36}H${bx-66}V${B}H${bx-51}`,0);
  else if(cut==='missing'){/* nothing there at all */}
  else if(cut==='right'){put(`M${RX} ${y[last]}V${lb-17}`,0);put(`M${RX} ${lb+17}V${B}H${bx+44}`,0);gap(RX,lb,true)}
  else if(s.wiggle){const a=y[last],h=(B-a)/4;put(`M${RX} ${a}c44 0 44 ${h} 0 ${h}s-60 ${h} 0 ${h}s60 ${h} 0 ${h}s-44 ${h} 0 ${h}H${bx+44}`,m.flow)}
  else if(main.length){const xs=mx,d0=`M${RX} ${y[last]}V${B}`;let d=d0,x=RX;[...main].reverse().forEach((p,i)=>{const c=xs[main.length-1-i];d+=`M${x} ${B}H${c+half(p)}`;x=c-half(p)});d+=`M${x} ${B}H${bx+44}`;put(d,m.flow,`${d0}H${bx+44}`)}
  else put(`M${RX} ${y[last]}V${B}H${bx+44}`,m.flow);
  main.forEach((p,i)=>out.push(part(p,mx[i],B,m.main.on[i]*on,'')));
  out.push(s.nobatt?`<g transform="translate(${bx} ${B})"><rect x="-44" y="-19" width="88" height="38" rx="6" fill="none" stroke="#dfe5ec" stroke-width="2.5" stroke-dasharray="7 6"/>${line('M-51 0H44')}${text(0,-26,'no battery',16)}</g>`:`<g transform="translate(${bx} ${B})">${battery}</g>`);
  /* dots under the parts, so they seem to go through them */
  const wires=out.filter(x=>x.startsWith('<path')),parts=out.filter(x=>!x.startsWith('<path'));
  return`<rect width="${W}" height="${H}" fill="#141a28"/>${wires.join('')}${f.join('')}${parts.join('')}${o.label?text(12,26,esc(o.label),20,'start'):''}`}
const NAMES={bulb:'a bulb',out:'an empty bulb holder',open:'an open switch',closed:'a closed switch'},nameOf=p=>NAMES[p]||`a gap filled with: ${M.MATS[p.slice(2)].name.toLowerCase()}`;
function describe(s){const r=s.rows.map(l=>M.list(l.map(nameOf))),main=(s.main||[]).map(nameOf);
  return`${s.nobatt?'Wires with no battery':'A battery'}${r.length>1?`, with ${r.length} ways across: ${r.join('; ')}`:` in a circuit with ${r[0]}`}${main.length?`, and then ${M.list(main)} that every way goes through`:''}. ${{left:'There is a gap in the wire on the left.',right:'There is a gap in the wire on the right.',top:'There is a gap in the wire next to the bulb.',missing:'There is only one wire, from the battery to the bulb.'}[s.cut]||''}${s.same?'Both wires go to the same end of the battery.':''}${s.wiggle?'One wire is long and curly.':''}`.trim()}
const svg=(H,label,body)=>`<svg class="scene dk" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${body}</svg>`;
/* What a child can see, in words. */
function saw(m){const l=m.bulbs.map(M.look);if(!l.length)return'No bulb lit up';const same=l.every(x=>x===l[0]),w=x=>x==='off'?'stayed off':x==='bright'?'lit up brightly':`lit up, but ${x}`;
  return l.length===1?`The bulb ${w(l[0])}`:same?`${l.length===2?'Both':`All ${l.length}`} bulbs ${w(l[0])}`:l.map((x,i)=>`Bulb ${i+1} ${w(x)}`).join('. ')}
const SPEED=60;
function one(s,o={}){const m=M.circuit(s),H=size(s).H,html=svg(H,`${o.label?o.label+': ':''}${describe(s)}`,`<g class="pic"></g>`);let el=null;
  const draw=(on,go)=>{el.querySelector('.pic').innerHTML=inner(s,m,on,go,{label:o.label})};
  return{html,model:m,mount(box){el=box.querySelector('svg.scene');draw(0,0)},run(){return Sim.play(m.end,t=>draw(Math.min(1,t*6),t*SPEED),{speed:1})},
    text(){return`${o.label?o.label+': ':''}${o.label?saw(m).replace(/^T/,'t').replace(/^B(?=oth)/,'b').replace(/^A(?=ll)/,'a'):saw(m)}`}}}
/* It's already on. After a moment, something changes. */
function two(s,parted){const m=M.change(s),H=Math.max(size(s.from).H,size(s.to).H),html=svg(H,`The power is on. ${describe(s.from)}`,`<g class="pic"></g>`),names=s.from.rows.flat().filter(p=>p==='bulb').length>1;let el=null;
  const draw=t=>{const now=t<m.end*.35;el.querySelector('.pic').innerHTML=now?inner(s.from,m.a,1,t*SPEED,{names,n:0}):inner(s.to,m.b,1,(t-m.end*.35)*SPEED,{names,n:0})};
  return{html,model:m,mount(box){el=box.querySelector('svg.scene');draw(0)},run(){return Sim.play(m.end,draw,{speed:1})},
    text(){const left=m.b.bulbs;return parted?left.map((b,i)=>`Bulb ${i+1} ${b?'stayed on':'went out'}`).join('. '):left.length===1?(left[0]?'The bulb kept shining':'The bulb went out'):left[0]?`Bulbs ${M.list(left.map((_,i)=>i+1))} stayed just as bright`:`Bulbs ${M.list(left.map((_,i)=>i+1))} went out too`}}}
/* Three testers, one above the other. */
function mats(s){const m=M.testers(s),R=130,H=R*s.mats.length+4,html=svg(H,`${s.mats.length} circuits, each with a battery, a bulb and a gap. In the gaps: ${M.list(s.mats.map(id=>M.MATS[id].name.toLowerCase()))}.`,`<g class="pic"></g>`);let el=null;
  function draw(on,go){el.querySelector('.pic').innerHTML=`<rect width="${W}" height="${H}" fill="#141a28"/>`+s.mats.map((id,i)=>{const y=i*R+56,b=y+48,fl=m.on[i],loop=`M169 ${b}H40V${y}H400V${b}H264`;
    return`${line(`M169 ${b}H40V${y}H94M186 ${y}H290M330 ${y}H400V${b}H264`)}${fl&&on?dots(loop,go):''}<g transform="translate(220 ${b})">${battery}</g><g transform="translate(140 ${y})">${stuff(id)}</g><g transform="translate(310 ${y})">${bulb(fl*on)}</g>${text(94,y-22,esc(M.MATS[id].name),18,'start')}${i?`<path d="M0 ${i*R-3}H${W}" stroke="#39435a" stroke-width="2"/>`:''}`}).join('')}
  return{html,model:m,mount(box){el=box.querySelector('svg.scene');draw(0,0)},run(){return Sim.play(m.end,t=>draw(Math.min(1,t*6),t*SPEED),{speed:1})},
    text(){return s.mats.map((id,i)=>`${M.MATS[id].name}: ${m.on[i]?'the bulb lit up':'the bulb stayed off'}`).join('. ')}}}

/* ---------- Light the Town ---------- seen from above at night. Each step in the board's text is U wide; two steps are one wire piece. */
const U=40,PAD=46,px=k=>{const [x,y]=M.XY(k);return[PAD+x*U,PAD+y*U]};
/* A house on the wire through 0,0. b: its share of the push. */
function house(id,b){const on=b>0,win=on?mix([125,100,45],[255,238,140],b):'#1a2030';
  return`${on?`<g transform="translate(0 2)">${glow(b,20)}</g>`:''}<path d="M-22 -4L0 -25L22 -4V22H-22Z" fill="#7a4a66" stroke="${on?'#ffe9a0':'#d9b6c9'}" stroke-width="2.5" stroke-linejoin="round"/><rect x="-14" y="-5" width="28" height="22" rx="2" fill="${win}" stroke="#d9b6c9" stroke-width="1.5"/><text x="0" y="13" text-anchor="middle" class="ci-n" font-size="20" fill="${on&&b>.6?'#1d1f24':'#fff'}">${id}</text>`}
const tree='<circle r="19" fill="#1f5a34"/><circle cx="-9" cy="6" r="11" fill="#2b7a45"/><circle cx="9" cy="4" r="12" fill="#2b7a45"/><circle cy="-9" r="11" fill="#38935a"/>';
/* Everything that never changes: ground, dots, trees, battery and the things lying about. */
function ground(bd){const o=M.read(bd),w=PAD*2+(o.w-1)*U,h=PAD*2+(o.h-1)*U,g=(k,flat,t)=>{const [x,y]=px(k);return`<g transform="translate(${x} ${y})${flat?'':' rotate(90)'}">${t}</g>`};
  const lead='<path d="M-40 0H40" stroke="#8a96a8" stroke-width="4"/>';
  return{w,h,under:`<rect width="${w}" height="${h}" fill="#17211f"/>${[...o.free].map(k=>{const [a,b]=M.ends(k).map(px);return`<path d="M${a}L${b}" stroke="#33443f" stroke-width="3" stroke-dasharray="3 7"/>`}).join('')}${[...o.houses,...o.switches,o.batt,...o.mats].map(p=>g(p.k,p.flat,lead)).join('')}`,
    over:`${o.dots.map(k=>`<circle cx="${px(k)[0]}" cy="${px(k)[1]}" r="7" fill="#9fb3ad" stroke="#17211f" stroke-width="2"/>`).join('')}${o.trees.map(k=>g(k,true,tree)).join('')}${g(o.batt.k,o.batt.flat,`<g transform="scale(.66)">${cell(!o.batt.flat)}</g>`)}
      ${o.mats.map(m=>`${g(m.k,m.flat,`<g transform="scale(.62 .9)">${stuff(m.id)}</g>`)}`).join('')}`}}
/* r: the last power() result or null (power off); flow: flows(); open: open switches; go: how far the electricity has moved; newt: pieces Newt laid; bad: a short circuit's path */
function townNow(bd,st){const o=M.read(bd),r=st.r,seg=k=>{const [a,b]=M.ends(k).map(px);return[a,b]},P=(a,b)=>`M${a}L${b}`;
  const wires=[...st.wires].map(k=>{const [a,b]=seg(k);return`<path class="wire" data-k="${k}" d="${P(a,b)}" stroke="${st.newt&&st.newt.has(k)?'#62d070':WIRE}" stroke-width="8" stroke-linecap="round"/>`}).join('');
  const live=st.flow?Object.entries(st.flow).filter(([,f])=>f).map(([k,f])=>{const [a,b]=seg(k);return dots(f>0?P(a,b):P(b,a),st.go||0)}).join(''):'';
  const bad=(st.bad||[]).map(k=>{const [a,b]=seg(k);return`<path d="${P(a,b)}" stroke="#ff5a45" stroke-width="10" stroke-linecap="round"/>`}).join('');
  return{under:wires+live+bad,over:o.switches.map(s=>{const [x,y]=px(s.k),open=(st.open||[]).includes(s.id);return`<g transform="translate(${x} ${y})${s.flat?'':' rotate(90)'}"><rect x="-26" y="-10" width="52" height="20" rx="8" fill="#17211f"/>${arm(open,20)}</g><g transform="translate(${s.flat?x:x+(x>200?-25:25)} ${s.flat?y+(y>200?-26:28):y})"><circle r="13" fill="#1f6fc0" stroke="#fff" stroke-width="2"/><text class="ci-n" y="6" text-anchor="middle" font-size="18" fill="#fff">${s.id.toUpperCase()}</text></g>`}).join('')
      +o.houses.map(h=>{const [x,y]=px(h.k);return`<g transform="translate(${x} ${y})" class="hs" data-h="${h.id}">${house(h.id,r?r.on[h.id]:0)}</g>`}).join('')}}
/* Small pictures for the key under the board. */
const icon={house:`<svg viewBox="-30 -30 60 60" aria-hidden="true">${house('1',1)}</svg>`,battery:`<svg viewBox="-56 -56 112 112" aria-hidden="true">${battery}</svg>`,sw:`<svg viewBox="-34 -34 68 68" aria-hidden="true">${arm(true,22)}</svg>`,tree:`<svg viewBox="-26 -26 52 52" aria-hidden="true">${tree}</svg>`,
  mat:id=>`<svg viewBox="-50 -50 100 100" aria-hidden="true">${stuff(id)}</svg>`};

const KINDS={light:one,which:one,bright:one,change:s=>two(s,false),parted:s=>two(s,true),mats};
const make=(kind,setup,o={})=>KINDS[kind](setup,o);
return{make,ground,townNow,px,icon,U,PAD}})();
