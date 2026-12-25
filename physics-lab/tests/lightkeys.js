/* Answer-key and science checks for 🔦 Light & Shadows. Run from the repo root:
     node physics-lab/tests/lightkeys.js
   It loads light/light.js (the same file the page uses) and checks that:
   - every experiment's answer key is what its own model shows, is one of the choices, and wins clearly;
   - the numbers and times in each question are the ones its picture uses;
   - the models keep the facts in plans/physics-lab-plan.md true, worked out again here in a different way: light goes only in
     straight lines (thousands of rays tried against the cards), the list of transparent, translucent and opaque things, shadows
     grow when the shape and the lamp get closer, shadows are long in the morning and evening, shortest at midday and always
     point away from the Sun, and a mirror reflects at the same angle the light came in (checked with vectors);
   - every step of every "try each one" in Learn shows a difference;
   - every Laser Mirrors board can be solved, isn't solved at the start, needs every mirror on the way to be right, and agrees with a
     second beam tracer written here; Level 1 boards need clear glass and have a wrong turn that ends in frosted glass;
   - every Shadow Match round has exactly one right place or time, which isn't the start, and Newt's Spark Token help is right;
   - the safety note is on the page (the Sun, and lasers), and nothing tells a child to look at the Sun or use a laser at home.
   Exits with code 1 if anything fails. */
const L=require('../light/light.js');
const fs=require('fs'),path=require('path');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};
const near=(a,b,e=1e-6)=>Math.abs(a-b)<e;

/* ---------- Experiments ---------- */
for(const V of L.LEVELS){console.log(`Level ${V.n}: ${V.name}`);
  ok(V.skill.startsWith('phys.'),`level ${V.n}: skill ID ${V.skill} should start with phys.`);
  ok(V.practice.length===5,`level ${V.n}: has ${V.practice.length} experiments, not 5`);ok(V.learn.length>=3,`level ${V.n}: needs 3 Learn tabs`);
  ok(L.GAMES[V.game]&&V.play.length===4,`level ${V.n}: needs a known game with 4 rounds`);
  V.practice.forEach((it,k)=>{const w=`level ${V.n} experiment ${k+1}`,got=L.outcome(it),ch=L.choices(it),q=it.ask;
    ok(got===it.key,`${w}: key says ${it.key}, the model shows ${got}`);ok(ch.filter(c=>c.id===it.key).length===1,`${w}: the key ${it.key} isn't one of the choices`);
    ok(ch.length===3&&new Set(ch.map(c=>c.label)).size===3,`${w}: needs 3 different choices`);
    ok(it.why&&it.why.opts.length===3&&it.why.a>=0&&it.why.a<3&&new Set(it.why.opts).size===3,`${w}: needs 3 different why choices and a right one`);ok(q&&it.result,`${w}: needs a question and a result`);
    if(it.kind==='shadow'){const a=L.shadow(it.a).tall,b=L.shadow(it.b).tall;ok(it.key==='same'||Math.abs(a-b)>=15,`${w}: shadows of ${a} and ${b} cm are too close to call`);ok(Math.max(a,b)<=88,`${w}: the shadow goes off the top of the wall`)}
    if(it.kind==='move'){const m=L.move(it.a);ok(Math.abs(m.a.tall-m.b.tall)>=10,`${w}: the shadow hardly changes`);ok(Math.max(m.a.tall,m.b.tall)<=88,`${w}: the shadow goes off the wall`)}
    const says=h=>h===12?/midday/i.test(q):new RegExp(`\\b${h>12?h-12:h}\\b.*${h>12?'afternoon':'morning'}`).test(q);
    if(it.kind==='sun'||it.kind==='sundir')[it.a,it.b].filter(Boolean).forEach(s=>ok(says(s.hour),`${w}: the question doesn't say ${L.hourName(s.hour)}`));
    if(it.kind==='sunmove')[it.a.from,it.a.to].forEach(h=>ok(says(h),`${w}: the question doesn't say ${L.hourName(h)}`));
    if(it.kind==='sun'){const a=L.sun(it.a.hour).long,b=L.sun(it.b.hour).long;ok(it.key==='same'?near(a,b):Math.abs(a-b)>.3,`${w}: too close to call`)}
    if(it.kind==='mirror'&&it.a.in){ok(q.includes(it.a.in+'°'),`${w}: the question doesn't say ${it.a.in}°`);const s=it.a.stars;ok(s.length===3&&s.every((a,i)=>!i||a-s[i-1]>=20),`${w}: stars too close together`)}
    if(it.kind==='board'){const r=L.trace(it.a.bd,it.a.set);ok(r.used.length===L.mirrors(it.a.bd).length,`${w}: a mirror isn't used`);ok(q.includes(it.a.set[0]===45?'/':'\\'),`${w}: the question draws the mirror the wrong way`)}
    if(it.kind==='through')it.a.mats.forEach(m=>{const words=L.MATS[m].name.toLowerCase();ok(words.split(' ').every(x=>q.toLowerCase().includes(x)),`${w}: the question doesn't name ${words}`)})})}
