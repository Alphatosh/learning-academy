/* Tracing check for Writing Workshop. Run from the repo root:  node writing-workshop/tests/tracekeys.js
   Traces every letter and number with made-up finger lines, for both bands and every accepted stroke order:
   - must PASS: a perfect trace, wobbly traces (a smooth wobble up to half the path width, plus a shift), shifted, slightly smaller,
     a little overshoot at the end, cross bars drawn either way, and a Rookie lifting part-way and carrying on;
   - must FAIL: backwards (and circles the wrong way round), strokes in the wrong order, half a stroke (Pros),
     scribbles, and another letter's strokes;
   and checks the letter data itself (inside the guide lines, joined-up paths, spoken help, start-dot questions). */
const W=require('../shared/writing.js');
const fails=[];let n=0;const bad=m=>{if(fails.length<40)fails.push(m)};
let seed=+process.env.SEED||7;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const cs=W.ALL;

/* a smooth wobble: random values every ~12 points, blended */
function wobble(pts,amp){const k=12,ctl=[];for(let i=0;i<=pts.length/k+2;i++)ctl.push([rand()*2-1,rand()*2-1]);
  return pts.map((p,i)=>{const j=Math.floor(i/k),t=i/k-j,a=ctl[j],b=ctl[j+1],s=(1-Math.cos(t*Math.PI))/2;
    const dx=a[0]*(1-s)+b[0]*s,dy=a[1]*(1-s)+b[1]*s,m=Math.hypot(dx,dy)||1,r=Math.min(1,m);return[p[0]+dx/m*r*amp,p[1]+dy/m*r*amp]})}
const shift=(pts,dx,dy)=>pts.map(p=>[p[0]+dx,p[1]+dy]);
const scale=(pts,c,f)=>pts.map(p=>[c[0]+(p[0]-c[0])*f,c[1]+(p[1]-c[1])*f]);
/* real pens give uneven spacing: keep a random share of points */
const uneven=pts=>{const o=pts.filter((p,i)=>i===0||i===pts.length-1||rand()<.6);return o};
const penOf=st=>st.dot?[st.pts[0],[st.pts[0][0]+1,st.pts[0][1]+1]]:st.pts.map(p=>p.slice());
function traceAll(ch,band,variant,fn){const g=W.glyph(ch),t=W.Tracer(g,band);let ok=true;
  for(const st of g.variants[variant]){const r=t.attempt(fn(penOf(st),st,g));if(!r.pass){ok=false;break}}
  return ok&&t.done}

/* ---------- data checks ---------- */
for(const ch of cs){const g=W.glyph(ch);
  if(!g)bad('missing '+ch);
  g.variants.forEach((v,vi)=>v.forEach((st,si)=>{
    for(const p of st.pts)if(p[0]<-2||p[0]>102||p[1]<-2||p[1]>152)bad(`${ch} v${vi} s${si} outside the guide: ${p.map(Math.round)}`);
    if(g.kind!=='small')for(const p of st.pts)if(p[1]>107)bad(`${ch} capital/number below baseline`);
    if(g.kind==='small'&&'gjpqy'.indexOf(ch)<0)for(const p of st.pts)if(p[1]>103)bad(`${ch} goes below the baseline`);
    if(!st.dot&&st.len<10)bad(`${ch} stroke too short`);
    /* paths must join up: each part starts where the last ended */
    let pos=null;for(const s of st.segs){if(s[0]==='A'){const a=s[5]*Math.PI/180,p=[s[1]+s[3]*Math.cos(a),s[2]+s[4]*Math.sin(a)];
        if(pos&&W.dist(pos,p)>2)bad(`${ch} v${vi} s${si}: arc doesn't start where the line ended (${W.dist(pos,p).toFixed(1)} units)`);
        const b=s[6]*Math.PI/180;pos=[s[1]+s[3]*Math.cos(b),s[2]+s[4]*Math.sin(b)]}else pos=[s[1],s[2]]}
    if(!st.talk||/undefined|NaN/.test(st.talk))bad(`${ch} talk: ${st.talk}`)}));
  for(const k of ['say','label','example','exampleSay'])if(!g[k]||/undefined/.test(g[k]))bad(`${ch} ${k}`);
  const q=W.startQuestion(g);if(q.length<2)bad(`${ch}: start question has only ${q.length} dot(s)`);
  if(q.filter(d=>d.ok).length!==1)bad(`${ch}: start question needs exactly one right dot`);
  for(const d of q)if(!d.ok&&g.variants.some(v=>W.dist(v[0].pts[0],d.p)<=W.TOL.rookie.start))bad(`${ch}: a wrong dot is an accepted start`);
  for(const d of q)for(const e of q)if(d!==e&&W.dist(d.p,e.p)<22)bad(`${ch}: start dots too close together`)}
for(const L of W.LEVELS)for(const c of L.list)if(!W.glyph(c))bad('level '+L.n+' has unknown '+c);

