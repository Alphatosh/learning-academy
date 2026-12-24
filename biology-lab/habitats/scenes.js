/* 🦊 Habitats & Adaptations pictures, drawn as SVG and moved by the models in habitats.js.
   Scenes.make(kind, setup, opts) → {html, mount(el), run() → Promise, text(), model}
     kind: 'beak' | 'warm' | 'feathers' | 'camo' | 'fat' | 'moths'. opts: {label ('Beak A'), letter, colour ('a' | 'b')}
   Scenes.habitat(id): a small picture of a habitat. Scenes.animal(id, o): an animal clue card (html).
   The numbers on screen come from the models; they're made up, and the grown-ups' notes say so. */
window.Scenes=(()=>{
const H=Habitats,esc=Bio.esc;
const W=400,HT=240;
const COL={a:'#2a7d37',b:'#b35a10'};
const svg=(label,body,o={})=>`<svg class="scene" viewBox="0 0 ${W} ${o.h||HT}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const title=o=>o.label?`<text class="sc-text" x="14" y="28" font-size="21" font-weight="800" font-family="Baloo 2,sans-serif" fill="${COL[o.colour||'a']}">${esc(o.label)}</text>`:'';
const big=(x,y,id,t='')=>`<text class="sc-text sc-big" x="${x}" y="${y}" text-anchor="middle" font-size="30" font-weight="800" font-family="Baloo 2,sans-serif" data-v="${id}">${t}</text>`;
function bar(x,y,w,h,id,col){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" class="sc-track"/><rect x="${x}" y="${y}" width="0" height="${h}" rx="${h/2}" fill="${col}" data-bar="${id}" data-w="${w}"/>`}
function setBar(el,id,f){const b=el.querySelector(`[data-bar="${id}"]`);if(b)b.setAttribute('width',Math.max(0,Math.min(1,f))*+b.dataset.w)}
function setText(el,id,t){const e=el.querySelector(`[data-v="${id}"]`);if(e)e.textContent=t}

/* ---------- Habitats ---------- */
function habitat(id,o={}){const w=o.w||160,h=o.h||100,lab=`${H.HABITATS[id].name}: ${H.HABITATS[id].about}`;let b='';
  if(id==='boreal'){b=`<rect width="160" height="100" fill="#cfe6f5"/><rect y="74" width="160" height="26" fill="#f4f7fb"/>`+[[20,78,26],[48,80,34],[80,76,28],[112,80,36],[142,78,26]].map(([x,y,s])=>`<path d="M${x} ${y-s*1.6} l${s*.45} ${s*1.6} h-${s*.9}z" fill="#25603a"/><rect x="${x-2}" y="${y}" width="4" height="6" fill="#6b4a2a"/>`).join('')}
  if(id==='prairie'){b=`<rect width="160" height="100" fill="#bfe1f7"/><circle cx="128" cy="24" r="12" fill="#ffcf3d"/><rect y="64" width="160" height="36" fill="#d9b85a"/>`+Array.from({length:22},(_,i)=>`<path d="M${4+i*7} 100 q2 -14 ${i%2?3:-2} -22" stroke="#a3893a" stroke-width="2" fill="none"/>`).join('')}
  if(id==='tundra'){b=`<rect width="160" height="100" fill="#e4eef6"/><rect y="62" width="160" height="38" fill="#a7a36e"/><ellipse cx="40" cy="70" rx="26" ry="5" fill="#fff"/><ellipse cx="120" cy="80" rx="22" ry="5" fill="#fff"/>`+Array.from({length:12},(_,i)=>`<circle cx="${8+i*13}" cy="${88+(i%3)*3}" r="3" fill="#7d8a4a"/>`).join('')}
  if(id==='wetland'){b=`<rect width="160" height="100" fill="#cfe6f5"/><rect y="56" width="160" height="44" fill="#7fa35a"/><ellipse cx="86" cy="80" rx="58" ry="14" fill="#4f8fbf"/>`+[18,26,34,140,148].map((x,i)=>`<path d="M${x} 90 V${52+i*3}" stroke="#4a6b2a" stroke-width="2"/><rect x="${x-2.5}" y="${50+i*3}" width="5" height="12" rx="2.5" fill="#6b4a2a"/>`).join('')}
  if(id==='coast'){b=`<rect width="160" height="100" fill="#bfe1f7"/><rect y="56" width="160" height="44" fill="#2f7fb0"/><path d="M0 100 V62 Q30 58 54 70 Q70 80 78 100Z" fill="#e8d6a8"/><ellipse cx="30" cy="70" rx="16" ry="8" fill="#8a8f99"/>`+[90,112,134,156].map(x=>`<path d="M${x-14} 72 q7 -6 14 0" stroke="#fff" stroke-width="2" fill="none"/>`).join('')}
  return`<svg class="habpic" viewBox="0 0 160 100" width="${w}" height="${h}" role="img" aria-label="${esc(lab)}">${b}</svg>`}

/* An animal clue card. o: {season: 'summer' | 'winter', clue: false to hide the clue} */
function animal(id,o={}){const a=H.ANIMALS[id];const clue=o.clue===false?'':a.clue||`It eats ${a.eats}.`;
  const sea=o.season?`<span class="season ${o.season}">${o.season==='winter'?'❄️ Winter':'☀️ Summer'}</span>`:'';
  return`<div class="acard"><span class="aic" aria-hidden="true">${H.icon(id)}</span><div><b>${esc(a.name)}</b> <span class="kind">${esc(a.kind)}</span>${sea}${clue?`<p>${esc(clue)}</p>`:''}</div></div>`}

/* ---------- Beak test ---------- */
function beakTool(id){
  if(id==='cracker')return`<path d="M0 -14 L-34 0 L0 14 Q8 0 0 -14Z" fill="#e0a43a" stroke="#7a5212" stroke-width="2.5"/><path d="M0 0 H-32" stroke="#7a5212" stroke-width="2"/>`;
  if(id==='tweezers')return`<path d="M0 -6 L-56 -1 M0 6 L-56 1" stroke="#5b6270" stroke-width="5" stroke-linecap="round"/>`;
  if(id==='straw')return`<rect x="-80" y="-4" width="80" height="8" rx="4" fill="#e8412c" stroke="#8a1f12" stroke-width="2"/>`;
  return`<path d="M0 -12 L-46 -6 L-46 2 L0 0Z" fill="#e0a43a" stroke="#7a5212" stroke-width="2.5"/><path d="M0 0 L-46 2 Q-26 30 0 14Z" fill="#f0c977" stroke="#7a5212" stroke-width="2.5"/>`}
function foodPic(m){const parts=Object.entries(m),w=180/parts.length;
  return parts.map(([f,share],i)=>{const x=40+i*w,cx=x+w/2;let p='';
    if(f==='seeds')for(let k=0;k<9;k++)p+=`<ellipse cx="${x+14+(k*23)%(w-24)}" cy="${170+(k%3)*12}" rx="5" ry="3.5" fill="#6b4a2a"/>`;
    if(f==='nectar')p=`<g transform="translate(${cx} 176)">${[0,72,144,216,288].map(a=>`<ellipse rx="9" ry="16" transform="rotate(${a}) translate(0 -14)" fill="#e86aa6"/>`).join('')}<circle r="8" fill="#ffcf3d"/></g>`;
    if(f==='insects')p=`<rect x="${x+6}" y="150" width="${w-12}" height="50" rx="6" fill="#7b5534"/>${[0,1,2,3].map(k=>`<path d="M${x+14+k*(w-28)/3} 152 v46" stroke="#5a3c22" stroke-width="2"/>`).join('')}${[0,1,2].map(k=>`<ellipse cx="${x+20+k*(w-40)/2}" cy="${165+k*10}" rx="5" ry="3" fill="#7fb03f"/>`).join('')}`;
    if(f==='fish')p=`<rect x="${x+4}" y="150" width="${w-8}" height="52" rx="8" fill="#4f8fbf"/>${[0,1].map(k=>`<path d="M${x+18+k*(w-40)} ${168+k*16} q10 -8 20 0 q-10 8 -20 0z M${x+38+k*(w-40)} ${168+k*16} l7 -5 v10z" fill="#d7e4ee"/>`).join('')}`;
    return p}).join('')}
function beak(setup,o){const m=H.beakCatch(setup.beak,setup.food),B=H.BEAKS[setup.beak],mm=Object.keys(m.food),unit=mm.length>1?'pieces of food':H.FOODS[mm[0]].unit;
  const lab=`${o.label?o.label+': ':''}a ${B.name.toLowerCase()} beak (${B.shape}) gathering ${mm.map(f=>H.FOODS[f].name.toLowerCase()).join(' and ')}`;
  const lab2=o.hideBeak?'food waiting for a bird: '+mm.map(f=>H.FOODS[f].name.toLowerCase()).join(' and '):lab;
  const body=`${title(o)}${o.hideBeak?'':`<text class="sc-text" x="${W-14}" y="28" text-anchor="end" font-size="16" font-weight="700">${esc(B.name)}</text>`}
    ${foodPic(m.food)}<g class="bk" transform="translate(320 160)"${o.hideBeak?' visibility="hidden"':''}>${beakTool(setup.beak)}<circle cx="16" cy="0" r="18" fill="#a8703f" stroke="#5c3a1c" stroke-width="2.5"/><circle cx="12" cy="-4" r="3" fill="#1d1f24"/></g>
    ${big(140,78,'n',o.hideBeak?'':'0')}<text class="sc-text" x="140" y="100" text-anchor="middle" font-size="15">${o.hideBeak?'':esc(unit)}</text>
    ${bar(40,114,200,10,'t','#2a7d37')}<text class="sc-text" x="246" y="124" font-size="13" data-v="secs">0 s</text>`;
  let el=null;
  return{model:m,html:svg(lab2,body),mount(x){el=x},
    run:()=>Sim.play(m.end,t=>{if(!el)return;setText(el,'n',m.at(t));setBar(el,'t',t/m.end);setText(el,'secs',`${Math.round(t)} s`);
      const g=el.querySelector('.bk'),k=Math.abs(Math.sin(t*2.5));if(g)g.setAttribute('transform',`translate(${320-k*70} ${160+k*12})`)},{speed:8,maxMs:3200}),
    text:()=>`${o.label?o.label+': ':''}${m.n} ${unit} in ${H.BEAK_SECS} seconds`}}

/* ---------- Blubber test ---------- */
function warm(setup,o){const m=H.warm(setup),L=H.LAYERS[setup.layer],lab=`${o.label?o.label+': ':''}a thermometer in a bowl of ice water, ${setup.layer==='none'?'bare':'wrapped in a '+L.name.toLowerCase()}`;
  const fat=setup.layer==='none'?'':`<rect x="${136-(setup.layer==='thick'?18:8)}" y="120" width="${2*(setup.layer==='thick'?18:8)+8}" height="${80}" rx="12" fill="#f5ecc9" stroke="#c9b87a" stroke-width="2"/>`;
  const body=`${title(o)}<path d="M60 130 H230 L214 216 H76Z" fill="#9fd0ec" stroke="#4f8fbf" stroke-width="3"/>
    ${[[96,140],[170,150],[120,170],[190,186]].map(([x,y])=>`<rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="#eef8ff" stroke="#b4d8ee" stroke-width="2" transform="rotate(12 ${x} ${y})"/>`).join('')}
    ${fat}<rect x="134" y="44" width="12" height="150" rx="6" fill="#fff" stroke="#5b6270" stroke-width="2"/><circle cx="140" cy="196" r="10" fill="#e8412c"/>
    <rect x="137" y="${50}" width="6" height="140" fill="#e8412c" data-merc="1"/>
    <text class="sc-text" x="${W-14}" y="28" text-anchor="end" font-size="16" font-weight="700">${esc(L.name)}</text>
    ${big(300,130,'temp',`${H.START} °C`)}<text class="sc-text" x="300" y="152" text-anchor="middle" font-size="14" data-v="secs">0 s in ice water</text>`;
  let el=null;const merc=T=>{const r=el&&el.querySelector('[data-merc]');if(!r)return;const f=(T-H.WATER)/(H.START-H.WATER),h=30+110*f;r.setAttribute('y',190-h);r.setAttribute('height',h)};
  return{model:m,html:svg(lab,body),mount(x){el=x;merc(H.START)},
    run:()=>Sim.play(m.end,t=>{if(!el)return;const T=m.at(t);merc(T);setText(el,'temp',`${T.toFixed(1)} °C`);setText(el,'secs',`${Math.round(t)} s in ice water`)},{speed:22,maxMs:3000}),
    text:()=>`${o.label?o.label+': ':''}${m.temp} °C after 1 minute`}}

/* ---------- Chickadee on a cold night ---------- */
function feathers(setup,o){const m=H.feathers(setup),fl=setup.plume==='fluffed',r=fl?44:32,lab=`${o.label?o.label+': ':''}a chickadee on a branch on a −30 °C night with its ${fl?'feathers fluffed up':'feathers flat'}`;
  const fuzz=fl?Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2;return`<circle cx="${120+Math.cos(a)*r}" cy="${132+Math.sin(a)*r}" r="7" fill="#c9c3b6"/>`}).join(''):'';
  const body=`${title(o)}<rect y="40" width="${W}" height="200" fill="#1d2a44" rx="0"/>${[[40,70],[300,64],[350,120],[60,200],[250,96]].map(([x,y])=>`<text x="${x}" y="${y}" font-size="16" fill="#fff" aria-hidden="true">❄</text>`).join('')}
    <text x="${W-14}" y="66" text-anchor="end" font-size="16" font-weight="700" fill="#fff">−30 °C</text>
    <path d="M30 ${132+r} H230" stroke="#6b4a2a" stroke-width="8" stroke-linecap="round"/>
    ${fuzz}<circle cx="120" cy="132" r="${r}" fill="#c9c3b6"/><circle cx="96" cy="${132-r+14}" r="20" fill="#1d1f24"/><circle cx="92" cy="${132-r+16}" r="3.5" fill="#fff"/><path d="M78 ${132-r+18} l-10 3 10 3z" fill="#3a3a3a"/><path d="M104 ${132-r+26} q8 18 0 26 q-14 -6 -12 -20z" fill="#1d1f24"/>
    <rect x="250" y="170" width="130" height="14" rx="7" fill="#33415c"/><rect x="250" y="170" width="0" height="14" rx="7" fill="#e07a1f" data-bar="h" data-w="130"/>
    <text x="315" y="160" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">Heat lost</text><text x="315" y="210" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif" data-v="h">0</text>`;
  let el=null;const MAX=H.PLUMES.flat.loss*H.NIGHT;
  return{model:m,html:svg(lab,body),mount(x){el=x},
    run:()=>Sim.play(m.end,t=>{if(!el)return;const v=m.at(t);setBar(el,'h',v/MAX);setText(el,'h',`${v} units`)},{speed:6,maxMs:2800}),
    text:()=>`${o.label?o.label+': ':''}lost ${m.lost} units of heat in the night`}}

