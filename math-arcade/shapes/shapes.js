/* 🔷 Shape Lab: the levels, the pictures and the question maker. Plain JavaScript that also runs in Node
   (math-arcade/tests/shapekeys.js checks every kind of question), so it never touches the page.

   One level per school grade, in the order Saskatchewan teaches shapes (the Shape and Space strand), with the
   common ground of the other provinces and the US Common Core:
     1 Shape Friends (Preschool and Pre-K): circle, square, triangle, rectangle, and counting corners.
     2 Roll or Stack? (Kindergarten, SSK.2 and SSK.3): sort everyday things by one attribute (does it roll? can you stack
       on it?) and build towers that stand.
     3 Sort and Build (Grade 1, SS1.2 to SS1.4): find the sorting rule, find what belongs, copy a picture made of shapes,
       and find 2-D shapes on 3-D things.
     4 Solids and Prints (Grade 2, SS2.3 to SS2.5): cube, sphere, cone, cylinder and pyramid; shapes that are turned or
       stretched are still the same shape; the flat print each solid makes in paint.
     5 Faces, Edges and Polygons (Grade 3, SS3.4 and SS3.5): polygons named by their number of sides (triangle,
       quadrilateral, pentagon, hexagon, octagon), regular or not; what makes a shape a polygon; sorting polygons by sides;
       the faces, edges and vertices of prisms and pyramids, drawn with dashed lines for the edges at the back.
   Grades 4 to 6 are planned (see LATER) and show as "coming".

   A question: {type, skill, ask, T (a target to look at, or null), choices [{id, pic, w, say?, f}], ans (a choice id),
   explain (words on screen), explainSay (said aloud), show [{pic, w}]}. Every choice keeps its facts in f, so the
   answer-key check can work out the right answers on its own, without trusting ans. */
