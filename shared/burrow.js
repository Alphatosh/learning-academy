/* 🏡 My Burrow: stickers a child earns by mastering a level (3 stars), and the cosy burrow they decorate with them.
   Brightburrow's home for every player. Stickers are a keepsake for learning something, never a prize to chase:
   there is nothing to buy, no lucky draw, no timer and nothing that goes away. Each sticker says where it came from.

   A room gives a sticker when a level is mastered:
     Burrow.give('weather-2')      true if it's new for this player (then show it and play Fx.sticker())
     Burrow.svg('weather-2')       the sticker's drawing
   The burrow page (burrow/index.html) reads and places them:
     Burrow.mine()                 [{id, got (time), at (spot number or null)}] for the player, newest first
     Burrow.place(id, spot)        put a sticker on a spot (null puts it back in the tray); another sticker on that spot swaps over
   Saves are per player (burrow-p1.stickers) on this device only, through shared/profiles.js, and are deleted with the player.
   Load shared/profiles.js first. Add a room's stickers to STICKERS below (one per level, drawn in a 100 by 100 box). */
window.Burrow=(()=>{
const W='burrow-',PR=typeof window!=='undefined'&&window.Profiles;if(PR)PR.adopt(W,{keep:['sound']});
const K=()=>PR?PR.key(W,'stickers'):W+'stickers';
function load(){try{const v=JSON.parse(localStorage.getItem(K()));if(v&&typeof v==='object'&&v.got)return v}catch(e){}return{got:{},at:{}}}
function save(v){try{localStorage.setItem(K(),JSON.stringify(v))}catch(e){}}

/* A sticker's white die-cut edge and soft shadow come from drawing its shapes fat and white first. */
const die=(shapes,art)=>`<svg viewBox="-6 -6 112 112" aria-hidden="true"><g transform="translate(2 3)" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" opacity=".16">${shapes}</g><g fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">${shapes}</g>${art}</svg>`;
const face=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-7" cy="-2" rx="2.6" ry="3.4" fill="#2b1d00"/><ellipse cx="7" cy="-2" rx="2.6" ry="3.4" fill="#2b1d00"/><circle cx="-6" cy="-3.5" r=".9" fill="#fff"/><circle cx="8" cy="-3.5" r=".9" fill="#fff"/><path d="M-5 5 Q0 9 5 5" fill="none" stroke="#2b1d00" stroke-width="2" stroke-linecap="round"/><circle cx="-12" cy="4" r="3" fill="#ff8fa3" opacity=".7"/><circle cx="12" cy="4" r="3" fill="#ff8fa3" opacity=".7"/></g>`;
const rays=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,p=(r,d)=>`${(50+r*Math.cos(a+d)).toFixed(1)} ${(50+r*Math.sin(a+d)).toFixed(1)}`;return`M${p(30,-.2)} L${p(45,0)} L${p(30,.2)}Z`}).join(' ');
const CANOPY='M12 52 Q50 2 88 52 Q78.5 45 69 52 Q59.5 45 50 52 Q40.5 45 31 52 Q21.5 45 12 52Z',HANDLE='M50 50 V80 Q50 91 41 91 Q34 91 34 84';
const DROP=(x,y)=>`M${x} ${y-7} Q${x+5} ${y} ${x+5} ${y+2} A5 5 0 0 1 ${x-5} ${y+2} Q${x-5} ${y} ${x} ${y-7}Z`;
const LEAF='M50 6 L56 23 L64 19 L62 38 L76 28 L74 37 L89 35 L82 47 L91 51 L70 65 L74 73 L54 70 L54 93 L46 93 L46 70 L26 73 L30 65 L9 51 L18 47 L11 35 L26 37 L24 28 L38 38 L36 19 L44 23Z';
const BOW=r=>`M${50-r} 66 A${r} ${r} 0 0 1 ${50+r} 66`;
const PUFF=(c)=>c.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const CL=[[70,70,12],[82,68,10],[60,75,9],[90,77,8],[76,79,9]],CR=[[22,72,10],[13,76,7],[31,77,8]];

