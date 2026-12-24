/* Answer-key and science checks for 💡 Circuits. Run from the repo root (about 10 seconds):
     node physics-lab/tests/circuitkeys.js
   It loads circuits/circuits.js (the same file the page uses) and checks that:
   - every experiment's answer key is what its own model shows, is one of the choices, and fits its question;
   - the right "why" answers, written out again here, are the ones marked right;
   - the solver agrees with a second one written here in a different way (it lets the electricity settle little by little) on hundreds
     of random circuits, and with the rules for bulbs in series and in parallel;
   - the facts in plans/physics-lab-plan.md stay true: a circuit is a closed loop; in series one bulb out means all out and adding a bulb
     makes each one dimmer; parallel bulbs each stay bright; the list of conductors and insulators; no current or voltage numbers;
   - every step of every "try each one" in Learn shows a difference (or, where that's the point, none);
   - every Light the Town board can be solved with the wire given: the fewest pieces are found by a search through every way to lay the
     wire, Newt's stored way wins, his Spark Token help always gets there, and the board's trap (a short cut through wood or plastic,
     a way that misses the switch, houses in one dim loop) really is a trap;
   - what Newt says after a miss fits what's wrong, on thousands of random wirings;
   - the safety card is on the page, in every lesson and in the game, and nothing tells a child to use a wall socket.
   Exits with code 1 if anything fails. */
const C=require('../circuits/circuits.js');
const fs=require('fs'),path=require('path');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};
const near=(a,b,e=1e-6)=>Math.abs(a-b)<e;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- Experiments ---------- */
const WHY=[['no way back to the battery','in one end of the battery and out of the other','gap anywhere breaks','push the electricity','one closed loop, with no gaps'],
  ['leaves a gap','a gap anywhere breaks it','both switches are closed','other switch still made a closed loop','doesn’t go through the switch'],
  ['metals are conductors','acts like a gap','All metals let electricity through','plastic coat is an insulator','One insulator anywhere'],
  ['share the battery’s push','its own loop to the battery','left a gap in the only loop','still has its own closed loop','run the battery down faster']];
for(const V of C.LEVELS){console.log(`Level ${V.n}: ${V.name}`);
  ok(V.skill.startsWith('phys.'),`level ${V.n}: skill ID ${V.skill} should start with phys.`);ok(V.practice.length===5,`level ${V.n}: has ${V.practice.length} experiments, not 5`);
  ok(V.learn.length>=3,`level ${V.n}: needs 3 Learn tabs`);ok(C.GAMES[V.game]&&V.play.length===4,`level ${V.n}: needs a known game with 4 boards`);
  V.practice.forEach((it,k)=>{const w=`level ${V.n} experiment ${k+1}`,got=C.outcome(it),ch=C.choices(it),q=it.ask;
    ok(got===it.key,`${w}: key says ${it.key}, the model shows ${got}`);ok(ch.filter(c=>c.id===it.key).length===1,`${w}: the key ${it.key} isn't one of the choices`);
    ok(ch.length>=3&&ch.length<=4&&new Set(ch.map(c=>c.label)).size===ch.length,`${w}: needs 3 or 4 different choices`);
    ok(it.why.opts.length===3&&new Set(it.why.opts).size===3&&q&&it.result,`${w}: needs a question, a result and 3 different why choices`);
    const hit=it.why.opts.filter(o=>o.includes(WHY[V.n-1][k]));ok(hit.length===1&&it.why.opts[it.why.a]===hit[0],`${w}: "${it.why.opts[it.why.a]}" is marked right, not "${WHY[V.n-1][k]}"`);
    /* the question says what its picture shows */
    const all=JSON.stringify([it.a,it.b||'']),has=(re,t)=>ok(re.test(q),`${w}: the question doesn't mention ${t}`);
    (all.match(/m:(\w+)/g)||[]).map(x=>x.slice(2)).concat(it.kind==='mats'?it.a.mats:[]).filter(m=>!/bare|coated/.test(m)).forEach(m=>has(new RegExp(C.MATS[m].name.split(' ').join('.*'),'i'),C.MATS[m].name));
    if(/"open"/.test(all))has(/open/i,'an open switch');if(/nobatt/.test(all))has(/battery out/i,'the missing battery');if(/missing/.test(all))has(/just one wire/,'the one wire');if(/"same":true/.test(all))has(/same end/,'the same end');if(/"left"/.test(all))has(/gap/,'the gap');
    if(V.n===4){const n=s=>(s.rows||s.from.rows).flat().length,word=['','one','two','three'];has(new RegExp(word[n(it.b||it.a)],'i'),'how many bulbs');const last=(it.b||it.a.from).rows;has(last.length>1?/parallel/:/series/,'series or parallel')}
    [it.a,it.b,it.a.from,it.a.to].filter(s=>s&&s.rows).forEach(s=>ok(!C.circuit(s).short,`${w}: shows a short circuit`))})}