/* the right reasons, written out again here (part of each), so marking the wrong one as right is caught */
const WHY=[['straight lines','Light goes straight through','scattered','foil is opaque','One straight line fits'],['rabbit blocks more','only the cat’s place','tree blocks less','lamp is closer to the cat','so close to its lamp'],
  ['low in the sky','lower in the sky by 4','on the far side','lower at 3','just as high'],['same angle it came in','comes in at 70°','angle out was 0°','90°, a square corner','over a wall']];
L.LEVELS.forEach((V,i)=>V.practice.forEach((it,k)=>{const hit=it.why.opts.filter(o=>o.includes(WHY[i][k]));ok(hit.length===1&&it.why.opts[it.why.a]===hit[0],`level ${V.n} experiment ${k+1}: "${it.why.opts[it.why.a]}" is marked right, not "${WHY[i][k]}"`);
  if(/[\\/]/.test(it.ask))ok(it.say&&!/[\\/]/.test(it.say),`level ${V.n} experiment ${k+1}: / or \\ would be read aloud`)}));
ok(new Set(L.LEVELS.map(v=>v.skill)).size===L.LEVELS.length,'two levels share a skill ID, so Coach\'s pick would send a child to the wrong one');
{const ids=L.LEVELS.flatMap(v=>v.play.map(p=>p.id));ok(new Set(ids).size===ids.length,'a round ID is used twice')}

/* ---------- The facts we keep true ---------- */
console.log('Facts');
/* straight lines: try rays one by one through random cards */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let n=0;n<400;n++){const holes=[0,1,2].map(i=>n%2?(rnd()*2-1):(rnd()*.2-.1)+(i+1)*(Math.floor(rnd()*3)-1)*.35);let any=false,margin=1;
  const lo=Math.max(...holes.map((h,i)=>(h-.13)/(i+1))),hi=Math.min(...holes.map((h,i)=>(h+.13)/(i+1)));margin=Math.abs(hi-lo);if(margin<.002)continue;
  for(let s=-1.2;s<=1.2;s+=.0005)if(holes.every((h,i)=>Math.abs(s*(i+1)-h)<=.13)){any=true;break}
  ok(L.outcome({kind:'cards',a:{holes}})===(any?'reach':'stop'),`cards ${holes.map(x=>x.toFixed(2))}: the model and the rays disagree`)}
const CLEAR=['window','box','water'],FROST=['frost','tracing','wax'],SOLID=['wood','card','foil','brick'];
for(const id of Object.keys(L.MATS)){const k=CLEAR.includes(id)?'transparent':FROST.includes(id)?'translucent':SOLID.includes(id)?'opaque':'?';ok(L.kindOf(id).word===k,`${id}: the model says ${L.kindOf(id).word}, this script says ${k}`)}
/* shadows: follow the line over the top of the shape in small steps to the wall */
for(const who of Object.keys(L.WHO))for(const lamp of [0,10,30,50])for(let obj=lamp+20;obj<L.WALL;obj+=10){const h=L.WHO[who].h,m=L.shadow({who,lamp,obj});let x=lamp,y=0;const dy=h/(obj-lamp)*.5;while(x<L.WALL-1e-9){x+=.5;y+=dy}
  ok(near(y,m.tall,.01),`${who} at ${obj}: shadow ${m.tall}, the line gives ${y}`);ok(m.tall>h,`${who} at ${obj}: the shadow should be bigger than the shape`);
  if(obj-lamp>20){ok(L.shadow({who,lamp,obj:obj-10}).tall>m.tall,`${who}: moving toward the light should make the shadow grow`);ok(L.shadow({who,lamp:lamp+10,obj}).tall>m.tall,`${who}: moving the lamp closer should make the shadow grow`)}}
