/* Answer-key check for 🛁 Sink or Float. Run from the repo root:  node science-explorers/tests/floatkeys.js
   It loads float/float.js (the same file the page uses) and checks that:
   - every thing has one true outcome in fresh water, matching the table written out separately below, and the reason it
     floats or sinks matches what it is made of (also written out below), and its name says so where it matters;
   - each pair teaches its level: level 2 pairs are the same size (or, where it says so, about the same) and made of
     different stuff; level 3 pairs are made of the same stuff in different shapes; one of each pair floats and one sinks;
   - thousands of experiments for every level, with 2 and 3 reasons: exactly one right prediction, exactly one right reason,
     the right reason is the thing's own, and every wrong reason is one that can't be true of it;
   - every Bath-time Sort heap has 8 different things, at least 3 that float and 3 that sink, and the game can be finished
     (a perfect sorter gets 3 stars, one who gets every thing wrong first still finishes, Sunshine starts it with 2);
   - every picture is an emoji from Emoji 11 or older (listed below) or one of the room's own SVGs, and the words a child sees
     use Canadian spelling and never mention the things left out because they can go either way.
   Exits with code 1 if anything fails. */
const F=require('../float/float.js'),fs=require('fs'),path=require('path');
const fails=[];let checks=0,made=0;
const ok=(c,m)=>{checks++;if(!c&&fails.length<60)fails.push(m)};

/* The facts, written out by hand: what each thing does in fresh tap water, and why. Ordinary household versions only. */
const TRUTH={
  block:['float','wood'],pencil:['float','wood'],apple:['float','cells'],lemon:['float','cells'],leaf:['float','cells'],
  cork:['float','cells'],sponge:['float','cells'],duck:['float','air'],ball:['float','air'],bottle:['float','air'],pingpong:['float','air'],
  coin:['sink','metal'],key:['sink','metal'],spoon:['sink','metal'],fork:['sink','metal'],bolt:['sink','metal'],padlock:['sink','metal'],
  nail:['sink','metal'],rock:['sink','stone'],marble:['sink','glass'],
  woodball:['float','wood'],steelball:['sink','metal'],golf:['sink','solid'],woodspoon:['float','wood'],metalblock:['sink','metal'],
  woodruler:['float','wood'],metalruler:['sink','metal'],pebble:['sink','stone'],log:['float','wood'],
  claylump:['sink','lump'],clayboat:['float','boat'],clayfull:['sink','filled'],bowl:['float','boat'],bowlfull:['sink','filled'],foilboat:['float','boat']};
/* What each thing is made of (for the pairs), and the word its name must use when the material is the reason. */
const STUFF={block:'wood',pencil:'wood',woodball:'wood',woodspoon:'wood',woodruler:'wood',log:'wood',cork:'cork',pebble:'stone',rock:'stone',
  steelball:'metal',metalblock:'metal',metalruler:'metal',spoon:'metal',coin:'metal',bowl:'metal',bowlfull:'metal',foilboat:'metal',pingpong:'plastic',golf:'rubber',
  claylump:'clay',clayboat:'clay',clayfull:'clay'};
const NAMEWORD={wood:/wooden|log/,metal:/metal|steel|coin|nut and bolt|padlock|nail/,stone:/rock|pebble/,glass:/glass/};
/* The pairs' sizes, by hand: 'same' size and shape, 'about' the same size, or 'any' (level 3: same stuff, new shape). */
const SIZE={balls:'same',ppgolf:'about',spoons:'same',blocks:'same',rulers:'same',corkpeb:'same',clay:'any',clayfill:'any',bowlspoon:'any',bowls:'any',foilcoin:'any'};
/* How each reason ends, and the material word it must name. */
const RWORD={wood:'wood',metal:'metal',stone:'stone',glass:'glass',air:'air',cells:'air',boat:'boat',solid:'no air',lump:'no air',filled:'Water'};
/* Emoji from Emoji 11.0 (2018) or older, so they show on older tablets. 1 = Emoji 1.0 (2015). */
const EMOJI={'🏡':1,'⬆️':1,'⬇️':1,'🤔':1,'💡':1,'⚖️':1,'🔍':1,'📏':1,'✊':1,'⛵':1,'💧':1,'🚢':1,'✏️':1,'🍎':1,'🍋':1,'🍁':1,'🧽':11,'⚽':1,
  '🔑':1,'🔩':1,'🔒':1,'🐝':1,'🛁':1,'🔊':1,'☀️':1,'⭐':1};
