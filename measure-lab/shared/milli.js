/* Measure Lab helpers every room uses: Milli the mouse, the grade stages, which levels and rooms are open, and the clock.
   Plain functions with no page code, so this file runs in the browser (window.Measure) and in Node (require('./milli.js')):
   measure-lab/tests/clockkeys.js checks the clock maths and the opening rules here.

   Grade stages (Kent's choice, Dec 24, 2026): a grown-up sets the player's school grade, from Preschool to Grade 6, and it
   moves up by itself on September 1 each year. Levels and rooms at or below the player's grade are open. A harder one opens
   when the one before it is mastered: 3 stars is mastered, 2 stars is progressing, 1 star is started.
   With no grade set, the first level of the first room is open and the rest open as each one is mastered. */
(function(W){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Milli the mouse, our own character, with a tape-measure tail. Drawn around (0,0), about 100 wide. ---------- */
const MILLI='<g class="milli-mouse">'
 +'<path d="M18 22 Q40 30 46 14 Q50 4 44 -2" fill="none" stroke="#f2c230" stroke-width="7" stroke-linecap="round"/>'
 +'<path d="M18 22 Q40 30 46 14 Q50 4 44 -2" fill="none" stroke="#7a5a00" stroke-width="7" stroke-dasharray="1.2 4.8" stroke-linecap="butt"/>'
 +'<rect x="38" y="-10" width="14" height="12" rx="3" fill="#e8412c" stroke="#9c2414" stroke-width="1.5"/>'
 +'<ellipse cx="0" cy="10" rx="26" ry="20" fill="#a9adb7" stroke="#59606d" stroke-width="2"/>'
 +'<ellipse cx="2" cy="16" rx="14" ry="10" fill="#d9dce2"/>'
 +'<circle cx="-14" cy="-26" r="13" fill="#a9adb7" stroke="#59606d" stroke-width="2"/><circle cx="-14" cy="-26" r="7.5" fill="#f4a8b8"/>'
 +'<circle cx="12" cy="-28" r="13" fill="#a9adb7" stroke="#59606d" stroke-width="2"/><circle cx="12" cy="-28" r="7.5" fill="#f4a8b8"/>'
 +'<path d="M-20 -10 Q-18 -26 0 -24 Q18 -24 20 -10 Q22 2 0 4 Q-24 4 -20 -10Z" fill="#b8bcc5" stroke="#59606d" stroke-width="2"/>'
 +'<path d="M-6 -2 L-30 -6 M-6 0 L-30 2 M6 -2 L30 -6 M6 0 L30 2" stroke="#59606d" stroke-width="1.2" stroke-linecap="round"/>'
 +'<circle cx="-8" cy="-12" r="3" fill="#1d1f24"/><circle cx="8" cy="-12" r="3" fill="#1d1f24"/><circle cx="-7" cy="-13" r="1" fill="#fff"/><circle cx="9" cy="-13" r="1" fill="#fff"/>'
 +'<ellipse cx="0" cy="-4" rx="4" ry="3" fill="#e2627a"/><path d="M-5 0 Q0 5 5 0" fill="none" stroke="#59606d" stroke-width="1.5" stroke-linecap="round"/>'
 +'<ellipse cx="-12" cy="28" rx="8" ry="4" fill="#f4a8b8"/><ellipse cx="12" cy="28" rx="8" ry="4" fill="#f4a8b8"/></g>';
const milli=(size=72,label='Milli the mouse')=>`<svg viewBox="-42 -44 98 78" width="${size}" height="${Math.round(size*78/98)}" role="img" aria-label="${esc(label)}">${MILLI}</svg>`;

/* ---------- Grade stages ---------- */
const STAGES=[{g:-2,name:'Preschool',short:'Pre-school',age:'about 3'},{g:-1,name:'Pre-K',short:'Pre-K',age:'about 4'},{g:0,name:'Kindergarten',short:'K',age:'about 5'},
  ...[1,2,3,4,5,6].map(g=>({g,name:'Grade '+g,short:'Gr '+g,age:'about '+(g+5)}))];
const stageName=g=>(STAGES.find(s=>s.g===g)||{}).name||'';
/* "Preschool to K", "Grades 1 to 4": a room's or level's stage range for its chip */
function range(a,b){if(a===b)return stageName(a);if(a>=1)return`Grades ${a} to ${b}`;const n=g=>g>=1?'Grade '+g:g===0?'K':stageName(g);return`${n(a)} to ${n(b)}`}
/* The school year a date is in: the year of the September 1 it follows. */
const schoolYear=(d=new Date())=>d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;
/* Saved as {g, y}: the grade a grown-up set and the school year they set it in. It moves up one each September, up to Grade 6. */
function gradeNow(saved,d=new Date()){if(!saved||typeof saved.g!=='number')return null;const y=typeof saved.y==='number'?saved.y:schoolYear(d);
  return Math.max(-2,Math.min(6,saved.g+Math.max(0,schoolYear(d)-y)))}

/* ---------- What is open ----------
   levels: [{n, stage}]; best: {n: stars}; grade: number or null; unlock: true when a grown-up unlocked every level. */
const MASTERED=3,PROGRESSING=2;
function levelOpen(levels,n,best,grade,unlock){const i=levels.findIndex(L=>L.n===n);if(i<0)return false;const L=levels[i];
  if(i===0||unlock)return true;if(grade!=null&&L.stage<=grade)return true;
  return((best||{})[levels[i-1].n]||0)>=MASTERED}
/* what to finish to open a level: the level before it, with 3 stars */
const needFor=(levels,n)=>{const i=levels.findIndex(L=>L.n===n);return i>0?levels[i-1]:null};
/* A room is mastered when every one of its levels has 3 stars. */
const roomMastered=(levels,best)=>levels.every(L=>((best||{})[L.n]||0)>=MASTERED);
const word=s=>s>=MASTERED?'Mastered':s>=PROGRESSING?'Progressing':s>0?'Started':'Not started';
/* rooms: [{id, stage, after}] in order. A room is open when it's the first, its stage is at or below the grade, the room it
   follows is mastered, or a grown-up unlocked everything. */
function roomOpen(rooms,id,mastered,grade,unlock){const i=rooms.findIndex(r=>r.id===id);if(i<0)return false;const r=rooms[i];
  if(i===0||unlock)return true;if(grade!=null&&r.stage<=grade)return true;return!!(r.after&&mastered[r.after])}

/* ---------- The clock ----------
   A time is minutes after 12:00, from 0 to 719 (a 12-hour clock face). The hands are geared like a real clock:
   the hour hand turns half a degree each minute, so at half past 3 it's halfway between the 3 and the 4. */
const hourOf=t=>{const h=Math.floor(((t%720)+720)%720/60);return h===0?12:h};
const minOf=t=>((t%60)+60)%60;
const mk=(h,m)=>((h%12)*60+m)%720;
const minAngle=t=>minOf(t)*6,hourAngle=t=>(((t%720)+720)%720)*0.5;
/* Move the minute hand to a new minute: crossing the 12 forward moves the hour on, backward moves it back. */
function moveMinute(t,m){let d=m-minOf(t);if(d>30)d-=60;if(d<-30)d+=60;return((t+d)%720+720)%720}
/* Point at an angle (degrees, clockwise from 12) with a hand, snapped to a step of minutes. */
const snap=(v,s)=>Math.round(v/s)*s;
const dragMinute=(t,deg,step=5)=>moveMinute(t,snap(((deg%360)+360)%360/6,step)%60);
/* The short hand keeps the minutes: it goes to whichever hour puts it nearest the finger, at its geared place for those
   minutes (at 5:50 it sits nearly at the 6, so pointing at the 6 gives 5:50 and pointing at the 5 gives 4:50). */
function dragHour(t,deg){const m=minOf(t),d=((deg%360)+360)%360;let best=0,far=999;
  for(let h=0;h<12;h++){const a=(h*60+m)*0.5,x=Math.min(Math.abs(a-d),360-Math.abs(a-d));if(x<far){far=x;best=h*60+m}}return best}
const WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty'];
const numWords=n=>n<20?WORDS[n]:TENS[Math.floor(n/10)]+(n%10?'-'+WORDS[n%10]:'');
const nextHour=h=>h===12?1:h+1;
/* How a time is written and said. style: 'oclock' | 'half' | 'quarter' | 'digital' */
const pad=m=>String(m).padStart(2,'0');
const digital=t=>`${hourOf(t)}:${pad(minOf(t))}`;
const digitalSay=t=>{const h=hourOf(t),m=minOf(t);return m===0?`${numWords(h)} o'clock`:m<10?`${numWords(h)} oh ${numWords(m)}`:`${numWords(h)} ${numWords(m)}`};
function words(t){const h=hourOf(t),m=minOf(t);
  if(m===0)return`${h} o'clock`;if(m===30)return`half past ${h}`;if(m===15)return`quarter past ${h}`;if(m===45)return`quarter to ${nextHour(h)}`;
  if(m<30)return`${m} minutes past ${h}`;return`${60-m} minutes to ${nextHour(h)}`}
const wordsSay=t=>{const h=hourOf(t),m=minOf(t);
  if(m===0)return`${numWords(h)} o'clock`;if(m===30)return`half past ${numWords(h)}`;if(m===15)return`quarter past ${numWords(h)}`;if(m===45)return`quarter to ${numWords(nextHour(h))}`;
  if(m<30)return`${numWords(m)} minutes past ${numWords(h)}`;return`${numWords(60-m)} minutes to ${numWords(nextHour(h))}`};

/* The clock face as SVG (viewBox -110 -110 220 220). o.t: the time; o.id: a prefix for ids; o.small: a little clock for choices
   (no minute marks); o.label: what a screen reader hears; o.five: the 5-minute counts around the outside (5, 10 ... 55).
   The hands are <g class="hand-h"> and <g class="hand-m">, turned with transform, so setHands() can move them without redrawing. */
function face(o={}){const t=o.t||0,small=!!o.small,five=!!o.five,r=100;
  let marks='';if(!small)for(let i=0;i<60;i++){if(i%5===0)continue;const a=i*6*Math.PI/180;marks+=`<line x1="${(Math.sin(a)*(r-6)).toFixed(1)}" y1="${(-Math.cos(a)*(r-6)).toFixed(1)}" x2="${(Math.sin(a)*(r-11)).toFixed(1)}" y2="${(-Math.cos(a)*(r-11)).toFixed(1)}" stroke="#7a7f8a" stroke-width="1.6"/>`}
  let nums='';for(let i=1;i<=12;i++){const a=i*30*Math.PI/180,x=Math.sin(a),y=-Math.cos(a);
    nums+=`<line x1="${(x*(r-5)).toFixed(1)}" y1="${(y*(r-5)).toFixed(1)}" x2="${(x*(r-16)).toFixed(1)}" y2="${(y*(r-16)).toFixed(1)}" stroke="#1d1f24" stroke-width="3.5" stroke-linecap="round"/>`
     +`<text x="${(x*(r-32)).toFixed(1)}" y="${(y*(r-32)+1).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="${small?26:24}" fill="#1d1f24">${i}</text>`;
    if(five)nums+=`<text x="${(x*(r+18)).toFixed(1)}" y="${(y*(r+18)+1).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="17" fill="#3446a0">${i===12?'0':i*5}</text>`}
  const vb=five?'-132 -132 264 264':'-110 -110 220 220';
  return`<svg class="clock${small?' small':''}" viewBox="${vb}" role="img" aria-label="${esc(o.label||'A clock')}">`
   +`<circle r="${r+4}" fill="#3c4fa8"/><circle r="${r}" fill="#ffffff"/>${marks}${nums}`
   +`<g class="hand-h" transform="rotate(${hourAngle(t)})"><path d="M-7 10 L-5 -50 Q0 -60 5 -50 L7 10Z" fill="#1d1f24"/></g>`
   +`<g class="hand-m" transform="rotate(${minAngle(t)})"><path d="M-4 12 L-3 -84 Q0 -92 3 -84 L4 12Z" fill="#e8412c"/></g>`
   +`<circle r="8" fill="#1d1f24"/><circle r="3" fill="#ffcf3d"/></svg>`}
/* the same hands, on a face already on the page */
function setHands(svg,t){const h=svg.querySelector('.hand-h'),m=svg.querySelector('.hand-m');if(h)h.setAttribute('transform',`rotate(${hourAngle(t)})`);if(m)m.setAttribute('transform',`rotate(${minAngle(t)})`)}
/* A digital clock face: big numbers in a dark box */
const lcd=(t,label)=>`<svg class="lcd" viewBox="0 0 220 96" role="img" aria-label="${esc(label||'A digital clock showing '+digital(t))}"><rect x="2" y="2" width="216" height="92" rx="16" fill="#1d1f24" stroke="#3c4fa8" stroke-width="4"/><text x="110" y="52" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="60" fill="#7cf08a" letter-spacing="2">${digital(t)}</text></svg>`;

Object.assign(W,{esc,MILLI,milli,STAGES,stageName,range,schoolYear,gradeNow,MASTERED,PROGRESSING,levelOpen,needFor,roomMastered,word,roomOpen,
  hourOf,minOf,mk,minAngle,hourAngle,moveMinute,dragMinute,dragHour,numWords,nextHour,digital,digitalSay,words,wordsSay,face,setHands,lcd});
})(typeof window!=='undefined'?(window.Measure=window.Measure||{}):module.exports);