ok(new Set(C.LEVELS.map(v=>v.skill)).size===C.LEVELS.length,'two levels share a skill ID, so Coach\'s pick would send a child to the wrong one');
{const ids=C.LEVELS.flatMap(v=>v.play.map(p=>p.id));ok(new Set(ids).size===ids.length,'a board ID is used twice')}

/* ---------- The facts we keep true ---------- */
console.log('Facts');
/* A second solver: start every join at a guess and let each settle at the middle of its neighbours, over and over. */
function settle(plus,minus,parts){const sets=[];const of=x=>{let s=sets.find(q=>q.has(x));if(!s)sets.push(s=new Set([x]));return s};of(plus);of(minus);
  parts.forEach(p=>{const a=of(p.a),b=of(p.b);if(!p.bulb&&a!==b){b.forEach(x=>a.add(x));sets.splice(sets.indexOf(b),1)}});
  const P=of(plus),N=of(minus);if(P===N)return{short:true,share:()=>0};const v=new Map(sets.map(s=>[s,s===P?1:0])),bulbs=parts.filter(p=>p.bulb).map(p=>[of(p.a),of(p.b)]);
  for(let i=0;i<4000;i++){let d=0;for(const s of sets){if(s===P||s===N)continue;let t=0,n=0;for(const [a,b] of bulbs){if(a===b)continue;if(a===s){t+=v.get(b);n++}else if(b===s){t+=v.get(a);n++}}if(n){d=Math.max(d,Math.abs(t/n-v.get(s)));v.set(s,t/n)}}if(d<1e-12)break}
  return{short:false,share:p=>Math.abs(v.get(of(p.a))-v.get(of(p.b)))}}
for(let i=0;i<600;i++){const n=3+Math.floor(rnd()*5),parts=Array.from({length:2+Math.floor(rnd()*8)},()=>{const a=Math.floor(rnd()*n);return{a:'x'+a,b:'x'+(a+1+Math.floor(rnd()*(n-1)))%n,bulb:rnd()<.65}}),A=C.solve('x0','x1',parts),B=settle('x0','x1',parts);
  ok(A.short===B.short&&parts.every(p=>!p.bulb||near(A.share(p),B.share(p),1e-4)),`random circuit ${i}: the two solvers disagree`)}
const B=l=>C.circuit(l).bulbs,row=n=>({rows:[Array(n).fill('bulb')]}),side=n=>({rows:Array.from({length:n},()=>['bulb'])});
for(let n=1;n<=6;n++){ok(B(row(n)).every(b=>near(b,1/n)),`${n} in series should share the push equally`);ok(B(side(n)).every(b=>near(b,1)),`${n} in parallel should each stay bright`);
  if(n>1){ok(B(row(n))[0]<B(row(n-1))[0],`adding bulb ${n} in series should dim the others`);
    for(let k=0;k<n;k++){const r=Array(n).fill('bulb');r[k]='out';ok(B({rows:[r]}).every(b=>b===0),`series: bulb ${k+1} of ${n} out should put them all out`);ok(B({rows:r.map(x=>[x])}).every(b=>near(b,1)),`parallel: bulb ${k+1} of ${n} out should leave the rest bright`)}}}