/* the Sun */
for(let h=8;h<=16;h+=.25){const s=L.sun(h),[e,n,u]=s.sun;ok(near(Math.hypot(e,n,u),1),`${h}: the Sun's direction isn't one unit long`);
  ok(near(s.long,1/Math.tan(s.high*Math.PI/180)),`${h}: the shadow length doesn't match the Sun's height`);
  ok(e*s.tip[0]+n*s.tip[1]<0&&near(e*s.tip[1]-n*s.tip[0],0),`${h}: the shadow doesn't point straight away from the Sun`);
  if(h<12){ok(L.sun(h+.25).long<s.long,`${h}: morning shadows should get shorter`);ok(s.tip[0]<0&&e>0,`${h}: a morning Sun is in the east and its shadow goes west`);ok(near(L.sun(24-h).long,s.long),`${h}: the same time each side of midday should match`)}
  if(h>12)ok(L.sun(h-.25).long<s.long&&s.tip[0]>0&&e<0,`${h}: afternoon shadows should get longer and go east`)}
ok(L.HOURS.every(h=>h===12||L.sun(h).long>L.sun(12).long),'the shortest shadow should be at midday');ok(L.sun(8).long>2*L.sun(12).long,'an 8 am shadow should be clearly longer');
/* mirrors: reflect a direction as a vector and compare; and measure both angles from the line straight out of the mirror */
const v=a=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
for(let dir=0;dir<360;dir+=5)for(let m=0;m<180;m+=5){const out=L.bounce(dir,m),d=v(dir),n=v(m+90);if((dir-m)%180===0){ok(out===null,`a beam along the mirror (${dir}, ${m}) should hit its edge`);continue}
  const k=2*dot(d,n),w=[d[0]-k*n[0],d[1]-k*n[1]],o=v(out);ok(near(w[0],o[0])&&near(w[1],o[1]),`beam ${dir} off mirror ${m}: went ${out}`);ok(near(Math.abs(dot(d,n)),Math.abs(dot(o,n))),`beam ${dir} off mirror ${m}: angle in isn't angle out`)}
for(const a of [0,10,20,45,60,70,80])ok(near(L.mirror({in:a}).out,a),`in at ${a}°, out at ${L.mirror({in:a}).out}°`);

/* ---------- Learn: every step shows a difference ---------- */
const O=L.OPTIONS,diff=(name,list)=>ok(list.every((x,i)=>!i||x!==list[i-1]),`${name}: a step shows no change (${list.join(', ')})`);
ok(O.mid.map(h=>L.cards({holes:[0,h,0]}).does).join()==='stop,reach,stop','the middle card: only "in line" should let the light through');
diff('How far from the lamp',O.obj.map(obj=>Math.round(L.shadow({who:'rabbit',obj}).tall)));diff('Slide the lamp',O.lamp.map(lamp=>Math.round(L.shadow({who:'rabbit',lamp,obj:80}).tall)));
diff('Time of day',O.hour.map(h=>L.sun(h).tip[0].toFixed(1)));diff('Mirror angle',O.in.map(a=>L.mirror({in:a}).out));
{const r=O.turn.map(a=>{const t=L.trace({rows:['.....','.....','>.M..','.....','.....']},[a]);return t.end==='out'?t.out:t.end});ok(r.join()==='edge,U,back,D',`turning the mirror shows ${r}`)}

/* ---------- Laser Mirrors ---------- */
console.log('Laser Mirrors');
/* a second tracer, with a lookup table in place of the angle sums */
const TBL={45:{R:'U',U:'R',L:'D',D:'L'},135:{R:'D',D:'R',L:'U',U:'L'},0:{U:'D',D:'U'},90:{L:'R',R:'L'}},GO={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]};
function again(bd,set){let x,y,d,k=0;const M={},lit=new Set();bd.rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='M')M[i+','+j]=set[k++];if(c==='/')M[i+','+j]=45;if(c==='\\')M[i+','+j]=135;const q='>^<v'.indexOf(c);if(q>=0){x=i;y=j;d='RULD'[q]}}));
  for(let n=0;n<400;n++){x+=GO[d][0];y+=GO[d][1];const c=(bd.rows[y]||'')[x];if(c===undefined||'#F><^v'.includes(c))break;if(c==='*')lit.add(x+','+y);const m=M[x+','+y];if(m!==undefined){d=TBL[m][d];if(!d)break}}return lit.size}