/* ---------- Camouflage ---------- */
const BACKCOL={birch:'#ece8dc',darkbark:'#4a3526',snow:'#f4f8fc',ground:'#7a5a3a'};
function backdrop(id){if(id==='birch')return`<rect x="0" y="40" width="${W}" height="200" fill="#ece8dc"/>${[[30,80,60],[150,120,90],[260,90,70],[90,190,50],[300,200,80]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="#3b3027"/>`).join('')}`;
  if(id==='darkbark')return`<rect x="0" y="40" width="${W}" height="200" fill="#4a3526"/>${[40,100,170,240,310,370].map(x=>`<path d="M${x} 40 q10 100 -4 200" stroke="#33241a" stroke-width="7" fill="none"/>`).join('')}`;
  if(id==='snow')return`<rect x="0" y="40" width="${W}" height="200" fill="#f4f8fc"/><path d="M0 170 Q100 150 200 172 T400 166 V240 H0Z" fill="#e6eef6"/>`;
  return`<rect x="0" y="40" width="${W}" height="200" fill="#7a5a3a"/>${[[40,90],[140,180],[230,110],[330,200],[300,80],[80,200]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="14" ry="7" fill="#9a6d3a" transform="rotate(30 ${x} ${y})"/>`).join('')}`}
function critter(id){const S=H.SPOTTERS[id],pale=S.colour==='pale';
  if(id.endsWith('moth')){const c=pale?'#e6e0cf':'#3d2f24',e=pale?'#cfc6ae':'#2c2119';return`<g><path d="M0 0 L-30 -16 L-26 14Z M0 0 L30 -16 L26 14Z" fill="${c}" stroke="${e}" stroke-width="1.5"/><ellipse rx="4" ry="12" fill="${e}"/></g>`}
  const c=pale?'#f7f9fb':'#8a6440',e=pale?'#dfe6ee':'#5e4128';return`<g><ellipse cx="0" cy="6" rx="26" ry="18" fill="${c}" stroke="${e}" stroke-width="1.5"/><circle cx="-22" cy="-8" r="12" fill="${c}" stroke="${e}" stroke-width="1.5"/><ellipse cx="-26" cy="-30" rx="4" ry="14" fill="${c}" stroke="${e}" stroke-width="1.5"/><ellipse cx="-18" cy="-30" rx="4" ry="14" fill="${c}" stroke="${e}" stroke-width="1.5"/><circle cx="-26" cy="-9" r="2" fill="#1d1f24"/></g>`}
function camo(setup,o){const m=H.spot(setup),S=H.SPOTTERS[setup.animal],B=H.BACKS[setup.bg],lab=`${o.label?o.label+': ':''}a ${S.name.toLowerCase()} on ${B.name.toLowerCase()}, with ${S.hunter} searching for it`;
  const body=`${title(o)}${backdrop(setup.bg)}<g transform="translate(230 150)">${critter(setup.animal)}</g>
    <g class="eye" transform="translate(80 120)"><circle r="22" fill="none" stroke="#e8412c" stroke-width="4" stroke-dasharray="6 5"/><path d="M-30 0 H-22 M22 0 H30 M0 -30 V-22 M0 22 V30" stroke="#e8412c" stroke-width="4"/></g>
    <rect x="${W-150}" y="44" width="138" height="34" rx="10" fill="rgba(0,0,0,.55)"/><text x="${W-81}" y="67" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" data-v="s">Searching: 0 s</text>`;
  let el=null;
  return{model:m,html:svg(lab,body),mount(x){el=x},
    run:()=>Sim.play(m.end,t=>{if(!el)return;setText(el,'s',t>=m.end?`Spotted at ${m.secs} s!`:`Searching: ${Math.floor(t)} s`);
      const g=el.querySelector('.eye');const f=t/m.end;if(g)g.setAttribute('transform',`translate(${80+150*f+Math.sin(t*4)*(1-f)*60} ${120+30*f+Math.cos(t*3)*(1-f)*50})`)},{speed:4,maxMs:3400}),
    text:()=>`${o.label?o.label+': ':''}spotted after ${m.secs} seconds`}}

/* ---------- Winter fat in a burrow ---------- */
function fat(setup,o){const m=H.fat(setup),hib=setup.strategy==='hibernate',lab=`${o.label?o.label+': ':''}a ground squirrel in its burrow in winter, ${hib?'hibernating':'awake'}, with a bar for its stored fat`;
  const body=`${title(o)}<rect y="40" width="${W}" height="30" fill="#f4f8fc"/><rect y="70" width="${W}" height="170" fill="#8a6440"/>
    <path d="M60 70 Q70 120 120 150 Q150 170 190 170" stroke="#5e4128" stroke-width="22" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="172" rx="52" ry="30" fill="#5e4128"/>
    <g transform="translate(200 176)"><ellipse rx="26" ry="18" fill="#c9a26e" stroke="#7a5a3a" stroke-width="2"/><circle cx="-18" cy="-6" r="11" fill="#c9a26e" stroke="#7a5a3a" stroke-width="2"/>
      ${hib?'<path d="M-22 -7 q3 3 6 0" stroke="#1d1f24" stroke-width="2" fill="none"/><text x="8" y="-22" font-size="16" font-weight="800" fill="#fff">z z</text>':'<circle cx="-21" cy="-8" r="2.5" fill="#1d1f24"/>'}</g>
    <text x="300" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">Fat stored</text>
    <rect x="250" y="112" width="100" height="16" rx="8" fill="#5e4128"/><rect x="250" y="112" width="100" height="16" rx="8" fill="#ffcf3d" data-bar="f" data-w="100"/>
    <text x="300" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif" data-v="d">Day 0</text>
    <text class="sc-text" x="${W-14}" y="60" text-anchor="end" font-size="15" font-weight="700">${hib?'💤 Hibernates':'👀 Stays awake'}</text>`;
  let el=null;
  return{model:m,html:svg(lab,body),mount(x){el=x;setBar(el,'f',1)},
    run:()=>Sim.play(m.end,d=>{if(!el)return;setBar(el,'f',m.at(d)/H.FAT);setText(el,'d',m.at(d)<=0?`Out of fat on day ${Math.ceil(m.lasts)}`:`Day ${Math.round(d)}`)},{speed:45,maxMs:3000}),
    text:()=>`${o.label?o.label+': ':''}${m.madeIt?`fat lasted all ${H.WINTER_DAYS} days, with ${m.left} of ${H.FAT} left`:`fat ran out on day ${Math.ceil(m.lasts)}`}`}}

/* ---------- Moths over generations ---------- */
const N_MOTHS=20;
function moths(setup,o){const m=H.moths(setup),bk=setup.bark,lab=`${o.label?o.label+': ':''}moths on ${bk==='mixed'?'bark that is half pale and half dark':H.BACKS[bk].name.toLowerCase()}, starting with ${Math.round(setup.start*N_MOTHS)} dark moths out of ${N_MOTHS}, watched for ${m.gens} generation${m.gens>1?'s':''}`;
  const strip=(x,w,c)=>`<rect x="${x}" y="36" width="${w}" height="12" fill="${c}" stroke="#8a8f99"/>`,barkStrip=(bk==='mixed'?strip(0,W/2,'#ece8dc')+strip(W/2,W/2,'#4a3526'):strip(0,W,BACKCOL[bk]))+`<rect x="0" y="48" width="${W}" height="52" fill="#f3f1ea"/>`;
  const mothAt=(i,dark)=>{const x=24+(i%10)*37,y=62+Math.floor(i/10)*22;return`<g transform="translate(${x} ${y}) scale(.42)"><path d="M0 0 L-30 -16 L-26 14Z M0 0 L30 -16 L26 14Z" fill="${dark?'#3d2f24':'#e6e0cf'}" stroke="#8a8f99" stroke-width="3"/></g>`};
  const X0=50,X1=380,Y0=220,Y1=118,gx=g=>X0+(X1-X0)*g/m.gens,gy=f=>Y0-(Y0-Y1)*f;
  const body=`${title(o)}${barkStrip}<g data-row="1"></g>
    <path d="M${X0} ${Y1} V${Y0} H${X1}" stroke="var(--soft)" stroke-width="2" fill="none"/><text class="sc-text" x="${X0-6}" y="${Y1+5}" text-anchor="end" font-size="12">all</text><text class="sc-text" x="${X0-6}" y="${Y0}" text-anchor="end" font-size="12">none</text>
    <text class="sc-text" x="${X0+4}" y="${Y1-4}" font-size="12" font-weight="700">Dark moths</text><text class="sc-text" x="${X1}" y="${Y0+16}" text-anchor="end" font-size="12" data-v="g">Generation 0</text>
    <path d="" stroke="${COL[o.colour||'a']}" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round" data-line="1"/>`;
  let el=null;
  const draw=g=>{if(!el)return;const k=Math.min(m.gens,Math.floor(g+1e-9)),f=m.path[k],dark=Math.round(f*N_MOTHS);
    el.querySelector('[data-row]').innerHTML=Array.from({length:N_MOTHS},(_,i)=>mothAt(i,i<dark)).join('');
    el.querySelector('[data-line]').setAttribute('d',m.path.slice(0,k+1).map((v,i)=>`${i?'L':'M'}${gx(i).toFixed(1)} ${gy(v).toFixed(1)}`).join(' '));
    setText(el,'g',`Generation ${k}: ${dark} of ${N_MOTHS} dark`)};
  return{model:m,html:svg(lab,body),mount(x){el=x;draw(0)},run:()=>Sim.play(m.gens,draw,{speed:m.gens>1?4:1,maxMs:3200}),
    text:()=>`${o.label?o.label+': ':`After ${m.gens} generation${m.gens>1?'s':''}, `}${Math.round(m.dark*N_MOTHS)} of ${N_MOTHS} moths are dark`}}

const KINDS={beak,warm,feathers,camo,fat,moths};
function make(kind,setup,o={}){return KINDS[kind](setup,o)}
return{make,habitat,animal,N_MOTHS}})();