/* ---------- must pass ---------- */
for(const band of ['rookie','pro'])for(const ch of cs){const g=W.glyph(ch),T=W.TOL[band];
  g.variants.forEach((v,vi)=>{
    n++;if(!traceAll(ch,band,vi,p=>p))bad(`${band} ${ch} v${vi}: perfect trace failed`);
    for(let i=0;i<150;i++){n++;const amp=T.path*(.2+.3*rand()),ang=rand()*Math.PI*2,sh=T.path*.3*rand();
      if(!traceAll(ch,band,vi,(p,st)=>st.dot?p:uneven(shift(wobble(p,amp),Math.cos(ang)*sh,Math.sin(ang)*sh))))bad(`${band} ${ch} v${vi}: wobbly trace failed (wobble ${amp.toFixed(1)}, shift ${sh.toFixed(1)})`)}
    n++;if(!traceAll(ch,band,vi,(p,st,g)=>scale(p,[g.cx,(g.box[1]+g.box[3])/2],.94)))bad(`${band} ${ch} v${vi}: slightly smaller trace failed`);
    n++;if(!traceAll(ch,band,vi,(p,st)=>{if(st.dot||p.length<3)return p;const a=p[p.length-2],b=p[p.length-1],d=W.dist(a,b)||1;return p.concat([[b[0]+(b[0]-a[0])/d*5,b[1]+(b[1]-a[1])/d*5]])}))bad(`${band} ${ch} v${vi}: small overshoot failed`);
    n++;if(!traceAll(ch,band,vi,(p,st)=>st.cross?p.slice().reverse():p))bad(`${band} ${ch} v${vi}: cross bar drawn the other way failed`)})}

/* Rookies may lift part-way and carry on from where they stopped */
for(const ch of cs){const g=W.glyph(ch);const t=W.Tracer(g,'rookie');let ok=true;
  for(const st of g.variants[0]){const p=penOf(st);if(st.dot||p.length<12){if(!t.attempt(p).pass)ok=false;continue}
    const cut=Math.floor(p.length*.45),r1=t.attempt(p.slice(0,cut+1));n++;
    if(r1.pass||!r1.partial){bad(`rookie ${ch}: half a stroke should wait for the rest (${JSON.stringify(r1)})`);ok=false;break}
    if(!t.attempt(p.slice(cut)).pass){bad(`rookie ${ch}: carrying on after a lift failed`);ok=false;break}}
  if(ok&&!t.done)bad(`rookie ${ch}: not finished after lift-and-carry-on`)}

/* ---------- must fail ---------- */
const sameShape=(a,b)=>a.src.replace('~','')===b.src.replace('~','');
for(const band of ['rookie','pro'])for(const ch of cs){const g=W.glyph(ch);
  g.variants.forEach((v,vi)=>v.forEach((st,si)=>{
    /* set up a tracer that has done strokes 0..si-1 of this variant */
    const fresh=()=>{const t=W.Tracer(g,band);for(let k=0;k<si;k++)t.attempt(penOf(v[k]));return t};
    if(!st.dot&&!st.cross){n++;const t=fresh(),r=t.attempt(st.pts.slice().reverse());
      const okOther=t.g.variants.some(x=>x[si]&&W.check(x[si],st.pts.slice().reverse(),W.TOL[band]).pass);
      if(r.pass&&!okOther)bad(`${band} ${ch} v${vi} s${si}: backwards trace passed`);
      else if(vi===0&&!r.pass&&!r.partial&&r.reason!=='backwards')bad(`${band} ${ch} v${vi} s${si}: backwards trace said "${r.reason}"`)}
    /* the next stroke first */
    const nx=v[si+1];if(nx){n++;const t=fresh(),r=t.attempt(penOf(nx));
      const legit=g.variants.some(x=>x[si]&&sameShape(x[si],nx));
      if(r.pass&&!legit)bad(`${band} ${ch} v${vi}: stroke ${si+2} before stroke ${si+1} passed`)}
    /* half a stroke (Pros must fail) */
    if(band==='pro'&&!st.dot&&st.pts.length>10){n++;const t=fresh(),r=t.attempt(st.pts.slice(0,Math.floor(st.pts.length*.55)));if(r.pass&&t.live.includes(vi))bad(`pro ${ch} s${si}: half a stroke passed`)}
    /* scribbles */
    for(let i=0;i<20;i++){n++;const t=fresh();let p=[[st.pts[0][0],st.pts[0][1]]];for(let k=0;k<80;k++){const l=p[p.length-1];p.push([l[0]+(rand()*2-1)*12,l[1]+(rand()*2-1)*12])}
      const r=t.attempt(p);if(r.pass&&!st.dot)bad(`${band} ${ch} s${si}: scribble passed`)}}))}

/* another letter's strokes must not finish this letter (unless the shapes really are the same) */
const lookalike=[];
for(const band of ['rookie','pro'])for(const a of cs)for(const b of cs){if(a===b)continue;n++;
  const g=W.glyph(b),t=W.Tracer(g,band),used=[];for(const st of W.glyph(a).variants[0]){if(t.done)break;used.push(st);if(!t.attempt(penOf(st)).pass)break}
  /* a letter whose strokes start the same way as another's (E then F, I then T) is finished by those strokes: fine */
  if(t.done){const A=used.flatMap(s=>s.pts),B=g.variants[t.live[0]].flatMap(s=>s.pts),h=(X,Y)=>Math.max(...X.map(p=>Math.min(...Y.map(q=>W.dist(p,q)))));
    if(Math.max(h(A,B),h(B,A))<=Math.max(W.TOL[band].path,W.TOL[band].start))lookalike.push(`${band}: ${a}→${b}`);else bad(`${band}: tracing ${a} finished ${b}`)}}

console.log(`Writing Workshop tracing check: ${n} traces, ${cs.length} letters and numbers.`);
if(lookalike.length)console.log('Same shape, so allowed: '+lookalike.join(', '));
if(fails.length){console.log('PROBLEMS:\n'+fails.join('\n'));process.exit(1)}else console.log('No problems.');