(function(root){
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const an=w=>(/^[aeiou]/.test(w)?'an ':'a ')+w;

/* ---------- colours and sizes (the things Grade 1 sorts by, besides the shape) ---------- */
const COLOURS={red:'#e8412c',blue:'#1f6fc0',yellow:'#f2b705',green:'#3f9b3a',purple:'#8a5ae0',orange:'#f08a24'};
const CNAMES=Object.keys(COLOURS);

/* ---------- flat shapes ---------- */
const FLAT={
  circle:{name:'circle',corners:0,sides:0,learn:'A circle is round all the way around. It has no corners and no straight sides.',
    see:'a clock, a cookie or the end of a can'},
  triangle:{name:'triangle',corners:3,sides:3,learn:'A triangle has 3 straight sides and 3 corners.',
    see:'a yield sign, a slice of sandwich or a sail'},
  square:{name:'square',corners:4,sides:4,learn:'A square has 4 straight sides that are all the same length, and 4 square corners.',
    see:'a window, a cracker or a sticky note'},
  rectangle:{name:'rectangle',corners:4,sides:4,learn:'A rectangle has 4 straight sides and 4 square corners. Two sides are long and two are short.',
    see:'a door, a book or a phone'}};
const FKINDS=Object.keys(FLAT);
/* Grade 3 polygons, named by how many sides they have. Each comes regular (all sides and corners the same) and in
   irregular shapes, some with a corner that points in (the L is a hexagon, the T an octagon), because a hexagon is any
   closed shape with 6 straight sides, not only the honeycomb one. Points in a 100 × 100 box around (0, 0). */
const PNAME={3:'triangle',4:'quadrilateral',5:'pentagon',6:'hexagon',8:'octagon'},PSIDES=[3,4,5,6,8];
const regular=(n,r=43,a0=-90)=>Array.from({length:n},(_,i)=>{const a=(a0+i*360/n)*Math.PI/180;return[+(r*Math.cos(a)).toFixed(1),+(r*Math.sin(a)).toFixed(1)]});
const POLY={
  3:{reg:regular(3,44,-90).map(([x,y])=>[x,y+8]),a:[[-40,30],[42,36],[10,-38]],b:[[-36,36],[36,36],[-36,-38]]},
  4:{reg:regular(4,46,-45),a:[[-25,-26],[44,-31],[24,26],[-46,29]],b:[[-22,-30],[22,-30],[44,30],[-44,30]],c:[[0,-42],[30,-6],[0,42],[-30,-6]],d:[[0,-40],[34,38],[0,14],[-34,38]]},
  5:{reg:regular(5,44,-90).map(([x,y])=>[x,y+4]),a:[[-34,-4],[0,-40],[34,-4],[34,38],[-34,38]],b:[[-40,-10],[-6,-40],[40,-18],[30,36],[-28,36]]},
  6:{reg:regular(6,44,0),a:[[-42,0],[-24,-34],[20,-34],[42,-6],[24,34],[-26,34]],b:[[-38,-38],[-6,-38],[-6,6],[38,6],[38,38],[-38,38]]},
  8:{reg:regular(8,44,-112.5),a:[[-42,-14],[-26,-34],[26,-34],[42,-14],[42,14],[26,34],[-26,34],[-42,14]],
     b:[[-40,-38],[40,-38],[40,-10],[14,-10],[14,38],[-14,38],[-14,-10],[-40,-10]]}};
const PVARS=n=>Object.keys(POLY[n]);
const polyN=it=>it.k==='poly'?parseInt(it.v):FLAT[it.k]?FLAT[it.k].sides:0;
/* a square is a special rectangle, so a question whose answer is "rectangle" never has a square among its choices,
   and a question about a square's name never offers "rectangle" as a wrong answer */
const alsoIs=(k,want)=>k===want||(want==='rectangle'&&k==='square');

/* the outline of a flat shape in a 100 × 100 box. v: which triangle or rectangle; big or small; turned (degrees) */
function outline(k,v){switch(k){
  case'circle':return{t:'c',r:40};
  case'square':return{t:'p',pts:[[-36,-36],[36,-36],[36,36],[-36,36]]};
  case'rectangle':return v==='tall'?{t:'p',pts:[[-24,-42],[24,-42],[24,42],[-24,42]]}:{t:'p',pts:[[-44,-25],[44,-25],[44,25],[-44,25]]};
  case'triangle':return v==='right'?{t:'p',pts:[[-36,36],[36,36],[-36,-38]]}:v==='tall'?{t:'p',pts:[[0,-44],[24,38],[-24,38]]}:{t:'p',pts:[[0,-40],[42,34],[-42,34]]};
  /* near misses (Grade 2): look like a shape but aren't one */
  case'oval':return{t:'e',rx:44,ry:28};
  case'opentri':return{t:'open',d:'M-8 -32 L-42 34 H42 L6 -26'};             // a triangle with a gap: not closed
  case'curvytri':return{t:'path',d:'M0 -40 Q40 -6 42 34 H-42 Z'};          // one side bends
  case'opensq':return{t:'open',d:'M-14 -36 H-36 V36 H36 V-36 H14'};
  case'quad':return{t:'p',pts:POLY[4].a};                                   // 4 sides, but no square corners
  case'trap':return{t:'p',pts:[[-22,-30],[22,-30],[44,30],[-44,30]]};
  case'opencircle':return{t:'open',d:'M24 -32 A40 40 0 1 0 34 20'};
  case'curvyrect':return{t:'path',d:'M-44 -25 H44 V25 Q0 10 -44 25 Z'};
  /* Grade 3 polygons: v is the number of sides and which one, as in POLY ('5reg', '6b' ...) */
  case'poly':return{t:'p',pts:POLY[parseInt(v)][v.replace(/^\d+/,'')]}}}
const ptsStr=(pts,s,rot)=>{const a=rot*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return pts.map(([x,y])=>{x*=s;y*=s;return`${(50+x*c-y*n).toFixed(1)},${(50+x*n+y*c).toFixed(1)}`}).join(' ')};
/* sizes: big and small are for sorting by size (Grade 1), where they have to look clearly different; mid is a size
   that's still easy to see and tap, for everything else, so no question shows a tiny shape to a 3-year-old */
const SIZE=s=>s==='small'?.5:s==='mid'?.78:1;
/* a flat shape as SVG. item: {k, v, c (colour name), s ('big'|'small'), r (turned, degrees)}. label '' hides it from readers */
function flat(item,label){const r=item.r||0,o=outline(item.k,item.v),s=SIZE(item.s)*(r%90?.85:1),fill=COLOURS[item.c]||COLOURS.blue;
  const st=`fill="${fill}" stroke="#1d1f24" stroke-width="3" stroke-linejoin="round"`;let body;
  if(o.t==='c')body=`<circle cx="50" cy="50" r="${o.r*s}" ${st}/>`;
  else if(o.t==='e')body=`<ellipse cx="50" cy="50" rx="${o.rx*s}" ry="${o.ry*s}" transform="rotate(${r} 50 50)" ${st}/>`;
  else if(o.t==='p')body=`<polygon points="${ptsStr(o.pts,s,r)}" ${st}/>`;
  else if(o.t==='path')body=`<path d="${o.d}" transform="translate(50 50) rotate(${r}) scale(${s})" ${st} vector-effect="non-scaling-stroke"/>`;
  else body=`<path d="${o.d}" transform="translate(50 50) rotate(${r}) scale(${s})" fill="none" stroke="${fill}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  return`<svg viewBox="0 0 100 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${body}</svg>`}
/* where a flat shape's corners are (for the corner counter in Learn), in the same 100 × 100 box */
function corners(item){const o=outline(item.k,item.v),s=SIZE(item.s)*((item.r||0)%90?.85:1);if(o.t!=='p')return[];
  return ptsStr(o.pts,s,item.r||0).split(' ').map(p=>p.split(',').map(Number))}
const fdesc=it=>`${it.s&&it.s!=='mid'?it.s+' ':''}${it.c?it.c+' ':''}${it.k==='poly'?PNAME[parseInt(it.v)]:FLAT[it.k]?FLAT[it.k].name:'shape'}`;

/* ---------- solids (3-D) and everyday things ---------- */
const SOLID={
  cube:{name:'cube',faces:['square'],flat:true,rolls:false,learn:'A cube has 6 flat faces. Every face is a square, like a building block or a dice.',like:'a building block'},
  sphere:{name:'sphere',faces:[],flat:false,rolls:true,learn:'A sphere is round all over, like a ball. It has no flat faces, so it rolls every way.',like:'a ball or an orange'},
  cone:{name:'cone',faces:['circle'],flat:true,rolls:true,learn:'A cone has one flat face, a circle, and a point at the top, like a party hat.',like:'a party hat'},
  cylinder:{name:'cylinder',faces:['circle'],flat:true,rolls:true,learn:'A cylinder has 2 flat faces, both circles, and a curved side, like a can.',like:'a can'},
  pyramid:{name:'pyramid',faces:['square','triangle'],flat:true,rolls:false,learn:'This pyramid has a square at the bottom and triangles on the sides that meet at a point.',like:'a tent'},
  box:{name:'box',faces:['rectangle'],flat:true,rolls:false,learn:'A box has 6 flat faces, and they are rectangles.',like:'a cereal box'}};
/* the faces of each solid, in words */
const FACEWORDS={cube:'6 flat faces, all squares',cone:'1 flat face, a circle',cylinder:'2 flat faces, both circles',pyramid:'a square face on the bottom and triangle faces on the sides',box:'6 flat faces, all rectangles'};
/* the flat shapes on the everyday things, for Grade 1: [thing, which part, its shape] */
const FACES_ON=[['can','bottom','circle'],['hat','bottom','circle'],['box','front','rectangle'],['block','front','square'],['tent','side','triangle']];
/* the five solids Grade 2 names (a box is never named as an answer, only as a wrong choice or as the solid that prints a rectangle) */
const NAMED=['cube','sphere','cone','cylinder','pyramid'];
/* Kindergarten's everyday things: does it roll, and can you stack a block on top of it (it has a flat top)? */
const THING={
  ball:{w:'ball',solid:'sphere',rolls:true,stacks:false},
  orange:{w:'orange',solid:'sphere',rolls:true,stacks:false},
  can:{w:'can',solid:'cylinder',rolls:true,stacks:true},
  hat:{w:'party hat',solid:'cone',rolls:true,stacks:false},
  box:{w:'box',solid:'box',rolls:false,stacks:true},
  block:{w:'block',solid:'cube',rolls:false,stacks:true},
  tent:{w:'toy tent',solid:'pyramid',rolls:false,stacks:false}};
const TKINDS=Object.keys(THING);

const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(f<1?v*f:v+(255-v)*(f-1)));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};
const ST='stroke="#1d1f24" stroke-width="2.5" stroke-linejoin="round"';
/* a solid drawn in a 100 × 100 box, sitting on its bottom face. deco: the stripes or letters that make it an everyday thing */
function solidBody(k,col,deco){const c=COLOURS[col]||col||COLOURS.blue,lt=shade(c,1.35),dk=shade(c,.72);
  switch(k){
  case'cube':return`<polygon points="22,50 58,50 58,86 22,86" fill="${c}" ${ST}/><polygon points="22,50 40,36 76,36 58,50" fill="${lt}" ${ST}/><polygon points="58,50 76,36 76,72 58,86" fill="${dk}" ${ST}/>`+
    (deco==='block'?`<text x="40" y="80" font-size="30" font-weight="800" text-anchor="middle" fill="#fff" font-family="Baloo 2,sans-serif">A</text>`:'');
  case'box':return`<polygon points="12,50 66,50 66,86 12,86" fill="${c}" ${ST}/><polygon points="12,50 28,34 82,34 66,50" fill="${lt}" ${ST}/><polygon points="66,50 82,34 82,70 66,86" fill="${dk}" ${ST}/>`+
    (deco==='box'?`<rect x="35" y="50" width="8" height="36" fill="#fff" opacity=".85"/><polygon points="35,50 51,34 59,34 43,50" fill="#fff" opacity=".85"/>`:'');
  case'sphere':return`<circle cx="50" cy="52" r="36" fill="${c}" ${ST}/><ellipse cx="38" cy="38" rx="11" ry="7" fill="#fff" opacity=".45"/>`+
    (deco==='ball'?`<path d="M14 52 Q50 70 86 52" fill="none" stroke="#fff" stroke-width="6"/><path d="M50 16 Q34 52 50 88" fill="none" stroke="#fff" stroke-width="6"/>`:'')+
    (deco==='orange'?`<path d="M50 16 q4 -8 12 -8" stroke="#3f9b3a" stroke-width="4" fill="none"/><ellipse cx="60" cy="10" rx="8" ry="4" fill="#3f9b3a"/>`:'');
  case'cone':return`<path d="M50 12 L82 78 A32 10 0 0 1 18 78 Z" fill="${c}" ${ST}/><ellipse cx="50" cy="78" rx="32" ry="10" fill="${dk}" ${ST}/>`+
    (deco==='hat'?`<path d="M38 36 L64 44 M30 54 L72 64" stroke="#fff" stroke-width="5"/><circle cx="50" cy="12" r="6" fill="#ffcf3d" ${ST}/>`:'');
  case'cylinder':return`<path d="M22 28 V78 A28 9 0 0 0 78 78 V28" fill="${c}" ${ST}/><ellipse cx="50" cy="28" rx="28" ry="9" fill="${lt}" ${ST}/>`+
    (deco==='can'?`<path d="M22 44 Q50 54 78 44 V64 Q50 74 22 64 Z" fill="#fff" opacity=".9"/>`:'');
  case'pyramid':return`<polygon points="18,76 56,88 50,14" fill="${c}" ${ST}/><polygon points="56,88 84,70 50,14" fill="${dk}" ${ST}/>`+
    (deco==='tent'?`<path d="M50 14 L42 80 L52 84 Z" fill="#1d1f24" opacity=".55"/>`:'')}}
function solid(k,col,label,deco){return`<svg viewBox="0 0 100 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${solidBody(k,col,deco)}</svg>`}
const TCOL={ball:'red',orange:'orange',can:'green',hat:'purple',box:'yellow',block:'blue',tent:'green'};
function thing(k,label){const t=THING[k];return solid(t.solid,TCOL[k],label,k)}

/* a tower of things, bottom first, drawn upright (the question is whether it will stay standing) */
/* a tower of things, bottom first, drawn upright and touching (the question is whether it will stay standing).
   SEAT: how high up a solid's own 100 × 100 box the next thing sits (its top face, or its tip); BOTTOM: where it touches down */
const SEAT={cube:43,box:42,cylinder:28,sphere:16,cone:6,pyramid:14},BOTTOM={cube:86,box:86,cylinder:87,sphere:88,cone:88,pyramid:88};
function tower(ks,label){const sol=ks.map(k=>THING[k].solid),h=sol.reduce((t,x)=>t+BOTTOM[x]-SEAT[x],0)||1,s=Math.min(.5,112/h);
  let y=106;const out=sol.map((x,i)=>{const top=y-BOTTOM[x]*s;const g=`<g transform="translate(${(50-50*s).toFixed(1)} ${top.toFixed(1)}) scale(${s.toFixed(3)})">${solidBody(x,TCOL[ks[i]],ks[i])}</g>`;
    y=top+SEAT[x]*s;return g}).join('');
  return`<svg viewBox="0 -14 100 126" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}><rect x="4" y="106" width="92" height="6" rx="3" fill="#8b6b4a"/>${out}</svg>`}
/* a tower stands when everything under the top thing has a flat top to hold what's on it */
const stands=ks=>ks.slice(0,-1).every(k=>THING[k].stacks);

/* a paint print: the flat face pressed onto paper */
function print(k,label){const o=outline(k,k==='rectangle'?'wide':'');
  const st='fill="#e8412c" opacity=".85"';let b;
  if(o.t==='c')b=`<circle cx="50" cy="50" r="34" ${st}/>`;else if(o.t==='e')b=`<ellipse cx="50" cy="50" rx="38" ry="24" ${st}/>`;else b=`<polygon points="${ptsStr(o.pts,.82,0)}" ${st}/>`;
  return`<svg viewBox="0 0 100 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}><rect x="4" y="4" width="92" height="92" rx="8" fill="#fffaf0" stroke="#d9cdb4" stroke-width="2"/>${b}</svg>`}

/* ---------- Grade 3 solids: prisms and pyramids with faces, edges and vertices you can count ---------- */
/* Each solid is its corners in 3-D (x right, y up, z towards you) and its faces as lists of corners. The edges come from
   the faces. They are drawn turned a little, so you see the front, the right side and the top; the edges at the back
   are dashed, so every edge and corner can be counted from the picture. */
const box3=(w,h,d)=>[[-w,-h,-d],[w,-h,-d],[w,h,-d],[-w,h,-d],[-w,-h,d],[w,-h,d],[w,h,d],[-w,h,d]];
const BOXF=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[1,2,6,5],[0,3,7,4]];
const POLY3={
  cube:{name:'cube',V:box3(1,1,1),F:BOXF,like:'a building block or a number cube'},
  box:{name:'rectangular prism',V:box3(1.6,.95,.75),F:BOXF,like:'a cereal box or a brick'},
  triprism:{name:'triangular prism',V:[[-1.6,-1,-1],[-1.6,-1,1],[-1.6,.9,0],[1.6,-1,-1],[1.6,-1,1],[1.6,.9,0]],
    F:[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[0,2,5,3]],like:'a tent or a chocolate bar box'},
  sqpyramid:{name:'square pyramid',V:[[-1.2,-1,-1.2],[1.2,-1,-1.2],[1.2,-1,1.2],[-1.2,-1,1.2],[0,1.25,0]],
    F:[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]],like:'the pyramids in Egypt'},
  tripyramid:{name:'triangular pyramid',V:[[-1.37,-1,.61],[.16,-1,-1.49],[1.21,-1,.88],[0,1.2,0]],
    F:[[0,1,2],[0,1,3],[1,2,3],[2,0,3]],like:'a four-sided game die'}};
