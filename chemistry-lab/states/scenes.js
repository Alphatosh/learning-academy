/* 🧊 Solids, Liquids & Gases pictures, drawn as SVG and moved by the models in states.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(what), live(ms), model}
     kind: 'box'    a box of particles: setup {sub, temp, salt, to (run heats or cools to this), from}
           'sample' a dish of the stuff with a thermometer: setup {sub, temp, salt, start}; run warms or cools it from start to temp
           'move'   put a thing in a new container: setup {thing}
           'evap'   a dish of water drying: setup {temp, dish, other (the other lane's setup, to say which dried first)}
           'dew'    a glass in a 20 °C room: setup {temp, name}
           'cycle'  the water cycle: setup {from}; run shows the step that comes next
     opts: {label ('A'), colour ('a' | 'b')}
   Particles are always the same size, in every state: only how close they are and how fast they move changes
   (tests/playthrough.js checks the drawn sizes). They're drawn far, far bigger than real particles, and the pictures say so. */
window.Scenes=(()=>{
const S=States,esc=Chem.esc,R=7,N=30;
const fmt=t=>(t<0?'−':'')+Math.abs(t)+' °C';
const COL={a:'#b35a10',b:'#1f6fc0'};
let uid=0;
const rnd=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const lerp=(a,b,f)=>a+(b-a)*f;

/* ---------- The particle box ---------- */
const BX={x0:66,x1:294,y0:44,y1:226};
/* Where particle i sits at time t, for a state and how warm it is inside that state (0–1). */
function layout(state,heat,t){const out=[],w=BX.x1-BX.x0,h=BX.y1-BX.y0,cx=(BX.x0+BX.x1)/2;
  const esc=state==='liquid'?Math.round(heat*3):0;
  for(let i=0;i<N;i++){const ph=rnd(i)*6.28;
    if(state==='solid'){const c=i%6,r=Math.floor(i/6),amp=0.4+heat*1.4;
      out.push([cx+(c-2.5)*(2*R+1)+Math.sin(t*9+ph)*amp,BX.y1-R-1-r*(2*R+1)+Math.cos(t*11+ph)*amp])}
    else if(state==='liquid'&&i>=N-esc){/* a few particles escape from the surface: evaporating, more when warmer */
      const sp=40+heat*60,x=BX.x0+R+((rnd(i+3)*w+t*sp*(0.6+rnd(i+5)))%(2*(w-2*R))),y=BX.y0+R+((rnd(i+7)*h*.45+t*sp*.7)%(2*(h*.5-2*R)));
      out.push([bounce(x,BX.x0+R,BX.x1-R),bounce(y,BX.y0+R,BX.y0+h*.5-R)])}
    else if(state==='liquid'){const per=13,c=i%per,r=Math.floor(i/per),amp=2+heat*3,slide=Math.sin(t*(1.2+heat)+r)*8;
      out.push([BX.x0+R+2+(c+(r%2)*.5)*((w-2*R-4)/per)+slide+Math.sin(t*5+ph)*amp*.6,BX.y1-R-1-r*(2*R+1)+Math.cos(t*6+ph)*amp*.4])}
    else{const sp=90+heat*120,x=BX.x0+R+((rnd(i+1)*w+t*sp*(0.5+rnd(i+2)))%(2*(w-2*R))),y=BX.y0+R+((rnd(i+4)*h+t*sp*(0.5+rnd(i+6)))%(2*(h-2*R)));
      out.push([bounce(x,BX.x0+R,BX.x1-R),bounce(y,BX.y0+R,BX.y1-R)])}}
  return out}
function bounce(v,lo,hi){const span=hi-lo,u=(v-lo)%(2*span);return lo+(u<span?u:2*span-u)}
function thermo(id,temp,frac){const top=50,bot=196,fy=bot-(bot-top)*Math.max(0.04,Math.min(1,frac));
  return`<g aria-hidden="true"><rect x="20" y="${top-6}" width="16" height="${bot-top+12}" rx="8" style="fill:var(--card)" stroke="#8a8f99" stroke-width="2"/>
    <rect id="${id}m" x="24" y="${fy}" width="8" height="${bot-fy+6}" fill="#e8412c"/><circle cx="28" cy="${bot+14}" r="12" fill="#e8412c" stroke="#8a8f99" stroke-width="2"/>
    <text class="sc-text" id="${id}t" x="6" y="30" text-anchor="start" font-size="16" font-weight="800">${fmt(Math.round(temp))}</text></g>`}
/* The thermometer's scale: each substance's ladder, so its fill moves the same way in every picture. */
function frac(sub,salt,temp){const L=S.SUBSTANCES[S.subOf(sub,salt)].temps.concat(S.SUBSTANCES[sub].temps),lo=Math.min(...L,temp),hi=Math.max(...L,temp);return hi>lo?(temp-lo)/(hi-lo):.5}
function box(setup,o){const id='bx'+(++uid),sub=setup.sub;let salt=!!setup.salt;
  const Sb=()=>S.SUBSTANCES[S.subOf(sub,salt)],salty=()=>salt&&sub==='water';
  let temp=setup.from!=null?setup.from:setup.temp,pos=layout(S.stateAt(sub,temp,salt),S.heatIn(sub,temp,salt),0),el=null;
  const name=s=>Sb().names[s]||s;
  const label=()=>`${o.label?o.label+': ':''}${Sb().short||Sb().name}`;
  const aria=()=>`${label()}. A box of its particles at ${fmt(Math.round(temp)).replace('−','minus ')}. It is ${name(S.stateAt(sub,temp,salt))}, a ${S.stateAt(sub,temp,salt)}.`;
  const grains=[0,1,2,3,4].map(k=>`<rect x="${BX.x0+20+k*42}" y="${BX.y1-12-(k%2)*16}" width="6" height="6" fill="#fff" stroke="#888" transform="rotate(45 ${BX.x0+23+k*42} ${BX.y1-9-(k%2)*16})"/>`).join('');
  const html=`<svg class="scene" id="${id}" viewBox="0 0 320 250" role="img" aria-label="${esc(aria())}">
    <text class="sc-text" x="${(BX.x0+BX.x1)/2}" y="26" text-anchor="middle" font-size="17" font-weight="800" id="${id}h">${esc(label())}: a ${S.stateAt(sub,temp,salt)}</text>
    <rect x="${BX.x0-4}" y="${BX.y0-4}" width="${BX.x1-BX.x0+8}" height="${BX.y1-BX.y0+8}" rx="10" fill="none" stroke="#8a8f99" stroke-width="4"/>
    ${thermo(id,temp,frac(sub,salt,temp))}
    <g id="${id}p">${pos.map(([x,y])=>`<circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}" fill="${Sb().col}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`).join('')}</g>
    <g id="${id}s" aria-hidden="true"${salty()?'':' display="none"'}>${grains}</g>
    <text class="sc-text" x="${(BX.x0+BX.x1)/2}" y="244" text-anchor="middle" font-size="12" opacity=".8">Particles drawn far bigger than real</text></svg>`;
  function draw(t,smooth){const st=S.stateAt(sub,temp,salt),tg=layout(st,S.heatIn(sub,temp,salt),t),f=smooth?.14:1;
    pos=pos.map((p,i)=>[lerp(p[0],tg[i][0],f),lerp(p[1],tg[i][1],f)]);if(!el)return;
    el.querySelectorAll('.pt').forEach((c,i)=>{c.setAttribute('cx',pos[i][0].toFixed(1));c.setAttribute('cy',pos[i][1].toFixed(1));c.setAttribute('fill',Sb().col)});
    el.querySelector(`#${id}t`).textContent=fmt(Math.round(temp));
    const fr=frac(sub,salt,temp),fy=196-146*Math.max(.04,Math.min(1,fr)),m=el.querySelector(`#${id}m`);m.setAttribute('y',fy);m.setAttribute('height',202-fy);
    const g=el.querySelector(`#${id}s`);if(salty())g.removeAttribute('display');else g.setAttribute('display','none');
    el.querySelector(`#${id}h`).textContent=`${label()}: a ${st}`;el.setAttribute('aria-label',aria())}
  /* Play the particles for a while (after a change in the Free lab or a game), unless motion is reduced. */
  function live(ms=2600){if(Sim.fast){draw(3,false);return Promise.resolve(true)}
    return Sim.play(ms/1000,t=>draw(t,true),{speed:1,maxMs:ms+100})}
  /* Change the temperature (and salt) on screen: the thermometer slides there while the particles follow. */
  function set(to,s){if(s!=null)salt=s;const from=temp;if(Sim.fast){temp=to;draw(3,false);return Promise.resolve(true)}
    const D=1.2;return Sim.play(D+1.4,t=>{temp=t<D?lerp(from,to,t/D):to;draw(t,true)},{speed:1,maxMs:2800})}
  return{html,model:{state:()=>S.stateAt(sub,temp,salt)},get temp(){return temp},
    mount(box){el=box.querySelector('#'+id)},
    set,live,
    run(){const from=temp,to=setup.to!=null?setup.to:setup.temp,D=3;
      return Sim.play(D+1.5,t=>{temp=t<D?lerp(from,to,t/D):to;draw(t,!Sim.fast)},{speed:1,maxMs:4800})},
    text:()=>`${o.label?o.label+': ':''}${fmt(Math.round(temp))}, ${name(S.stateAt(sub,temp,salt))} (a ${S.stateAt(sub,temp,salt)})`}}

/* ---------- A dish of the stuff ----------
   Every dish thermometer uses the same scale (−30 °C to 100 °C), so two dishes side by side can be compared. */
const sfrac=t=>(t+30)/130;
function sample(setup,o){const id='sm'+(++uid),sub=setup.sub,salt=!!setup.salt,Sb=S.SUBSTANCES[S.subOf(sub,salt)],col=Sb.col,to=setup.temp;
  let temp=setup.start!=null?setup.start:setup.temp,el=null,melt=S.stateAt(sub,temp,salt)==='solid'?0:1;const was=S.stateAt(sub,temp,salt);
  const nm=()=>Sb.names[S.stateAt(sub,temp,salt)];
  const head=`${o.label?o.label+': ':''}${Sb.short||Sb.name}`;
  const aria=()=>`${head}, at ${fmt(Math.round(temp)).replace('−','minus ')}. It is ${nm()}.`;
  const html=`<svg class="scene" id="${id}" viewBox="0 0 320 230" role="img" aria-label="${esc(aria())}">
    <text class="sc-text" x="180" y="26" text-anchor="middle" font-size="17" font-weight="800">${esc(head)}</text>
    ${thermo(id,temp,sfrac(temp))}
    <ellipse cx="180" cy="196" rx="112" ry="20" style="fill:var(--card)" stroke="#8a8f99" stroke-width="3"/>
    <g id="${id}b"></g>
    <text class="sc-text" id="${id}n" x="180" y="64" text-anchor="middle" font-size="17">${esc(nm())}</text></svg>`;
  /* melt: 0 a block, 1 a puddle. The block gets lower and wider as it melts. */
  /* A liquid that freezes keeps its puddle shape (a frozen puddle), drawn pale like ice. */
  const flat=was!=='solid';
  function body(){const w=lerp(84,190,melt),h=lerp(64,10,melt),y=190-h,r=lerp(10,h/2,melt),frozen=S.stateAt(sub,temp,salt)==='solid';
    if(flat&&frozen)return`<rect x="${180-w/2}" y="${y-2}" width="${w}" height="${h+2}" rx="${r}" fill="#dff1fb" stroke="#7fb3d5" stroke-width="2"/><path d="M${180-w/2+20} ${y+2} l14 0 M${180+w/2-40} ${y+3} l12 0" stroke="#fff" stroke-width="2"/>`;
    let salts='';if(salt&&sub==='water')for(let k=0;k<7;k++)salts+=`<rect x="${180-w/2+12+k*(w-24)/6}" y="${y+h/2-3}" width="5" height="5" fill="#fff" stroke="#777"/>`;
    const ice=S.stateAt(sub,temp,salt)==='solid'&&(sub==='water'||sub==='salty')?'opacity=".82"':'';
    return`<rect x="${180-w/2}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${col}" ${ice} stroke="rgba(0,0,0,.35)" stroke-width="2"/>${melt<.5?`<text x="180" y="${y+h/2+11}" text-anchor="middle" font-size="30">${S.stateAt(sub,temp,salt)==='solid'&&(sub==='water')?'🧊':Sb.icon}</text>`:''}${salts}`}
  function draw(){if(!el)return;el.querySelector(`#${id}b`).innerHTML=body();el.querySelector(`#${id}t`).textContent=fmt(Math.round(temp));
    const fy=196-146*Math.max(.04,Math.min(1,sfrac(temp))),m=el.querySelector(`#${id}m`);m.setAttribute('y',fy);m.setAttribute('height',202-fy);
    el.querySelector(`#${id}n`).textContent=nm();el.setAttribute('aria-label',aria())}
  return{html,model:{state:()=>S.stateAt(sub,temp,salt)},
    mount(b){el=b.querySelector('#'+id);draw()},
    run(){const from=temp,D=3,goal=S.stateAt(sub,to,salt)==='solid'&&!flat?0:1;
      return Sim.play(D+.6,t=>{temp=t<D?lerp(from,to,t/D):to;const want=S.stateAt(sub,temp,salt)==='solid'&&!flat?0:1;melt=Sim.fast?goal:lerp(melt,want,.08);if(t>=D+.6)melt=goal;draw()},{speed:1,maxMs:4200})},
    text:what=>{const st=S.stateAt(sub,temp,salt);
      const how=st===was?(st==='solid'?(what==='frozen'?'still frozen':'still solid'):(what==='frozen'?'not frozen, still liquid':'still liquid')):st==='solid'?'froze':'melted';
      return`${o.label?o.label+': ':''}${fmt(Math.round(temp))}, ${how}`}}}

/* ---------- Put a thing in a new container ---------- */
function move(setup,o){const id='mv'+(++uid),T=S.THINGS[setup.thing],st=T.state,jar=st==='gas';
  let el=null;
  const aria=`${T.name}, ready to go from a box into ${jar?'a big closed jar':'a round bowl'}.`;
  const grains=T.grains,col=st==='liquid'?({juice:'#e8b13a',milk:'#f5f5f0',water:'#6fb6ea',oil:'#d9c24a',honey:'#d99a1e',syrup:'#9c5a1a'}[setup.thing]||'#6fb6ea'):st==='gas'?'#9aa7b8':'#c0612b';
  const html=`<svg class="scene" id="${id}" viewBox="0 0 360 210" role="img" aria-label="${esc(aria)}">
    <text class="sc-text" x="180" y="22" text-anchor="middle" font-size="16" font-weight="800">${T.icon} ${esc(T.name.charAt(0).toUpperCase()+T.name.slice(1))}</text>
    ${st==='gas'&&setup.thing!=='vapour'?`<ellipse cx="74" cy="118" rx="50" ry="56" fill="none" stroke="#e8412c" stroke-width="4" id="${id}bl"/><path d="M68 176 l6 8 l6 -8z" fill="#e8412c"/>`:`<rect x="22" y="70" width="104" height="110" rx="6" fill="none" stroke="#8a8f99" stroke-width="4"/>`}
    <clipPath id="${id}cl"><path d="M208 108 Q208 188 278 188 Q348 188 348 108Z"/></clipPath>
    ${jar?`<path d="M222 70 V176 Q222 188 234 188 H322 Q334 188 334 176 V70" fill="none" stroke="#8a8f99" stroke-width="4"/><rect x="214" y="58" width="128" height="14" rx="4" fill="#8a8f99"/>`
         :`<path d="M206 108 Q206 190 278 190 Q350 190 350 108" fill="none" stroke="#8a8f99" stroke-width="4"/>`}
    <g id="${id}g"></g>
    ${st==='gas'?'<text class="sc-text" x="180" y="204" text-anchor="middle" font-size="12" opacity=".8">Gas drawn as dots so you can see it</text>':''}</svg>`;
  /* p: 0 in the box, 1 settled in the new container */
  function draw(p){if(!el)return;let s='';
    if(st==='gas'){const n=24;for(let i=0;i<n;i++){const an=rnd(i)*6.28,rr=Math.sqrt(rnd(i+9))*.85,a=setup.thing==='vapour'?[30+rnd(i)*90,78+rnd(i+9)*94]:[74+Math.cos(an)*44*rr,118+Math.sin(an)*50*rr],b=[230+rnd(i+3)*96,80+rnd(i+5)*100];
        const x=p<.5?lerp(a[0],a[0]+20,p*2):lerp(a[0]+20,b[0],(p-.5)*2),y=p<.5?a[1]:lerp(a[1],b[1],(p-.5)*2);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${col}"/>`}}
    else if(grains){const ROWS=[9,8,7,6,5,4,1],dx=lerp(0,204,Math.min(1,p*1.3)),f=Math.max(0,(p-.6)/.4);let i=0;
      ROWS.forEach((n,r)=>{for(let k=0;k<n;k++,i++){const bx=34+(i%8)*10+dx,by=172-Math.floor(i/8)*10,sx=278+(k-(n-1)/2)*9,sy=182-r*8;
        s+=`<circle cx="${lerp(bx,sx,f).toFixed(1)}" cy="${lerp(by,sy,f).toFixed(1)}" r="4" fill="${col}" stroke="rgba(0,0,0,.3)"/>`}})}
    else if(st==='liquid'){if(p<.5){const x=lerp(26,140,p*2);s=`<rect x="${x}" y="110" width="96" height="66" rx="4" fill="${col}" stroke="rgba(0,0,0,.25)"/>`}
      else{const f=(p-.5)*2,lvl=lerp(190,160,f);s=`<rect x="200" y="${lvl}" width="160" height="40" fill="${col}" clip-path="url(#${id}cl)"/>`}}
    else{const x=lerp(32,236,p),y=lerp(118,118,p)-Math.sin(p*Math.PI)*40;s=`<rect x="${x}" y="${y}" width="84" height="56" rx="4" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width="2"/><text x="${x+42}" y="${y+37}" text-anchor="middle" font-size="28">${T.icon}</text>`}
    el.querySelector(`#${id}g`).innerHTML=s}
  return{html,model:{state:st},mount(b){el=b.querySelector('#'+id);draw(0)},
    run(){return Sim.play(2.2,t=>draw(Math.min(1,t/2)),{speed:1,maxMs:2600})},
    text:()=>st==='gas'?'It spread out to fill the whole jar.':st==='liquid'?'It flowed and took the shape of the bowl.':grains?'Each tiny grain kept its shape, and they made a pile.':'It kept its own shape.'}}

/* ---------- A dish of water drying ---------- */
const DSH={plate:{rx:110,ry:14,h:6},saucer:{rx:70,ry:12,h:10},cup:{rx:26,ry:6,h:60}};
function evap(setup,o){const id='ev'+(++uid),D=DSH[setup.dish],me=S.dryTime(setup),other=setup.other?S.dryTime(setup.other):null,END=me*8;
  let el=null,left=1;
  const where=setup.temp>=25?'☀️ a sunny windowsill':setup.temp<=12?'🗄️ a cool cupboard':'🏠 a room';
  const aria=`${o.label?o.label+': ':''}water in ${S.DISH[setup.dish].name} at ${fmt(setup.temp)}, on ${where.slice(3)}.`;
  const html=`<svg class="scene" id="${id}" viewBox="0 0 300 200" role="img" aria-label="${esc(aria)}">
    <text class="sc-text" x="150" y="24" text-anchor="middle" font-size="16" font-weight="800">${esc((o.label?o.label+': ':'')+S.DISH[setup.dish].name)}, ${fmt(setup.temp)}</text>
    <text class="sc-text" x="150" y="46" text-anchor="middle" font-size="14">${where}</text>
    <g id="${id}g"></g></svg>`;
  function draw(t){if(!el)return;left=Math.max(0,1-t/END);const cy=180,top=cy-D.h-10;let s='';
    if(setup.dish==='cup'){s+=`<rect x="${150-D.rx}" y="${cy-D.h-40}" width="${D.rx*2}" height="${D.h+40}" rx="6" fill="none" stroke="#8a8f99" stroke-width="3"/>`;
      if(left>0)s+=`<rect x="${150-D.rx+3}" y="${cy-3-D.h*left}" width="${D.rx*2-6}" height="${D.h*left}" fill="#6fb6ea"/>`}
    else{s+=`<ellipse cx="150" cy="${cy}" rx="${D.rx}" ry="${D.ry}" style="fill:var(--card)" stroke="#8a8f99" stroke-width="3"/>`;
      if(left>0)s+=`<ellipse cx="150" cy="${cy-2}" rx="${(D.rx-8)*(0.55+0.45*left)}" ry="${Math.max(2,(D.ry-4)*left)}" fill="#6fb6ea"/>`}
    if(left>0&&!Sim.fast)for(let i=0;i<6;i++){const k=((t*(1/me)*.4+rnd(i))%1),x=150+(rnd(i+2)-.5)*D.rx*1.4,y=lerp(top,70,k);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#6fb6ea" opacity="${(1-k).toFixed(2)}"/>`}
    el.querySelector(`#${id}g`).innerHTML=s}
  return{html,model:{dry:me},mount(b){el=b.querySelector('#'+id);draw(0)},
    run(){return Sim.play(END,draw,{speed:1,maxMs:9000})},
    text:()=>other==null?'Dry!':Math.abs(other-me)<1e-9?`${o.label}: dry at the same time`:me<other?`${o.label}: dry first`:`${o.label}: dry too, but later`}}

/* ---------- A glass in a 20 °C room ---------- */
function dew(setup,o){const id='dw'+(++uid),cold=setup.temp<12,wet=S.wetOutside(setup.temp);let el=null;
  const aria=`${o.label?o.label+': ':''}a glass of ${setup.name} at ${fmt(setup.temp)} in a room at 20 °C, with water vapour in the air.`;
  const html=`<svg class="scene" id="${id}" viewBox="0 0 300 220" role="img" aria-label="${esc(aria)}">
    <text class="sc-text" x="150" y="22" text-anchor="middle" font-size="16" font-weight="800">${esc((o.label?o.label+': ':'')+setup.name)}</text>
    <path d="M100 50 L112 196 H188 L200 50" fill="none" stroke="#8a8f99" stroke-width="4"/>
    <path d="M106 84 L114 192 H186 L194 84Z" fill="#6fb6ea" opacity=".75"/>
    ${cold?'<g aria-hidden="true"><rect x="122" y="86" width="22" height="22" rx="4" fill="#e4f6ff" stroke="#9cc"/><rect x="152" y="96" width="22" height="22" rx="4" fill="#e4f6ff" stroke="#9cc"/></g>':''}
    <g id="${id}g"></g>
    <text class="sc-text" x="150" y="214" text-anchor="middle" font-size="12" opacity=".8">Invisible water vapour drawn as dots</text></svg>`;
  function draw(p){if(!el)return;let s='';
    for(let i=0;i<14;i++){const ax=rnd(i)<.5?30+rnd(i+1)*60:210+rnd(i+1)*60,ay=40+rnd(i+2)*150;
      const gx=rnd(i)<.5?104+((ay-50)/146)*10:196-((ay-50)/146)*10;
      if(wet&&rnd(i+4)<.7){const f=Math.min(1,p*1.4);s+=f<1?`<circle cx="${lerp(ax,gx,f).toFixed(1)}" cy="${ay.toFixed(1)}" r="3.5" fill="#9aa7b8"/>`
          :`<path d="M${gx} ${ay-6} q4 6 0 9 q-4 -3 0 -9z" fill="#3a8fd8" stroke="#1f5f99" stroke-width="1"/>`}
      else s+=`<circle cx="${(ax+Math.sin(p*6+i)*8).toFixed(1)}" cy="${ay.toFixed(1)}" r="3.5" fill="#9aa7b8"/>`}
    el.querySelector(`#${id}g`).innerHTML=s}
  return{html,model:{wet},mount(b){el=b.querySelector('#'+id);draw(0)},run(){return Sim.play(2.5,t=>draw(t/2.5),{speed:1,maxMs:3000})},
    text:()=>`${o.label?o.label+': ':''}${wet?'wet on the outside':'dry on the outside'}`}}

/* ---------- The water cycle ---------- */
const SPOT={evaporate:[110,120],condense:[250,52],fall:[330,110],collect:[200,190]};
function cycle(setup,o){const id='cy'+(++uid),next=S.CYCLE[(S.CYCLE.indexOf(setup.from)+1)%4];let el=null,showing=setup.from;
  const aria=()=>`The water cycle: a lake, the Sun, hills and a cloud. Now: ${S.STAGES[showing].label}.`;
  const html=`<svg class="scene" id="${id}" viewBox="0 0 400 230" role="img" aria-label="${esc(aria())}">
    <circle cx="44" cy="40" r="22" fill="#ffcf3d"/>
    <path d="M250 200 L330 70 L400 200Z" fill="#7d9a6a"/><path d="M318 90 L330 70 L342 90 L334 86 L330 92 L326 86Z" fill="#fff"/>
    <path d="M0 200 Q60 160 140 186 Q200 206 260 186 Q330 166 400 200 V230 H0Z" fill="#3a8fd8"/>
    <g id="${id}c" opacity=".35"><ellipse cx="250" cy="52" rx="46" ry="18" fill="#dfe6ee"/><ellipse cx="226" cy="58" rx="26" ry="14" fill="#dfe6ee"/><ellipse cx="276" cy="58" rx="26" ry="14" fill="#dfe6ee"/></g>
    <g id="${id}g"></g>
    <text class="sc-text" id="${id}l" x="200" y="222" text-anchor="middle" font-size="14" font-weight="800"></text></svg>`;
  function draw(stage,t){if(!el)return;let s='';const k=t%1;
    if(stage==='evaporate')for(let i=0;i<8;i++){const x=70+i*14,y=lerp(180,80,(k+i/8)%1);s+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="3" fill="#9aa7b8"/>`}
    if(stage==='condense'){el.querySelector(`#${id}c`).setAttribute('opacity','1');for(let i=0;i<8;i++){s+=`<circle cx="${230+rnd(i)*40}" cy="${46+rnd(i+1)*16}" r="2.5" fill="#3a8fd8"/>`}}
    else el.querySelector(`#${id}c`).setAttribute('opacity',stage==='fall'?'1':'.35');
    if(stage==='fall')for(let i=0;i<10;i++){const x=220+i*7,y=lerp(76,170,(k+rnd(i))%1);s+=`<path d="M${x} ${y.toFixed(1)} l-3 8" stroke="#3a8fd8" stroke-width="3" stroke-linecap="round"/>`}
    if(stage==='collect')s+=`<path d="M300 150 Q260 170 230 186" fill="none" stroke="#3a8fd8" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 8" stroke-dashoffset="${(-t*30).toFixed(1)}"/>`;
    const [x,y]=SPOT[stage];s+=`<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#e07a1f" stroke-width="4" stroke-dasharray="6 5"/>`;
    el.querySelector(`#${id}g`).innerHTML=s;el.querySelector(`#${id}l`).textContent=`${S.STAGES[stage].icon} ${S.STAGES[stage].label}`;el.setAttribute('aria-label',aria())}
  return{html,model:{next},mount(b){el=b.querySelector('#'+id);draw(showing,0)},
    run(){return Sim.play(3,t=>{if(t>1)showing=next;draw(showing,t)},{speed:1,maxMs:3200})},
    text:()=>`Next: ${S.STAGES[next].label.toLowerCase()}.`}}

const KIND={box,sample,move,evap,dew,cycle};
function make(kind,setup,o={}){return KIND[kind](setup,o)}
return{make,layout,R,N,fmt}})();
