/* Turtle Art engine: Bolt walks on paper and draws with a pen. Works in the browser (window.Turtle) and in Node (require).
   A program is a list of commands. Blocks (Blockly) and typed code both turn into this same list:
     {c:'move',n}  move n steps the way Bolt faces, drawing a line if the pen is down
     {c:'right',n} {c:'left',n}   turn on the spot by n degrees
     {c:'up'} {c:'down'}          pen up (no line) / pen down (draw again). Bolt starts with the pen down.
     {c:'repeat',n,body:[…]}      do the body n times (a repeat may hold another repeat)
     {c:'make',name,input,body}   make a block: a new command (top level only). input is a name like 'size', or null
     {c:'call',name,n}            use a block you made, with a number for its input
   n is a number, or the input's name inside a make (move size).
   Pure: parse(text) → {prog, err}, toText(prog), size(prog) (blocks: each command is 1, a repeat or make is 1 plus what is
   inside), uses.repeat/nest/pen/make(prog), run(p,prog), target(p), merge(segs), solve(p,o) (Node check script).
   A puzzle p: {at:[x,y,heading], draw:'typed code of the target picture', best, sol}. Heading 0 is up, 90 is right.
   The check compares LINES, not programs: drawn lines are joined where they lie on the same straight line, so
   move 2 + move 1 is the same as move 3, and drawing over a line again is fine. Browser: paper(el,p,o). */