const strip=e=>e.replace(/\uFE0F/g,'');const OKEMO=new Set(Object.keys(EMOJI).map(strip));

/* ---------- Things ---------- */
const ids=F.ITEMS.map(x=>x.id);
ok(new Set(ids).size===ids.length,'two things share an id');
ok(ids.length===Object.keys(TRUTH).length&&ids.every(id=>TRUTH[id]),`things and the TRUTH table differ: ${ids.filter(i=>!TRUTH[i]).join(',')} / ${Object.keys(TRUTH).filter(i=>!F.ITEM[i]).join(',')}`);
const L1=F.ITEMS.filter(x=>x.home===1);
ok(L1.length>=18&&L1.length<=22,`level 1 should have about 20 everyday things, not ${L1.length}`);
ok(L1.filter(x=>x.out==='float').length>=8&&L1.filter(x=>x.out==='sink').length>=8,'level 1 needs plenty that float and plenty that sink');
for(const it of F.ITEMS){const t=TRUTH[it.id];if(!t)continue;const w=it.id;
  ok(F.outcome(w)===t[0],`${w}: says it will ${F.outcome(w)}, but it will ${t[0]}`);
  ok(it.why===t[1],`${w}: the reason is ${it.why}, but it should be ${t[1]}`);
  ok(F.REASONS[it.why]&&F.REASONS[it.why].out===t[0],`${w}: the reason ${it.why} doesn't make things ${t[0]}`);
  ok(F.reason(w)===F.REASONS[t[1]].t,`${w}: reason() gives the wrong words`);
  if(NAMEWORD[t[1]])ok(NAMEWORD[t[1]].test(it.w),`${w}: "${it.w}" should say it's ${t[1]}`);
  ok(new RegExp(`^${it.the[4].toUpperCase()+it.the.slice(5)}|^The `).test(F.result(w))&&F.result(w).includes(t[0]==='float'?'floats':'sinks'),`${w}: the result "${F.result(w)}" is wrong`);
  ok(it.skip.every(k=>F.REASONS[k]),`${w}: skips an unknown reason`);
  ok(it.sub>=0&&it.sub<=1,`${w}: sub must be 0 to 1`);
  ok([1,2,3].includes(it.home),`${w}: home level ${it.home}`)}
for(const[k,r]of Object.entries(F.REASONS)){
  ok(r.t.includes(r.out==='float'?'light for its size':'heavy for its size'),`reason ${k} should end "${r.out==='float'?'light':'heavy'} for its size"`);
  ok(r.t.includes(RWORD[k]),`reason ${k} should name "${RWORD[k]}"`)}
/* Pictures */
for(const it of F.ITEMS){const p=it.pic;
  if(p.startsWith('svg:'))ok(F.PICS[p.slice(4)]&&/^<svg viewBox="0 0 100 100" role="img" aria-label="[^"]+">/.test(F.PICS[p.slice(4)]),`${it.id}: no SVG called ${p}`);
  else ok(OKEMO.has(strip(p)),`${it.id}: emoji ${p} isn't on the Emoji 11 list`);
  const a=F.pic(it.id),b=F.pic(it.id,'');
  ok(a.includes(`aria-label="${it.short}"`),`${it.id}: its picture isn't labelled "${it.short}"`);
  ok(b.includes('aria-hidden="true"')&&!b.includes('aria-label'),`${it.id}: a hidden picture still has a label`)}

