/* Writing Workshop content and the tracing checker. Load after shared/academy.js (it also runs on its own in node
   for tests/tracekeys.js).

   LETTERS are plain upright ball-and-stick print on a 4-line guide, in grid units:
     top line y=0, dashed middle line y=50, baseline y=100, descender line y=150. x runs 0..100.
   Each letter has one or more accepted ways to write it (variants). A variant is a list of strokes, and a stroke is a
   tiny path:  M x y (start)  L x y (line)  A cx cy rx ry a0 a1 (arc, angles in degrees: 0 = right, 90 = down, so
   going from 0 to 90 turns clockwise on screen)  D x y (a dot).  "~" marks a cross bar that may go either way.
   Every stroke is turned into points 2 units apart (STEP); the guide, the arrows and the checker all use them. */
(function(root){
const STEP=2;

/* ---------- Letters ---------- */
/* name: how the voice says the letter's name (spelled out, because some voices read a lone "a" as "uh").
   word / pic: the example word (mostly Reading Town's picture words). */
const L={
 a:{v:[['A45 75 25 25 -25 -385','M70 50 L70 100'],['A45 75 25 25 -25 -385 L70 50 L70 100']],word:'apple',pic:'🍎'},
 b:{v:[['M25 0 L25 100 L25 75 A50 75 25 25 180 540']],word:'bee',pic:'🐝'},
 c:{v:[['A50 75 25 25 -40 -320']],word:'car',pic:'🚗'},
 d:{v:[['A45 75 25 25 -25 -385','M70 0 L70 100'],['A45 75 25 25 -25 -385 L70 0 L70 100']],word:'duck',pic:'🦆'},
 e:{v:[['M22 75 L72 75 A47 75 25 25 0 -315']],word:'egg',pic:'🥚'},
 f:{v:[['A50 15 15 15 -30 -180 L35 100','~M20 50 L55 50']],word:'fish',pic:'🐟'},
 g:{v:[['A45 75 25 25 -25 -385','M70 50 L70 135 A55 135 15 15 0 160'],['A45 75 25 25 -25 -385 L70 50 L70 135 A55 135 15 15 0 160']],word:'goat',pic:'🐐'},
 h:{v:[['M25 0 L25 100 L25 72 A47.5 72 22.5 22.5 180 360 L70 100']],word:'hat',pic:'🎩'},
 i:{v:[['M50 50 L50 100','D50 28']],word:'igloo',pic:'🧊'},
 j:{v:[['M55 50 L55 135 A40 135 15 15 0 160','D55 28']],word:'juice',pic:'🧃'},
 k:{v:[['M25 0 L25 100','M65 50 L25 78 L65 100']],word:'kite',pic:'🪁'},
 l:{v:[['M50 0 L50 100']],word:'lion',pic:'🦁'},
 m:{v:[['M20 50 L20 100 L20 70 A35 70 15 15 180 360 L50 100 L50 70 A65 70 15 15 180 360 L80 100']],word:'moon',pic:'🌙'},
 n:{v:[['M25 50 L25 100 L25 72 A47.5 72 22.5 22.5 180 360 L70 100']],word:'nose',pic:'👃'},
 o:{v:[['A50 75 25 25 -60 -420']],word:'octopus',pic:'🐙'},
 p:{v:[['M25 50 L25 150 L25 75 A50 75 25 25 180 540']],word:'pig',pic:'🐷'},
 q:{v:[['A45 75 25 25 -25 -385','M70 50 L70 150'],['A45 75 25 25 -25 -385 L70 50 L70 150']],word:'queen',pic:'👸'},
 r:{v:[['M30 50 L30 100 L30 72 A52.5 72 22.5 22.5 180 305']],word:'rocket',pic:'🚀'},
 s:{v:[['A50 62.5 18 12.5 -30 -270 A50 87.5 18 12.5 -90 150']],word:'sun',pic:'☀️'},
 t:{v:[['M50 10 L50 100','~M30 50 L70 50']],word:'tent',pic:'⛺'},
 u:{v:[['M25 50 L25 77.5 A47.5 77.5 22.5 22.5 180 0 L70 50 L70 100']],word:'umbrella',pic:'☂️'},
 v:{v:[['M25 50 L50 100 L75 50']],word:'van',pic:'🚐'},
 w:{v:[['M10 50 L27.5 100 L45 50 L62.5 100 L80 50']],word:'watermelon',pic:'🍉'},
 x:{v:[['M25 50 L70 100','M70 50 L25 100'],['M70 50 L25 100','M25 50 L70 100']],word:'box',pic:'📦',end:true},
 y:{v:[['M25 50 L47.5 100','M70 50 L25 150']],word:'yo-yo',pic:'🪀'},
 z:{v:[['M25 50 L70 50 L25 100 L70 100']],word:'zebra',pic:'🦓'},

 A:{v:[['M50 0 L15 100','M50 0 L85 100','~M29 60 L71 60']],word:'apple',pic:'🍎'},
 B:{v:[['M25 0 L25 100','M25 0 L50 0 A50 25 23 25 -90 90 L25 50 L55 50 A55 75 25 25 -90 90 L25 100']],word:'bee',pic:'🐝'},
 C:{v:[['A55 50 40 50 -45 -315']],word:'car',pic:'🚗'},
 D:{v:[['M25 0 L25 100','M25 0 L45 0 A45 50 38 50 -90 90 L25 100']],word:'duck',pic:'🦆'},
 E:{v:[['M25 0 L25 100','~M25 0 L75 0','~M25 50 L65 50','~M25 100 L75 100'],['M25 0 L25 100 L75 100','~M25 0 L75 0','~M25 50 L65 50']],word:'egg',pic:'🥚'},
 F:{v:[['M25 0 L25 100','~M25 0 L75 0','~M25 50 L65 50']],word:'fish',pic:'🐟'},
 G:{v:[['A55 50 40 50 -45 -360 L70 50']],word:'goat',pic:'🐐'},
 H:{v:[['M20 0 L20 100','M80 0 L80 100','~M20 50 L80 50']],word:'hat',pic:'🎩'},
 I:{v:[['M50 0 L50 100','~M25 0 L75 0','~M25 100 L75 100']],word:'igloo',pic:'🧊'},
 J:{v:[['M65 0 L65 70 A40 70 25 30 0 160']],word:'juice',pic:'🧃'},
 K:{v:[['M25 0 L25 100','M75 0 L25 55 L75 100']],word:'kite',pic:'🪁'},
 L:{v:[['M25 0 L25 100 L75 100']],word:'lion',pic:'🦁'},
 M:{v:[['M15 0 L15 100','M15 0 L50 70 L85 0 L85 100']],word:'moon',pic:'🌙'},
 N:{v:[['M20 0 L20 100','M20 0 L80 100 L80 0']],word:'nose',pic:'👃'},
 O:{v:[['A50 50 40 50 -60 -420']],word:'octopus',pic:'🐙'},
 P:{v:[['M25 0 L25 100','M25 0 L50 0 A50 25 25 25 -90 90 L25 50']],word:'pig',pic:'🐷'},
 Q:{v:[['A50 50 40 50 -60 -420','M58 70 L88 105']],word:'queen',pic:'👸'},
 R:{v:[['M25 0 L25 100','M25 0 L50 0 A50 25 25 25 -90 90 L25 50 L45 50 L80 100']],word:'rocket',pic:'🚀'},
 S:{v:[['A50 25 28 25 -30 -270 A50 75 28 25 -90 150']],word:'sun',pic:'☀️'},
 T:{v:[['M50 0 L50 100','~M20 0 L80 0'],['~M20 0 L80 0','M50 0 L50 100']],word:'tent',pic:'⛺'},
 U:{v:[['M20 0 L20 60 A50 60 30 40 180 0 L80 0']],word:'umbrella',pic:'☂️'},
 V:{v:[['M15 0 L50 100 L85 0']],word:'van',pic:'🚐'},
 W:{v:[['M5 0 L27.5 100 L50 0 L72.5 100 L95 0']],word:'watermelon',pic:'🍉'},
 X:{v:[['M20 0 L80 100','M80 0 L20 100'],['M80 0 L20 100','M20 0 L80 100']],word:'box',pic:'📦',end:true},
 Y:{v:[['M20 0 L50 50','M80 0 L50 50 L50 100']],word:'yo-yo',pic:'🪀'},
 Z:{v:[['M20 0 L80 0 L20 100 L80 100']],word:'zebra',pic:'🦓'},

 0:{v:[['A50 50 30 50 -90 -450']],word:'zero'},
 1:{v:[['M50 0 L50 100']],word:'one'},
 2:{v:[['A50 28 26 28 200 380 L22 100 L80 100']],word:'two'},
 3:{v:[['A48 25 25 25 210 450 A48 75 27 25 -90 150']],word:'three'},
 4:{v:[['M30 0 L30 60 L80 60','M65 0 L65 100']],word:'four'},
 5:{v:[['M28 0 L28 50 A48 70 27 30 224 500','~M28 0 L75 0']],word:'five'},
 6:{v:[['A62 52 34 50 -60 -180 L28 74 A54 74 26 26 180 -180']],word:'six'},
 7:{v:[['M20 0 L80 0 L40 100']],word:'seven'},
 8:{v:[['A50 25 22 25 -30 -270 A50 75 26 25 -90 270 A50 25 22 25 90 -30']],word:'eight'},
 9:{v:[['A45 28 25 28 -10 -370 L70 100']],word:'nine'}
};
const NAME={a:'ay',b:'bee',c:'see',d:'dee',e:'ee',f:'eff',g:'jee',h:'aitch',i:'eye',j:'jay',k:'kay',l:'el',m:'em',n:'en',o:'oh',p:'pee',
  q:'cue',r:'ar',s:'ess',t:'tee',u:'you',v:'vee',w:'double you',x:'ex',y:'why',z:'zed'};

const LEVELS=[
 {n:1,name:'Straight lines',sub:'l i t',chars:'lit'},
 {n:2,name:'Round like c',sub:'c o a d g q',chars:'coadgq'},
 {n:3,name:'Down, up and over',sub:'r n m h b p',chars:'rnmhbp'},
 {n:4,name:'Curves and hooks',sub:'u j f e s',chars:'ujfes'},
 {n:5,name:'Slanted lines',sub:'v w x y k z',chars:'vwxykz'},
 {n:6,name:'Capitals: straight',sub:'L I T E F H',chars:'LITEFH'},
 {n:7,name:'Capitals: curves',sub:'C O Q G D P B R U J S',chars:'COQGDPBRUJS'},
 {n:8,name:'Capitals: slants',sub:'V W X Y K Z A M N',chars:'VWXYKZAMN'},
 {n:9,name:'Numbers',sub:'0 1 2 3 4 5 6 7 8 9',chars:'0123456789'},
 {n:10,name:'Review',sub:'Every letter and number',chars:'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',review:true}];
LEVELS.forEach(l=>l.list=[...l.chars]);
const ALL=LEVELS[9].list;
const levelOf=ch=>(LEVELS.find(l=>!l.review&&l.list.includes(ch))||LEVELS[9]).n;

/* ---------- Turning a stroke into points ---------- */
function parse(src){const cross=src[0]==='~',t=(cross?src.slice(1):src).trim().split(/\s+/),segs=[];let i=0;
  while(i<t.length){const c=t[i][0],nums=[];let rest=t[i].slice(1);if(rest)nums.push(+rest);i++;
    const need={M:2,L:2,D:2,A:6}[c];while(nums.length<need)nums.push(+t[i++]);segs.push([c,...nums])}
  return{segs,cross}}
const deg=Math.PI/180;
function sampleStroke(src){const {segs,cross}=parse(src);const raw=[];let dot=null;
  for(const s of segs){
    if(s[0]==='M')raw.push([s[1],s[2]]);
    else if(s[0]==='D'){dot=[s[1],s[2]];raw.push(dot)}
    else if(s[0]==='L'){const a=raw[raw.length-1],b=[s[1],s[2]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/0.5));
      for(let k=1;k<=n;k++)raw.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
    else if(s[0]==='A'){const [,cx,cy,rx,ry,a0,a1]=s,n=Math.max(2,Math.ceil(Math.abs(a1-a0)*Math.max(rx,ry)*deg/0.5));
      for(let k=raw.length?1:0;k<=n;k++){const a=(a0+(a1-a0)*k/n)*deg;raw.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}}}
  const pts=dot?[dot]:resample(raw,STEP);
  return{src,segs,cross,dot:!!dot,pts,len:dot?0:(pts.length-1)*STEP}}
/* Points evenly spaced along a path (the last point is always kept). */
function resample(raw,step){if(!raw.length)return[];const out=[raw[0].slice()];let carry=0;
  for(let i=1;i<raw.length;i++){let [ax,ay]=raw[i-1];const [bx,by]=raw[i];let d=Math.hypot(bx-ax,by-ay);
    while(carry+d>=step){const t=(step-carry)/d;ax+=(bx-ax)*t;ay+=(by-ay)*t;out.push([ax,ay]);d=Math.hypot(bx-ax,by-ay);carry=0}
    carry+=d}
  const last=raw[raw.length-1],o=out[out.length-1];if(Math.hypot(last[0]-o[0],last[1]-o[1])>step*0.3)out.push(last.slice());
  return out}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const plen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=dist(p[i-1],p[i]);return s};

/* ---------- Spoken and written help ---------- */
function where(p,g){const y=p[1],x=p[0];
  const v=y<14?'at the top':y<40?(g.low?'just above the middle line':'near the top'):y<56?'at the middle line':y<88?'just below the middle line':y<112?'at the bottom line':'below the bottom line';
  const h=x<g.cx-12?' on the left':x>g.cx+12?' on the right':'';return v+h}
function dirOf(dx,dy){if(Math.abs(dy)>6*Math.abs(dx))return dy>0?'down':'up';if(Math.abs(dx)>3*Math.abs(dy))return'across';return (dy>0?'slant down':'slant up')+(dx<0?' to the left':' to the right')}
/* A bar "crosses" when another stroke passes through its middle (t, f), not just touches its ends (E, A, H). */
function crosses(st,g){const P=st.pts,n=P.length;return g.variants[0].some(o=>o!==st&&o.pts.some((q,j)=>j>3&&j<o.pts.length-4&&P.some((p,i)=>i>3&&i<n-4&&dist(p,q)<2.5)))}
function talk(st,g){if(st.dot)return'Add the dot.';if(st.cross&&crosses(st,g))return'Cross it.';const ws=[];let pos=null;
  for(const s of st.segs){let w=null;
    if(s[0]==='M'){pos=[s[1],s[2]];continue}
    if(s[0]==='L'){w=dirOf(s[1]-pos[0],s[2]-pos[1]);pos=[s[1],s[2]]}
    else{w=s[6]<s[5]?'round to the left':'round to the right';const a=s[6]*deg;pos=[s[1]+s[3]*Math.cos(a),s[2]+s[4]*Math.sin(a)]}
    const prev=ws[ws.length-1];if(prev===w||(w==='up'&&prev==='back up'))continue;if(w==='up'&&prev==='down')w='back up';ws.push(w)}
  const go=ws.join(', then ');
  return`Start ${where(st.pts[0],g)}. Go ${go}.`}

/* ---------- Glyphs ---------- */
const cache={};
function glyph(ch){if(cache[ch])return cache[ch];const d=L[ch];if(!d)return null;
  const kind=/[a-z]/.test(ch)?'small':/[A-Z]/.test(ch)?'capital':'number';
  const variants=d.v.map(v=>v.map(sampleStroke));
  const all=variants.flat().flatMap(s=>s.pts),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const g={ch,kind,word:d.word,pic:d.pic||'',variants,end:!!d.end,cx:(Math.min(...xs)+Math.max(...xs))/2,
    low:kind==='small'&&Math.min(...ys)>=40,desc:Math.max(...ys)>110,box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
  g.say=kind==='number'?g.word:(kind==='capital'?'capital ':'small ')+NAME[ch.toLowerCase()];
  g.label=kind==='number'?`the number ${ch}`:`${kind==='capital'?'capital':'small'} ${ch}`;
  g.example=kind==='number'?`${ch}, ${d.word}`:`${ch} as in ${d.word}`;
  g.exampleSay=kind==='number'?d.word:`${NAME[ch.toLowerCase()]}, as in ${d.word}`;
  variants.forEach(v=>v.forEach(s=>{s.talk=talk(s,g)}));
  return cache[ch]=g}

/* ---------- The checker ---------- */
/* Tolerances in grid units (letter height 100, so they're the same on a phone and a big screen). */
const TOL={rookie:{start:15,path:13,on:.80,cov:.85,gap:12},pro:{start:11,path:9,on:.85,cov:.90,gap:8}};
const AHEAD=16,BACK=3,SLACK=4; /* samples: how far ahead a pen point may match; backwards wobble allowed */

/* Match a pen line to one stroke. Returns how it went:
   start: began at the start dot; on: share of pen points near the path; cov: share of the stroke passed;
   back: share of pen points that went backwards along the stroke; reach: index of the furthest point reached. */
function match(st,pen,T){const G=st.pts,n=G.length;
  if(st.dot){const near=dist(pen[0],G[0])<=T.start*1.2,small=plen(pen)<=25&&pen.every(p=>dist(p,G[0])<=T.start*1.6);
    return{start:near,on:small?1:0,cov:near&&small?1:0,back:0,reach:0,pass:near&&small}}
  const P=resample(pen,STEP);const start=dist(P[0],G[0])<=T.start;
  /* Each pen point is matched to a nearby point of the stroke, looking only a little behind and ahead of how far
     the pen has got. Where the stroke goes back over itself (n, h, b) or turns sharply (v, w, N), the point whose
     direction matches the pen's direction wins, so going down and back up is followed correctly. */
  const tan=G.map((p,j)=>{const a=G[Math.max(0,j-1)],b=G[Math.min(n-1,j+1)],l=dist(a,b)||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]});
  let cur=0,peak=0,on=0,back=0,last=0;
  P.forEach((p,i)=>{const q=P[Math.max(0,i-3)],ml=dist(p,q),mv=ml>1?[(p[0]-q[0])/ml,(p[1]-q[1])/ml]:null;
    let best=-1,bs=1e9;const lo=Math.max(0,cur-BACK),hi=Math.min(n-1,peak+AHEAD);
    for(let j=lo;j<=hi;j++){const d=dist(p,G[j]);if(d>T.path)continue;const sc=d-(mv?3*(mv[0]*tan[j][0]+mv[1]*tan[j][1]):0);if(sc<bs){bs=sc;best=j}}
    if(best<0)return;on++;if(best<peak-SLACK)back++;cur=best;if(best>peak){peak=best;last=i}});
  /* how far the pen kept going after its last step forward along the stroke (closing a c into an o, say) */
  const tail=plen(P.slice(last));
  /* "all the way": most of the stroke, and the bit left over is no longer than a short gap (short strokes) */
  const left=(n-1-peak)*STEP,r={start,on:on/P.length,cov:n>1?peak/(n-1):1,back:back/P.length,reach:peak,left,tail};
  r.full=r.cov>=T.cov||left<=T.gap;r.extra=tail>T.gap*1.5;
  r.pass=r.start&&r.on>=T.on&&r.full&&r.back<=.2&&!r.extra;return r}
const reversed=st=>Object.assign({},st,{pts:st.pts.slice().reverse()});
function check(st,pen,T){const r=match(st,pen,T);if(r.pass||!st.cross||st.dot)return r;
  const b=match(reversed(st),pen,T);return b.pass?b:r}

/* One letter being traced. Strokes are given one at a time with attempt(pen); it works out which accepted
   way (variant) the child is writing, and lets Rookies lift their finger part-way and carry on. */
function Tracer(g,band){const T=TOL[band]||TOL.rookie;
  const t={g,T,band,k:0,live:g.variants.map((_,i)=>i),done:false,partial:null,fails:0,strokeFails:0,
    get variant(){return g.variants[t.live[0]]},
    get stroke(){return t.variant[t.k]},
    attempt(pen){if(t.done||!pen.length)return{pass:false,reason:'done'};
      let used=pen;
      if(t.partial){if(dist(pen[0],t.partial[t.partial.length-1])<=T.start)used=t.partial.concat(pen);t.partial=null}
      const res=t.live.map(i=>({i,r:check(g.variants[i][t.k],used,T)}));
      const ok=res.filter(x=>x.r.pass);
      if(ok.length){t.live=ok.map(x=>x.i);t.k++;t.strokeFails=0;
        const fin=t.live.find(i=>g.variants[i].length===t.k);
        if(fin!=null){t.live=[fin];t.done=true}
        else t.live=t.live.filter(i=>g.variants[i].length>t.k);
        return{pass:true,done:t.done,reach:1}}
      const main=res[0].r,st=g.variants[res[0].i][t.k];
      /* Rookies: on the path and going the right way, but not finished yet: keep it and carry on from there. */
      if(t.band==='rookie'&&!st.dot&&main.start&&main.on>=T.on&&main.back<=.2&&!main.full&&!main.extra&&plen(used)>=4){
        t.partial=used;return{pass:false,partial:true,reach:main.cov,stop:used[used.length-1]}}
      t.fails++;t.strokeFails++;
      return{pass:false,reason:reason(st,used,main),reach:0}},
    /* start this stroke again (drops a half-done Rookie stroke) */
    reset(){t.partial=null}};
  function reason(st,pen,r){
    if(!st.dot&&!st.cross&&check(reversed(st),pen,T).pass)return'backwards';
    const later=t.live.flatMap(i=>g.variants[i].slice(t.k+1));
    if(!r.start&&later.some(s=>dist(pen[0],s.pts[0])<=T.start&&dist(s.pts[0],st.pts[0])>T.start))return'order';
    if(!r.start&&!st.dot&&dist(pen[0],st.pts[st.pts.length-1])<=T.start)return'backwards';
    if(!r.start)return'start';if(r.on<T.on)return'off';if(r.back>.2)return'backwards';if(r.extra)return'extra';return'short'}
  return t}

/* What to say after a wrong stroke. */
const WHY={start:'Start at the green dot.',backwards:'Go the other way. Follow the arrows.',order:'Not that one yet. Start at the green dot.',
  off:'Stay on the path.',extra:'Stop at the end of the path.',short:'Keep going, all the way to the end.'};

/* ---------- Picking letters (missed ones come up more often) ---------- */
function pickChar(list,miss,last){const pool=[];list.forEach(c=>{if(c===last&&list.length>1)return;const m=miss['write.trace.'+c]||0;for(let i=0;i<1+Math.min(m,3)*2;i++)pool.push(c)});
  return pool[Math.floor(Math.random()*pool.length)]}

/* For "Where do you start?": the right start dot plus two wrong dots (other ends and starts on the letter). */
function startQuestion(g,shuffle){const v=g.variants[0],s0=v[0],right=s0.pts[0],cand=[];
  const add=p=>{if(cand.every(c=>dist(c,p)>22)&&dist(p,right)>22)cand.push(p)};
  add(s0.pts[s0.pts.length-1]);v.slice(1).forEach(s=>{add(s.pts[0]);add(s.pts[s.pts.length-1])});
  const mid=s0.pts[Math.floor(s0.pts.length/2)];add(mid);
  /* every other accepted first stroke must not be a wrong choice */
  const firsts=g.variants.map(x=>x[0].pts[0]);const wrong=cand.filter(p=>firsts.every(f=>dist(f,p)>22)).slice(0,2);
  const dots=[{p:right,ok:true},...wrong.map(p=>({p,ok:false}))];return shuffle?shuffle(dots):dots}

const W={STEP,LETTERS:L,NAME,LEVELS,ALL,levelOf,glyph,sampleStroke,resample,match,check,Tracer,TOL,WHY,pickChar,startQuestion,dist,plen,where};
if(typeof module!=='undefined'&&module.exports)module.exports=W;
root.Writing=W;
})(typeof window!=='undefined'?window:globalThis);