(function(root){
const W=12,H=12,TOL=1e-4,MAXSTEPS=3000,MAXDEPTH=8;
const LIM={move:[1,20],turn:[1,360],repeat:[1,30]};

/* ---------- Programs ---------- */
const size=prog=>prog.reduce((s,c)=>s+1+(c.body?size(c.body):0),0);
const has=(prog,f)=>prog.some(c=>f(c)||(!!c.body&&has(c.body,f)));
const uses={
  repeat:p=>has(p,c=>c.c==='repeat'),
  nest:p=>has(p,c=>c.c==='repeat'&&has(c.body,d=>d.c==='repeat')),
  pen:p=>has(p,c=>c.c==='up'),
  make:p=>p.some(c=>c.c==='make')&&has(p,c=>c.c==='call')};
const WORD={move:'move',right:'right',left:'left',up:'penup',down:'pendown',repeat:'repeat',make:'make'};
function toText(prog,ind=''){return prog.map(c=>{
  if(c.c==='repeat')return`${ind}repeat ${c.n}\n${toText(c.body,ind+'  ')}\n${ind}end`;
  if(c.c==='make')return`${ind}make ${c.name}${c.input?' '+c.input:''}\n${toText(c.body,ind+'  ')}\n${ind}end`;
  if(c.c==='call')return`${ind}${c.name}${c.n!=null?' '+c.n:''}`;
  if(c.c==='up'||c.c==='down')return ind+WORD[c.c];
  return`${ind}${c.c} ${c.n}`}).join('\n')}
/* The same program with every number taken out: two programs with the same shape differ only in their numbers. */
const shape=prog=>JSON.stringify(prog.map(c=>({c:c.c,name:c.name,body:c.body?JSON.parse(shape(c.body)):undefined})));
const clean=prog=>prog.map(c=>{const o={c:c.c};for(const k of['n','name','input'])if(c[k]!==undefined)o[k]=c[k];if(c.body)o.body=clean(c.body);return o});

/* ---------- Typed code ----------
   One command per line is easiest, but spaces, capitals, ( ) and , don't matter: move(3), Move 3 and "forward 3" all work.
   repeat 4 … end, make square size … end. [ and ] work like a repeat's start and end. # starts a note Bolt ignores. */
const ALIAS={move:'move',forward:'move',fd:'move',go:'move',right:'right',rt:'right',left:'left',lt:'left',
  penup:'up',pu:'up',pendown:'down',pd:'down',repeat:'repeat',make:'make',end:'end',']':'end'};
const KNOWN=['move','right','left','penup','pendown','repeat','make','end'];
const NOISE=new Set(['times','steps','step','degrees','degree','[',':','do']);
function edits(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function closest(w,list){let best=null,bd=3;for(const k of list){const e=edits(w,k);if(e<bd||(e===bd&&best&&k.length<best.length)){bd=e;best=k}}return bd<=(w.length<=3?1:2)?best:null}
function tokens(text){const out=[];text.split('\n').forEach((raw,i)=>{const line=raw.replace(/#.*/,'').toLowerCase().replace(/pen\s+up/g,'penup').replace(/pen\s+down/g,'pendown')
    .replace(/turn\s+(right|left)/g,'$1').replace(/[(),;]/g,' ').replace(/\[/g,' [ ').replace(/\]/g,' ] ').replace(/:/g,' : ');
  line.split(/\s+/).filter(Boolean).forEach(w=>out.push({w,line:i+1}))});return out}
function parse(text){const T=tokens(text);let i=0;const err=(line,msg)=>({prog:null,err:{line,msg}});
  /* First find every block the child made, so a block can be used before (above) the place it is made. */
  const made={},ins=new Set();for(let k=0;k<T.length-1;k++)if(ALIAS[T[k].w]==='make'&&/^[a-z][a-z0-9_]*$/.test(T[k+1].w)&&!ALIAS[T[k+1].w]){made[T[k+1].w]=true;if(T[k+2]&&T[k+2].line===T[k].line)ins.add(T[k+2].w)}
  const isNum=w=>/^-?\d+(\.\d+)?$/.test(w);
  function num(kind,cmd,line,inputs){const t=T[i];const ex=kind==='repeat'?'repeat 4':kind==='turn'?`${cmd} 90`:kind==='call'?`${cmd} 3`:'move 3';
    if(!t||t.line!==line&&!isNum(t.w)&&!inputs.includes(t.w))return{e:`Line ${line}: “${cmd}” needs a number after it, like ${ex}.`};
    if(inputs.includes(t.w)){i++;return{v:t.w}}
    if(!isNum(t.w)){const near=inputs.length?closest(t.w,inputs):null;
      return{e:near?`Line ${t.line}: “${t.w}” isn’t a number. Did you mean ${near}?`:inputs.length?`Line ${t.line}: “${cmd}” needs a number (or ${inputs.join(' or ')}) after it, like ${ex}.`:
        ins.has(t.w)?`Line ${t.line}: “${t.w}” only means something inside the make block that has it as its input.`:`Line ${t.line}: “${cmd}” needs a number after it, like ${ex}.`}}
    const v=+t.w,[lo,hi]=LIM[kind==='call'?'move':kind];
    if(v!==Math.round(v))return{e:`Line ${t.line}: use a whole number here, like ${Math.max(lo,Math.round(v))}.`};
    if(kind!=='call'&&(v<lo||v>hi))return{e:kind==='turn'?`Line ${t.line}: Bolt can turn from ${lo} to ${hi} degrees.`:kind==='repeat'?`Line ${t.line}: a repeat goes round from ${lo} to ${hi} times.`:`Line ${t.line}: Bolt can move from ${lo} to ${hi} steps at a time.`};
    if(kind==='call'&&(v<0||v>hi))return{e:`Line ${t.line}: use a number from 0 to ${hi}.`};
    i++;while(T[i]&&NOISE.has(T[i].w)&&T[i].w!=='[')i++;return{v}}
  function list(stop,inputs,inside){const out=[];
    while(i<T.length){const t=T[i];if(NOISE.has(t.w)){i++;continue}
      const w=ALIAS[t.w];
      if(w==='end'){if(!stop)return{e:`Line ${t.line}: there’s an “end” here, but no repeat or make for it to finish.`};i++;return{out}}
      if(w==='move'||w==='right'||w==='left'){i++;const r=num(w==='move'?'move':'turn',t.w,t.line,inputs);if(r.e)return r;out.push({c:w,n:r.v,ln:t.line});continue}
      if(w==='up'||w==='down'){i++;out.push({c:w,ln:t.line});continue}
      if(w==='repeat'){i++;const r=num('repeat','repeat',t.line,inputs);if(r.e)return r;const b=list(t,inputs,'repeat');if(b.e)return b;
        if(!b.out.length)return{e:`Line ${t.line}: this repeat is empty. Put some commands between “repeat ${r.v}” and “end”.`};out.push({c:'repeat',n:r.v,body:b.out,ln:t.line});continue}
      if(w==='make'){if(inside)return{e:`Line ${t.line}: make your own block at the top, not inside a ${inside}.`};i++;const nm=T[i];
        if(!nm||nm.line!==t.line)return{e:`Line ${t.line}: give your block a name, like make square size.`};
        if(ALIAS[nm.w]||!/^[a-z][a-z0-9_]*$/.test(nm.w))return{e:`Line ${t.line}: “${nm.w}” can’t be a block’s name. Use a new word made of letters, like square.`};
        if(out.concat(stopMade).some(c=>c.c==='make'&&c.name===nm.w))return{e:`Line ${t.line}: there’s already a block called “${nm.w}”. Give this one a different name.`};
        i++;let input=null;const ip=T[i];
        if(ip&&ip.line===t.line&&!NOISE.has(ip.w)){if(ALIAS[ip.w]||made[ip.w]||ip.w===nm.w||!/^[a-z][a-z0-9_]*$/.test(ip.w))return{e:`Line ${t.line}: “${ip.w}” can’t be the input’s name. Use a different word, like ${ip.w==='size'||nm.w==='size'?'len':'size'}.`};input=ip.w;i++}
        const b=list(t,input?[input]:[],'make');if(b.e)return b;if(!b.out.length)return{e:`Line ${t.line}: the block “${nm.w}” is empty. Put commands between the make line and “end”.`};
        const m={c:'make',name:nm.w,input,body:b.out,ln:t.line};out.push(m);stopMade.push(m);continue}
      if(made[t.w]){i++;const takes=T.some((x,k)=>ALIAS[x.w]==='make'&&T[k+1]&&T[k+1].w===t.w&&T[k+2]&&T[k+2].line===x.line&&!NOISE.has(T[k+2].w));
        if(takes){const r=num('call',t.w,t.line,inputs);if(r.e)return r;out.push({c:'call',name:t.w,n:r.v,ln:t.line})}else out.push({c:'call',name:t.w,n:null,ln:t.line});continue}
      if(inputs.includes(t.w)||ins.has(t.w))return{e:`Line ${t.line}: “${t.w}” is a number for a command, like move ${t.w}. Put a command before it.`};
      if(isNum(t.w))return{e:`Line ${t.line}: the number ${t.w} needs a command before it, like move ${t.w}.`};
      const near=closest(t.w,KNOWN.concat(Object.keys(made)));
      return{e:`Line ${t.line}: Bolt doesn’t know the word “${t.w}”.${near?` Did you mean ${near}?`:' The words are move, right, left, penup, pendown, repeat, make and end.'}`}}
    if(stop)return{e:`The ${ALIAS[stop.w]==='make'?'make':'repeat'} on line ${stop.line} needs an “end” to finish it.`};
    return{out}}
  const stopMade=[];const r=list(null,[],'');
  if(r.e){const m=/^Line (\d+)/.exec(r.e)||/line (\d+)/.exec(r.e);return err(m?+m[1]:0,r.e)}
  return{prog:r.out,err:null}}

/* ---------- Running a program ---------- */
const rad=d=>d*Math.PI/180;
const norm=h=>((h%360)+360)%360;
const fix=v=>Math.abs(v-Math.round(v))<1e-9?Math.round(v):v;
function walkTo(s,n){const h=rad(s.h);return{x:fix(s.x+n*Math.sin(h)),y:fix(s.y-n*Math.cos(h)),h:s.h}}
const inside=q=>q.x>-TOL&&q.x<W+TOL&&q.y>-TOL&&q.y<H+TOL;
/* Steps: {c, n, from, to, pen, seg:[x1,y1,x2,y2] when a line is drawn, src (place in the program, like [2,0] or
   ['make' place, …]), laps:[[repeat src, lap, of]…], via (the call block's src when inside a made block)}. */
function exec(p,prog,o={}){const at=p.at||[2,10,0];let s={x:at[0],y:at[1],h:norm(at[2]||0)},pen=true;const steps=[],defs={};let stop=null;
  prog.forEach((c,i)=>{if(c.c==='make')defs[c.name]={c,i}});
  function walk(list,env,path,laps,via,depth){for(let i=0;i<list.length&&!stop;i++){const c=list[i],src=path.concat(i);
    const val=v=>typeof v==='number'?v:env&&env[v]!==undefined?env[v]:NaN;
    if(steps.length>=MAXSTEPS){stop={reason:'long'};return}
    if(c.c==='make'){if(path.length){stop={reason:'error',src,msg:'A make block must sit on its own, not inside another block.'}}continue}
    if(c.c==='move'){const n=val(c.n);if(!(n>=0)){stop={reason:'error',src,msg:`“${c.n}” only works inside the make block that has it as its input.`};return}
      const to=walkTo(s,n),st={c:'move',n,from:{...s},to,pen,src,laps,via};
      if(pen&&n>0)st.seg=[s.x,s.y,to.x,to.y];
      if(!inside(to)&&!o.free){st.edge=true;delete st.seg;steps.push(st);stop={reason:'edge'};return}
      steps.push(st);s=to;continue}
    if(c.c==='right'||c.c==='left'){const n=val(c.n);if(!(n>=0)){stop={reason:'error',src,msg:`“${c.n}” only works inside the make block that has it as its input.`};return}
      const from={...s};s={...s,h:norm(s.h+(c.c==='right'?n:-n))};steps.push({c:c.c,n,from,to:{...s},pen,src,laps,via});continue}
    if(c.c==='up'||c.c==='down'){pen=c.c==='down';steps.push({c:c.c,from:{...s},to:{...s},pen,src,laps,via});continue}
    if(c.c==='repeat'){const n=val(c.n);if(!(n>=0)){stop={reason:'error',src,msg:`“${c.n}” only works inside the make block that has it as its input.`};return}
      for(let k=1;k<=n&&!stop;k++)walk(c.body,env,src,laps.concat([[src.join('/'),k,n]]),via,depth);continue}
    if(c.c==='call'){const d=defs[c.name];if(!d){stop={reason:'error',src,msg:`There’s no block called “${c.name}” yet. Make it first.`};return}
      if(depth>=MAXDEPTH){stop={reason:'error',src,msg:`The block “${c.name}” keeps using itself, so Bolt would never finish. A made block can’t use itself.`};return}
      const n=val(c.n);if(d.c.input&&!(n>=0)){stop={reason:'error',src,msg:`“${c.n}” only works inside the make block that has it as its input.`};return}
      walk(d.c.body,d.c.input?{[d.c.input]:n}:{},[d.i],laps,via||src,depth+1)}}}
  walk(prog,null,[],[],null,0);return{steps,stop,end:s}}
const segsOf=steps=>steps.filter(st=>st.seg).map(st=>st.seg);

/* ---------- Lines: join the drawn lines that lie on one straight line ---------- */
function line(sg){const [x1,y1,x2,y2]=sg;let t=Math.atan2(y2-y1,x2-x1)*180/Math.PI;t=((t%180)+180)%180;if(t>180-1e-6)t=0;
  const tr=rad(t),cx=Math.cos(tr),sy=Math.sin(tr),off=-sy*x1+cx*y1;let a=cx*x1+sy*y1,b=cx*x2+sy*y2;if(a>b)[a,b]=[b,a];
  return{k:Math.round(t*1000)+'|'+Math.round(off*1000),a,b,cx,sy,off}}
function merge(segs){const m={};for(const sg of segs){const L=line(sg);if(L.b-L.a<1e-9)continue;(m[L.k]=m[L.k]||{cx:L.cx,sy:L.sy,off:L.off,iv:[]}).iv.push([L.a,L.b])}
  for(const k in m){const iv=m[k].iv.sort((p,q)=>p[0]-q[0]),out=[];for(const v of iv){const z=out[out.length-1];if(z&&v[0]<=z[1]+TOL)z[1]=Math.max(z[1],v[1]);else out.push([v[0],v[1]])}m[k].iv=out}
  return m}
/* Parts of A that are not in B, as lines [x1,y1,x2,y2]. */
function minus(A,B){const out=[];for(const k in A){const {cx,sy,off}=A[k],bs=B[k]?B[k].iv:[];
  for(const [a,b] of A[k].iv){let cur=[[a,b]];for(const [c,d] of bs)cur=cur.flatMap(([u,v])=>d<=u+TOL||c>=v-TOL?[[u,v]]:[[u,Math.max(u,c)],[Math.min(v,d),v]]).filter(([u,v])=>v-u>1e-3);
    for(const [u,v] of cur)out.push([u*cx-off*sy,u*sy+off*cx,v*cx-off*sy,v*sy+off*cx].map(z=>Math.round(z*1e6)/1e6))}}return out}
function within(sg,T){const L=line(sg),t=T[L.k];return!!t&&t.iv.some(([a,b])=>L.a>=a-TOL&&L.b<=b+TOL)}
const total=M=>Object.values(M).reduce((s,m)=>s+m.iv.reduce((z,[a,b])=>z+b-a,0),0);

/* The target picture: the puzzle's draw code, run from the puzzle's start. Saved on the puzzle (_t). */
function target(p){if(p._t)return p._t;let segs=p.segs;if(!segs){const r=parse(p.draw);if(r.err)throw new Error(`${p.id}: draw code: ${r.err.msg}`);
  const x=exec(p,r.prog,{free:true});segs=segsOf(x.steps)}
  Object.defineProperty(p,'_t',{value:merge(segs),enumerable:false,configurable:true});return p._t}

/* Run a program on a puzzle: {ok, reason:'empty'|'edge'|'long'|'error'|'extra'|'missing', msg, steps, stopAt, firstOff, missing, extra, end}
   firstOff: the first step that drew a line that isn't in the picture. Without a target (free drawing) ok is true. */
function run(p,prog,o={}){const x=exec(p,prog,o),steps=x.steps,res={steps,end:x.end,stopAt:steps.length?steps.length-1:null,firstOff:null,missing:[],extra:[]};
  if(!steps.length&&!x.stop)return{...res,ok:false,reason:'empty'};
  if(x.stop)return{...res,ok:false,reason:x.stop.reason,msg:x.stop.msg,errSrc:x.stop.src};
  if(!p.draw&&!p.segs)return{...res,ok:true,reason:''};
  const T=target(p),D=merge(segsOf(steps));res.firstOff=steps.findIndex(st=>st.seg&&!within(st.seg,T));if(res.firstOff<0)res.firstOff=null;
  res.missing=minus(T,D);res.extra=minus(D,T);
  if(res.extra.length)return{...res,ok:false,reason:'extra'};
  if(res.missing.length)return{...res,ok:false,reason:'missing'};
  return{...res,ok:true,reason:''}}

/* ---------- The check script's solver ----------
   Finds the fewest blocks that draw the picture, using moves o.moves, turns o.angles (right and left), pen up/down if
   o.pen, and repeats with o.counts (o.nest = how deep repeats can go inside repeats, o.maxBody = most blocks inside one).
   Iterative deepening on the number of blocks. Every line drawn must be part of the picture (otherwise that program is
   dropped), which keeps the search small. Made blocks (make) are not searched: the check proves they save blocks by
   comparing the puzzle's own program with this search. */
function solve(p,o){const T=target(p),need=total(T),at=p.at||[2,10,0],cap=o.cap||12,tlimit=Date.now()+(o.ms||60000);
  const MV=o.moves,AN=o.angles,CN=o.counts||[],NEST=o.nest||0,MB=o.maxBody||8,MAXM=Math.max(...MV);
  const ck=cov=>Object.keys(cov).sort().map(k=>k+':'+cov[k].map(([a,b])=>a.toFixed(3)+'-'+b.toFixed(3)).join(',')).join(';');
  /* Each straight line Bolt might draw is looked up once: is it on the picture, and which picture line is it part of. */
  const segc=new Map();function seg(x1,y1,x2,y2){const k=`${x1.toFixed(4)},${y1.toFixed(4)},${x2.toFixed(4)},${y2.toFixed(4)}`;let v=segc.get(k);
    if(!v){const sg=[x1,y1,x2,y2];v=within(sg,T)?line(sg):false;segc.set(k,v)}return v}
  const ivlen=iv=>iv.reduce((z,[a,b])=>z+b-a,0);
  function addCov(cov,L){const old=cov[L.k]||[];if(old.some(([a,b])=>L.a>=a-TOL&&L.b<=b+TOL))return[cov,0];
    const iv=old.concat([[L.a,L.b]]).sort((p,q)=>p[0]-q[0]),out=[];
    for(const v of iv){const z=out[out.length-1];if(z&&v[0]<=z[1]+TOL)z[1]=Math.max(z[1],v[1]);else out.push([v[0],v[1]])}
    const n={...cov};n[L.k]=out;return[n,ivlen(out)-ivlen(old)]}
  /* Apply one command; null if it draws off the picture or leaves the paper. With cov null only Bolt's pose is kept. */
  function ap(s,c){if(c.c==='move'){const to=walkTo(s,c.n);if(!inside(to))return null;let cov=s.cov,got=s.got;
      if(s.pen){const L=seg(s.x,s.y,to.x,to.y);if(!L)return null;if(cov){const [n,d]=addCov(cov,L);cov=n;got+=d}}return{x:to.x,y:to.y,h:s.h,pen:s.pen,cov,got}}
    if(c.c==='right'||c.c==='left')return{...s,h:norm(s.h+(c.c==='right'?c.n:-c.n))};
    if(c.c==='up'||c.c==='down')return{...s,pen:c.c==='down'};
    if(c.c==='repeat'){if(s.cov&&!ap({...s,cov:null},c))return null;for(let k=0;k<c.n&&s;k++)for(const d of c.body){s=ap(s,d);if(!s)return null}return s}
    return null}
  const turn=c=>c&&(c.c==='right'||c.c==='left')?(c.c==='right'?c.n:-c.n):null;
  /* The single commands worth trying after `prev`. Never two that one block could do: move a, move b with a + b on the
     menu; two turns that add up to a turn on the menu (or to nothing); pen up straight after pen down. */
  function prims(s,prev){const out=[];
    for(const n of MV)if(!(prev&&prev.c==='move'&&prev.n+n<=MAXM))out.push({c:'move',n});
    const pt=turn(prev);for(const a of AN)for(const d of a===180?['right']:['right','left']){const t=d==='right'?a:-a;
      if(pt!=null){const z=norm(pt+t);if(z===0||AN.includes(z)||AN.includes(360-z))continue}out.push({c:d,n:a})}
    if(o.pen&&!(prev&&(prev.c==='up'||prev.c==='down')))out.push(s.pen?{c:'up'}:{c:'down'});return out}
  /* Every body a repeat could hold when it starts at pose s (lap 1 must stay on the picture). Saved by pose. */
  const cache=new Map();
  function bodyList(s,depth,B){const key=`${s.x.toFixed(4)},${s.y.toFixed(4)},${s.h.toFixed(3)},${s.pen}|${depth}|${B}`;let L=cache.get(key);if(L)return L;
    L=[];const walk=(q,seq,cost,prev)=>{if(Date.now()>tlimit)return;for(const c of pieces(q,B-cost,depth,prev)){const q2=ap(q,c.node);if(!q2)continue;
      const nseq=seq.concat([c.node]);if(nseq.some(d=>d.c==='move'||d.c==='repeat'))L.push([nseq,cost+c.cost]);if(cost+c.cost<B)walk(q2,nseq,cost+c.cost,c.node)}};
    walk({x:s.x,y:s.y,h:s.h,pen:s.pen,cov:null,got:0},[],0,null);cache.set(key,L);return L}
  function* pieces(s,budget,depth,prev){for(const c of prims(s,prev))yield{node:c,cost:1};
    if(depth<NEST&&budget>=3)for(const [body,bc] of bodyList(s,depth+1,Math.min(MB,budget-1)))for(const n of CN)yield{node:{c:'repeat',n,body},cost:1+bc}}
  const s0={x:at[0],y:at[1],h:norm(at[2]||0),pen:true,cov:{},got:0};let found=null,limit=0,memo;
  function dfs(s,prog,cost,prev){if(found||Date.now()>tlimit)return;if(Math.abs(s.got-need)<1e-3){found=prog;return}if(cost>=limit)return;
    const key=`${s.x.toFixed(3)},${s.y.toFixed(3)},${s.h.toFixed(2)},${s.pen}|${ck(s.cov)}`,m=memo.get(key);if(m!==undefined&&m<=cost)return;memo.set(key,cost);
    for(const c of pieces(s,limit-cost,0,prev)){const s2=ap(s,c.node);if(!s2)continue;dfs(s2,prog.concat([c.node]),cost+c.cost,c.node);if(found)return}}
  for(limit=1;limit<=cap&&!found;limit++){memo=new Map();dfs(s0,[],0,null);if(Date.now()>tlimit)return{timeout:true,limit}}
  return found?{prog:found,blocks:size(found)}:null}

/* ---------- Browser: the paper Bolt draws on ---------- */
const U=40;
const CSS=`.tpaper{width:100%;height:auto;display:block;border-radius:18px;background:light-dark(#fffdf6,#1c1d22);border:3px solid var(--line);touch-action:manipulation}
.tpaper .gd{fill:light-dark(#c9ccd4,#454a55)}
.tpaper .tg{fill:none;stroke:light-dark(#9fb7c2,#4f6b78);stroke-width:9;stroke-linecap:round;stroke-linejoin:round;opacity:.55}
.tpaper .ink{fill:none;stroke:var(--accent2,#0a7ea4);stroke-width:5;stroke-linecap:round}
.tpaper .ink.draw{animation:inkdraw var(--d,.3s) linear both}
@keyframes inkdraw{from{stroke-dashoffset:var(--l)}to{stroke-dashoffset:0}}
.tpaper .miss{fill:none;stroke:#e07a1f;stroke-width:6;stroke-dasharray:8 9;stroke-linecap:round}
.tpaper .xtra{fill:none;stroke:#e8412c;stroke-width:7;stroke-linecap:round}
.tpaper .xtra.blink{animation:xb .45s 4 alternate}
@keyframes xb{to{opacity:.25}}
.tpaper .walk{fill:none;stroke:light-dark(#9aa0ad,#6c717c);stroke-width:2.5;stroke-dasharray:3 7;stroke-linecap:round}
.tpaper .bot{transition:transform var(--t,.3s) linear}
.tpaper .nose{transition:transform var(--r,.25s) ease-out}
.tpaper .tip{stroke:#26282e;stroke-width:2.5}
.tpaper .tip.up{fill:#fff}.tpaper .tip.dn{fill:#26282e}
.tpaper .edgehit{fill:none;stroke:#e8412c;stroke-width:6}
@media(prefers-reduced-motion:reduce){.tpaper .bot,.tpaper .nose{transition:none}.tpaper .ink.draw,.tpaper .xtra.blink{animation:none}}`;
function style(){if(typeof document==='undefined'||document.getElementById('turtle-css'))return;const s=document.createElement('style');s.id='turtle-css';s.textContent=CSS;document.head.appendChild(s)}
const NOSE=`<g class="nose"><path d="M0 -30 L-9 -19 H9 Z" fill="#ffcf3d" stroke="#8a6400" stroke-width="2" stroke-linejoin="round"/></g>`;
const facing=h=>{h=norm(Math.round(h));return{0:'up',90:'right',180:'down',270:'left'}[h]||(h<90?'up and right':h<180?'down and right':h<270?'down and left':'up and left')};
/* Words for a screen reader: what the target picture is. */
function describe(p){const T=target(p),n=Object.values(T).reduce((s,m)=>s+m.iv.length,0);return p.alt||`A picture made of ${n} straight line${n===1?'':'s'}`}
function paper(el,p,o={}){style();const at=p.at||[2,10,0],free=!p.draw&&!p.segs;let timers=[],busy=false,rot=0;
  const gd=[];for(let y=0;y<=H;y++)for(let x=0;x<=W;x++)gd.push(`<circle class="gd" cx="${x*U}" cy="${y*U}" r="${x%2||y%2?2:3.2}"/>`);
  const tg=free?'':minus(target(p),{}).map(([a,b,c,d])=>`<line class="tg" x1="${a*U}" y1="${b*U}" x2="${c*U}" y2="${d*U}"/>`).join('');
  el.innerHTML=`<svg class="tpaper" viewBox="-14 -14 ${W*U+28} ${H*U+28}" role="img" aria-label="${free?'Empty paper for drawing':describe(p)+'. Bolt starts facing '+facing(at[2]||0)+'.'}">
    <g>${gd.join('')}</g><g class="tgs">${tg}</g><g class="walks"></g><g class="inks"></g><g class="diff"></g>
    <g class="bot"><g transform="scale(.5) translate(-50 -50)">${typeof Bolt!=='undefined'?Bolt.inner():'<circle cx="50" cy="50" r="34" fill="#1594bd"/>'}</g>${NOSE}<circle class="tip dn" r="6"/></g></svg>`;
  const svg=el.querySelector('svg'),bot=svg.querySelector('.bot'),nose=svg.querySelector('.nose'),tip=svg.querySelector('.tip'),inks=svg.querySelector('.inks'),walks=svg.querySelector('.walks'),diff=svg.querySelector('.diff');
  const mood=m=>{svg.classList.remove('happy','bonk');if(m)svg.classList.add(m)};
  const place=(q,ms)=>{bot.style.setProperty('--t',(ms||0)/1000+'s');bot.style.transform=`translate(${q.x*U}px,${q.y*U}px)`};
  const face=(h,ms)=>{let t=h;while(t-rot>180)t-=360;while(rot-t>180)t+=360;rot=t;nose.style.setProperty('--r',(ms||0)/1000+'s');nose.style.transform=`rotate(${rot}deg)`};
  const penShow=d=>{tip.classList.toggle('dn',d);tip.classList.toggle('up',!d)};
  function stop(){timers.forEach(clearTimeout);timers=[];busy=false;api.busy=false}
  function reset(){stop();inks.innerHTML='';walks.innerHTML='';diff.innerHTML='';rot=norm(at[2]||0);place({x:at[0],y:at[1]},0);face(rot,0);penShow(true);mood('')}
  const ln=(cls,[a,b,c,d],extra='')=>`<line class="${cls}" x1="${a*U}" y1="${b*U}" x2="${c*U}" y2="${d*U}"${extra}/>`;
  function showDiff(res){diff.innerHTML=res.missing.map(s=>ln('miss',s)).join('')+res.extra.map(s=>ln('xtra blink',s)).join('')}
  function flashStep(st,ms=1800){if(!st||!st.seg)return;const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.innerHTML=ln('xtra blink',st.seg);diff.appendChild(e);timers.push(setTimeout(()=>e.remove(),ms))}
  /* Draw everything at once (no animation): for Watch me's last picture and for reduced motion. */
  function still(steps){inks.innerHTML=steps.filter(s=>s.seg).map(s=>ln('ink',s.seg)).join('');const z=steps[steps.length-1];if(z){place(z.to,0);face(z.to.h,0);penShow(z.pen)}}
  function play(res,opt={}){reset();busy=true;api.busy=true;const steps=res.steps,n=steps.length;
    const base=typeof opt.speed==='number'?opt.speed:{slow:1000,fast:110}[opt.speed]||420,ms=opt.speed==='slow'?base:Math.max(45,Math.round(base*Math.min(1,Math.max(.22,24/Math.max(1,n)))));
    let t=0;steps.forEach((st,i)=>{const d=st.c==='move'?ms*Math.min(2.2,Math.max(1,Math.sqrt(st.n)/1.3)):st.c==='up'||st.c==='down'?ms*.6:ms*.8;
      timers.push(setTimeout(()=>{if(opt.onStep)opt.onStep(st,i);
        if(st.c==='move'){if(st.edge){const q=walkTo(st.from,Math.min(st.n,.6));place(q,d*.5);mood('bonk');svg.insertAdjacentHTML('beforeend',`<rect class="edgehit" x="-6" y="-6" width="${W*U+12}" height="${H*U+12}" rx="10"/>`);timers.push(setTimeout(()=>{const r=svg.querySelector('.edgehit');if(r)r.remove()},1400));if(o.sound)o.sound('bump');return}
          place(st.to,A11Y()?0:d);if(st.seg){const L=Math.hypot(st.seg[2]-st.seg[0],st.seg[3]-st.seg[1])*U;inks.insertAdjacentHTML('beforeend',ln('ink draw',st.seg,` style="stroke-dasharray:${L};--l:${L};--d:${d/1000}s"`))}
          else walks.insertAdjacentHTML('beforeend',ln('walk',[st.from.x,st.from.y,st.to.x,st.to.y]));if(o.sound)o.sound(st.pen?'step':'off')}
        else if(st.c==='right'||st.c==='left'){face(st.to.h,A11Y()?0:d*.9);if(o.sound)o.sound('turn')}
        else{penShow(st.c==='down');if(o.sound)o.sound(st.c==='down'?'on':'off')}},t));t+=d});
    timers.push(setTimeout(()=>{busy=false;api.busy=false;if(res.ok)mood('happy');if(!free&&!res.ok&&(res.reason==='extra'||res.reason==='missing'))showDiff(res);
      if(o.sound)o.sound(res.ok?'win':res.reason==='edge'?'':'stop');if(opt.onDone)opt.onDone(res)},t+(n?250:0)))}
  const api={reset,play,stop,still,showDiff,flashStep,busy:false,svg};reset();return api}
const A11Y=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

const T={W,H,LIM,size,has,uses,toText,shape,clean,parse,exec,run,target,merge,minus,within,solve,facing,describe,paper,MAXSTEPS};
root.Turtle=T;if(typeof module!=='undefined'&&module.exports)module.exports=T;
})(typeof window!=='undefined'?window:globalThis);