/* ---------- Levels and pairs ---------- */
ok(F.LEVELS.length===4&&F.LEVELS.map(L=>L.n).join()==='1,2,3,4','there should be levels 1 to 4');
for(const[p,s]of Object.entries(SIZE))ok(F.PAIR[p]&&F.PAIR[p].size===s,`pair ${p} should be size ${s}`);
ok(F.PAIRS.length===Object.keys(SIZE).length,'a pair this script doesn\'t know: add it to SIZE');
for(const p of F.PAIRS){const w=`pair ${p.id}`;
  ok(F.ITEM[p.a]&&F.ITEM[p.b],`${w}: unknown thing`);if(!F.ITEM[p.a]||!F.ITEM[p.b])continue;
  ok(TRUTH[p.a][0]!==TRUTH[p.b][0],`${w}: one should float and one sink`);
  if(p.size==='same')ok(/same size/.test(p.lead)&&!/about/.test(p.lead),`${w}: should say they are the same size`);
  if(p.size==='about')ok(/about the same size/.test(p.lead),`${w}: should say "about the same size"`);
  if(p.size!=='any')ok(STUFF[p.a]!==STUFF[p.b],`${w}: level 2 pairs are made of different stuff`);
  else ok(STUFF[p.a]&&STUFF[p.a]===STUFF[p.b],`${w}: level 3 pairs are made of the same stuff`);
  if(STUFF[p.a]==='metal'&&STUFF[p.b]==='metal')ok(/metal/.test(p.lead),`${w}: should say they are both metal`)}
for(const L of F.LEVELS){const w=`level ${L.n}`;
  ok(L.singles.length+L.pairs.length>=5,`${w}: needs at least 5 different experiments`);
  ok([...L.singles,...L.heap].every(id=>F.ITEM[id]&&!F.ITEM[id].learnOnly),`${w}: uses an unknown or Learn-only thing`);
  ok(L.pairs.every(p=>F.PAIR[p]),`${w}: unknown pair`);
  if(L.n===2)ok(L.pairs.every(p=>F.PAIR[p].size!=='any')&&!L.singles.length,`${w}: should only have same-size pairs`);
  if(L.n===3)ok(L.pairs.every(p=>F.PAIR[p].size==='any'),`${w}: should only have same-stuff pairs`);
  ok(new Set(L.heap).size===L.heap.length&&L.heap.length>=8,`${w}: the heap pool needs 8 different things`);
  ok(L.heap.filter(x=>TRUTH[x][0]==='float').length>=3&&L.heap.filter(x=>TRUTH[x][0]==='sink').length>=3,`${w}: the heap pool needs 3 that float and 3 that sink`);
  for(const pg of L.learn){ok(pg.say&&pg.title&&pg.e&&pg.show.length,`${w} Learn ${pg.id}: incomplete`);
    ok(pg.show.every(id=>F.ITEM[id]),`${w} Learn ${pg.id}: unknown thing`);
    if(pg.id==='float')ok(pg.show.every(id=>TRUTH[id][0]==='float'),`${w} Learn "Floats" shows a thing that sinks`);
    if(pg.id==='sink')ok(pg.show.every(id=>TRUTH[id][0]==='sink'),`${w} Learn "Sinks" shows a thing that floats`)}
  ok(L.n===4?!L.learn.length:L.learn.length>=3,`${w}: Learn should have 3 or 4 pages (level 4 is the Free tub)`)}
/* What the Learn pages say must agree with the table. */
const said=F.LEVELS.flatMap(L=>L.learn.map(p=>p.say)).join(' ');
for(const[id,phrase]of [['log','A big log floats'],['pebble','little pebble sinks'],['golf','golf ball is solid inside, so it sinks'],['pingpong','ping-pong ball is full of air, so it floats'],
  ['spoon','metal spoon sinks'],['bowl','empty metal bowl floats'],['claylump','into a lump and it sinks'],['clayboat','It floats!']])ok(said.includes(phrase),`Learn should say "${phrase}"`);
ok(TRUTH.log[0]==='float'&&TRUTH.pebble[0]==='sink'&&TRUTH.golf[0]==='sink'&&TRUTH.pingpong[0]==='float'&&TRUTH.bowl[0]==='float','Learn facts disagree with the table');