const P3KINDS=Object.keys(POLY3);
/* the shape of each face, worked out from its corners: 3 corners is a triangle; 4 is a square if all sides match, else a rectangle */
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function faceKind(V,f){if(f.length===3)return'triangle';const s=f.map((v,i)=>dist(V[v],V[f[(i+1)%4]]));return Math.abs(s[0]-s[1])<1e-6?'square':'rectangle'}
for(const k of P3KINDS){const S=POLY3[k],E=new Map();
  S.F.forEach((f,fi)=>f.forEach((v,i)=>{const w=f[(i+1)%f.length],key=Math.min(v,w)+'-'+Math.max(v,w);if(!E.has(key))E.set(key,{a:Math.min(v,w),b:Math.max(v,w),f:[]});E.get(key).f.push(fi)}));
  S.E=[...E.values()];S.kinds=S.F.map(f=>faceKind(S.V,f));
  S.counts={faces:S.F.length,edges:S.E.length,vertices:S.V.length}}
/* how many of each kind of face, in words: "2 triangle faces and 3 rectangle faces" */
function faceWords(k){const c={};POLY3[k].kinds.forEach(x=>c[x]=(c[x]||0)+1);const w=Object.entries(c).sort((a,b)=>a[1]-b[1]).map(([x,n])=>`${n} ${x} face${n>1?'s':''}`);
  return w.length>1?w.slice(0,-1).join(', ')+' and '+w[w.length-1]:w[0]}
/* turn it to face us a little, then flatten it onto the page */
const VIEW=(()=>{const t=-34*Math.PI/180,p=22*Math.PI/180,ct=Math.cos(t),st=Math.sin(t),cp=Math.cos(p),sp=Math.sin(p);
  return([x,y,z])=>{const x1=x*ct+z*st,z1=-x*st+z*ct;return[x1,y*cp-z1*sp,y*sp+z1*cp]}})();
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mid=pts=>pts[0].map((_,i)=>pts.reduce((t,p)=>t+p[i],0)/pts.length);
/* where everything lands in a 100 × 100 box: corners, the middles of edges, which faces and edges you can see */
function layout3(k){const S=POLY3[k],R=S.V.map(VIEW),c=mid(R);
  const N=S.F.map(f=>{let n=cross(sub(R[f[1]],R[f[0]]),sub(R[f[2]],R[f[0]]));if(dot(n,sub(mid(f.map(i=>R[i])),c))<0)n=n.map(v=>-v);
    const l=Math.hypot(...n);return n.map(v=>v/l)}),vis=N.map(n=>n[2]);
  const xs=R.map(p=>p[0]),ys=R.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),sc=78/Math.max(w,h);
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const P=R.map(([x,y])=>[+(50+(x-cx)*sc).toFixed(1),+(50-(y-cy)*sc).toFixed(1)]);
  const E=S.E.map(e=>({a:e.a,b:e.b,seen:e.f.some(fi=>vis[fi]>.01),m:mid([P[e.a],P[e.b]])}));
  const front=R.map((p,i)=>S.F.some((f,fi)=>vis[fi]>.01&&f.includes(i)));
  /* where each edge's number goes in Learn: the middle of a front edge; along a back edge, wherever is furthest from the others */
  const along=(e,t)=>[P[e.a][0]+(P[e.b][0]-P[e.a][0])*t,P[e.a][1]+(P[e.b][1]-P[e.a][1])*t].map(v=>+v.toFixed(1));
  const placed=E.filter(e=>e.seen).map(e=>(e.lab=e.m));
  for(const e of E.filter(e=>!e.seen)){let best=null,bd=-1;for(const t of [.5,.35,.65,.25,.75]){const q=along(e,t),d=Math.min(99,...placed.map(p=>Math.hypot(p[0]-q[0],p[1]-q[1])));if(d>bd+.5){bd=d;best=q}}
    e.lab=best;placed.push(best)}
  /* the order Learn lights them in: the ones you can see first, then the ones at the back */
  const faceOrder=S.F.map((f,i)=>i).sort((a,b)=>(vis[b]>.01)-(vis[a]>.01)||a-b),edgeOrder=E.map((e,i)=>i).sort((a,b)=>E[b].seen-E[a].seen||Math.round((E[a].m[1]-E[b].m[1])/6)||E[a].m[0]-E[b].m[0]);
  /* light from above: tops are lightest, sides facing right darkest */
  const light=N.map(n=>n[1]>.6?1.3:n[0]>.3?.78:1);
  return{P,E,vis,front,S,faceOrder,edgeOrder,light}}
/* the drawing. o.lit: {face: n} lights the nth face, {edges: n} the first n edges, both in the order Learn counts them */
const P3COL='#1f9e8f';
function poly3(k,label,o={}){const L=layout3(k),{P,E,vis,S}=L,pt=i=>P[i].join(','),c=o.col||P3COL;
  const back=E.filter(e=>!e.seen).map(e=>`<line x1="${P[e.a][0]}" y1="${P[e.a][1]}" x2="${P[e.b][0]}" y2="${P[e.b][1]}" stroke="#1d1f24" stroke-width="2" stroke-dasharray="4 4" opacity=".55"/>`).join('');
  const lt=o.lit||{},lf=lt.face!=null?L.faceOrder[lt.face]:null,behind=lf!=null&&vis[lf]<=.01;
  /* a face at the back shows through the faces in front, which go see-through while it's lit */
  const faces=(behind?`<polygon points="${S.F[lf].map(pt).join(' ')}" fill="#ffcf3d" stroke="#a36f00" stroke-width="3" stroke-dasharray="5 4" stroke-linejoin="round"/>`:'')+
    S.F.map((f,i)=>vis[i]>.01?`<polygon points="${f.map(pt).join(' ')}" fill="${shade(c,L.light[i])}" opacity="${behind?.38:.92}"/>`:'').join('');
  const front=E.filter(e=>e.seen).map(e=>`<line x1="${P[e.a][0]}" y1="${P[e.a][1]}" x2="${P[e.b][0]}" y2="${P[e.b][1]}" stroke="#1d1f24" stroke-width="2.5" stroke-linecap="round"/>`).join('');
  let lit='';
  if(lf!=null&&!behind)lit=`<polygon points="${S.F[lf].map(pt).join(' ')}" fill="#ffcf3d" fill-opacity=".9" stroke="#a36f00" stroke-width="3" stroke-linejoin="round"/>`;
  const LE=lt.edges?L.edgeOrder.slice(0,lt.edges).map(i=>E[i]):[];
  const at=e=>e.lab;
  if(lt.edges)lit=LE.map((e,i)=>`<line x1="${P[e.a][0]}" y1="${P[e.a][1]}" x2="${P[e.b][0]}" y2="${P[e.b][1]}" stroke="#e8412c" stroke-width="5" stroke-linecap="round" ${e.seen?'':'stroke-dasharray="6 4"'}/>`).join('')+
    LE.map((e,i)=>{const [x,y]=at(e);return`<g><circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="#e8412c" stroke-width="2"/><text x="${x}" y="${y+3}" font-size="8" font-weight="800" text-anchor="middle" fill="#1d1f24" font-family="Nunito,sans-serif">${i+1}</text></g>`}).join('');
  const dots=o.dots===false?'':P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${L.front[i]?2.6:2.2}" fill="#1d1f24" ${L.front[i]?'':'opacity=".55"'}/>`).join('');
  return`<svg viewBox="0 0 100 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${back}${faces}${front}${dots}${lit}</svg>`}