/* Five Senses, How Plants Grow and Sink or Float */
const PETALS=Array.from({length:12},(_,i)=>`<ellipse cx="50" cy="26" rx="6.5" ry="13" transform="rotate(${i*30} 50 44)"/>`).join('');
const WEDGES=['#e8412c','#ffffff','#1f6fc0','#ffcf3d','#ffffff','#55a447'].map((c,i)=>{const a0=i*Math.PI/3-Math.PI/2,a1=a0+Math.PI/3,p=a=>`${(50+34*Math.cos(a)).toFixed(1)} ${(50+34*Math.sin(a)).toFixed(1)}`;return`<path d="M50 50 L${p(a0)} A34 34 0 0 1 ${p(a1)}Z" fill="${c}"/>`}).join('');
const BELL='M50 16 Q31 16 29 44 L25 70 H75 L71 44 Q69 16 50 16Z',CAN='M26 40 H66 V74 Q66 80 60 80 H32 Q26 80 26 74Z',POT='M32 60 H68 L63 92 H37Z',BOAT='M8 50 H30 L50 16 L70 50 H92 L77 76 H23Z';
const STICKERS={
  'weather-1':{name:'Smiling Sun',room:'science-explorers/weather/',roomName:'Weather & Seasons',level:1,
    svg:die(`<circle cx="50" cy="50" r="34"/><path d="${rays}"/>`,`<path d="${rays}" fill="#ffb400" stroke="#e08a00" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="50" r="25" fill="#ffcf3d" stroke="#e08a00" stroke-width="2"/>${face(50,52,1.1)}`)},
  'weather-2':{name:'Red Umbrella',room:'science-explorers/weather/',roomName:'Weather & Seasons',level:2,
    svg:die(`<path d="${CANOPY}"/><path d="${HANDLE}" fill="none"/><path d="${DROP(18,74)}"/><path d="${DROP(80,68)}"/><path d="${DROP(70,88)}"/>`,
      `<path d="${HANDLE}" fill="none" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/><path d="${CANOPY}" fill="#e8412c" stroke="#9b2316" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 10 Q40 30 31 52 M50 10 Q60 30 69 52" fill="none" stroke="#9b2316" stroke-width="2"/><path d="M50 4 V10" stroke="#6b4423" stroke-width="4" stroke-linecap="round"/>${[[18,74],[80,68],[70,88]].map(([x,y])=>`<path d="${DROP(x,y)}" fill="#4fa3e0" stroke="#1f6fc0" stroke-width="1.5"/>`).join('')}`)},
  'weather-3':{name:'Maple Leaf',room:'science-explorers/weather/',roomName:'Weather & Seasons',level:3,
    svg:die(`<path d="${LEAF}"/>`,`<path d="${LEAF}" fill="#d52b1e" stroke="#8f1a10" stroke-width="2" stroke-linejoin="round"/><path d="M50 90 V30 M50 62 L28 50 M50 62 L72 50 M50 45 L36 32 M50 45 L64 32" fill="none" stroke="#8f1a10" stroke-width="2" stroke-linecap="round" opacity=".6"/>`)},
  'weather-4':{name:'Rainbow Cloud',room:'science-explorers/weather/',roomName:'Weather & Seasons',level:4,
    svg:die(`<path d="${BOW(23)}" fill="none" stroke-width="48"/>${PUFF(CL)}${PUFF(CR)}`,
      `${[['#e8412c',37],['#ff9f1c',30],['#ffd23f',23],['#55a447',16],['#1f6fc0',9]].map(([c,r])=>`<path d="${BOW(r)}" fill="none" stroke="${c}" stroke-width="7.5"/>`).join('')}<g fill="#fff" stroke="#b9c6d2" stroke-width="2">${PUFF(CL)}${PUFF(CR)}</g><g fill="#fff">${PUFF(CL.map(([x,y,r])=>[x,y,r-1.2]))}${PUFF(CR.map(([x,y,r])=>[x,y,r-1.2]))}</g>${face(75,74,.62)}`)},
  'senses-1':{name:'Magnifying Glass',room:'science-explorers/senses/',roomName:'Five Senses',level:1,
    svg:die(`<circle cx="42" cy="42" r="27"/><path d="M60 60 L84 84"/>`,`<path d="M61 61 L84 84" stroke="#6b4423" stroke-width="11" stroke-linecap="round"/><circle cx="42" cy="42" r="24" fill="#cfeaff" stroke="#6b4423" stroke-width="6"/><path d="M28 36 Q32 26 42 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`)},
  'senses-2':{name:'Little Bell',room:'science-explorers/senses/',roomName:'Five Senses',level:2,
    svg:die(`<path d="${BELL}"/><circle cx="50" cy="12" r="6"/><circle cx="50" cy="79" r="8"/><path d="M14 40 Q8 52 14 64 M86 40 Q92 52 86 64" fill="none"/>`,`<circle cx="50" cy="12" r="5" fill="#c98f00"/><circle cx="50" cy="78" r="7" fill="#c98f00"/><path d="${BELL}" fill="#ffcf3d" stroke="#c98f00" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 28 Q35 42 34 58" fill="none" stroke="#fff3b0" stroke-width="4" stroke-linecap="round"/><path d="M14 40 Q8 52 14 64 M86 40 Q92 52 86 64" fill="none" stroke="#1f6fc0" stroke-width="3.5" stroke-linecap="round"/>`)},
  'senses-3':{name:'Sour Lemon',room:'science-explorers/senses/',roomName:'Five Senses',level:3,
    svg:die(`<ellipse cx="48" cy="56" rx="36" ry="27" transform="rotate(-18 48 56)"/><ellipse cx="74" cy="22" rx="13" ry="7" transform="rotate(-30 74 22)"/>`,`<ellipse cx="74" cy="22" rx="13" ry="7" transform="rotate(-30 74 22)" fill="#55a447" stroke="#2f7a2a" stroke-width="2"/><ellipse cx="48" cy="56" rx="36" ry="27" transform="rotate(-18 48 56)" fill="#ffe14d" stroke="#d4b000" stroke-width="2.5"/>${face(48,58,1)}`)},
  'senses-4':{name:'Ice Cream Cone',room:'science-explorers/senses/',roomName:'Five Senses',level:4,
    svg:die(`<path d="M30 50 L50 94 L70 50Z"/><circle cx="50" cy="40" r="22"/><circle cx="50" cy="14" r="7"/>`,`<path d="M30 50 L50 94 L70 50Z" fill="#e0a05a" stroke="#a86f38" stroke-width="2.5" stroke-linejoin="round"/><path d="M36 60 L58 80 M44 52 L64 70 M64 60 L44 80 M56 52 L37 68" stroke="#a86f38" stroke-width="2"/><circle cx="50" cy="40" r="22" fill="#ff9fc0" stroke="#d96a91" stroke-width="2.5"/><path d="M28 46 Q34 56 40 48 Q46 58 52 48 Q58 58 64 48 Q70 56 72 46" fill="#ff9fc0" stroke="#d96a91" stroke-width="2"/><circle cx="50" cy="14" r="6" fill="#e8412c"/>`)},
  'plants-1':{name:'Watering Can',room:'science-explorers/plants/',roomName:'How Plants Grow',level:1,
    svg:die(`<path d="${CAN}"/><path d="M64 54 L88 36" fill="none"/><path d="M34 40 Q46 18 58 40" fill="none"/><circle cx="90" cy="34" r="6"/><path d="${DROP(14,82)}"/><path d="${DROP(24,90)}"/>`,`<path d="M34 40 Q46 18 58 40" fill="none" stroke="#1f6fc0" stroke-width="6" stroke-linecap="round"/><path d="M64 56 L88 36" stroke="#1f6fc0" stroke-width="7" stroke-linecap="round"/><circle cx="90" cy="34" r="6" fill="#1f6fc0"/><path d="${CAN}" fill="#4fa3e0" stroke="#1f6fc0" stroke-width="2.5"/><path d="M26 50 H66" stroke="#8fd3ff" stroke-width="3"/>${[[14,82],[24,90]].map(([x,y])=>`<path d="${DROP(x,y)}" fill="#8fd3ff" stroke="#1f6fc0" stroke-width="1.2"/>`).join('')}`)},
  'plants-2':{name:'Sunflower',room:'science-explorers/plants/',roomName:'How Plants Grow',level:2,
    svg:die(`<circle cx="50" cy="44" r="38"/><path d="M50 60 V94"/><ellipse cx="66" cy="80" rx="12" ry="6"/>`,`<path d="M50 58 V94" stroke="#2f7a2a" stroke-width="5" stroke-linecap="round"/><ellipse cx="65" cy="80" rx="12" ry="6" transform="rotate(-25 65 80)" fill="#55a447"/><g fill="#ffcf3d" stroke="#e0a100" stroke-width="1.5">${PETALS}</g><circle cx="50" cy="44" r="15" fill="#6b4423"/><g fill="#3a2410">${[[45,40],[55,40],[50,46],[44,50],[56,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>`)},
  'plants-3':{name:'Sprout in a Pot',room:'science-explorers/plants/',roomName:'How Plants Grow',level:3,
    svg:die(`<path d="${POT}"/><rect x="27" y="52" width="46" height="12" rx="3"/><path d="M50 54 V28" fill="none"/><ellipse cx="38" cy="28" rx="13" ry="7"/><ellipse cx="62" cy="22" rx="13" ry="7"/>`,`<path d="M50 54 Q50 40 50 28" stroke="#2f7a2a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="30" rx="13" ry="7" transform="rotate(20 38 30)" fill="#55a447" stroke="#2f7a2a" stroke-width="2"/><ellipse cx="62" cy="24" rx="13" ry="7" transform="rotate(-20 62 24)" fill="#55a447" stroke="#2f7a2a" stroke-width="2"/><path d="${POT}" fill="#c8643b" stroke="#8a3f20" stroke-width="2.5" stroke-linejoin="round"/><rect x="27" y="52" width="46" height="12" rx="3" fill="#d9774c" stroke="#8a3f20" stroke-width="2.5"/>`)},
  'plants-4':{name:'Ladybug',room:'science-explorers/plants/',roomName:'How Plants Grow',level:4,
    svg:die(`<circle cx="50" cy="58" r="31"/><circle cx="50" cy="28" r="15"/><path d="M44 16 L36 6 M56 16 L64 6" fill="none"/>`,`<path d="M44 18 L36 6 M56 18 L64 6" stroke="#1d1f24" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="28" r="15" fill="#1d1f24"/><circle cx="44" cy="26" r="3" fill="#fff"/><circle cx="56" cy="26" r="3" fill="#fff"/><circle cx="50" cy="58" r="31" fill="#e8412c" stroke="#9b2316" stroke-width="2.5"/><path d="M50 28 V89" stroke="#1d1f24" stroke-width="3"/><g fill="#1d1f24">${[[36,48,6],[64,48,6],[34,70,5],[66,70,5],[44,82,4],[56,82,4]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`)},
  'float-1':{name:'Rubber Duck',room:'science-explorers/float/',roomName:'Sink or Float',level:1,
    svg:die(`<ellipse cx="54" cy="66" rx="36" ry="22"/><circle cx="38" cy="38" r="19"/><ellipse cx="18" cy="42" rx="10" ry="6"/>`,`<ellipse cx="54" cy="66" rx="36" ry="22" fill="#ffd23f" stroke="#d4a000" stroke-width="2.5"/><circle cx="38" cy="38" r="19" fill="#ffd23f" stroke="#d4a000" stroke-width="2.5"/><ellipse cx="18" cy="43" rx="10" ry="5.5" fill="#ff9f1c" stroke="#d47a00" stroke-width="2"/><circle cx="36" cy="33" r="3.2" fill="#1d1f24"/><circle cx="37" cy="32" r="1" fill="#fff"/><path d="M50 62 Q62 52 76 62 Q64 72 50 62Z" fill="#ffe680" stroke="#d4a000" stroke-width="2"/>`)},
  'float-2':{name:'Beach Ball',room:'science-explorers/float/',roomName:'Sink or Float',level:2,
    svg:die(`<circle cx="50" cy="50" r="34"/>`,`${WEDGES}<circle cx="50" cy="50" r="34" fill="none" stroke="#5b6170" stroke-width="2.5"/><circle cx="50" cy="50" r="6" fill="#fff" stroke="#5b6170" stroke-width="2"/><path d="M32 30 Q38 24 46 22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`)},
  'float-3':{name:'Paper Boat',room:'science-explorers/float/',roomName:'Sink or Float',level:3,
    svg:die(`<path d="${BOAT}"/><path d="M8 86 Q20 80 32 86 T56 86 T80 86 T96 86" fill="none"/>`,`<path d="M8 86 Q20 80 32 86 T56 86 T80 86 T96 86" fill="none" stroke="#4fa3e0" stroke-width="4" stroke-linecap="round"/><path d="${BOAT}" fill="#ffffff" stroke="#6b93b3" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 50 L50 76 L70 50 M50 16 V76" fill="none" stroke="#9db8cf" stroke-width="2"/><path d="M23 76 H77 L80 70 H20Z" fill="#e8f6ff"/>`)},
  'float-4':{name:'Anchor',room:'science-explorers/float/',roomName:'Sink or Float',level:4,
    svg:die(`<circle cx="50" cy="16" r="9"/><path d="M50 24 V88 M32 36 H68 M20 64 Q50 104 80 64" fill="none"/>`,`<g fill="none" stroke="#39424e" stroke-width="7" stroke-linecap="round"><circle cx="50" cy="16" r="8"/><path d="M50 24 V88 M32 36 H68 M20 64 Q50 104 80 64"/></g><path d="M14 66 L22 58 L26 70Z M86 66 L78 58 L74 70Z" fill="#39424e"/><path d="M47 30 V80" stroke="#7a8696" stroke-width="2" stroke-linecap="round"/>`)}
};