/* ---------- Experiments ---------- */
const seen=new Set(),TOP={1:'predict',2:'stuff',3:'shape'};
for(const L of F.LEVELS)for(const n of[2,3])for(let i=0;i<3000;i++){const q=F.question({level:L.n,n});made++;seen.add(L.n+':'+q.key);
  const w=`level ${L.n} ${q.key} (${n} reasons)`;
  ok(q.ask&&q.say&&q.result&&q.why&&q.why.q,`${w}: missing words`);
  ok(new Set(q.choices.map(c=>c.id)).size===q.choices.length&&new Set(q.choices.map(c=>c.label)).size===q.choices.length,`${w}: two choices are the same`);
  ok(q.choices.filter(c=>c.id===q.ans).length===1,`${w}: the answer must be one of the choices, once`);
  let about;
  if(q.kind==='one'){const id=q.items[0];about=id;
    ok(q.choices.length===2&&q.ans===TRUTH[id][0],`${w}: says ${id} will ${q.ans}`);
    ok(L.singles.includes(id),`${w}: not one of the level's things`)}
  else{const [a,b]=q.items,want=/Which one will (float|sink)\?$/.exec(q.ask);ok(want,`${w}: "${q.ask}" doesn't ask which one will float or sink`);
    const right=q.items.filter(x=>TRUTH[x][0]===(want&&want[1]));
    ok(q.ans===(right.length===1?right[0]:right.length===2?'both':'none'),`${w}: the answer should be ${right.join('+')||'none'}, not ${q.ans}`);
    ok(q.choices.length===3&&q.choices.some(c=>c.id==='both'),`${w}: needs both things and "Both of them"`);
    ok(L.pairs.includes(q.pair),`${w}: not one of the level's pairs`);
    ok(q.result.includes(`${F.ITEM[a].the} ${TRUTH[a][0]==='float'?'floats':'sinks'}`.replace(/^the/,''))&&q.result.includes(`${F.ITEM[b].the} ${TRUTH[b][0]==='float'?'floats':'sinks'}`.replace(/^the/,'')),`${w}: the result "${q.result}" is wrong`);
    about=q.ans==='both'?a:q.ans}
  const y=q.why,own=F.REASONS[TRUTH[about][1]].t;
  ok(y.about===about,`${w}: the "why" is about ${y.about}, not ${about}`);
  ok(y.q===`Why does ${F.ITEM[about].the} ${TRUTH[about][0]}?`,`${w}: the "why" question "${y.q}" is wrong`);
  ok(y.opts.length===n&&new Set(y.opts).size===n,`${w}: needs ${n} different reasons`);
  ok(y.opts.filter(t=>t===own).length===1&&y.opts[y.a]===own,`${w}: the right reason must be its own, once: "${own}"`);
  y.opts.forEach((t,k)=>{if(k===y.a)return;const rk=Object.keys(F.REASONS).find(r=>F.REASONS[r].t===t);
    if(rk){ok(F.REASONS[rk].out!==TRUTH[about][0],`${w}: the wrong reason "${t}" would make it ${TRUTH[about][0]} too`);
      ok(!F.ITEM[about].skip.includes(rk),`${w}: "${t}" is partly true of ${about}`)}
    else{const p=q.pair&&F.PAIR[q.pair],other=q.items.find(x=>x!==about);
      ok(p&&p.size==='same'&&t===`It is bigger than ${F.ITEM[other].the}.`||p&&p.size==='same'&&t===`It is smaller than ${F.ITEM[other].the}.`,`${w}: "${t}" isn't a reason that's sure to be wrong`)}});
  if(q.pair&&F.PAIR[q.pair].size==='same')ok(y.opts.some(t=>/^It is (bigger|smaller) than/.test(t)),`${w}: a same-size pair should offer "bigger or smaller" as a wrong reason`);
  const topic=L.n===4?TOP[F.ITEM[about].home]:TOP[L.n];ok(q.skill==='sci.float.'+topic&&F.TOPIC[topic],`${w}: skill ${q.skill} should be sci.float.${topic}`)}
for(const L of F.LEVELS){for(const id of L.singles)ok(seen.has(L.n+':one:'+id),`level ${L.n}: ${id} is never asked`);
  for(const p of L.pairs)ok(seen.has(L.n+':pair:'+p),`level ${L.n}: pair ${p} is never asked`);
  /* A practice of 5 never repeats an experiment. */
  for(let r=0;r<300;r++){const used=[];for(let k=0;k<5;k++)used.push(F.question({level:L.n,n:3,avoid:used}).key);ok(new Set(used).size===5,`level ${L.n}: a practice repeated an experiment: ${used}`)}}