ok([1,2,3].map(n=>C.look(B(row(n))[0])).join()==='bright,dim,very dim','the words for 1, 2 and 3 bulbs in series');
for(const cut of ['left','right','top','missing'])ok(B({rows:[['bulb']],cut})[0]===0,`a gap (${cut}) should put the bulb out`);
ok(B({rows:[['bulb']]})[0]===1&&B({rows:[['bulb']],same:true})[0]===0&&B({rows:[['bulb']],nobatt:true})[0]===0,'a loop has to go through the battery');
for(const a of ['open','closed'])for(const b of ['open','closed']){ok((B({rows:[[a,b]],main:['bulb']})[0]>0)===(a==='closed'&&b==='closed'),`switches in a row: ${a}, ${b}`);ok((B({rows:[[a],[b]],main:['bulb']})[0]>0)===(a==='closed'||b==='closed'),`switches side by side: ${a}, ${b}`)}
const CON={copper:1,clip:1,foil:1,key:1,bare:1,rail:1,pipe:1},INS={ruler:1,stick:1,band:1,glass:1,string:1,coated:1,plank:1,tube:1};
for(const [id,m] of Object.entries(C.MATS)){ok(CON[id]?m.ok===true:INS[id]?m.ok===false:false,`${id}: the model says ${m.ok}, this script disagrees`);ok(!!m.metal===m.ok,`${id}: in this module the conductors are the metals`);ok((B({rows:[['bulb','m:'+id]]})[0]>0)===!!CON[id],`${id} in the gap`)}

/* ---------- Learn: what each step shows ---------- */
const O=C.OPTIONS,S=C.SET,shows=l=>l.map(s=>C.look(Math.max(0,...B(s)))).join();
ok(shows(O.wires.map(wires=>S.wires({wires})))==='off,off,bright','the ways to join the wires');ok(shows(O.gap.map(gap=>S.gap({gap})))==='bright,off,off,off','a gap in any place puts the bulb out');
for(const place of O.place)ok(shows(O.sw.map(sw=>S.sw({sw,place})))==='off,bright',`the switch ${place} the bulb`);
ok(shows(O.mat.map(mat=>S.mat({mat})))===O.mat.map(m=>CON[m]?'bright':'off').join(),'the materials');ok(shows(O.metal.map(metal=>S.mat({metal})))==='bright,bright,bright,bright','every metal conducts');
ok(shows(O.n.map(n=>S.bulbs({way:'series',n,out:'in'})))==='bright,dim,very dim'&&shows(O.n.map(n=>S.bulbs({way:'parallel',n,out:'in'})))==='bright,bright,bright','adding bulbs');
ok(B(S.bulbs({way:'series',n:3,out:'out'})).join()==='0,0'&&B(S.bulbs({way:'parallel',n:3,out:'out'})).join()==='1,1','one bulb out');

/* ---------- Light the Town ---------- */
console.log('Light the Town');
/* The fewest wire pieces that win, or null if `limit` isn't enough. It decides wire or no wire for one place after another, and keeps, for
   each way the dots that still matter can be joined up, only the cheapest wiring. Ways that join the battery's ends or the two sides of a
   house are dropped at once (they can never win). A piece that joins two dots already joined is never needed. */
function cheapest(bd,limit,wins=(w)=>C.judge(bd,w).win){const o=C.read(bd),term=new Set(),pre=[],add=p=>{term.add(p.a);term.add(p.b)};
  [o.batt,...o.houses,...o.switches].forEach(add);o.mats.filter(m=>C.conducts(m.id)).forEach(m=>{add(m);pre.push(m)});
  const edges=[...o.free].sort((p,q)=>{const [a,b]=C.XY(p),[c,d]=C.XY(q);return b-d||a-c}).map(k=>[k,...C.ends(k)]),last={};edges.forEach(([,a,b],i)=>{last[a]=i;last[b]=i});
  const tidy=m=>{const r={};let n=0;return[...m].sort((x,y)=>x[0]<y[0]?-1:1).map(([d,l])=>[d,r[l]??=n++])},lab=(m,d)=>m.find(e=>e[0]===d)[1],uni=(m,a,b)=>{const x=lab(m,a),y=lab(m,b);return m.map(([d,l])=>[d,l===y?x:l])};
  const dead=m=>lab(m,o.batt.a)===lab(m,o.batt.b)||o.houses.some(h=>lab(m,h.a)===lab(m,h.b));
  let m0=[...term].map((d,i)=>[d,i]);pre.forEach(p=>m0=uni(m0,p.a,p.b));let now=new Map([['',{m:tidy(m0),c:0,p:null}]]);
  edges.forEach(([k,a,b],i)=>{const next=new Map(),put=(m,c,p)=>{for(const d of [a,b])if(last[d]===i&&!term.has(d))m=m.filter(e=>e[0]!==d);m=tidy(m);const key=JSON.stringify(m),e=next.get(key);if(!e||e.c>c)next.set(key,{m,c,p})};
    for(const s of now.values()){let m=s.m;for(const d of [a,b])if(!m.some(e=>e[0]===d))m=[...m,[d,'n'+d]];put(m,s.c,s.p);if(s.c<limit&&lab(m,a)!==lab(m,b)){const u=uni(m,a,b);if(!dead(u))put(u,s.c+1,{k,p:s.p})}}now=next});
  for(const s of [...now.values()].sort((x,y)=>x.c-y.c)){const w=new Set();for(let p=s.p;p;p=p.p)w.add(p.k);if(wins(w))return{c:s.c,w}}return null}
