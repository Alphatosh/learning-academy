/* 🏘️ The Wickhollow town map on the home page: one building per world and one window per room. A window starts dark,
   glows warmer as the player masters the room's levels (3 stars in a level's game) and is fully lit when every level is
   mastered. Lights never go out. Wick waits in the town square and suggests a room to go back to: the one played most
   recently that isn't lit yet. There's no streak, no clock and nothing to buy, and each player has their own town.

   Buildings and windows come from shared/academy-map.js (WORLDS, ROOMS) and how lit they are from shared/mastery.js,
   so a room that moves to another world, or a new room, shows up in the right building with no redrawing.
   Load shared/profiles.js, shared/academy-map.js, shared/burrow.js, shared/mastery.js (and, for Wick's recorded voice,
   shared/voice.js and voice/clips.js) first, then call Town.paint(element). It repaints when the player changes.
   Town.lines() lists everything Wick can say, for voice/lines.js. */
window.Town=(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CSS=`
.town{background:linear-gradient(#173b66,#2c5d8f 70%,#3f7a5a);color:#fff;border-radius:24px;padding:18px clamp(12px,3vw,24px) 22px;margin-bottom:34px;position:relative;overflow:hidden}
.town h2{color:#fff;margin:0 0 4px}
.town .sky{position:absolute;inset:0 0 auto 0;height:120px;pointer-events:none;opacity:.8}
.town .square{position:relative;display:flex;gap:12px;align-items:flex-end;margin:6px 0 16px}
.town .wick{width:clamp(70px,14vw,100px);height:auto;flex:none}
.town .bubble{position:relative;flex:1;background:#fffdf3;color:#1d1f24;border-radius:18px;padding:12px 16px;font-size:18px;max-width:56ch}
.town .bubble::before{content:'';position:absolute;left:-11px;bottom:22px;border:10px solid transparent;border-right-color:#fffdf3;border-left:0}
.town .bubble p{margin:0}.town .bubble .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.town .bubble .btn{min-height:44px}
.town .spk{width:44px;height:44px;border-radius:50%;border:0;background:#173b66;color:#fff;font-size:20px;cursor:pointer}
.town .street{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(30%,140px),1fr));gap:12px 8px;margin:0;padding:0;list-style:none}
.town .street li{display:flex}
.town .bld{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;text-decoration:none;border-radius:16px;padding:6px 4px 8px;background:rgba(255,255,255,.06)}
.town .bld:hover{background:rgba(255,255,255,.14)}
.town .bld:focus-visible{outline:4px solid #ffe27a;outline-offset:2px}
.town .bld svg{width:100%;max-width:150px;height:auto;display:block}
.town .bld b{font:800 17px/1.15 'Baloo 2',Nunito,sans-serif;text-align:center}
@media(max-width:560px){.town .bld b{font-size:14px}.town .bld small{font-size:12px}.town .bubble{font-size:16px}}
.town .bld small{font-size:14px;opacity:.9;text-align:center}
.town .win{transition:fill .6s}
.town .win.lit{filter:drop-shadow(0 0 3px #ffe27a)}
.town .key{margin:14px 0 0;font-size:15px;opacity:.95}
.town .key i{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin:0 4px 0 8px}
@keyframes wglow{50%{opacity:.75}}.town .wick .glow{animation:wglow 2.6s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.town .wick .glow{animation:none}.town .win{transition:none}}`;
function style(){if(document.getElementById('town-css'))return;const s=document.createElement('style');s.id='town-css';s.textContent=CSS;document.head.appendChild(s)}

/* Wick, from the brand library (brand/svg/wick-character.svg) */
const WICK=`<svg class="wick" viewBox="0 0 200 220" aria-hidden="true"><ellipse cx="100" cy="208" rx="58" ry="7" fill="#000" opacity=".18"/>
<circle class="glow" cx="162" cy="160" r="28" fill="#ffe27a" opacity=".35"/><path d="M136 176 Q166 182 162 160" fill="none" stroke="#4f9c8e" stroke-width="12" stroke-linecap="round"/>
<circle cx="162" cy="158" r="13" fill="#ffe27a"/><ellipse cx="66" cy="64" rx="16" ry="20" fill="#4f9c8e"/><ellipse cx="134" cy="64" rx="16" ry="20" fill="#4f9c8e"/>
<ellipse cx="66" cy="66" rx="8" ry="11" fill="#cfeee6"/><ellipse cx="134" cy="66" rx="8" ry="11" fill="#cfeee6"/><ellipse cx="100" cy="136" rx="58" ry="66" fill="#6fb7a8"/>
<ellipse cx="100" cy="150" rx="36" ry="44" fill="#eef8f3"/><g fill="#4f9c8e"><ellipse cx="76" cy="202" rx="16" ry="7"/><ellipse cx="124" cy="202" rx="16" ry="7"/></g>
<circle class="glow" cx="100" cy="46" r="14" fill="#ffe27a" opacity=".4"/><path d="M100 72 Q94 56 100 44 Q106 56 100 72Z" fill="#ffe27a"/>
<circle cx="82" cy="104" r="11" fill="#1d1f24"/><circle cx="118" cy="104" r="11" fill="#1d1f24"/><circle cx="85" cy="100" r="3.8" fill="#fff"/><circle cx="121" cy="100" r="3.8" fill="#fff"/>
<ellipse cx="100" cy="122" rx="6" ry="4.4" fill="#2c5f56"/><path d="M92 129 Q100 135 108 129" fill="none" stroke="#2c5f56" stroke-width="3" stroke-linecap="round"/></svg>`;
const STARS=`<svg class="sky" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><g fill="#fff">${[[20,12],[70,30],[120,8],[180,22],[240,10],[300,28],[350,14],[390,40],[150,44],[40,46]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?0.8:1.3}"/>`).join('')}</g><circle cx="370" cy="16" r="9" fill="#fff6d0" opacity=".9"/></svg>`;

/* A window's colour: dark, a candle's flicker once played, warmer with each mastered level, full glow when lit */
function winFill(x){if(x.state==='lit')return{fill:'#ffe27a',o:1};if(x.state==='glow')return{fill:'#ffd257',o:.4+.5*(x.done/x.total)};
  if(x.state==='started')return{fill:'#c9a24a',o:.35};return{fill:'#22304d',o:1}}
const ROOFS=[
  c=>`<path d="M4 54 L60 12 L116 54Z" fill="${c}"/>`,                                                           // pointed roof
  c=>`<rect x="6" y="34" width="108" height="20" rx="3" fill="${c}"/><rect x="18" y="26" width="84" height="10" rx="3" fill="${c}" opacity=".8"/>`,   // flat roof
  c=>`<path d="M10 54 A50 40 0 0 1 110 54Z" fill="${c}"/>`,                                                      // dome
  c=>`<path d="M4 54 L30 30 L60 4 L90 30 L116 54Z" fill="${c}"/><rect x="52" y="14" width="16" height="22" fill="${c}"/>`];   // tower
function building(W,rooms,i){const n=rooms.length,cols=n<=2?n:n<=4?2:n<=6?3:4,rows=Math.ceil(n/cols),
    gx=16,gy=62,gw=88,gh=n?56:0,cw=gw/cols,ch=Math.min(gh/rows,26),ww=Math.min(cw-6,20),wh=Math.min(ch-5,18);
  const wins=rooms.map((x,k)=>{const c=k%cols,r=Math.floor(k/cols),f=winFill(x),wx=gx+c*cw+(cw-ww)/2,wy=gy+r*ch;
    const what=x.total?`${x.done} of ${x.total} level${x.total===1?'':'s'} mastered`:x.played?'played':'not played yet';
    return`<rect class="win${x.state==='lit'?' lit':''}" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}" rx="3" fill="${f.fill}" fill-opacity="${f.o.toFixed(2)}" stroke="#0f2a4a" stroke-width="1.5"><title>${esc(x.room.name)}: ${what}</title></rect>`}).join('');
  const h=Math.max(126,gy+rows*ch+26);
  return`<svg viewBox="0 0 120 ${h}" aria-hidden="true"><ellipse cx="60" cy="${h-3}" rx="56" ry="4" fill="#000" opacity=".2"/>
    <rect x="10" y="50" width="100" height="${h-54}" rx="6" fill="#f4ead6" stroke="#5b3a1f" stroke-width="2"/>${ROOFS[i%ROOFS.length](W.c)}
    <circle cx="60" cy="${i%4===3?26:i%4===2?38:i%4===1?30:38}" r="12" fill="#fff" stroke="${W.c}" stroke-width="3"/><text x="60" y="${(i%4===3?26:i%4===2?38:i%4===1?30:38)+5}" text-anchor="middle" font-size="14">${W.icon}</text>
    ${wins}<path d="M52 ${h-4} V${h-22} A8 8 0 0 1 68 ${h-22} V${h-4}Z" fill="#5b3a1f"/></svg>`}

