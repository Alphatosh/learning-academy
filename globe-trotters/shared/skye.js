/* Globe Trotters drawing helpers: Skye the snow goose and the world map every module draws.
   Skye is our own character, drawn here (the goose emoji is too new for older tablets).
   map(M, places, o) turns map data (like continents/worldmap.js) into an SVG string; it has no page code, so it runs in Node too.
   paint(svg, M, places, o) repaints a map already on the page (lit shapes, names, Skye) without rebuilding it.
   places: {id: {w: name, col: colour}} for every shape in M.cont and M.ocean.
   o.hl: ids to light up (everything else is greyed out while anything is lit). o.tap: shapes are buttons (role, tabindex).
   o.labels: ids whose names are written on the map. o.skye: [x, y] where Skye sits. */
(function(W){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Skye: white body, black wingtips, pink-orange bill. Drawn around (0,0), about 84 wide. */
const SKYE='<g class="skye-bird"><path d="M-30 6 Q-34 -6 -18 -8 L8 -8 Q20 -8 22 2 Q18 16 -4 16 Q-24 16 -30 6Z" fill="#ffffff" stroke="#59606d" stroke-width="2"/>'
 +'<path d="M-28 4 L-40 0 L-30 10Z" fill="#ffffff" stroke="#59606d" stroke-width="2" stroke-linejoin="round"/>'
 +'<path d="M-20 -6 Q-6 -22 8 -8Z" fill="#ffffff" stroke="#59606d" stroke-width="2"/><path d="M-20 -6 L-12 -14 L-6 -6Z" fill="#1d1f24"/>'
 +'<path d="M14 -4 Q18 -24 26 -26 Q34 -27 34 -20 Q33 -14 26 -12 Q22 -8 22 2Z" fill="#ffffff" stroke="#59606d" stroke-width="2"/>'
 +'<path d="M33 -22 L44 -19 L33 -16Z" fill="#f08a8a" stroke="#b5525a" stroke-width="1.5" stroke-linejoin="round"/><circle cx="28" cy="-21" r="2" fill="#1d1f24"/></g>';
const skye=(size=64,label='Skye the snow goose')=>`<svg viewBox="-44 -30 92 50" width="${size}" height="${Math.round(size*50/92)}" role="img" aria-label="${esc(label)}">${SKYE}</svg>`;
const SEA='#4f8fcc',DIM='#c9ced6',DIMSEA='#9fb9d2';
const fillOf=(id,places,hl,ocean)=>hl.size&&!hl.has(id)?(ocean?DIMSEA:DIM):places[id].col;
/* a lit shape gets a dark outline, so it stands out even when it's small: a wide dark copy, with the shape drawn again on top,
   so only its outer edge shows (not the borders of the countries inside it) */
const outlines=(M,places,hl,sea)=>[...hl].filter(id=>sea?M.ocean[id]:M.cont[id]).map(id=>{const d=M.cont[id]||M.ocean[id],c=places[id].col,w=M.cont[id]?5:3.4;
  return`<path d="${d}" fill="#1d1f24" stroke="#1d1f24" stroke-width="${w}" stroke-linejoin="round" pointer-events="none"/><path d="${d}" fill="${c}" stroke="${c}" stroke-width="0.8" stroke-linejoin="round" pointer-events="none"/>`}).join('');
/* names, white-edged so they read on any colour; the Pacific is named on both edges of the map */
const names=(M,places,ids,fs=26)=>ids.flatMap(id=>(id==='pacific'&&M.label.pacific2?[M.label.pacific,M.label.pacific2]:[M.label[id]]).map(pt=>[id,pt]))
  .map(([id,pt])=>!pt||!places[id]?'':`<text x="${pt[0]}" y="${pt[1]}" class="mlab" text-anchor="middle" dominant-baseline="middle" pointer-events="none" paint-order="stroke" stroke="#ffffff" stroke-width="6" stroke-linejoin="round" fill="#1d1f24" font-size="${fs}" font-weight="800" font-family="'Baloo 2',Nunito,sans-serif">${esc(places[id].w)}</text>`).join('');
/* o.under: extra drawing under the shapes (land that can't be tapped); o.over: on top of them (pointers, dots);
   o.lakeOver: lakes drawn over the land (Canada's lakes), not under it (the Caspian Sea on the world map) */
function map(M,places,o={}){const hl=new Set(o.hl||[]),tap=!!o.tap,lake=M.lake?`<path class="base" d="${M.lake}" fill="${hl.size?DIMSEA:SEA}" pointer-events="none"/>`:'';
  const shape=(id,d,ocean)=>{const f=fillOf(id,places,hl,ocean),a=tap?` role="button" tabindex="0" aria-label="${esc(places[id].w)}"`:'';
    return`<path class="rg${ocean?' sea':' land'}${hl.has(id)?' on':''}" data-r="${id}" d="${d}" fill="${f}"${ocean?'':` stroke="${f}" stroke-width="0.8" stroke-linejoin="round"`}${a}/>`};
  return`<svg class="wmap" viewBox="0 0 ${M.w} ${M.h}" role="${tap?'group':'img'}" aria-label="${esc(o.label||'A map of the world')}">`
    +`<path class="base" d="${M.sphere}" fill="${hl.size?DIMSEA:SEA}"/>`
    +Object.entries(M.ocean).map(([k,d])=>shape(k,d,true)).join('')+`<g class="hls">${outlines(M,places,hl,true)}</g>`
    +(o.under||'')+(o.lakeOver?'':lake)
    +Object.entries(M.cont).map(([k,d])=>shape(k,d,false)).join('')
    +`<g class="hll">${outlines(M,places,hl,false)}</g>`+(o.lakeOver?lake:'')+`<path d="${M.sphere}" fill="none" stroke="#2c5f8f" stroke-width="2" pointer-events="none"/>`
    +(o.over||'')+`<g class="labg">${names(M,places,o.labels||[],o.fs)}</g>`
    +(o.skye?`<g class="skye" style="transform:translate(${o.skye[0]}px,${o.skye[1]}px)" pointer-events="none">${SKYE}</g>`:'')+'</svg>'}
function paint(svg,M,places,o={}){const hl=new Set(o.hl||[]);
  svg.querySelectorAll('.rg').forEach(e=>{const ocean=e.classList.contains('sea'),f=fillOf(e.dataset.r,places,hl,ocean);e.setAttribute('fill',f);if(!ocean)e.setAttribute('stroke',f);e.classList.toggle('on',hl.has(e.dataset.r))});
  svg.querySelectorAll('.base').forEach(e=>e.setAttribute('fill',hl.size?DIMSEA:SEA));
  svg.querySelector('.hls').innerHTML=outlines(M,places,hl,true);svg.querySelector('.hll').innerHTML=outlines(M,places,hl,false);svg.querySelector('.labg').innerHTML=names(M,places,o.labels||[],o.fs);
  let k=svg.querySelector('.skye');
  if(o.skye){const t=`translate(${o.skye[0]}px,${o.skye[1]}px)`;if(!k){svg.insertAdjacentHTML('beforeend',`<g class="skye" pointer-events="none" style="transform:${t}">${SKYE}</g>`)}else k.style.transform=t}
  else if(k)k.remove()}
/* Where to put a place's name or Skye (the Pacific's first spot). */
const spot=(M,id)=>M.label[id]||[M.w/2,M.h/2];
/* Skye as a buddy who reacts (shared/buddy.js): three faces (idle, happy, think) and a wing that flaps while she's happy. */
const BUDDY='<svg viewBox="-46 -40 92 68" aria-hidden="true">'
 +'<path d="M-30 6 Q-34 -6 -18 -8 L8 -8 Q20 -8 22 2 Q18 16 -4 16 Q-24 16 -30 6Z" fill="#ffffff" stroke="#59606d" stroke-width="2"/>'
 +'<path d="M-28 4 L-40 0 L-30 10Z" fill="#ffffff" stroke="#59606d" stroke-width="2" stroke-linejoin="round"/>'
 +'<path d="M-10 16 V24 M2 16 V24 M-14 24 H-6 M-2 24 H6" stroke="#f08a8a" stroke-width="2.5" stroke-linecap="round"/>'
 +'<g class="bd-wing"><path d="M-20 -6 Q-6 -22 8 -8Z" fill="#ffffff" stroke="#59606d" stroke-width="2"/><path d="M-20 -6 L-12 -14 L-6 -6Z" fill="#1d1f24"/></g>'
 +'<path d="M14 -4 Q18 -24 26 -26 Q34 -27 34 -20 Q33 -14 26 -12 Q22 -8 22 2Z" fill="#ffffff" stroke="#59606d" stroke-width="2"/>'
 +'<path d="M33 -22 L44 -19 L33 -16Z" fill="#f08a8a" stroke="#b5525a" stroke-width="1.5" stroke-linejoin="round"/>'
 +'<g class="bd-f bd-idle"><circle cx="28" cy="-21" r="2.2" fill="#1d1f24"/></g>'
 +'<g class="bd-f bd-happy"><path d="M25.5 -20.5 Q28 -24.5 30.5 -20.5" fill="none" stroke="#1d1f24" stroke-width="2" stroke-linecap="round"/><circle cx="26" cy="-15.5" r="2.4" fill="#ff8fa3" opacity=".8"/></g>'
 +'<g class="bd-f bd-think"><circle cx="28.8" cy="-22.6" r="2.2" fill="#1d1f24"/><path d="M24.5 -27.5 Q28.5 -30 32 -27" fill="none" stroke="#59606d" stroke-width="1.6" stroke-linecap="round"/></g>'
 +'</svg>';
Object.assign(W,{SKYE,skye,map,paint,spot,esc,SEA,DIM,DIMSEA,BUDDY});
})(typeof window!=='undefined'?(window.Globe=window.Globe||{}):module.exports);