/* ===================== 🧩 Sentence Builder (plan §4) =====================
   Put word tiles in order to make the sentence that matches the picture. The first word comes as a capital tile
   ("The"), the other words are lowercase (I and names keep their capital), and the end mark is picked from . and ?.
   Each sentence is written out in full: s = the one right order, pic/see = the picture and what it shows (aria-label),
   x = one extra tile Pros also get (it must not fit anywhere). tests/sentencekeys.js reads every sentence with a small
   grammar and fails any sentence whose tiles (with or without the extra tile, with either end mark) make a second
   sensible sentence. Words come from the short-vowel list and the Dolch pre-primer and primer lists (plus Sam and Pam).
   Skill IDs: write.sentence.<level>. */
(function(W){
const S=[
 {n:1,name:'Who and what they do',sub:'The cat naps.',
  rule:'A sentence tells who and what they do. It starts with a capital letter and ends with a period.',
  learn:['The:n cat:n naps:v .','The:n dog:n digs:v .'],
  list:[
   {s:'The cat naps.',pic:'🐈💤',see:'a cat asleep',x:'red'},
   {s:'The dog digs.',pic:'🐕🕳️',see:'a dog digging a hole',x:'is'},
   {s:'The pig sits.',pic:'🐖🪑',see:'a pig on a chair',x:'on'},
   {s:'The bug hops.',pic:'🦗',see:'a bug jumping',x:'big'},
   {s:'The hen pecks.',pic:'🐔🌾',see:'a hen pecking at grain',x:'can'},
   {s:'The sun sets.',pic:'🌇',see:'the sun going down',x:'up'},
   {s:'The fox runs.',pic:'🦊💨',see:'a fox running',x:'in'},
   {s:'The duck swims.',pic:'🦆💧',see:'a duck on the water',x:'wet'},
   {s:'The dog yaps.',pic:'🐕💬',see:'a dog barking',x:'and'},
   {s:'The frog hops.',pic:'🐸',see:'a frog jumping',x:'little'}]},
 {n:2,name:'is and can',sub:'The dog can run.',
  rule:'"can" tells what someone is able to do. "is" tells what someone is like.',
  learn:['The:n dog:n can:v run:v .','The:n sun:n is:v hot:d .'],
  list:[
   {s:'The dog can run.',pic:'🐕💨',see:'a dog running',x:'naps'},
   {s:'The pig can dig.',pic:'🐖🕳️',see:'a pig digging',x:'is'},
   {s:'The cat is wet.',pic:'🐈💧',see:'a cat in the rain',x:'can'},
   {s:'The sun is hot.',pic:'☀️🔥',see:'a hot sun',x:'run'},
   {s:'The bug can hop.',pic:'🦗',see:'a bug jumping',x:'sits'},
   {s:'The bus can go.',pic:'🚌💨',see:'a bus driving',x:'on'},
   {s:'The fox is sad.',pic:'🦊😢',see:'a sad fox',x:'run'},
   {s:'The duck can swim.',pic:'🦆💧',see:'a duck swimming',x:'wet'},
   {s:'The cup is hot.',pic:'☕',see:'a hot cup',x:'dig'},
   {s:'The hen can peck.',pic:'🐔🌾',see:'a hen pecking',x:'big'}]},
 {n:3,name:'Describing words',sub:'The big dog can run.',
  rule:'A describing word tells what something is like. It goes just before the naming word: the big dog.',
  learn:['The:n big:d dog:n can:v run:v .','The:n little:d cat:n naps:v .'],
  list:[
   {s:'The big dog can run.',pic:'🐕💨',see:'a big dog running',x:'is'},
   {s:'The little cat naps.',pic:'🐈💤',see:'a little cat asleep',x:'can'},
   {s:'The red hen can dig.',pic:'🐔',see:'a red hen scratching the ground',x:'is'},
   {s:'The big sun is up.',pic:'☀️',see:'a big sun in the sky',x:'can'},
   {s:'The little bug can hop.',pic:'🦗',see:'a little bug jumping',x:'is'},
   {s:'The red bus can go.',pic:'🚌💨',see:'a red bus driving',x:'is'},
   {s:'The sad fox sits.',pic:'🦊😢',see:'a sad fox sitting',x:'can'},
   {s:'The little duck swims.',pic:'🦆💧',see:'a little duck on the water',x:'can'},
   {s:'I see a red bus.',pic:'👀🚌',see:'a child looking at a red bus',x:'is'},
   {s:'The big pig naps.',pic:'🐖💤',see:'a big pig asleep',x:'can'}]},
 {n:4,name:'Where words',sub:'The cat is on the bed.',
  rule:'Where words (in, on, up) tell where something is: on the bed, in the cup.',
  learn:['The:n cat:n is:v on:w the:w bed:w .','The:n bug:n is:v in:w the:w cup:w .'],
  list:[
   {s:'The cat is on the bed.',pic:'🐈🛏️',see:'a cat lying on a bed',x:'can'},
   {s:'The bug is in the cup.',pic:'🐞☕',see:'a bug inside a cup',x:'big'},
   {s:'The pig naps in the mud.',pic:'🐖💤🟫',see:'a pig asleep in mud',x:'can'},
   {s:'The fox is in the den.',pic:'🦊🕳️',see:'a fox in its den',x:'can'},
   {s:'The hat is on the bed.',pic:'🎩🛏️',see:'a hat lying on a bed',x:'can'},
   {s:'The duck is in the tub.',pic:'🦆🛁',see:'a duck in a bathtub',x:'can'},
   {s:'The sun is up.',pic:'🌅',see:'the sun rising',x:'can'},
   {s:'The bug sits on the bed.',pic:'🐞🛏️',see:'a bug on a bed',x:'can'},
   {s:'The dog digs in the mud.',pic:'🐕🟫',see:'a dog digging in mud',x:'can'},
   {s:'I sit on the bed.',pic:'🧒🛏️',see:'a child sitting on a bed',x:'can'}]},
 {n:5,name:'Asking sentences',sub:'Can the dog swim?',
  rule:'An asking sentence often starts with Can or Is. It ends with a question mark.',
  learn:['Can:q the:n dog:n swim:v ?','Is:q the:n cat:n wet:d ?'],
  list:[
   {s:'Can the dog swim?',pic:'🐕💧❓',see:'a dog by the water',x:'is'},
   {s:'Is the cat wet?',pic:'🐈💧❓',see:'a cat in the rain',x:'can'},
   {s:'Can the pig dig?',pic:'🐖🕳️❓',see:'a pig by a hole',x:'on'},
   {s:'Is the sun hot?',pic:'☀️❓',see:'the sun',x:'can'},
   {s:'Is the bug in the cup?',pic:'🐞☕❓',see:'a bug by a cup',x:'can'},
   {s:'Can a fox run?',pic:'🦊❓',see:'a fox',x:'is'},
   {s:'Is the cat on the bed?',pic:'🐈🛏️❓',see:'a cat and a bed',x:'can'},
   {s:'Can you see the bus?',pic:'👀🚌❓',see:'a child looking for a bus',x:'is'},
   {s:'Is the hen red?',pic:'🐔❓',see:'a hen',x:'can'},
   {s:'Is it hot?',pic:'🌡️❓',see:'a thermometer',x:'can'}]},
 {n:6,name:'Joining with and, but',sub:'I sit and the cat naps.',pro:true,
  rule:'"and" or "but" can join two sentences into one. Each part still tells who and what they do.',
  learn:['I:n sit:v and:j the:n cat:n naps:v .','I:n run:v but:j the:n pig:n naps:v .'],
  list:[
   {s:'I sit and the cat naps.',pic:'🧒🪑🐈💤',see:'a child sitting next to a sleeping cat',x:'is'},
   {s:'I run but the pig naps.',pic:'🏃🐖💤',see:'a child running past a sleeping pig',x:'can'},
   {s:'I swim and the dog digs.',pic:'🏊🐕🕳️',see:'a child swimming while a dog digs',x:'is'},
   {s:'Sam digs and the dog yaps.',pic:'🧒🕳️🐕💬',see:'Sam digging while a dog barks',x:'is'},
   {s:'Pam naps but the sun is up.',pic:'👧💤☀️',see:'Pam asleep while the sun is up',x:'can'},
   {s:'We play and the dog digs.',pic:'🧒🧒🐕🕳️',see:'children playing while a dog digs',x:'is'},
   {s:'Sam sings and the hen pecks.',pic:'🧒🎵🐔',see:'Sam singing while a hen pecks',x:'can'},
   {s:'The sun sets and we go.',pic:'🌇🧒🧒',see:'children going home at sunset',x:'is'},
   {s:'I hop but the bug sits.',pic:'🧒🐞',see:'a child hopping by a still bug',x:'can'},
   {s:'Pam sings and the fox runs.',pic:'👧🎵🦊💨',see:'Pam singing while a fox runs',x:'is'}]},
 {n:7,name:'Fix it and fill it',sub:'Swap two words back. Find the missing word.',pro:true,
  rule:'Read the sentence to yourself. If two words are in the wrong places, swap them. If a word is missing, find the one that fits.',
  learn:['The:n dog:n can:v run:v .','Can:q the:n pig:n dig:v ?'],
  /* fix questions: a sentence from levels 2 to 6 with two tiles swapped (the check script proves every swap is wrong).
     miss questions: one word left out; exactly one of the four choices fits. */
  missing:[
   {s:'The cat is _ the bed.',a:'on',w:['big','can','run'],pic:'🐈🛏️',see:'a cat lying on a bed'},
   {s:'The dog _ run.',a:'can',w:['is','red','the'],pic:'🐕💨',see:'a dog running'},
   {s:'_ the pig dig?',a:'Can',w:['Is','The','Sam'],pic:'🐖🕳️❓',see:'a pig by a hole'},
   {s:'The sun is _.',a:'hot',w:['and','the','can'],pic:'☀️🔥',see:'a hot sun'},
   {s:'I sit _ the cat naps.',a:'and',w:['is','the','can'],pic:'🧒🪑🐈💤',see:'a child sitting next to a sleeping cat'},
   {s:'The bug is in the _.',a:'cup',w:['run','is','red'],pic:'🐞☕',see:'a bug inside a cup'},
   {s:'Is the cat _ the bed?',a:'on',w:['can','hot','sad'],pic:'🐈🛏️❓',see:'a cat and a bed'},
   {s:'The _ hen can dig.',a:'red',w:['is','run','on'],pic:'🐔',see:'a red hen scratching the ground'},
   {s:'We _ and the dog digs.',a:'play',w:['naps','is','the'],pic:'🧒🧒🐕🕳️',see:'children playing while a dog digs'},
   {s:'Can you _ the bus?',a:'see',w:['is','on','sad'],pic:'👀🚌❓',see:'a child looking for a bus'}]}];
S[6].list=S.slice(1,6).flatMap(L=>L.list);   /* fix questions use levels 2 to 6 */

/* "The cat naps." → ['The','cat','naps','.'] */
const tok=s=>s.replace(/\s*([.?!])$/,' $1').split(' ');
const words=s=>{const t=tok(s);return t.slice(0,-1)};
const markOf=s=>tok(s).slice(-1)[0];
const isCap=w=>/^[A-Z]/.test(w);
/* A learn example 'The:n cat:n naps:v .' → [{w:'The',r:'n'},…] */
const parts=e=>e.split(' ').map(x=>{const[w,r]=x.split(':');return{w,r:r||'m'}});
const ROLE={n:'who',v:'doing',d:'describing',w:'where',q:'asking',j:'joining',m:'end mark'};

/* The tiles for a sentence: its words, shuffled so the order never matches the answer (plus the extra tile for Pros). */
function tiles(it,band,shuffle){const ws=words(it.s),t=ws.concat(band==='pro'&&it.x?[it.x]:[]);
  for(let i=0;i<30;i++){shuffle(t);if(t.slice(0,ws.length).join(' ')!==ws.join(' '))break}return t}

/* Check a built sentence. built = the words in the slots, mark = the end mark picked.
   reason: capital (first word has no capital) / extra (the extra tile is used) / order / mark. keep = slots already right. */
function checkBuild(it,built,mark){const ws=words(it.s),m=markOf(it.s);
  const keep=ws.map((w,i)=>built[i]===w);const wordsOk=keep.every(Boolean);
  if(wordsOk&&mark===m)return{ok:true,keep};
  let reason=wordsOk?'mark':!isCap(built[0]||'')?'capital':it.x&&built.includes(it.x)&&!ws.includes(it.x)?'extra':'order';
  return{ok:false,reason,keep}}
const SWHY={capital:'A sentence starts with a capital letter.',extra:'One word does not belong in this sentence.',
  order:'Read it out loud. Does it sound right?',
  mark:{'.':'A telling sentence ends with a period.','?':'An asking sentence ends with a question mark.'}};

/* A fix question: the sentence with two different tiles swapped. */
function makeFix(it,rnd){const ws=words(it.s);let i,j,t=0;do{i=rnd(0,ws.length-1);j=rnd(0,ws.length-1);t++}while((i===j||ws[i].toLowerCase()===ws[j].toLowerCase())&&t<50);   /* never The↔the */
  const out=ws.slice();[out[i],out[j]]=[out[j],out[i]];return out}
/* A missing-word question: the sentence split at the gap, and the four choices. */
function makeMissing(m,shuffle){const t=tok(m.s.replace('_','\u0000')),gap=t.indexOf('\u0000');
  return{before:t.slice(0,gap),after:t.slice(gap+1),choices:shuffle([m.a,...m.w]),a:m.a}}
const fill=(m,w)=>m.s.replace('_',w);

/* Pick a sentence not used yet this round (all used: start over, avoiding the last one). */
function pickSentence(list,used,last){let pool=list.filter(it=>!used.includes(it.s));if(!pool.length){used.length=0;pool=list.filter(it=>it.s!==last)}
  const it=pool[Math.floor(Math.random()*pool.length)];used.push(it.s);return it}

W.SENTENCE={LEVELS:S,tok,words,markOf,isCap,parts,ROLE,tiles,checkBuild,SWHY,makeFix,makeMissing,fill,pickSentence,
  levelOf:n=>S.find(L=>L.n===n)};
})(typeof window!=='undefined'?window.Writing:module.exports);