const every=n=>Array.from({length:4**n},(_,i)=>Array.from({length:n},(_,k)=>L.TURNS[Math.floor(i/4**k)%4]));
for(const V of L.LEVELS.filter(x=>x.game==='laser'))V.play.forEach(bd=>{const w=bd.id,all=bd.rows.join(''),wide=bd.rows[0].length,ms=L.mirrors(bd),need=L.crystals(bd).length;
  ok(bd.rows.every(r=>r.length===wide)&&wide<=6&&bd.rows.length<=7,`${w}: rows must be the same length, 6 across and 7 down at most (so mirrors stay big enough to tap)`);
  ok(/^[.#GF*M\/\\<>^v]+$/.test(all)&&(all.match(/[<>^v]/g)||[]).length===1,`${w}: unknown square, or not one laser`);ok(need>=1&&ms.length>=1&&bd.start.length===ms.length&&bd.start.every(a=>L.TURNS.includes(a)),`${w}: crystals, mirrors or start settings are wrong`);
  const sets=every(ms.length),wins=sets.filter(s=>L.trace(bd,s).win);sets.forEach(s=>ok(L.trace(bd,s).lit.length===again(bd,s),`${w} ${s}: the two tracers disagree`));
  ok(wins.length>0,`${w}: can't be solved`);ok(!L.trace(bd,bd.start).win,`${w}: already solved at the start`);if(!wins.length)return;
  /* the mirrors that matter (turning one stops the win) have only one right setting between them */
  const keys=new Set(wins.map(s=>{return s.map((a,k)=>k).filter(k=>L.TURNS.some(a=>!L.trace(bd,s.map((b,j)=>j===k?a:b)).win)).map(k=>k+':'+s[k]).join()}));ok(keys.size===1,`${w}: more than one way to win: ${[...keys].join(' or ')}`);
  const u=[...keys][0].split(',');ok(u.length===ms.length||w==='l1c',`${w}: a mirror is never needed`); /* l1c has a spare one, on its frosted way */
  /* Newt's help, used again and again from the start, always gets there */
  let s=[...bd.start],n=0;while(!L.trace(bd,s).win&&n++<9){const h=L.nextMirror(bd,s);if(!h)break;ok(s[h.k]!==h.a&&wins.some(x=>x[h.k]===h.a),`${w}: Newt set a mirror wrongly`);s[h.k]=h.a}ok(L.trace(bd,s).win,`${w}: Newt's help doesn't lead to a win`);
  if(V.n===1){ok(L.trace(bd,wins[0]).glass>0,`${w}: the way doesn't go through clear glass`);ok(sets.some(x=>L.trace(bd,x).end==='frosted'),`${w}: no wrong turn ends in frosted glass`)}
  sets.forEach(x=>{const t=L.trace(bd,x),[px,py]=t.path[t.path.length-1],c=(bd.rows[py]||'')[px]||'',want=c===''?/left the board/:c==='#'?/solid/:c==='F'?/scattered/:/[<>^v]/.test(c)?/straight back/:/thin edge/;ok(t.win||want.test(L.beamAdvice(t)),`${w} ${x}: wrong advice "${L.beamAdvice(t)}"`)});
  console.log(`  ${w}: ${ms.length} mirrors, ${need} crystals, ${sets.length} settings, the beam crosses ${L.trace(bd,wins[0]).path.length} squares`)});
{const c=L.LEVELS[0].play.find(b=>b.id==='l1c'),open={...c,rows:c.rows.map(r=>r.replace('F','.'))};ok(L.solutions(open).some(s=>!L.trace(c,s).win),'l1c: the frosted way should work if it were clear, or "only one is clear" isn\'t true')}
ok(L.LEVELS[3].play.every((b,i,a)=>!i||L.mirrors(b).length>=L.mirrors(a[i-1]).length),'level 4 boards should get harder');

/* ---------- Shadow Match ---------- */
console.log('Shadow Match');
for(const V of L.LEVELS.filter(x=>x.game==='match'))V.play.forEach(ch=>{const wins=L.matchWins(ch),st=L.matchStart(ch),opts=L.matchOpts(ch);ok(wins.length===1,`${ch.id}: ${wins.length} right answers`);ok(opts.includes(st)&&!wins.includes(st),`${ch.id}: starts somewhere wrong, or already right`);
  if(ch.who){opts.forEach(o=>{const m=L.match(ch,o);ok(m.m.tall>0&&m.m.obj-m.m.lamp>=15,`${ch.id}: the lamp and the shape bump at ${o}`);if(!m.win){const closer=m.m.obj-m.m.lamp>L.match(ch,wins[0]).m.obj-L.match(ch,wins[0]).m.lamp;ok((m.d<0)===closer,`${ch.id}: the advice at ${o} points the wrong way`)}});ok(ch.target<=85,`${ch.id}: the line is off the wall`)}
  else opts.forEach(o=>{const m=L.match(ch,o),a=L.sun(o).tip[0],f=L.sun(ch.flag).tip[0];ok(m.side===!(a*f<-.01),`${ch.id}: at ${o}, which side it points is judged wrongly`);if(!m.win&&m.side)ok((m.d>0)===(Math.abs(o-12)>Math.abs(ch.flag-12)),`${ch.id}: the advice at ${o} points the wrong way`)});
  /* the words a child reads after a miss, against where the right place really is */
  opts.filter(o=>!wins.includes(o)).forEach(o=>{const t=L.matchAdvice(ch,o),g=x=>ch.move==='obj'?x-ch.lamp:ch.obj-x,want=ch.who?(g(o)>g(wins[0])?/Too short! Move .* closer to/:/Too tall! Move .* away from/)
      :(o-12)*(ch.flag-12)<0?(ch.flag+o===24?/right length, but it points the wrong way/:ch.flag<12?/point west.*in the morning/:/point east.*in the afternoon/):Math.abs(o-12)>Math.abs(ch.flag-12)?/too long.*closer to midday/:/too short.*further from midday/;
    ok(want.test(t),`${ch.id}: at ${o} Newt says "${t}"`)});
  console.log(`  ${ch.id}: ${ch.who?`${ch.move==='obj'?'shape':'lamp'} at ${wins[0]} cm`:L.hourName(wins[0])}`)});
{const s=Object.fromEntries(L.LEVELS.flatMap(v=>v.play).map(p=>[p.id,p]));ok(s.s2b.target===30&&L.WHO.tree.h===20,'s2b: the words say a 20 cm tree and a 30 cm shadow');ok(s.s2d.target===6*L.WHO.mouse.h,'s2d: the words say six times as tall');
  ok(near(L.sun(s.s3d.flag).long,L.sun(8).long)&&s.s3d.flag>12,'s3d: the words say as long as at 8 in the morning, the other way')}
ok([1,2,3,4,5].map(L.tryStars).join()==='3,3,2,2,1','stars for tries');

/* ---------- Words and safety ---------- */
const dir=path.join(__dirname,'../light'),page=fs.readFileSync(path.join(dir,'index.html'),'utf8'),words=fs.readdirSync(dir).filter(f=>fs.statSync(path.join(dir,f)).isFile()).map(f=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'')).join('\n');
const note=(page.match(/id="safety"[\s\S]*?<\/p>/)||[''])[0];
ok(/never look at the Sun/i.test(note)&&/never shine a laser at anyone’s eyes/i.test(note),'the safety note is missing from the level list');
ok(/never look at the Sun/i.test((page.match(/<h3>Try it at home[\s\S]*?<\/section>/)||[''])[0])&&/never a laser pointer/i.test(page),'Try it at home needs the Sun and laser warning');
for(const id of ['sunhigh','sunside','clock'])ok(new RegExp(`${id}:\\{[^\\n]*safe:'sun'`).test(page),`Learn tab ${id} has no Sun warning`);for(const id of ['angle','turn','use'])ok(new RegExp(`${id}:\\{[^\\n]*safe:'laser'`).test(page),`Learn tab ${id} has no laser warning`);
ok(!/(?<!never |don’t )look (straight |right )?at the Sun/i.test(words),'something says to look at the Sun');
ok(!/makes? (the )?darkness|light bends? around/i.test(words),'says the object makes darkness, or that light bends around things');
for(const V of L.LEVELS)for(const id of V.learn)ok(new RegExp(`\\n  ${id}:\\{label:`).test(page),`Learn tab ${id} isn't on the page`);

console.log(fails?`\n${fails} of ${checks} checks failed.`:`\nAll ${checks.toLocaleString('en-US')} checks passed.`);
process.exit(fails?1:0);