/* what you can count from the front alone (the mistake to expect: forgetting the faces, edges and corners at the back) */
function seenCounts(k){const L=layout3(k);return{faces:L.vis.filter(v=>v>.01).length,edges:L.E.filter(e=>e.seen).length,vertices:L.front.filter(Boolean).length}}

/* ---------- pictures made of shapes (Grade 1 copies them) ---------- */
/* each part: [kind, colour, x, y, scale, turned]; x and y are the shape's middle in a 100 × 100 box */
const PICTURES={
  house:{w:'a house',parts:[['square','yellow',50,68,.44,0],['triangle','red',50,35,.5,0]]},
  icecream:{w:'an ice cream cone',parts:[['triangle','orange',50,66,.42,180],['circle','purple',50,40,.36,0]]},
  boat:{w:'a sailboat',parts:[['triangle','yellow',50,40,.44,0],['rectangle','red',50,66,.48,0]]},
  robot:{w:'a robot',parts:[['square','blue',50,30,.32,0],['rectangle','green',50,64,.5,90]]},
  tree:{w:'a tree',parts:[['triangle','green',50,34,.48,0],['rectangle','orange',50,60,.24,90]]},
  car:{w:'a car',parts:[['rectangle','red',50,52,.46,0],['circle','blue',28,66,.18,0],['circle','blue',72,66,.18,0]]},
  snowman:{w:'a snowman',parts:[['circle','blue',50,72,.36,0],['circle','blue',50,47,.26,0],['triangle','orange',50,29,.16,0]]},
  rocket:{w:'a rocket',parts:[['rectangle','blue',50,58,.38,90],['triangle','red',50,32,.26,0],['circle','yellow',50,58,.12,0]]}};