/* What Wick says: the room to go back to, or how to start, or that the town is all lit */
function wickSays(all){const s=window.Mastery.suggest();
  if(s){const r=s.room,more=s.done?`You've mastered ${s.done} of ${s.total} level${s.total===1?'':'s'} there.`:'';
    return{say:`Let's go back to ${r.name}!`,more,href:r.path+'index.html',go:`Go to ${r.icon} ${r.name}`}}
  if(all.length&&all.every(x=>x.state==='lit'))return{say:'Every window in Wickhollow is lit. Well done!',more:''};
  return{say:'Pick any place to start. A window lights up when you master a level.',more:''}}
function lines(){const M=window.AcademyMap,out=new Set(['Every window in Wickhollow is lit. Well done!','Pick any place to start. A window lights up when you master a level.']);
  const totals=new Set();for(const r of M.ROOMS){out.add(`Let's go back to ${r.name}!`);if(r.levels)totals.add(r.levels)}
  for(const t of totals)for(let d=1;d<t;d++)out.add(`You've mastered ${d} of ${t} level${t===1?'':'s'} there.`);return[...out]}

function speak(t){const V=window.Voice;if(V&&V.play&&V.play(t,{fallback:say}))return;say(t)}
function say(t){try{if(!('speechSynthesis'in window))return;const u=new SpeechSynthesisUtterance(t);u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}

function paint(el){if(!el||!window.Mastery||!window.AcademyMap)return;style();const M=window.AcademyMap,all=window.Mastery.all(),w=wickSays(all);
  const bldgs=M.WORLDS.map((W,i)=>{const rooms=all.filter(x=>x.room.world===W.id),lit=rooms.filter(x=>x.state==='lit').length,
      done=rooms.reduce((a,x)=>a+x.done,0),total=rooms.reduce((a,x)=>a+x.total,0);
    const label=`${W.name}: ${rooms.length} room${rooms.length===1?'':'s'}, ${lit} lit${total?`, ${done} of ${total} levels mastered`:''}`;
    return`<li><a class="bld" href="${esc(W.folder)}index.html" aria-label="${esc(label)}">${building(W,rooms,i)}<b>${esc(W.name)}</b><small>${lit?`${lit} of ${rooms.length} lit`:rooms.some(x=>x.state!=='dark')?'Lights coming on':'Not visited yet'}</small></a></li>`}).join('');
  el.innerHTML=`${STARS}<h2 id="townT">Your town</h2>
    <div class="square">${WICK}<div class="bubble" aria-live="polite"><p><b>${esc(w.say)}</b>${w.more?' '+esc(w.more):''}</p>
      <div class="row"><button class="spk" id="wickSay" aria-label="Hear Wick">🔊</button>${w.href?`<a class="btn go" href="${esc(w.href)}">${esc(w.go)}</a>`:''}</div></div></div>
    <ul class="street">${bldgs}</ul>
    <p class="key">Each window is a room.<i style="background:#22304d;border:1px solid #fff"></i>not visited<i style="background:#ffd257;opacity:.6"></i>glowing: levels mastered<i style="background:#ffe27a;box-shadow:0 0 6px #ffe27a"></i>lit: every level mastered</p>`;
  el.querySelector('#wickSay').onclick=()=>speak(w.say+(w.more?' '+w.more:''))}
let bound=false;
function start(el){paint(el);if(!bound){bound=true;document.addEventListener('academy-profile',()=>paint(el))}}
return{paint:start,lines,wickSays}})();