/* Spots in the burrow page's picture (400 by 280 units): window, shelf, walls, table, rug, door */
const SPOTS=[{x:95,y:110,w:'the window'},{x:186,y:100,w:'the shelf'},{x:254,y:100,w:'the shelf'},{x:322,y:86,w:'the wall'},{x:58,y:186,w:'the wall'},
  {x:200,y:168,w:'the wall'},{x:262,y:168,w:'the wall'},{x:120,y:190,w:'the table'},{x:160,y:226,w:'the rug'},{x:240,y:226,w:'the rug'},{x:334,y:192,w:'the door'}];

function mine(){const v=load();return Object.keys(v.got).filter(id=>STICKERS[id]).sort((a,b)=>v.got[b]-v.got[a]).map(id=>({id,got:v.got[id],at:id in v.at?v.at[id]:null}))}
function give(id){if(!STICKERS[id])return false;const v=load();if(v.got[id])return false;v.got[id]=Date.now();save(v);return true}
function has(id){return!!load().got[id]}
function place(id,spot){const v=load();if(!v.got[id])return;
  if(spot==null){delete v.at[id];save(v);return}
  const other=Object.keys(v.at).find(k=>v.at[k]===spot&&k!==id);
  if(other){if(id in v.at)v.at[other]=v.at[id];else delete v.at[other]}
  v.at[id]=spot;save(v)}
const svg=id=>STICKERS[id]?STICKERS[id].svg:'';
/* stickers that a room has, for "2 of 4 found" */
const inRoom=room=>Object.keys(STICKERS).filter(id=>STICKERS[id].room===room);
return{STICKERS,SPOTS,give,has,mine,place,svg,inRoom};
})();