const pkinds=P=>P.parts.map(p=>p[0]).sort();
function picture(id,label){const P=PICTURES[id];
  return`<svg viewBox="0 0 100 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${P.parts.map(([k,c,x,y,s,r])=>
    `<g transform="translate(${x-50*s} ${y-50*s}) scale(${s})">${flat({k,c,r,v:k==='rectangle'?'wide':''}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`).join('')}</svg>`}
/* a row of little shapes: one choice in "Which shapes make this picture?" */
function shapeRow(kinds,label){const n=kinds.length,w=100/n;
  return`<svg viewBox="0 0 ${n*60} 60" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${kinds.map((k,i)=>
    `<g transform="translate(${i*60+5} 5) scale(.5)">${flat({k,c:'blue',v:k==='rectangle'?'wide':''}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`).join('')}</svg>`}
const listWords=ks=>{const c={};ks.forEach(k=>c[k]=(c[k]||0)+1);const w=Object.entries(c).map(([k,n])=>n>1?`${n} ${k}s`:an(k));
  return w.length>1?w.slice(0,-1).join(', ')+' and '+w[w.length-1]:w[0]};

/* ---------- the levels ---------- */
const LEVELS=[
 {n:1,grade:'Preschool and Pre-K',ages:'3 to 4',name:'Shape Friends',blurb:'Circle, square, triangle and rectangle. Count the corners.',
  types:['find','same','corners'],nCh:3,outcome:'Preschool guide: shapes and patterns; Ontario Kindergarten year 1'},
 {n:2,grade:'Kindergarten',ages:'5',name:'Roll or Stack?',blurb:'What rolls, what you can stack on, and towers that stand up.',
  types:['rolls','stacks','not','tower'],nCh:3,outcome:'SSK.2 sort 3-D objects by one attribute; SSK.3 build and describe 3-D objects'},
 {n:3,grade:'Grade 1',ages:'6',name:'Sort and Build',blurb:'Find the sorting rule, copy a picture made of shapes, and find shapes on things.',
  types:['rule','sort3d','belongs','copy','copytower','face'],nCh:3,outcome:'SS1.2 sort and explain the rule; SS1.3 copy composite shapes; SS1.4 2-D shapes on 3-D objects'},
 {n:4,grade:'Grade 2',ages:'7',name:'Solids and Prints',blurb:'Cube, sphere, cone, cylinder and pyramid, turned shapes, and the print each solid makes.',
  types:['solid','like','turned','stamp','stampback'],nCh:4,outcome:'SS2.3 3-D objects; SS2.4 2-D shapes; SS2.5 how 2-D shapes and 3-D objects are related'},
 {n:5,grade:'Grade 3',ages:'8',name:'Faces, Edges and Polygons',blurb:'Name polygons by their sides, and count the faces, edges and vertices of solids.',
  types:['polyname','count3d','ispoly','polyrule','whichsolid','polyfind','polybelongs'],nCh:4,
  outcome:'SS3.4 faces, edges and vertices of 3-D objects; SS3.5 sort polygons by their number of sides'}];
/* the grades still to build, so grown-ups can see where the Shape Lab goes next */
const LATER=[
 {grade:'Grade 4',name:'Mirror Fold',blurb:'Fold shapes to find lines of symmetry, and build prisms.',outcome:'SS4.3, SS4.4'},
 {grade:'Grade 5',name:'Slide, Flip, Turn',blurb:'Parallel and perpendicular sides, sorting quadrilaterals, and moving shapes.',outcome:'SS5.5 to SS5.7'},
 {grade:'Grade 6',name:'Angle Lab',blurb:'Measure and sort angles, sort triangles, and plot points on a grid, with Bolt from Turtle Art.',outcome:'SS6.1, SS6.3 to SS6.5'}];

/* skill ids (saved as misses for the grown-ups' page): shape.<something> */
const SKILLS={
  'shape.circle':{name:'Knowing a circle',level:1},'shape.triangle':{name:'Knowing a triangle',level:1},
  'shape.square':{name:'Knowing a square',level:1},'shape.rectangle':{name:'Knowing a rectangle',level:1},
  'shape.corners':{name:'Counting corners',level:1},
  'shape.rolls':{name:'Things that roll',level:2},'shape.stacks':{name:'Things you can stack on',level:2},'shape.tower':{name:'Towers that stand up',level:2},
  'shape.rule':{name:'Finding the sorting rule',level:3},'shape.belongs':{name:'What belongs in a group',level:3},
  'shape.copy':{name:'Pictures made of shapes',level:3},'shape.face':{name:'Flat shapes on solid things',level:3},
  'shape.solids':{name:'Naming solids',level:4},'shape.turned':{name:'Turned and stretched shapes',level:4},'shape.prints':{name:'The prints solids make',level:4},
  'shape.polygons':{name:'Naming polygons by their sides',level:5},'shape.ispoly':{name:'What makes a polygon',level:5},
  'shape.polysort':{name:'Sorting polygons by their sides',level:5},'shape.faces':{name:'Counting faces',level:5},
  'shape.edges':{name:'Counting edges',level:5},'shape.vertices':{name:'Counting vertices',level:5},'shape.solidfaces':{name:'Knowing a solid by its faces',level:5}};

/* ---------- making questions ---------- */
const randFlatAny=(k,o={})=>({k,v:k==='triangle'?pick(['eq','right','tall']):k==='rectangle'?pick(['wide','tall']):'',c:o.c||pick(CNAMES),s:o.s||pick(['big','mid']),r:o.r!=null?o.r:0});
const randFlat=randFlatAny;
const fc=(item,id,w,f)=>({id,pic:'flat',item,w,f:f||{k:item.k}});
/* a Grade 3 polygon: n sides, a random one of its shapes, any colour, sometimes turned */
const randPoly=(n,o={})=>{const v=o.v||pick(PVARS(n));return{k:'poly',v:n+v,c:o.c||pick(CNAMES),s:'mid',r:o.r!=null?o.r:pick([0,0,0,90,180,270])}};
const pnameOf=it=>PNAME[polyN(it)];
/* what a screen reader hears for a polygon: how many sides, not its name (the name is the question) */
const plook=it=>`a shape with ${polyN(it)} straight sides`;
/* shapes that are not polygons, with what's wrong with them */
const NOTPOLY={circle:['a round shape','A circle is curved all the way around, with no straight sides.'],
  oval:['a stretched round shape','An oval is curved, with no straight sides.'],
  opentri:['three lines with a gap','That one has a gap, so it isn’t closed.'],opensq:['four lines with a gap','That one has a gap, so it isn’t closed.'],
  opencircle:['a round line with a gap','That one is curved, and it has a gap.'],
  curvytri:['a shape with one bent side','That one has a curved side.'],curvyrect:['a long shape with one bent side','That one has a curved side.']};
const ATTR={faces:'faces',edges:'edges',vertices:'vertices'};

function question({type,n=3,last=null}={}){
  for(let tries=0;tries<50;tries++){const q=make(type,n);if(q&&q.key!==last)return q}
  return make(type,n)}

function make(type,n){if(MAKE3[type])return MAKE3[type](type,n);switch(type){
 /* Level 1 */
 case'find':{const k=pick(FKINDS),others=shuffle(FKINDS.filter(x=>x!==k&&!alsoIs(x,k))).slice(0,n-1);
   const ch=shuffle([k,...others]).map((x,i)=>fc(randFlat(x,{r:x==='triangle'?pick([0,0,180]):0}),'c'+i,fdesc({k:x})));
   const ans=ch.find(o=>o.f.k===k).id;
   return{type,key:'find-'+k,skill:'shape.'+k,ask:`Tap the ${k}.`,T:null,choices:ch,ans,want:k,
     explain:`This is the ${k}. ${FLAT[k].learn}`,explainSay:`This is the ${k}. ${FLAT[k].learn}`,show:[]}}
 case'same':{const k=pick(FKINDS),T=randFlat(k);let same;do same=randFlat(k);while(same.c===T.c);
   const others=shuffle(FKINDS.filter(x=>x!==k&&!alsoIs(x,k)&&!alsoIs(k,x))).slice(0,n-1);
   const ch=shuffle([same,...others.map(x=>randFlat(x,{c:T.c}))]).map((it,i)=>fc(it,'c'+i,fdesc(it)));
   const ans=ch.find(o=>o.f.k===k).id;
   return{type,key:'same-'+k,skill:'shape.'+k,ask:'Find the same shape as this one.',T:{pic:'flat',item:T,w:an(fdesc(T)),say:'Find the same shape as this one.'},
     choices:ch,ans,want:k,explain:`They are both ${k}s. A ${k} can be any colour and any size.`,explainSay:`They are both ${k}s. A ${k} can be any colour and any size.`,show:[]}}
 case'corners':{const want=pick([0,3,4]),a=want===0?'circle':want===3?'triangle':pick(['square','rectangle']);
   /* only the answer has the wanted number of corners, so a square and a rectangle are never both choices */
   const others=shuffle(FKINDS.filter(x=>FLAT[x].corners!==want)).slice(0,n-1);
   const ch=shuffle([a,...others]).map((x,i)=>fc(randFlat(x),'c'+i,fdesc({k:x}),{k:x,corners:FLAT[x].corners}));
   const ask=want===0?'Which shape has no corners?':`Which shape has ${want} corners?`,many=want===0?'no corners':`${want} corners`;
   return{type,key:'corners-'+want+a,skill:'shape.corners',ask,T:null,choices:ch,ans:ch.find(o=>o.f.k===a).id,want,
     explain:`The ${a} has ${many}. ${FLAT[a].learn}`,explainSay:`The ${a} has ${many}. ${FLAT[a].learn}`,show:[]}}

 /* Level 2: everyday things */
 case'rolls':case'stacks':{const at=type,yes=shuffle(TKINDS.filter(k=>THING[k][at])),no=shuffle(TKINDS.filter(k=>!THING[k][at]));
   const a=yes[0],ks=shuffle([a,...no.slice(0,n-1)]),ch=ks.map((k,i)=>({id:'c'+i,pic:'thing',k,w:THING[k].w,f:{k,[at]:THING[k][at]}}));
   const t=THING[a];
   return{type,key:at+a,skill:'shape.'+at,ask:at==='rolls'?'Which one can roll?':'Which one can you stack a block on?',T:null,choices:ch,ans:ch.find(o=>o.k===a).id,
     explain:at==='rolls'?`The ${t.w} rolls, because it has a curved side. The others have flat sides, or points, so they stay put or tip over.`
       :`You can stack a block on the ${t.w}, because it has a flat top. The others are round or pointy on top, so the block slides off.`,
     explainSay:at==='rolls'?`The ${t.w} rolls, because it has a curved side.`:`You can stack a block on the ${t.w}, because it has a flat top.`,show:[]}}
 case'not':{const at=pick(['rolls','stacks']),yes=shuffle(TKINDS.filter(k=>THING[k][at])),no=shuffle(TKINDS.filter(k=>!THING[k][at]));
   const a=no[0],ks=shuffle([a,...yes.slice(0,n-1)]),ch=ks.map((k,i)=>({id:'c'+i,pic:'thing',k,w:THING[k].w,f:{k,[at]:THING[k][at]}}));
   const t=THING[a],others=yes.slice(0,n-1).map(k=>THING[k].w);
   return{type,key:'not'+at+a,skill:'shape.'+at,ask:at==='rolls'?'Which one can NOT roll?':'Which one can you NOT stack a block on?',
     say:at==='rolls'?'Which one can not roll?':'Which one can you not stack a block on?',T:null,choices:ch,ans:ch.find(o=>o.k===a).id,attr:at,
     explain:at==='rolls'?`The ${t.w} can't roll. It has flat sides, so it stays put.`:`The ${t.w} has no flat top, so a block slides off it.`,
     explainSay:at==='rolls'?`The ${t.w} can not roll. It has flat sides, so it stays put.`:`The ${t.w} has no flat top, so a block slides off it.`,show:[]}}
 case'tower':{/* one tower stands; the others have something round or pointy in the middle */
   const flatTop=TKINDS.filter(k=>THING[k].stacks),wobbly=TKINDS.filter(k=>!THING[k].stacks);
   const good=[pick(flatTop),pick(flatTop),pick(TKINDS)];const towers=[good];
   while(towers.length<n){const t=[pick(flatTop),pick(wobbly),pick(TKINDS)];if(Math.random()<.4)t[0]=pick(wobbly);if(!stands(t)&&!towers.some(x=>x.join()===t.join()))towers.push(t)}
   const ch=shuffle(towers).map((t,i)=>({id:'c'+i,pic:'tower',ks:t,w:'a tower: '+t.slice().reverse().map(k=>an(THING[k].w)).join(' on '),f:{ks:t,stands:stands(t)}}));
   const bad=ch.filter(o=>!o.f.stands).map(o=>o.ks.find((k,j)=>j<o.ks.length-1&&!THING[k].stacks));
   return{type,key:'tower'+good.join(),skill:'shape.tower',ask:'Which tower will stand up?',T:null,choices:ch,ans:ch.find(o=>o.f.stands).id,
     explain:`In that tower, everything under the top has a flat top. In the others, something round or pointy is in the middle, so things slide off it.`,
     explainSay:`In that tower, everything under the top has a flat top, so it stands up.`,show:[]}}

 /* Level 3 */
 case'rule':case'belongs':{/* three shapes that share exactly one thing: the shape, the colour or the size */
   const fam=pick(['k','c','s']),val=fam==='k'?pick(FKINDS):fam==='c'?pick(CNAMES):pick(['big','small']);let g;
   /* sizes have to be easy to tell apart across kinds, so these use the even triangle and the wide rectangle only */
   const randFlat=(k,o={})=>{const it=randFlatAny(k,{...o,s:o.s||pick(['big','small'])});if(k==='triangle')it.v='eq';if(k==='rectangle')it.v='wide';return it};
   for(;;){g=[0,1,2].map(()=>{const it=randFlat(fam==='k'?val:pick(FKINDS));if(fam==='c')it.c=val;if(fam==='s')it.s=val;return it});
     const share=f=>f==='k'?FKINDS.some(v=>g.every(x=>alsoIs(x.k,v))):g.every(x=>x[f]===g[0][f]);
     if(['k','c','s'].filter(share).length===1)break}
   const ruleW=(f,v)=>f==='k'?`All ${v}s`:f==='c'?`All ${v}`:`All ${v}`;
   if(type==='rule'){const fams=shuffle(['k','c','s'].filter(f=>f!==fam)),wrong=fams.map(f=>[f,g[rnd(0,2)][f]]);
     const opts=shuffle([[fam,val],...wrong.slice(0,n-1)]).map(([f,v],i)=>({id:'c'+i,pic:'none',w:ruleW(f,v),say:ruleW(f,v),f:{fam:f,val:v}}));
     return{type,key:'rule'+fam+val,skill:'shape.rule',ask:'Pip sorted these shapes. What is the sorting rule?',T:{pic:'group',items:g,w:'three shapes: '+g.map(fdesc).join(', ')},group:g,
       choices:opts,ans:opts.find(o=>o.f.fam===fam).id,
       explain:`${ruleW(fam,val)}: every shape in the group is ${fam==='k'?an(val):val}. The other rules don't fit every shape.`,explainSay:`${ruleW(fam,val)}. Every shape in the group is ${fam==='k'?an(val):val}.`,show:[]}}
   const has=it=>fam==='k'?alsoIs(it.k,val):it[fam]===val,yes=randFlat(fam==='k'?val:pick(FKINDS));
   if(fam==='c')yes.c=val;if(fam==='s')yes.s=val;
   const nos=[];while(nos.length<n-1){const it=randFlat(pick(FKINDS));if(fam==='k'&&(alsoIs(it.k,val)||alsoIs(val,it.k)))continue;if(fam==='c'&&it.c===val)continue;if(fam==='s'&&it.s===val)continue;
     if([yes,...nos].some(x=>fdesc(x)===fdesc(it)))continue;nos.push(it)}
   const ch=shuffle([yes,...nos]).map((it,i)=>fc(it,'c'+i,fdesc(it),{k:it.k,c:it.c,s:it.s}));
   return{type,key:'bel'+fam+val,skill:'shape.belongs',ask:'Pip sorted these by a rule. Which one belongs in the group?',T:{pic:'group',items:g,w:'three shapes: '+g.map(fdesc).join(', ')},group:g,
     choices:ch,ans:ch.find(o=>has(o.item)).id,
     explain:`The rule is "${ruleW(fam,val).toLowerCase()}", and only that one is ${fam==='k'?an(val):val}.`,explainSay:`The rule is ${ruleW(fam,val).toLowerCase()}. Only that one is ${fam==='k'?an(val):val}.`,show:[]}}
 case'sort3d':{/* three things that share one thing: they all roll, none roll, you can stack on all, or on none */
   const RULES=[['rolls',true,'They all roll'],['rolls',false,'None of them roll'],['stacks',true,'You can stack on all of them'],['stacks',false,'You can stack on none of them']];
   const [at,v,w]=pick(RULES),other=at==='rolls'?'stacks':'rolls';let g;
   for(;;){g=shuffle(TKINDS.filter(k=>THING[k][at]===v)).slice(0,3);if(g.length===3&&!g.every(k=>THING[k][other]===THING[g[0]][other]))break}
   const holds=([a,b])=>g.every(k=>THING[k][a]===b);
   const opts=shuffle([[at,v,w],...shuffle(RULES.filter(r=>!holds(r))).slice(0,n-1)]).map(([a,b,t],i)=>({id:'c'+i,pic:'none',w:t,say:t,f:{at:a,v:b}}));
   return{type,key:'sort3d'+at+v,skill:'shape.rule',ask:'Pip sorted these things. What is the sorting rule?',T:{pic:'things',ks:g,w:'three things: '+g.map(k=>THING[k].w).join(', ')},things:g,
     choices:opts,ans:opts.find(o=>o.f.at===at&&o.f.v===v).id,
     explain:`${w}. ${at==='rolls'?(v?'Each one has a curved side.':'Each one has flat sides.'):(v?'Each one has a flat top.':'Each one is round or pointy on top.')}`,explainSay:`${w}.`,show:[]}}
 case'copytower':{/* Grade 1 copies solid things too: which tower is built the same as Pip's? */
   const t=[pick(['box','block','can']),pick(['box','block','can']),pick(TKINDS)];const towers=[t];const key=x=>x.join();
   while(towers.length<n){const c=t.slice();if(Math.random()<.5){const j=rnd(0,2);c[j]=pick(TKINDS.filter(k=>k!==c[j]))}else{const j=rnd(0,1);[c[j],c[j+1]]=[c[j+1],c[j]]}
     if(!towers.some(x=>key(x)===key(c)))towers.push(c)}
   const lab=x=>'a tower: '+x.slice().reverse().map(k=>an(THING[k].w)).join(' on ');
   const ch=shuffle(towers.slice()).map((x,i)=>({id:'c'+i,pic:'tower',ks:x,w:lab(x),f:{ks:x}}));
   return{type,key:'ct'+key(t),skill:'shape.copy',ask:'Which tower is built just like Pip’s?',say:'Which tower is built just like Pips?',T:{pic:'tower',ks:t,w:'Pip’s tower: '+lab(t).slice(9)},model:t,
     choices:ch,ans:ch.find(o=>key(o.ks)===key(t)).id,
     explain:`Pip’s tower is ${lab(t).slice(9)}, from the bottom up: ${t.map(k=>THING[k].w).join(', then ')}.`,explainSay:`Pip’s tower is ${t.map(k=>an(THING[k].w)).join(', then ')}, from the bottom up.`,show:[]}}
 case'copy':{const id=pick(Object.keys(PICTURES)),P=PICTURES[id],right=pkinds(P);const sets=[right];const key=s=>s.slice().sort().join();
   while(sets.length<n){const s=right.slice();const j=rnd(0,s.length-1);if(Math.random()<.5)s[j]=pick(FKINDS.filter(k=>k!==s[j]&&!(s[j]==='square'&&k==='rectangle')));else if(s.length<4)s.push(pick(FKINDS));else s.splice(j,1);
     if(s.length&&!sets.some(x=>key(x)===key(s)))sets.push(s.sort())}
   const ch=shuffle(sets).map((s,i)=>({id:'c'+i,pic:'row',ks:s,w:listWords(s),say:cap(listWords(s)),f:{ks:s.slice().sort()}}));
   return{type,key:'copy'+id,skill:'shape.copy',ask:`Which shapes make ${P.w}?`,T:{pic:'picture',id,w:P.w},choices:ch,ans:ch.find(o=>key(o.f.ks)===key(right)).id,
     explain:`${cap(P.w)} is made of ${listWords(right)}.`,explainSay:`${cap(P.w)} is made of ${listWords(right)}.`,show:[]}}
 case'face':{const F=pick(FACES_ON);
   const [k,part,ans]=F;const others=shuffle(FKINDS.filter(x=>x!==ans&&!(ans==='square'&&x==='rectangle')&&!(ans==='rectangle'&&x==='square'))).slice(0,n-1);
   const ch=shuffle([ans,...others]).map((x,i)=>fc(randFlat(x,{c:'blue',s:'big'}),'c'+i,x,{k:x}));ch.forEach(o=>o.say=cap(o.f.k));
   const t=THING[k];
   return{type,key:'face'+k+part,skill:'shape.face',ask:`What shape is the ${part} of the ${t.w}?`,T:{pic:'thing',k,w:t.w,say:`What shape is the ${part} of the ${t.w}?`},
     choices:ch,ans:ch.find(o=>o.f.k===ans).id,thing:k,part,
     explain:`The ${part} of the ${t.w} is ${an(ans)}. Press it in paint and you'd see ${an(ans)}.`,explainSay:`The ${part} of the ${t.w} is ${an(ans)}.`,show:[]}}

 /* Level 4 */
 case'solid':{const k=pick(NAMED),pool=shuffle(NAMED.filter(x=>x!==k).concat(k==='cube'?['box']:[])).slice(0,n-1);
   const ch=shuffle([k,...pool]).map((x,i)=>({id:'c'+i,pic:'solid',k:x,col:pick(CNAMES),w:x==='box'?'a box':SOLID[x].name,f:{k:x}}));
   return{type,key:'solid'+k,skill:'shape.solids',ask:`Tap the ${k}.`,T:null,choices:ch,ans:ch.find(o=>o.k===k).id,
     explain:`That's the ${k}. ${SOLID[k].learn}`,explainSay:`That's the ${k}. ${SOLID[k].learn}`,show:[]}}
 case'like':{const k=pick(TKINDS.filter(x=>x!=='box')),s=THING[k].solid,pool=shuffle(NAMED.filter(x=>x!==s)).slice(0,n-1);
   const ch=shuffle([s,...pool]).map((x,i)=>({id:'c'+i,pic:'solid',k:x,col:'blue',w:SOLID[x].name,say:cap(SOLID[x].name),f:{k:x}}));
   return{type,key:'like'+k,skill:'shape.solids',ask:`The ${THING[k].w} is shaped like which solid?`,T:{pic:'thing',k,w:THING[k].w,say:`The ${THING[k].w} is shaped like which solid?`},
     choices:ch,ans:ch.find(o=>o.k===s).id,
     explain:`The ${THING[k].w} is shaped like ${an(s)}. ${SOLID[s].learn}`,explainSay:`The ${THING[k].w} is shaped like ${an(s)}.`,show:[]}}
 case'turned':{const k=pick(FKINDS);const MISS={circle:['oval','opencircle','square'],triangle:['opentri','curvytri','quad'],square:['opensq','rectangle','quad','trap'],rectangle:['opensq','curvyrect','trap','quad']};
   const T={k,v:k==='triangle'?pick(['right','tall']):k==='rectangle'?pick(['wide','tall']):'',c:pick(CNAMES),s:'big',r:k==='circle'?0:pick([30,45,135,160,200])};
   const mis=shuffle(MISS[k].slice()).slice(0,n-1).map(m=>({k:m,v:m==='rectangle'?'wide':'',c:pick(CNAMES),s:'big',r:pick([0,10,-15])}));
   /* screen readers hear what each drawing looks like, not whether it's the answer */
   const LOOK={circle:'a round shape',triangle:'a shape with 3 straight sides',square:'a shape with 4 equal sides',rectangle:'a long shape with 4 sides',
     oval:'a stretched round shape',opencircle:'a round line with a gap',opentri:'three lines with a gap',curvytri:'a shape with one bent side',
     opensq:'four lines with a gap',quad:'a slanted four-sided shape',trap:'a four-sided shape with slanted sides',curvyrect:'a long shape with one bent side'};
   const ch=shuffle([T,...mis]).map((it,i)=>fc(it,'c'+i,LOOK[it.k],{k:it.k}));
   const why={circle:'A circle is round all the way and closed. An oval is stretched, and a circle with a gap is not closed.',
     triangle:'A triangle has 3 straight sides that close up. It is still a triangle when it is turned or skinny.',
     square:'A square has 4 sides the same length and 4 square corners. Turned on its corner, it is still a square.',
     rectangle:'A rectangle has 4 straight sides and 4 square corners. Turned or standing up, it is still a rectangle.'}[k];
   return{type,key:'turned'+k,skill:'shape.turned',ask:`Which one is ${an(k)}?`,T:null,choices:ch,ans:ch.find(o=>o.f.k===k).id,want:k,
     explain:why,explainSay:why,show:[]}}
 case'stamp':{const k=pick(['cube','cone','cylinder','pyramid','box']),can=SOLID[k].faces,a=pick(can);
   /* an oval is never a print: no solid here has an oval face */
   const others=shuffle(FKINDS.filter(x=>!can.includes(x)).concat('oval')).slice(0,n-1);
   const ch=shuffle([a,...others]).map((x,i)=>({id:'c'+i,pic:'print',k:x,w:'a print of '+an(x),f:{k:x}}));
   const nm=k==='box'?'box':SOLID[k].name;
   return{type,key:'stamp'+k+a,skill:'shape.prints',ask:`Pip pressed a flat face of this ${nm} in paint. Which print did it make?`,T:{pic:'solid',k,w:an(nm),say:`Pip pressed a flat face of this ${nm} in paint. Which print did it make?`},
     choices:ch,ans:ch.find(o=>o.k===a).id,solid:k,
     explain:`The ${nm} has ${FACEWORDS[k]}, so it prints ${an(a)}.`,explainSay:`The ${nm} has ${FACEWORDS[k]}, so it prints ${an(a)}.`,show:[]}}
 case'stampback':{const p=pick(['circle','square','triangle','rectangle']);
   const makers=['cube','cone','cylinder','pyramid','box'].filter(s=>SOLID[s].faces.includes(p)),a=pick(makers);
   const others=shuffle(['cube','cone','cylinder','pyramid','sphere','box'].filter(s=>s!==a&&!SOLID[s].faces.includes(p)&&(s!=='box'||p!=='square'))).slice(0,n-1);
   const ch=shuffle([a,...others]).map((x,i)=>({id:'c'+i,pic:'solid',k:x,col:'blue',w:x==='box'?'a box':SOLID[x].name,say:x==='box'?'A box':cap(SOLID[x].name),f:{k:x}}));
   const nm=a==='box'?'box':a;
   return{type,key:'back'+p+a,skill:'shape.prints',ask:`Which solid made this ${p} print?`,T:{pic:'print',k:p,w:'a print of '+an(p),say:`Which solid made this ${p} print?`},
     choices:ch,ans:ch.find(o=>o.k===a).id,printK:p,
     explain:`The ${nm} has ${an(p)} for a flat face.${ch.some(o=>o.k==='sphere')?' A sphere has no flat face at all, so it can\'t make a print.':''}`,
     explainSay:`The ${nm} has ${an(p)} for a flat face.`,show:[]}}
 }}


/* Level 5 (Grade 3) is in make3, below */

const MAKE3={
 /* name a polygon from its number of sides */
 polyname(type,n){const k=pick(PSIDES),T=randPoly(k),nm=PNAME[k];
   const ch=shuffle([k,...shuffle(PSIDES.filter(x=>x!==k)).slice(0,n-1)]).map((x,i)=>({id:'c'+i,pic:'none',w:cap(PNAME[x]),say:cap(PNAME[x]),f:{n:x}}));
   const odd=T.v.endsWith('reg')?(k===4?' A square is a quadrilateral too.':''):` Its sides aren’t all the same length, but it is still ${an(nm)}.`;
   return{type,key:'pn'+T.v,skill:'shape.polygons',ask:'What is this shape called?',T:{pic:'flat',item:T,w:plook(T),say:'What is this shape called?'},item:T,
     choices:ch,ans:ch.find(o=>o.f.n===k).id,
     explain:`It has ${k} straight sides and ${k} vertices, so it is ${an(nm)}.${odd}`,explainSay:`It has ${k} straight sides, so it is ${an(nm)}.${odd}`,show:[]}},
 /* find the one with a given number of sides */
 polyfind(type,n){const k=pick(PSIDES),ks=shuffle([k,...shuffle(PSIDES.filter(x=>x!==k)).slice(0,n-1)]);
   const ch=ks.map((x,i)=>{const it=randPoly(x);return fc(it,'c'+i,plook(it),{n:x})});
   return{type,key:'pf'+k,skill:'shape.polygons',ask:`Tap the ${PNAME[k]}.`,T:null,choices:ch,ans:ch.find(o=>o.f.n===k).id,want:k,
     explain:`${cap(an(PNAME[k]))} has ${k} straight sides. Count the sides, or the corners: they are always the same number.`,
     explainSay:`${cap(an(PNAME[k]))} has ${k} straight sides. Count the sides, or the corners.`,show:[]}},
 /* a polygon is closed, with straight sides only */
 ispoly(type,n){const not=Math.random()<.5,nonK=shuffle(Object.keys(NOTPOLY));let ch;
   const polyItem=()=>randPoly(pick(PSIDES)),nonItem=k=>({k,v:'',c:pick(CNAMES),s:'mid',r:0});
   const looks=it=>it.k==='poly'?plook(it):NOTPOLY[it.k][0];
   if(not){const a=nonItem(nonK[0]),ps=[];while(ps.length<n-1){const it=polyItem();if(!ps.some(x=>polyN(x)===polyN(it)))ps.push(it)}
     ch=shuffle([a,...ps]).map((it,i)=>fc(it,'c'+i,looks(it),{k:it.k,poly:it.k==='poly'}));
     return{type,key:'np'+a.k,skill:'shape.ispoly',ask:'Which one is NOT a polygon?',say:'Which one is not a polygon?',T:null,choices:ch,ans:ch.find(o=>!o.f.poly).id,not:true,
       explain:`A polygon is a closed shape with only straight sides. ${NOTPOLY[a.k][1]}`,explainSay:`A polygon is a closed shape with only straight sides. ${NOTPOLY[a.k][1]}`,show:[]}}
   const a=polyItem(),ns=nonK.slice(0,n-1).map(nonItem);
   ch=shuffle([a,...ns]).map((it,i)=>fc(it,'c'+i,looks(it),{k:it.k,poly:it.k==='poly'}));
   return{type,key:'ip'+a.v,skill:'shape.ispoly',ask:'Which one is a polygon?',T:null,choices:ch,ans:ch.find(o=>o.f.poly).id,not:false,
     explain:`That one is closed and has only straight sides, so it is a polygon: ${an(pnameOf(a))}. The others have a curved side or a gap.`,
     explainSay:`That one is closed and has only straight sides, so it is a polygon. The others have a curved side or a gap.`,show:[]}},
 /* three polygons with the same number of sides that look different: what's the rule, and which one belongs? */
 polyrule(type,n){return MAKE3.polygroup(type,n)},polybelongs(type,n){return MAKE3.polygroup(type,n)},
 polygroup(type,n){const k=pick(PSIDES),vs=shuffle(PVARS(k).slice()),cs=shuffle(CNAMES.slice());
   const g=[0,1,2].map(i=>randPoly(k,{v:vs[i%vs.length],c:cs[i]}));
   const T={pic:'group',items:g,w:'three shapes: '+g.map(plook).join(', ')},nm=PNAME[k];
   if(type==='polyrule'){const ks=shuffle([k,...shuffle(PSIDES.filter(x=>x!==k)).slice(0,n-1)]);
     const ch=ks.map((x,i)=>({id:'c'+i,pic:'none',w:`All have ${x} sides`,say:`All have ${x} sides`,f:{n:x}}));
     return{type,key:'pr'+k+g.map(x=>x.v).join(),skill:'shape.polysort',ask:'Pip sorted these shapes. What is the sorting rule?',T,group:g,choices:ch,ans:ch.find(o=>o.f.n===k).id,
       explain:`All have ${k} sides: they are all ${nm}s, even though they look different.`,explainSay:`All have ${k} sides. They are all ${nm}s, even though they look different.`,show:[]}}
   const yes=randPoly(k,{v:pick(PVARS(k)),c:cs[3]}),nos=shuffle(PSIDES.filter(x=>x!==k)).slice(0,n-1).map(x=>randPoly(x,{c:pick(cs.slice(4))}));
   const ch=shuffle([yes,...nos]).map((it,i)=>fc(it,'c'+i,plook(it),{n:polyN(it)}));
   return{type,key:'pb'+k+g.map(x=>x.v).join(),skill:'shape.polysort',ask:'Pip sorted these by a rule. Which one belongs in the group?',T,group:g,choices:ch,ans:ch.find(o=>o.f.n===k).id,
     explain:`Every shape in the group has ${k} sides: they are ${nm}s. Only that one has ${k} sides too.`,explainSay:`Every shape in the group has ${k} sides. Only that one has ${k} sides too.`,show:[]}},
 /* count the faces, edges or vertices of a prism or pyramid; a wrong choice is often what you'd count from the front alone */
 count3d(type,n){const k=pick(P3KINDS),at=pick(['faces','edges','vertices']),S=POLY3[k],a=S.counts[at],seen=seenCounts(k)[at];
   const pool=[seen,a-1,a+1,a+2,a-2,a+3].filter(x=>x>0&&x!==a);const nums=[a];for(const x of pool)if(nums.length<n&&!nums.includes(x))nums.push(x);
   const ch=shuffle(nums).map((x,i)=>({id:'c'+i,pic:'none',w:String(x),say:String(x),f:{x}}));
   const what=at==='vertices'?'vertices (corners)':at,whatSay=at==='vertices'?'vertices, or corners,':at;
   const why={faces:`A ${S.name} has ${a} faces: ${faceWords(k)}. Some faces are at the back, where you can’t see them.`,
     edges:`A ${S.name} has ${a} edges. An edge is where two faces meet. The dashed lines are the edges at the back.`,
     vertices:`A ${S.name} has ${a} vertices. A vertex is a corner, where edges meet.${seen<a?' Some are at the back.':''}`}[at];
   return{type,key:'c3'+k+at,skill:'shape.'+at,ask:`How many ${what} does this ${S.name} have?`,T:{pic:'poly3',k,w:an(S.name)+', with dashed lines for the edges at the back',say:`How many ${whatSay} does this ${S.name} have?`},
     choices:ch,ans:ch.find(o=>o.f.x===a).id,solid:k,attr:at,explain:why,explainSay:why,show:[]}},
 /* which solid has these faces (or these counts)? */
 whichsolid(type,n){const k=pick(P3KINDS),S=POLY3[k],byCount=Math.random()<.5;
   /* a cube and a rectangular prism both have 6 faces, 12 edges and 8 vertices, and a square is a rectangle too, so they are never both choices when the answer is one of them */
   const twin={cube:'box',box:'cube'}[k];const pool=shuffle(P3KINDS.filter(x=>x!==k&&x!==twin)).slice(0,n-1);
   const ch=shuffle([k,...pool]).map((x,i)=>({id:'c'+i,pic:'poly3',k:x,w:POLY3[x].name,f:{k:x}}));
   /* faces of one kind are asked as "4 faces, all triangles": "4 triangle faces" would fit a square pyramid too */
   const kinds=[...new Set(S.kinds)],c=S.counts,desc=byCount?`${c.faces} faces, ${c.edges} edges and ${c.vertices} vertices`:kinds.length===1?`${c.faces} faces, all ${kinds[0]}s`:faceWords(k);
   return{type,key:'ws'+k+byCount,skill:'shape.solidfaces',ask:`Which solid has ${desc}?`,T:null,choices:ch,ans:ch.find(o=>o.f.k===k).id,solid:k,byCount,
     explain:`The ${S.name} has ${faceWords(k)}, ${c.edges} edges and ${c.vertices} vertices.`,explainSay:`The ${S.name} has ${desc}.`,show:[]}}};

/* ---------- the picture for any choice or target ---------- */
function pic(o,label=''){switch(o.pic){
  case'poly3':return poly3(o.k,label,o.opt);
  case'flat':return flat(o.item,label);case'thing':return thing(o.k,label);case'tower':return tower(o.ks,label);
  case'solid':return solid(o.k,o.col||'blue',label,null);case'print':return print(o.k,label);case'picture':return picture(o.id,label);
  case'row':return shapeRow(o.ks,label);
  case'things':return`<svg viewBox="0 0 300 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${o.ks.map((k,i)=>`<g transform="translate(${i*100} 0)">${solidBody(THING[k].solid,TCOL[k],k)}</g>`).join('')}</svg>`;
  case'group':return`<svg viewBox="0 0 300 100" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${o.items.map((it,i)=>`<g transform="translate(${i*100} 0)">${flat(it).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`).join('')}</svg>`;
  default:return''}}

/* ---------- 🏰 Pip's Block Castle: each right answer adds one piece; 8 pieces build it ---------- */
const GOAL=8;
const CASTLE=[['rectangle','yellow',28,86,.5,0],['rectangle','yellow',72,86,.5,0],['square','orange',18,64.1,.26,0],['square','orange',82,64.1,.26,0],
  ['rectangle','red',50,64.5,.36,0],['triangle','blue',18,45.9,.26,0],['triangle','blue',82,45.9,.26,0],['triangle','purple',50,41.9,.4,0]];
function castle(k){const parts=CASTLE.slice(0,k).map(([kind,c,x,y,s,r])=>`<g transform="translate(${x-50*s} ${y-50*s}) scale(${s})">${flat({k:kind,c,r,v:kind==='rectangle'?'wide':''}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`).join('');
  const ghost=CASTLE.slice(k).map(([kind,c,x,y,s])=>`<g transform="translate(${x-50*s} ${y-50*s}) scale(${s})" opacity=".14">${flat({k:kind,c:'blue',v:kind==='rectangle'?'wide':''}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`).join('');
  const flag=k>=GOAL?`<path d="M50 6 V-14" stroke="#1d1f24" stroke-width="2"/><path d="M50 -14 L66 -9 L50 -4 Z" fill="#e8412c"/>`:'';
  return`<svg viewBox="0 -18 100 120" aria-hidden="true"><rect x="0" y="99" width="100" height="3" fill="#8b6b4a"/>${ghost}${parts}${flag}</svg>`}
/* stars from a castle game: 3 = mastered (at most one slip), 2 = getting there, 1 = keep practising */
const starsFor=misses=>misses<=1?3:misses<=3?2:1;
const MASTERED=3;

const Shapes={SEAT,BOTTOM,FACES_ON,LEVELS,LATER,SKILLS,FLAT,SOLID,THING,PICTURES,COLOURS,FKINDS,NAMED,TKINDS,GOAL,MASTERED,
  POLY,PNAME,PSIDES,PVARS,POLY3,P3KINDS,NOTPOLY,poly3,layout3,seenCounts,faceWords,polyN,
  question,pic,flat,solid,thing,tower,print,picture,shapeRow,castle,corners,stands,starsFor,alsoIs,outline,listWords,an,cap,
  levelOf:n=>LEVELS.find(L=>L.n===n)};
if(typeof module!=='undefined')module.exports=Shapes;
root.Shapes=Shapes;
})(typeof window!=='undefined'?window:globalThis);