/* ---------- Bath-time Sort ---------- */
ok(F.GOAL===8,'Bath-time Sort should need 8 right');
for(const L of F.LEVELS)for(let r=0;r<2000;r++){const w=`level ${L.n} game`;
  const g=F.sortGame(L.n),h=[...g.heap];
  ok(h.length===8&&new Set(h).size===8,`${w}: the heap needs 8 different things`);
  ok(h.every(x=>L.heap.includes(x)),`${w}: a thing from another level`);
  ok(h.filter(x=>TRUTH[x][0]==='float').length>=3&&h.filter(x=>TRUTH[x][0]==='sink').length>=3,`${w}: needs 3 that float and 3 that sink: ${h}`);
  const style=r%3;let steps=0;
  if(style===2){const put=g.head(2);ok(put.length===2&&g.right===2&&g.misses===0,`${w}: Sunshine should put 2 in`)}
  while(!g.done&&steps++<100){const id=g.heap[0],t=TRUTH[id][0];
    if(style===1){const bad=g.drop(id,t==='float'?'sink':'float');ok(!bad.ok&&g.heap.includes(id)&&bad.why===F.REASONS[TRUTH[id][1]].t,`${w}: a wrong drop should keep ${id} and give its reason`)}
    const good=g.drop(id,t);ok(good.ok&&!g.heap.includes(id),`${w}: a right drop of ${id} failed`)}
  ok(g.done&&g.right===8&&!g.heap.length,`${w}: couldn't be finished`);
  ok(g.placed.every(p=>TRUTH[p.id][0]===p.bin),`${w}: a thing is in the wrong bin`);
  ok(g.stars()===(style===1?1:3),`${w}: ${g.misses} wrong tries should give ${style===1?1:3} stars, not ${g.stars()}`);
  ok(g.drop(h[0],'float').gone,`${w}: a thing can be dropped twice`)}
{const g=F.sortGame(1);g.drop(g.heap[0],TRUTH[g.heap[0]][0]==='float'?'sink':'float');ok(g.stars()===3,'1 wrong try should still give 3 stars');
 const id=g.heap[0];for(let i=0;i<2;i++)g.drop(id,TRUTH[id][0]==='float'?'sink':'float');ok(g.stars()===2,'3 wrong tries should give 2 stars')}

/* ---------- Words a child sees ---------- */
const dir=path.join(__dirname,'../float');
const words=fs.readdirSync(dir).filter(f=>fs.statSync(path.join(dir,f)).isFile()).map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')
  .replace(/\/\*[\s\S]*?\*\//g,'').replace(/<style>[\s\S]*?<\/style>/g,'').replace(/Grown-ups:[\s\S]*?<\/p>/g,'');
/* (CSS such as text-align:center and color: is skipped: a word right after ':' or '-', or right before ':' or '-'.) */
for(const m of words.matchAll(/(?:^|[^:\w-])(color|colors|favorite|center|centered|meter|meters|aluminum|aluminium)(?![\w:-])/gi))ok(false,`uses "${m[1]}": Canadian spelling, please (colour, favourite, centre, metre), and say "foil" rather than naming the metal`);
for(const w of ['grape','egg','crayon','lego','paper clip','potato','orange','lime','plastic toy','foil ball','tin can','soda'])ok(!new RegExp('\\b'+w,'i').test(words),`mentions "${w}", which can go either way`);
for(const m of words.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu))ok(OKEMO.has(strip(m[0])),`emoji ${m[0]} isn't on the Emoji 11 list`);
ok(!/\bdrown|danger|scary\b/i.test(words),'uses frightening words');

console.log(`Sink or Float: ${F.ITEMS.length} things (${L1.length} everyday), ${F.PAIRS.length} pairs, ${F.LEVELS.length} levels, ${made} experiments and 8000 games checked (${checks} checks).`);
if(fails.length){console.log('✗ '+fails.join('\n✗ '));process.exit(1)}else console.log('✓ every answer key is right');
