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
      `${[['#e8412c',37],['#ff9f1c',30],['#ffd23f',23],['#55a447',16],['#1f6fc0',9]].map(([c,r])=>`<path d="${BOW(r)}" fill="none" stroke="${c}" stroke-width="7.5"/>`).join('')}<g fill="#fff" stroke="#b9c6d2" stroke-width="2">${PUFF(CL)}${PUFF(CR)}</g><g fill="#fff">${PUFF(CL.map(([x,y,r])=>[x,y,r-1.2]))}${PUFF(CR.map(([x,y,r])=>[x,y,r-1.2]))}</g>${face(75,74,.62)}`)}
};

/* Spots in the burrow page's picture (400 by 280 units): window, shelf, walls, table, rug, door */
const SPOTS=[{x:95,y:110,w:'the window'},{x:190,y:98,w:'the shelf'},{x:248,y:98,w:'the shelf'},{x:296,y:84,w:'the wall'},{x:62,y:182,w:'the wall'},
  {x:200,y:172,w:'the wall'},{x:120,y:188,w:'the table'},{x:166,y:226,w:'the rug'},{x:236,y:226,w:'the rug'},{x:334,y:184,w:'the door'},{x:150,y:72,w:'the wall'},{x:256,y:160,w:'the wall'}];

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