const lit=bd=>w=>{const r=C.power(bd,w);return !r.short&&Object.values(r.on).every(b=>b>0)},swap=(bd,re,to)=>({...bd,rows:bd.rows.map(r=>r.replace(re,to))});
const saw={};
for(const V of C.LEVELS)for(const bd of V.play){const w=bd.id,o=C.read(bd),W=bd.rows[0].length,all=bd.rows.join('');
  ok(bd.rows.every(r=>r.length===W)&&W%2===1&&bd.rows.length%2===1&&W<=9&&bd.rows.length<=9,`${w}: rows must be the same length, 5 dots across and down at most (so there's room for a finger)`);
  ok(/^[.# B1-4abSCWP]+$/.test(all)&&(all.match(/B/g)||[]).length===1&&o.houses.length>=1,`${w}: unknown letter, no battery or no house`);
  bd.rows.forEach((r,y)=>[...r].forEach((c,x)=>{const dot=x%2===0&&y%2===0;ok(dot?/[.#]/.test(c):x%2&&y%2?c===' ':!/[.#]/.test(c),`${w}: "${c}" is in the wrong place at ${x},${y}`)}));
  [o.batt,...o.houses,...o.switches,...o.mats].forEach(p=>ok(o.dots.includes(p.a)&&o.dots.includes(p.b),`${w}: something at ${p.k} touches a tree`));
  ok(o.switches.every(s=>(bd.sw||{})[s.id]&&bd.sw[s.id].length)&&Object.keys(bd.sw||{}).length===o.switches.length,`${w}: every switch needs a job`);
  const sol=new Set(bd.sol.split(' '));ok([...sol].every(k=>o.free.has(k))&&sol.size<=bd.wire,`${w}: Newt's way uses ${sol.size} pieces of ${bd.wire}, or a place with no room for wire`);ok(C.judge(bd,sol).win,`${w}: Newt's way doesn't win`);
  const best=cheapest(bd,bd.wire);ok(!!best,`${w}: can't be solved with ${bd.wire} pieces`);if(!best)continue;ok(bd.wire-best.c<=2,`${w}: ${bd.wire} pieces is too generous (${best.c} is enough)`);
  ok(!C.judge(bd,new Set()).win,`${w}: already solved`);
  /* the trap */
  let trap='';
  if(V.n===2){const free=cheapest(bd,bd.wire,lit(bd));trap=`just lit ${free.c}`;const quick=[...free.w];ok(free.c<best.c||C.judge(bd,free.w).win,`${w}: no trap`);if(free.c<best.c)ok(/around|toomuch/.test(C.judge(bd,new Set(quick)).why),`${w}: the quick way isn't stopped by the switch check`)}
  if(V.n===3){const easy=cheapest(swap(bd,/[WP]/g,'S'),bd.wire);trap=`through wood or plastic ${easy.c}`;ok(easy.c<=best.c-2,`${w}: the insulators aren't tempting (${easy.c} against ${best.c})`);ok(C.judge(bd,easy.w).why==='insulator',`${w}: the tempting way gets the wrong advice (${C.judge(bd,easy.w).text})`);
    ok(!cheapest(swap(bd,/[SC]/g,'W'),bd.wire),`${w}: can be done without using any metal`);ok(o.mats.some(m=>!C.conducts(m.id))&&o.mats.some(m=>C.conducts(m.id)),`${w}: needs a conductor and an insulator`)}
  if(V.n===4){ok(bd.bright&&o.houses.length>1,`${w}: needs two or more bright houses`);const dim=cheapest({...bd,bright:false,sw:{}},bd.wire,lit(bd));trap=`dim ${dim.c}`;ok(dim.c<best.c&&C.judge(bd,dim.w).why==='dim',`${w}: the dim way should be cheaper, and Newt should say they're dim`)}
  else ok(!bd.bright,`${w}: only level 4 asks for bright houses`);
  /* Newt's help, again and again, from nothing and from muddles, always gets there and never uses too much wire */
  for(let t=0;t<40;t++){const x=new Set();if(t)for(const k of o.free)if(x.size<bd.wire&&rnd()<.35)x.add(k);let n=0;while(!C.judge(bd,x).win&&n++<12){const h=C.help(bd,x);ok(h.add.length||h.drop.length,`${w}: Newt's help did nothing`);h.drop.forEach(k=>x.delete(k));h.add.forEach(k=>x.add(k));ok(x.size<=bd.wire,`${w}: Newt's help used ${x.size} pieces`);const p=C.power(bd,x);ok(!p.short&&!o.houses.some(q=>p.same(q.a,q.b)),`${w}: Newt's help left a short circuit, or a way around a house`)}ok(C.judge(bd,x).win,`${w}: Newt's help doesn't lead to a win`);ok(C.help(bd,x).done,`${w}: a token would be spent on a finished board`)}
  /* help after one trail drawn from the battery, as a child would */
  for(let t=0;t<200;t++){const x=new Set();let at=o.batt.a;for(let i=0;i<1+t%7;i++){const k=pick([...o.free].filter(k=>C.ends(k).includes(at)));if(!k)break;x.add(k);at=C.ends(k).find(d=>d!==at)}if(x.size>bd.wire||C.judge(bd,x).win)continue;const h=C.help(bd,x);h.drop.forEach(k=>x.delete(k));h.add.forEach(k=>x.add(k));const p=C.power(bd,x);ok(!p.short&&x.size<=bd.wire,`${w}: Newt's help made a short circuit from a trail`)}
  /* What Newt says, on random wirings and on his own way with pieces missing or added. Everything is worked out again here from the second solver. */
  const free=[...o.free],real=(x,open=[],as=false)=>{const parts=C.partsOf(bd,x,open,as?o.mats.map(m=>m.k):[]),m=settle(o.batt.a,o.batt.b,parts),on={};parts.forEach(p=>{if(p.bulb){const b=m.share(p);on[p.id]=b<1e-6?0:b}});return{short:m.short,on}};
  for(let t=0;t<250;t++){const x=t%3?new Set(sol):new Set();if(t%3===1)for(let i=0;i<1+t%2;i++)x.delete(pick([...x]));if(t%3===2)x.add(pick(free));if(t%3===0)for(const k of free)if(rnd()<.45)x.add(k);
    const j=C.judge(bd,x),r=real(x),ids=o.houses.map(h=>h.id),dark=ids.filter(i=>!r.on[i]);saw[j.why||'win']=(saw[j.why||'win']||0)+1;const say=j.text;
    if(r.short){ok(j.why==='short'&&/no house on it/.test(say),`${w}: a short circuit gets "${say}"`);const p=C.power(bd,x).short;let at=o.batt.a;p.forEach(k=>{const [a,b]=C.ends(k);ok(at===a||at===b,`${w}: the short circuit's path has a jump`);at=at===a?b:a});ok(at===o.batt.b,`${w}: the short circuit's path doesn't reach the other end`);continue}
    if(dark.length){ok(/skip|gap|insulator|empty/.test(j.why),`${w}: a dark house gets "${say}"`);if(j.why==='insulator'){const q=real(x,[],true),each=o.mats.filter(m=>!C.conducts(m.id)).some(m=>{const p=C.power(bd,x,[],[m.k]);return dark.some(i=>p.on[i])});ok(each||dark.some(i=>q.on[i]),`${w}: blames an insulator for nothing`);ok(!/pipe|rail/.test(say),`${w}: calls a metal thing an insulator`)}else if(j.why==='skip'){const h=o.houses.find(q=>say.includes('House '+q.id));ok(h&&j.bad.length&&C.ends(j.bad[0]).includes(h.a)&&C.ends(j.bad[j.bad.length-1]).includes(h.b),`${w}: the red way around the house is wrong`)}else if(j.why!=='empty')ok(say.includes(dark[0]),`${w}: doesn't name house ${dark[0]}`);continue}
    if(bd.bright&&ids.some(i=>r.on[i]<.99)){ok(j.why==='dim',`${w}: a dim house gets "${say}"`);continue}
    const bad=o.switches.find(s=>{const q=real(x,[s.id]);return ids.some(i=>bd.sw[s.id].includes(i)?q.on[i]>0:bd.bright?q.on[i]<.99:!q.on[i])});
    if(bad)ok(/around|toomuch/.test(j.why)&&say.includes('switch '+bad.id.toUpperCase()),`${w}: switch ${bad.id} isn't right, but Newt says "${say}"`);else ok(j.win,`${w}: a right wiring gets "${say}"`)}
  /* the moving dots: the same amount goes in and out of every dot, and only lit houses have any */
  {const f=C.flows(bd,sol),net={};Object.entries(f).forEach(([k,v])=>{const [a,b]=C.ends(k);net[a]=(net[a]||0)-v;net[b]=(net[b]||0)+v});Object.entries(net).forEach(([d,v])=>ok(d===o.batt.a||d===o.batt.b||near(v,0,.01),`${w}: electricity piles up at ${d}`));o.houses.forEach(h=>ok(Math.abs(f[h.k])>.1,`${w}: no dots through house ${h.id}`))}
  console.log(`  ${w}: fewest ${best.c}, given ${bd.wire}${trap?`, ${trap}`:''}`)}
{const j=C.judge(C.LEVELS[2].play[1],new Set(['2,5','3,2','4,5']));ok(j.why==='gap',`c3b with wires that miss the house gets "${j.text}"`)}
/* one wiring by hand: both houses in one loop with the switch */
{const bd=C.LEVELS[1].play[2],j=C.judge(bd,new Set('2,5 4,3 3,2 2,1 5,0 8,1 8,3 8,5 7,6 5,6'.split(' ')));saw[j.why]=1;ok(j.why==='toomuch'&&/house 2 went out too/.test(j.text),`c2c with both houses behind the switch gets "${j.text}"`)}
for(const k of ['short','gap','skip','insulator','dim','around','toomuch','win'])ok(saw[k]>0,`no random wiring was told "${k}", so that advice wasn't checked`);
ok([1,2,3,4,5].map(C.tryStars).join()==='3,3,2,2,1','stars for tries');

/* ---------- Words and safety ---------- */
const dir=path.join(__dirname,'../circuits'),page=fs.readFileSync(path.join(dir,'index.html'),'utf8'),strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,''),words=fs.readdirSync(dir).filter(f=>fs.statSync(path.join(dir,f)).isFile()&&!f.endsWith('.css')).map(f=>strip(fs.readFileSync(path.join(dir,f),'utf8'))).join('\n');
const card=(page.match(/id="safety"[\s\S]*?<\/ul>/)||[''])[0],home=(page.match(/<h3>Try it at home[\s\S]*?<\/section>/)||[''])[0];
ok(/small 1\.5 V batteries/.test(card)&&/with a grown-up/.test(card)&&/Never use wall sockets/i.test(card),'the safety card is missing something');ok(/1\.5 V battery/.test(home)&&/never a wall socket/i.test(home)&&/grown-up/.test(home),'Try it at home needs the safety card');
ok(/const SAFE='[^']*1\.5 V batteries, with a grown-up\. Never use a wall socket/.test(page),'the short safety card');ok(/function learn[\s\S]{0,700}\$\{safe\(\)\}/.test(page)&&/function play[\s\S]{0,1200}i===0\?safe\(\)/.test(page)&&/function free[\s\S]{0,500}\$\{safe\(\)\}/.test(page),'the safety card must be in every lesson, the game and the Free lab');
{const kid=JSON.stringify(C.LEVELS)+C.LEVELS.flatMap(v=>v.play).map(b=>C.goals(b)).join()+(page.match(/const LEARN=\{[\s\S]*?\n(?=function learn)/)||[''])[0];ok(!/\d\s*(V|A|mA|W)\b/.test(kid)||/voltage|\b(milli)?(amp|volt|ohm|watt)s?\b/i.test(kid),'a lesson, experiment or game uses current or voltage numbers');ok(!/current/i.test(kid),'a lesson uses the word current')}
ok(!/(?<!never )(put|plug|push|stick) [^.]{0,30}into (a|the) (wall )?socket/i.test(words.replace(/Never put anything into one/g,'')),'something says to use a wall socket');
ok(!/use[sd]? up (all )?the electricity(?!’|')/i.test(words.replace(/doesn’t use up the electricity|The first bulb used up all the electricity/g,'')),'says a bulb uses up the electricity');
for(const V of C.LEVELS)for(const id of V.learn)ok(new RegExp(`\\n  ${id}:\\{label:`).test(page),`Learn tab ${id} isn't on the page`);

console.log(fails?`\n${fails} of ${checks} checks failed.`:`\nAll ${checks.toLocaleString('en-US')} checks passed.`);
process.exit(fails?1:0);