/* ===================== 🔧 Punctuation Fix-It (plan §5) =====================
   A sentence has one thing wrong. The child taps the word where it's wrong, then picks the fix from the choices.
   Each item is written out twice: b = the sentence with the mistake, s = the sentence put right. They differ in one
   word (two words' worth for quotation marks, which go round the talking). tests/fixitkeys.js reads every item with
   the shared grammar (tests/grammar.js) and fails any item with more than one right fix: it tries every change of
   capitals, end marks, commas, apostrophes and quotation marks on every word, and only s may come out right.
   Levels 1–4 are for Rookies, 5–8 for Pros. No sentence where "." and "!" could both be right; no names that are
   also ordinary words. Skill IDs: write.punct.<id>. */
(function(W){
const F=[
 {n:1,id:'period',kind:'end',name:'Period at the end',sub:'The cat naps.',
  rule:'A telling sentence ends with a period.',
  learn:[{b:'The cat naps',s:'The cat naps.'},{b:'I see a red bus',s:'I see a red bus.'}],
  list:[
   {b:'The cat naps',s:'The cat naps.'},
   {b:'The dog can run',s:'The dog can run.'},
   {b:'I see a red bus',s:'I see a red bus.'},
   {b:'We play',s:'We play.'},
   {b:'The pig sits in the mud',s:'The pig sits in the mud.'},
   {b:'Sam can hop',s:'Sam can hop.'},
   {b:'The duck swims',s:'The duck swims.'},
   {b:'Pam is little',s:'Pam is little.'},
   {b:'The bug is on the bed',s:'The bug is on the bed.'},
   {b:'The hen pecks',s:'The hen pecks.'}]},
 {n:2,id:'capital',kind:'cap',name:'Capital at the start, and for I',sub:'The dog digs. Sam and I play.',
  rule:'A sentence starts with a capital letter. The word I is always a capital letter.',
  learn:[{b:'the dog digs.',s:'The dog digs.'},{b:'Sam and i play.',s:'Sam and I play.'}],
  list:[
   {b:'the dog digs.',s:'The dog digs.'},
   {b:'i can run.',s:'I can run.'},
   {b:'Sam and i play.',s:'Sam and I play.'},
   {b:'can the cat swim?',s:'Can the cat swim?'},
   {b:'my cat naps.',s:'My cat naps.'},
   {b:'we go up.',s:'We go up.'},
   {b:'The bug and i sit.',s:'The bug and I sit.'},
   {b:'i see a big pig.',s:'I see a big pig.'},
   {b:'a fox runs.',s:'A fox runs.'},
   {b:'Pam and i sing.',s:'Pam and I sing.'}]},
 {n:3,id:'question',kind:'end',name:'Question mark',sub:'Can the dog swim?',
  rule:'An asking sentence ends with a question mark. It often starts with Can or Is.',
  learn:[{b:'Can the dog swim.',s:'Can the dog swim?'},{b:'Is the cat wet.',s:'Is the cat wet?'}],
  list:[
   {b:'Can the dog swim.',s:'Can the dog swim?'},
   {b:'Is the cat wet.',s:'Is the cat wet?'},
   {b:'Can you see the bus.',s:'Can you see the bus?'},
   {b:'Is it red.',s:'Is it red?'},
   {b:'Can Sam hop.',s:'Can Sam hop?'},
   {b:'Is the bug in the cup.',s:'Is the bug in the cup?'},
   {b:'Can we play.',s:'Can we play?'},
   {b:'Is the hen on the bed.',s:'Is the hen on the bed?'},
   {b:'Can I go.',s:'Can I go?'},
   {b:'Is Pam here.',s:'Is Pam here?'}]},
 {n:4,id:'exclaim',kind:'end',name:'Exclamation mark',sub:'Look out!',
  rule:'A shout or a big surprise ends with an exclamation mark: Look out! Wow!',
  learn:[{b:'Look out.',s:'Look out!'},{b:'Wow, a big fox.',s:'Wow, a big fox!'}],
  list:[
   {b:'Look out.',s:'Look out!'},
   {b:'Look out, Sam.',s:'Look out, Sam!'},
   {b:'Help.',s:'Help!'},
   {b:'Ouch.',s:'Ouch!'},
   {b:'Wow, a big fox.',s:'Wow, a big fox!'},
   {b:'Oh no, the cup.',s:'Oh no, the cup!'},
   {b:'Hooray.',s:'Hooray!'},
   {b:'Help, Sam.',s:'Help, Sam!'},
   {b:'Oh no, the bus.',s:'Oh no, the bus!'},
   {b:'Ouch, my leg.',s:'Ouch, my leg!'}]},
 {n:5,id:'names',kind:'cap',name:'Names of people and places',sub:'I see Sam. We go to Ontario.',pro:true,
  rule:'Names of people and places start with a capital letter, even in the middle of a sentence.',
  learn:[{b:'I see sam.',s:'I see Sam.'},{b:'We go to ontario.',s:'We go to Ontario.'}],
  list:[
   {b:'I see sam.',s:'I see Sam.'},
   {b:'We go to ontario.',s:'We go to Ontario.'},
   {b:'The cat and meg nap.',s:'The cat and Meg nap.'},
   {b:'Pam is in manitoba.',s:'Pam is in Manitoba.'},
   {b:'I like ben.',s:'I like Ben.'},
   {b:'Can kim swim?',s:'Can Kim swim?'},
   {b:'The bus can go to regina.',s:'The bus can go to Regina.'},
   {b:'Sam and jen sing.',s:'Sam and Jen sing.'},
   {b:'We see pam in Spain.',s:'We see Pam in Spain.'},
   {b:'Is ben in Rome?',s:'Is Ben in Rome?'}]},
 {n:6,id:'comma',kind:'comma',name:'Commas in a list',sub:'I see a cat, a dog and a pig.',pro:true,
  rule:'In a list of three things, put a comma after the first one. The word "and" joins the last two. A comma before "and" is fine too, but here the missing comma is always the first one.',
  learn:[{b:'I see a cat a dog and a pig.',s:'I see a cat, a dog and a pig.'},{b:'Sam Pam and I play.',s:'Sam, Pam and I play.'}],
  list:[
   {b:'I see a cat a dog and a pig.',s:'I see a cat, a dog and a pig.'},
   {b:'We see a hat a cup and a box.',s:'We see a hat, a cup and a box.'},
   {b:'Sam Pam and I play.',s:'Sam, Pam and I play.'},
   {b:'The hen the duck and the pig nap.',s:'The hen, the duck and the pig nap.'},
   {b:'I see a bus a van and a cup.',s:'I see a bus, a van and a cup.'},
   {b:'The cat the dog and the fox run.',s:'The cat, the dog and the fox run.'},
   {b:'Ben Meg and Kim swim.',s:'Ben, Meg and Kim swim.'},
   {b:'We see a red hen a big pig and a little duck.',s:'We see a red hen, a big pig and a little duck.'},
   {b:'I see a hen a frog and a bug.',s:'I see a hen, a frog and a bug.'},
   {b:'Can Sam Pam and Ben go?',s:'Can Sam, Pam and Ben go?'}]},
 {n:7,id:'apostrophe',kind:'apos',name:'Apostrophes in short forms',sub:"can't, it's, I'm",pro:true,
  rule:"A short form joins two words, like cannot becomes can't. The apostrophe goes where letters were left out.",
  learn:[{b:'I cant run.',s:"I can't run."},{b:'Im on the bed.',s:"I'm on the bed."}],
  list:[
   {b:'I cant run.',s:"I can't run."},
   {b:'The cat cant swim.',s:"The cat can't swim."},
   {b:'Its a big dog.',s:"It's a big dog."},
   {b:'Im on the bed.',s:"I'm on the bed."},
   {b:'I dont like jam.',s:"I don't like jam."},
   {b:'The dog isnt wet.',s:"The dog isn't wet."},
   {b:'We cant see the bus.',s:"We can't see the bus."},
   {b:'Its red.',s:"It's red."},
   {b:'Sam isnt here.',s:"Sam isn't here."},
   {b:'Im in the mud.',s:"I'm in the mud."}]},
 {n:8,id:'quotes',kind:'quote',name:'Quotation marks around talking',sub:'Sam said, "I can run."',pro:true,
  rule:'Quotation marks go around the words someone says, from the first word they say to the end mark.',
  learn:[{b:'Sam said, I can run.',s:'Sam said, "I can run."'},{b:'Meg asked, Can I play?',s:'Meg asked, "Can I play?"'}],
  list:[
   {b:'Sam said, I can run.',s:'Sam said, "I can run."'},
   {b:'Pam said, The cat naps.',s:'Pam said, "The cat naps."'},
   {b:'Ben said, Look out!',s:'Ben said, "Look out!"'},
   {b:'Meg asked, Can I play?',s:'Meg asked, "Can I play?"'},
   {b:'Kim said, I see a fox.',s:'Kim said, "I see a fox."'},
   {b:'Jen asked, Is it red?',s:'Jen asked, "Is it red?"'},
   {b:'He said, We can go.',s:'He said, "We can go."'},
   {b:'She asked, Can the dog swim?',s:'She asked, "Can the dog swim?"'},
   {b:'Sam said, The bus is here.',s:'Sam said, "The bus is here."'},
   {b:'Ben said, Oh no!',s:'Ben said, "Oh no!"'}]}];

const words=t=>t.trim().split(/\s+/);
/* a written word's parts: "I → lead '"', core 'I'; run." → core 'run', mark '.', trail '"' */
function parts(w){const m=/^("?)(.*?)([.,?!]*)("?)$/.exec(w);return{lead:m[1],core:m[2],mark:m[3],trail:m[4]}}
const join=p=>p.lead+p.core+p.mark+p.trail;
const capOf=c=>c[0].toUpperCase()+c.slice(1),lowOf=c=>c[0].toLowerCase()+c.slice(1);
/* where the mistake is: the first and last word that differ */
function spot(it){const b=words(it.b),s=words(it.s);let i=0,j=b.length-1;while(i<b.length&&b[i]===s[i])i++;while(j>i&&b[j]===s[j])j--;return{i,j}}
/* The choices for the fix: the right one plus up to three wrong ones of the same kind. Each choice is the word(s)
   that go in the spot. tests/fixitkeys.js checks that only the right one makes a right sentence. */
function choices(it,shuffle){const L=F.find(x=>x.list.includes(it)||x.learn.includes(it)),{i,j}=spot(it),b=words(it.b),s=words(it.s);
  const right=s.slice(i,j+1),bad=b.slice(i,j+1),key=right.join(' '),out=[right],seen=new Set([key,bad.join(' ')]);
  const put=a=>{const k=a.join(' ');if(!seen.has(k)&&out.length<4){seen.add(k);out.push(a)}};
  if(L.kind==='quote'){const n=bad.length,q=(a,z)=>bad.map((w,k)=>{const p=parts(w);if(k===a)p.lead='"';if(k===z)p.trail='"';return join(p)});
    [[0,n-2],[1,n-1],[0,0],[n-1,n-1],[0,-1],[-1,n-1]].forEach(([a,z])=>{if(a>=0&&z>=0&&z<a)return;put(q(a,z))})}
  else{const p=parts(bad[0]),r=parts(right[0]),core=L.kind==='cap'?p.core:r.core;
    const marks=L.kind==='end'&&r.mark==='!'?['?','!',',','']:['.','?',',',''];
    const mk=m=>[p.lead+core+m+p.trail];
    if(L.kind==='apos'){const c=p.core.replace(/'/g,'');for(let k=1;k<=c.length;k++)put([p.lead+c.slice(0,k)+"'"+c.slice(k)+p.mark+p.trail]);put([p.lead+"'"+c+p.mark+p.trail])}
    if(L.kind==='cap')marks.forEach(m=>put(mk(m)));
    else{marks.forEach(m=>put(mk(m)));put([p.lead+(/^[A-Z]/.test(core)?lowOf(core):capOf(core))+r.mark+p.trail])}}
  const texts=out.map(t=>t.join(' ')),list=out.map((t,k)=>({t,ok:k===0,text:texts[k],say:spell(texts[k],texts,L.kind)}));return shuffle?shuffle(list):list}
/* the sentence with a choice put in the spot */
function apply(it,t){const {i,j}=spot(it),b=words(it.b);return[...b.slice(0,i),...t,...b.slice(j+1)].join(' ')}
const LONG={"can't":'cannot',"don't":'do not',"isn't":'is not',"it's":'it is',"i'm":'I am'};
/* why the fix is right, in one short line */
function why(it){const L=F.find(x=>x.list.includes(it)||x.learn.includes(it)),{i,j}=spot(it),r=words(it.s).slice(i,j+1),p=parts(r[0]);
  if(L.kind==='end')return p.mark==='?'?'It asks something, so it ends with a question mark.':p.mark==='!'?'It is a shout or a surprise, so it ends with an exclamation mark.':'It tells something, so it ends with a period.';
  if(L.kind==='cap')return L.id==='names'?`${p.core} is a name, so it starts with a capital letter.`:p.core==='I'?'The word I is always a capital letter.':'A sentence starts with a capital letter.';
  if(L.kind==='comma')return`A comma goes after the word ${p.core}, the first thing in the list. The word “and” joins the last two.`;
  if(L.kind==='apos'){const k=p.core.toLowerCase(),l=LONG[k]||'two words',w=k==="i'm"?"I'm":k;return`The word ${w} is short for ${l}. The apostrophe goes where letters were left out.`}
  return'The quotation marks go around the words that were said, and the end mark goes inside them.'}
/* the words to show on screen as buttons, and how they read aloud */
const sayable=t=>t.replace(/"/g,'');
/* a choice read aloud, naming what differs between the choices (the voice can't say "naps?" and "naps." differently):
   "Naps." → "capital Naps, then a period"; "can't" → "c, a, n, apostrophe, t"; quotes → "quote mark, Look out!, quote mark" */
const MNAME={'.':'a period','?':'a question mark','!':'an exclamation mark',',':'a comma'};
function spell(t,all,kind){all=all||[t];const P=all.map(x=>words(x).map(parts)),ps=words(t).map(parts);
  const caseDiffers=P.some(a=>a.some((p,k)=>/^[A-Z]/.test(p.core)!==/^[A-Z]/.test(P[0][k].core)));
  const markDiffers=P.some(a=>a.some((p,k)=>p.mark!==P[0][k].mark));
  const quotes=ps.some(p=>p.lead||p.trail)||all.some(x=>x.includes('"'));
  return ps.map(p=>{const out=[];if(p.lead)out.push('quote mark');
    if(quotes)out.push(p.core+p.mark);
    else{out.push(p.core.includes("'")?[...p.core].map(c=>c==="'"?'apostrophe':c).join(', '):(caseDiffers&&/^[A-Z]/.test(p.core)?'capital ':caseDiffers?'small ':'')+p.core);
      if(markDiffers&&(p.mark||kind==='end'))out.push(p.mark?'then '+MNAME[p.mark]:'with no mark')}
    if(p.trail)out.push('quote mark');return out.join(', ')}).join(', ')}
/* on screen, quotation marks are shown curly, as in books: "I → “I, run." → run.” */
const pretty=t=>t.split(' ').map(w=>w.replace(/^"/,'\u201c').replace(/"$/,'\u201d')).join(' ');

W.FIXIT={LEVELS:F,words,parts,spot,choices,apply,why,sayable,pretty,spell,levelOf:n=>F.find(L=>L.n===n),pick:W.SENTENCE.pickSentence};
})(typeof window!=='undefined'?window.Writing:module.exports);

/* ===================== 📖 Make Your Own Story (plan §6) =====================
   A story is picked from four rows of picture cards (a hero, a place, a problem, an ending; all our own
   characters) and written on 5 pages, then shown as a little book with "The end." last.
   Each page is a frame: {Name} (the hero's name), {kind} (fox, frog...), {where} (in the woods...) and one blank _.
   Rookies fill the blank by tapping one of the page's word cards. Pros get the same frame as an idea, a box to
   type in that starts with the frame's opening words, and a word bank.
   tests/storykeys.js fills every frame with every hero, place and word card and checks each sentence with
   correct() in tests/grammar.js; it also checks that checklist() below follows correct()'s rules. */
(function(W){
const HEROES=[
 {id:'rafi',name:'Rafi',kind:'fox',pic:'🦊'},{id:'lulu',name:'Lulu',kind:'frog',pic:'🐸'},
 {id:'tobi',name:'Tobi',kind:'turtle',pic:'🐢'},{id:'nina',name:'Nina',kind:'bunny',pic:'🐰'},
 {id:'bodo',name:'Bodo',kind:'bear',pic:'🐻'},{id:'mimi',name:'Mimi',kind:'hen',pic:'🐔'}];
const PLACES=[
 {id:'woods',pic:'🌳',label:'The woods',where:'in the woods'},{id:'sea',pic:'🌊',label:'The sea',where:'by the sea'},
 {id:'farm',pic:'🚜',label:'A farm',where:'on a farm'},{id:'hill',pic:'⛰️',label:'A hill',where:'on a hill'},
 {id:'town',pic:'🏘️',label:'A town',where:'in a town'},{id:'pond',pic:'🦆',label:'A pond',where:'by a pond'}];
/* the first page comes from the hero and the place */
const BEGIN={key:'begin',text:'Once there was a _ {kind} called {Name}. {Name} lived {where}.',choices:['little','happy','kind','brave'],pic:'{hero}{place}'};
const PROBLEMS=[
 {id:'kite',pic:'🪁',label:'A lost kite',title:'the Lost Kite',pages:[
   {text:'One day, {Name} lost a _ kite.',choices:['red','blue','big','new'],pic:'{hero}🪁'},
   {text:'{Name} looked for it _.',choices:['up a tree','in the grass','under a log','by the rocks'],pic:'🔎🌳'}]},
 {id:'storm',pic:'⛈️',label:'A big storm',title:'the Big Storm',pages:[
   {text:'One day, a _ storm came.',choices:['big','dark','loud','cold'],pic:'⛈️'},
   {text:'{Name} felt _.',choices:['cold','wet','sad','scared'],pic:'{hero}💧'}]},
 {id:'hungry',pic:'🍽️',label:'Nothing to eat',title:'the Hungry Day',pages:[
   {text:'One day, {Name} was _.',choices:['hungry','so hungry','very hungry'],pic:'{hero}🍽️'},
   {text:'The _ was empty.',choices:['basket','box','bag','jar'],pic:'🍽️❓'}]},
 {id:'bird',pic:'🐦',label:'A bird is stuck',title:'the Stuck Bird',pages:[
   {text:'One day, {Name} saw a _ bird.',choices:['little','sad','wet','small'],pic:'{hero}🐦'},
   {text:'The bird was stuck _.',choices:['up a tree','in a bush','on a roof','in the mud'],pic:'🐦🌳'}]}];
const ENDINGS=[
 {id:'owl',pic:'🦉',label:'A friend helps',pages:[
   {text:'Then a _ owl helped {Name}.',choices:['kind','wise','little','big'],pic:'🦉{hero}'},
   {text:'Now {Name} was _.',choices:['happy','glad','so happy'],pic:'{hero}😊'}]},
 {id:'party',pic:'🎉',label:'A party',pages:[
   {text:'Then {Name} had a _ party.',choices:['big','fun','little'],pic:'🎉{hero}'},
   {text:'Everyone _.',choices:['sang','danced','played','ate cake'],pic:'🎂🎈'}]},
 {id:'home',pic:'🏠',label:'Home to bed',pages:[
   {text:'At last, {Name} _ home.',choices:['ran','went','walked','came'],pic:'{hero}🏠'},
   {text:'{Name} had a _ nap.',choices:['long','good','short'],pic:'{hero}💤'}]},
 {id:'rainbow',pic:'🌈',label:'A rainbow',pages:[
   {text:'At last, a _ rainbow came out.',choices:['big','bright','pretty'],pic:'🌈'},
   {text:'{Name} _.',choices:['smiled','sang','danced','laughed'],pic:'{hero}🎶'}]}];
PROBLEMS.forEach(p=>p.pages.forEach((g,i)=>g.key=p.id+'.'+i));ENDINGS.forEach(p=>p.pages.forEach((g,i)=>g.key=p.id+'.'+i));
const ROWS=[{id:'hero',name:'Pick a hero',ask:'Who is your story about?',cards:HEROES},
  {id:'place',name:'Pick a place',ask:'Where does your hero live?',cards:PLACES},
  {id:'problem',name:'Pick a problem',ask:'What goes wrong?',cards:PROBLEMS},
  {id:'ending',name:'Pick an ending',ask:'How does it end?',cards:ENDINGS}];
const label=(row,c)=>row==='hero'?`${c.name} the ${c.kind}`:c.label;
const find=(row,id)=>(ROWS.find(r=>r.id===row)||{cards:[]}).cards.find(c=>c.id===id)||null;
/* picks: {hero,place,problem,ending} ids → the 5 pages in order */
function pages(p){const pr=find('problem',p.problem),en=find('ending',p.ending);return[BEGIN,...(pr?pr.pages:[]),...(en?en.pages:[])]}
function fillIn(s,p){const h=find('hero',p.hero)||HEROES[0],pl=find('place',p.place)||PLACES[0];
  return s.replace(/\{Name\}/g,h.name).replace(/\{kind\}/g,h.kind).replace(/\{where\}/g,pl.where).replace(/\{hero\}/g,h.pic).replace(/\{place\}/g,pl.pic)}
/* the page with the blank filled (word = null leaves "___") */
const fill=(pg,p,word)=>fillIn(pg.text,p).replace('_',word==null?'___':word);
/* Pros' box starts with the frame's words before the blank */
const start=(pg,p)=>fillIn(pg.text.split('_')[0],p);
const pic=(pg,p)=>fillIn(pg.pic,p);
/* words for a page's picture (aria-label) */
function alt(pg,p){const h=find('hero',p.hero)||HEROES[0],pl=find('place',p.place)||PLACES[0],who=`${h.name} the ${h.kind}`;
  if(pg.key==='begin')return `${who} ${pl.where}`;const id=pg.key.split('.')[0],c=find('problem',id)||find('ending',id);return c?`${who}: ${c.label.toLowerCase()}`:who}
/* when the hero or the place changes, typed pages follow: the old name, animal and place words are swapped for the new */
function swap(text,row,from,to){const a=find(row,from),b=find(row,to);if(!a||!b||!text)return text;
  const pairs=row==='hero'?[[a.name,b.name],[a.kind,b.kind]]:[[a.where,b.where]];
  return pairs.reduce((t,[x,y])=>t.replace(new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`,'g'),y),text)}
const title=p=>{const h=find('hero',p.hero),pr=find('problem',p.problem);return h&&pr?`${h.name} and ${pr.title}`:'My story'};
/* the page read aloud with a gap for the blank */
const sayFrame=(pg,p)=>fillIn(pg.text,p).replace('_','blank');

/* ---------- the Pros' checklist: the rules of correct() in tests/grammar.js ----------
   A sentence runs to an end mark (. ? !, with a closing quotation mark after it if there is one).
   correct() wants a capital first word (/^[A-Z]/) and one end mark at the end; describing words are the
   grammar's adjectives plus more for typing (tests/storykeys.js checks every grammar adjective is here). */
const DESCRIBE=new Set(('little big small tiny huge tall short long wide round red blue green yellow orange purple pink black '+
 'white brown gold grey gray happy sad glad mad cross kind nice mean brave shy silly funny fun good bad best great new old '+
 'young hot cold warm cool wet dry dark bright loud quiet soft hard fast slow sleepy tired hungry scared afraid angry '+
 'grumpy lucky pretty fluffy furry spotty shiny sunny rainy windy snowy cloudy empty full stuck safe wise clever smart '+
 'sticky muddy stinky yummy noisy busy lonely friendly gentle strong cosy cozy').split(' '));
const norm=t=>String(t).replace(/[\u201c\u201d]/g,'"').replace(/[\u2018\u2019]/g,"'");
/* split into sentences; the last bit with no end mark counts as a sentence without one */
function sentences(text){const t=norm(text).replace(/\s+/g,' ').trim();if(!t)return[];
  return(t.match(/[^.?!]*[.?!]+["']?|[^.?!]+$/g)||[]).map(s=>s.trim()).filter(s=>/[A-Za-z0-9]/.test(s))}
const capOk=s=>/^["']?[A-Z]/.test(s);
/* one end mark, like correct(): "sad!!!", "sad?!" and "sad..." don't count */
const markOk=s=>/(^|[^.?!])[.?!]["']?$/.test(s);
const describing=text=>norm(text).toLowerCase().split(/[^a-z']+/).filter(w=>DESCRIBE.has(w));
/* texts: one per page. Returns each rule with the pages (1-based) that break it. */
function checklist(texts){const caps=[],marks=[];let words=[];
  texts.forEach((t,i)=>{const ss=sentences(t||'');if(ss.some(s=>!capOk(s)))caps.push(i+1);if(ss.some(s=>!markOk(s)))marks.push(i+1);words=words.concat(describing(t||''))});
  return{caps:{ok:!caps.length,pages:caps},marks:{ok:!marks.length,pages:marks},describe:{ok:words.length>0,words:[...new Set(words)]}}}
/* Pros' word bank: this page's word cards first, then the hero, the place and handy words */
const BANK=['and','then','but','so','very','happy','sad','big','little','kind','brave','scared','wet','cold','fast','home','friend'];
function bank(pg,p){const h=find('hero',p.hero),pl=find('place',p.place);
  return[...new Set([...pg.choices,h?h.name:'',h?h.kind:'',pl?pl.where.split(' ').pop():'',...BANK].filter(Boolean))]}

W.STORY={HEROES,PLACES,PROBLEMS,ENDINGS,BEGIN,ROWS,label,find,pages,fill,start,pic,alt,swap,title,sayFrame,fillIn,
  DESCRIBE,sentences,capOk,markOk,describing,checklist,bank,norm,END:'The end.'};
})(typeof window!=='undefined'?window.Writing:module.exports);
