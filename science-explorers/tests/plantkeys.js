/* Answer-key check for 🌱 How Plants Grow. Run from the repo root:  node science-explorers/tests/plantkeys.js
   It loads plants/plants.js (the same file the page uses) and checks that:
   - what plants need, the two "What is this plant missing?" pictures, the food blanks, the sunflower's life, the seeds and
     what they grow into, and the parts of a plant and their jobs all match the tables written out separately below;
   - the pictures show what their lines say (a sun in the window and pale cracked soil for the dry plant; no sun and wet soil
     for the dark cupboard; each sunflower with only its own part lit up; the four stages drawn in order of growth);
   - thousands of questions for every level and both bands (3 and 4 choices) have exactly one right answer, the right one by
     the tables (read from the question's own words where it can be), and no wrong choice that is also true;
   - every Learn card, picture and skill is complete, the coach's pick leads to a real Learn card, Bea's Sunflower needs
     8 right answers, every emoji is from Emoji 11 or older, and the words use Canadian spelling.
   Exits with code 1 if anything fails. */
const X=require('../plants/plants.js'),fs=require('fs'),path=require('path');
const fails=[];let checks=0,made=0;
const ok=(c,m)=>{checks++;if(!c&&fails.length<60)fails.push(m)};

/* ---------- The facts, written out by hand ---------- */
const NEEDS='light water air soil'.split(' ');
/* Things a plant doesn't need to grow. */
const NOT_NEEDED='sock teddy ball pencil shoe car'.split(' ');
/* What each plant picture is missing, and the needs you can plainly see it has (air is never offered). */
const MISSING_TRUTH={dry:{ans:'water',has:['light','soil']},dark:{ans:'light',has:['water','soil']}};
/* A plant makes its food from sunlight, air and water. Soil is not one of them. */
const FOOD_FROM=['light','air','water'];
const NAME={light:/sunlight/,air:/\bair\b/,water:/water/};
/* The sunflower's life goes round. */
const CYCLE='seed sprout plant flower';
const AFTER={seed:'sprout',sprout:'plant',plant:'flower',flower:'seed'},BEFORE={sprout:'seed',plant:'sprout',flower:'plant',seed:'flower'};
const SEED_TRUTH={acorn:'oak',sunseed:'sunflower',pumpseed:'pumpkin',appleseed:'apple',kernel:'corn'};
const GROWN_WORDS={oak:/oak tree/,sunflower:/sunflower/,pumpkin:/pumpkin/,apple:/apple tree/,corn:/corn/};
/* The parts and their jobs: the part that does it, and parts that partly do it too (never wrong choices). */
const PARTS='roots stem leaves flower';
const JOB_TRUTH={water:['roots','seeds'],hold:['roots'],up:['stem'],carry:['stem'],food:['leaves','stem'],bees:['flower'],makes:['flower']};
/* Emoji from Emoji 11.0 (2018) or older, so they show on older tablets. */
const EMOJI='☀️ 💧 💨 🌱 🍃 🧦 🧸 ⚽ ✏️ 👟 🚗 🌻 🔄 🐝 🔊 ⭐ ★ ☆ 🔒 🏡'.split(' ');
const strip=e=>e.replace(/\uFE0F/g,'');const OKEMO=new Set(EMOJI.map(strip));

/* ---------- Needs, missing, food ---------- */
ok(X.NEEDS.map(x=>x.id).join(' ')===NEEDS.join(' '),'a plant needs light, water, air and soil');
for(const k of X.NEEDS)ok(k.pic&&k.w&&k.why&&k.why.length>20,`need ${k.id}: incomplete`);
ok(/most plants/i.test(X.NEED.soil.why),'soil: say "most plants" (some plants grow without soil)');
ok(X.NOT.map(x=>x.id).sort().join()===NOT_NEEDED.slice().sort().join(),'the things a plant doesn\'t need differ from the table');
ok(Object.keys(MISSING_TRUTH).length===X.MISSING.length,'missing pictures and the table differ');
for(const m of X.MISSING){const t=MISSING_TRUTH[m.id],w=`missing ${m.id}`;ok(t,`${w}: not in the table`);if(!t)continue;
  ok(m.ans===t.ans,`${w}: says ${m.ans}, should be ${t.ans}`);ok(m.there.slice().sort().join()===t.has.slice().sort().join(),`${w}: the needs it has ${m.there}, should be ${t.has}`);
  ok(!m.there.includes('air')&&m.ans!=='air','air is never asked about in "What is this plant missing?"');
  ok(!/water|sunlight|light|dark/i.test(m.why)||m.why.length>20,`${w}: no reason`)}
{const dry=X.svg('dry'),dark=X.svg('dark');
 ok(dry.includes('fill="#ffcf3d"')&&dry.includes('#8fd3ff'),'the dry plant should have a sunny window');
 ok(/d9b88a/.test(dry)&&/8c6a3c/.test(dry),'the dry plant\'s soil should be pale and cracked');
 ok(!dark.includes('#ffcf3d')&&!dark.includes('#8fd3ff'),'the dark cupboard should have no sun and no window');
 ok(/7fb8e6/.test(dark),'the dark cupboard plant\'s soil should be wet (drops on it)');
 ok(/dry and cracked/.test(X.MISS.dry.w)&&/sun shines/.test(X.MISS.dry.w)&&/dark/.test(X.MISS.dark.w)&&/wet/.test(X.MISS.dark.w),'the missing lines should say what the pictures show')}
ok(X.FOOD.length===3,'three food blanks');
for(const f of X.FOOD){const w=`food ${f.id}`;ok(FOOD_FROM.includes(f.ans),`${w}: ${f.ans} isn't what a plant makes food from`);
  /* the question names the other two and not the answer */
  for(const k of FOOD_FROM)ok(NAME[k].test(f.ask)===(k!==f.ans),`${w}: the question should name ${FOOD_FROM.filter(x=>x!==f.ans)} and not ${f.ans}`);
  ok(!/soil/.test(f.ask),`${w}: the question mustn't name soil`)}
ok(/sunlight, air and water/.test(X.FOOD_SAY),'the food line should say sunlight, air and water');

/* ---------- The sunflower's life and seeds ---------- */
ok(X.CYCLE.join(' ')===CYCLE,`the stages should go ${CYCLE}`);
for(const s of X.CYCLE){ok(X.after(s)===AFTER[s],`after ${s} comes ${AFTER[s]}`);ok(X.before(s)===BEFORE[s],`before ${s} comes ${BEFORE[s]}`)}
for(const s of X.STAGES)ok(s.w&&s.learn&&X.svg('stage-'+s.id).startsWith('<svg'),`stage ${s.id}: incomplete`);
{/* the stages are drawn growing: more green each time, a stem from the sprout on, a flower only at the end */
 const g=id=>X.svg('stage-'+id),green=id=>(g(id).match(/#(4f9e3f|6dbb55|3f8a30)/g)||[]).length,petals=id=>(g(id).match(/#ffcf3d/g)||[]).length;
 ok(green('seed')===0,'the seed has no green yet');ok(green('seed')<green('sprout')&&green('sprout')<green('plant')&&green('plant')<=green('flower'),'each stage is greener than the one before');
 ok(petals('flower')>=12&&petals('plant')===0&&petals('sprout')===0,'only the flower stage has petals');
 /* the seed is drawn only until the sprout comes up; it doesn't stay under the grown plant */
 const seedIn=x=>/fill="#3a3a3a"/.test(x);ok(seedIn(g('seed'))&&seedIn(g('sprout'))&&!seedIn(g('plant'))&&!seedIn(g('flower')),'the seed shows in the seed and sprout pictures only');
 for(let i=0;i<=8;i++)ok(seedIn(X.grow(i))===(i<=2),`Bea's Sunflower step ${i}: the seed should show only in steps 0 to 2`)}
ok(/root grows down/.test(X.STAGE.sprout.learn)&&/shoot/.test(X.STAGE.sprout.learn),'the sprout card: a root grows down, then a shoot grows up');
ok(/water and warmth/.test(X.STAGE.seed.learn)&&/tiny plant inside/.test(X.STAGE.seed.learn),'the seed card: a tiny plant inside, and water and warmth');
ok(/new seeds/.test(X.STAGE.flower.learn)&&/makes new seeds/.test(X.CYCLE_SAY),'the flower makes new seeds');
ok(Object.keys(SEED_TRUTH).length===X.SEEDS.length,'seeds and the table differ');
for(const s of X.SEEDS){const w=`seed ${s.id}`;ok(SEED_TRUTH[s.id]===s.grows,`${w}: grows into ${s.grows}, should be ${SEED_TRUTH[s.id]}`);
  ok(GROWN_WORDS[s.grows].test(s.why),`${w}: the reason should name ${s.grows}`);ok(X.svg(s.pic.slice(4)).startsWith('<svg'),`${w}: no picture`)}
for(const g of X.GROWN){ok(GROWN_WORDS[g.id]&&GROWN_WORDS[g.id].test(g.w),`grown ${g.id}: words "${g.w}"`);ok(/^svg:/.test(g.pic)&&X.svg(g.pic.slice(4)).startsWith('<svg'),`grown ${g.id}: draw the plant (an emoji shows only the fruit, or a carved pumpkin)`)}
/* each plant shows what it makes: acorns on the oak, red apples on the apple tree, an orange pumpkin, a yellow cob, a sunflower */
ok(/c98a3c/.test(X.svg('oak'))&&/e8412c/.test(X.svg('appletree'))&&!/e8412c/.test(X.svg('oak'))&&/f28c28/.test(X.svg('pumpvine'))&&/ffcf3d/.test(X.svg('cornplant'))&&/ffcf3d/.test(X.svg('sunplant')),'each grown plant shows what it makes');

/* ---------- Parts and jobs ---------- */
ok(X.PARTS.map(p=>p.id).join(' ')===PARTS,`the parts should be ${PARTS}`);
for(const p of X.PARTS){const w=`part ${p.id}`,g=X.svg('part-'+p.id);
  ok(p.where&&!new RegExp(p.id.replace(/s$/,''),'i').test(p.where),`${w}: "${p.where}" names the part`);
  /* only this part is lit; the other three are faded */
  for(const o of X.PARTS){const m=new RegExp(`<g data-part="${o.id}"( opacity="\\.22")?>`).exec(g);ok(m&&(!!m[1])===(o.id!==p.id),`${w}: ${o.id} should be ${o.id===p.id?'lit':'faded'}`)}}
ok(/roots/.test(X.PART.roots.learn)&&/water/.test(X.PART.roots.learn)&&/sunlight/.test(X.PART.leaves.learn)&&/seeds/.test(X.PART.flower.learn)&&/up/.test(X.PART.stem.learn),'each part\'s Learn line says its job');
ok(Object.keys(JOB_TRUTH).length===X.JOBS.length,'jobs and the table differ');
for(const j of X.JOBS){const t=JOB_TRUTH[j.id],w=`job ${j.id}`;ok(t,`${w}: not in the table`);if(!t)continue;
  ok(j.ans===t[0],`${w}: says ${j.ans}, should be ${t[0]}`);ok(j.maybe.slice().sort().join()===t.slice(1).sort().join(),`${w}: also-true ${j.maybe}, should be ${t.slice(1)}`);
  ok(X.PIECES.length-1-t.slice(1).length>=3,`${w}: needs 3 surely wrong parts for Rookies' 4 choices`);
  ok(/^Which part /.test(j.ask)&&j.ask.endsWith('?')&&j.why&&j.does,`${w}: question, reason or line missing`)}
ok(X.PIECES.map(p=>p.id).join(' ')===PARTS+' seeds','the choices for "Which part?" are the four parts and the seeds');

/* ---------- Pictures and labels ---------- */
const allPics=[...X.NEEDS.map(x=>x.pic),...X.NOT.map(x=>x.pic),...X.MISSING.map(x=>x.pic),...X.SEEDS.map(x=>x.pic),...X.GROWN.map(x=>x.pic),...X.PIECES.map(x=>x.pic),
  ...X.LEVELS.flatMap(L=>L.learn.flatMap(c=>[c.e,...c.show.map(x=>x.pic)]))];
for(const p of allPics){if(p.startsWith('svg:'))ok(X.svg(p.slice(4)).startsWith('<svg'),`no SVG called ${p}`);else ok(OKEMO.has(strip(p)),`emoji ${p} isn't on the Emoji 11 list`)}
for(const[k,v]of Object.entries(X.SVGS))ok(/^<svg viewBox="[\d ]+" role="img" aria-label="[^"]+">/.test(v),`picture ${k}: no label`);
{const a=X.pic('svg:dry','a label'),b=X.pic('svg:dry',''),c=X.pic('💧','water'),d=X.pic('💧','');
 ok(a.includes('aria-label="a label"')&&b.includes('aria-hidden="true"')&&!b.includes('aria-label')&&c.includes('aria-label="water"')&&d.includes('aria-hidden')&&!d.includes('aria-label'),'pictures should be labelled, or hidden inside a named button')}
for(let i=0;i<=X.GOAL;i++)ok(/^<svg viewBox="0 0 200 170" aria-hidden="true">/.test(X.grow(i)),`Bea's Sunflower step ${i}: no picture`);
for(let i=0;i<=X.GOAL;i++)ok(X.grow(i).includes('stroke="#ffb400"'),`Bea's Sunflower step ${i}: the sun shines the whole time (plants need it to grow)`);

/* ---------- Levels, Learn and skills ---------- */
ok(X.LEVELS.map(L=>L.n).join()==='1,2,3,4','there should be levels 1 to 4');
const TYPES={1:'need,missing,food',2:'next,seed',3:'part,job',4:'need,missing,food,next,seed,part,job'};
for(const L of X.LEVELS){const w=`level ${L.n}`;ok(L.types.join()===TYPES[L.n],`${w}: question kinds ${L.types}`);ok(L.name&&L.blurb,`${w}: no name`);
  ok(L.n===4?!L.learn.length:L.learn.length>=4,`${w}: Learn should have at least 4 cards (level 4 is the Grow window)`);
  for(const c of L.learn){ok(c.id&&c.e&&c.title&&c.say&&c.show.length,`${w} Learn ${c.id}: incomplete`);ok(!/-/.test(c.id),`${w} Learn ${c.id}: a card id can't have a dash (it's in the page's address)`);
    for(const x of c.show)ok(x.pic&&x.w&&x.say,`${w} Learn ${c.id}: a picture without words`)}}
const learnIds=L=>X.levelOf(L).learn.map(c=>c.id);
for(const[id,k]of Object.entries(X.SKILLS)){ok(learnIds(k.level).includes(k.card),`skill ${id}: Learn card ${k.level}-${k.card} doesn't exist`);ok(['was','were'].includes(k.be)&&k.name,`skill ${id}: no name`)}
ok(X.GOAL===8,"Bea's Sunflower needs 8 right answers");

/* ---------- Questions ---------- */
const seen=new Set(),lastKey={};
const truthAns=q=>{switch(q.type){
  case'need':return q.key;
  case'missing':return MISSING_TRUTH[q.key].ans;
  case'food':{const named=FOOD_FROM.filter(k=>NAME[k].test(q.ask));return named.length===2?FOOD_FROM.find(k=>!named.includes(k)):'(question names '+named+')'}
  case'next':{const m=/comes right (after|before) the (\w+)/.exec(q.ask),id={seed:'seed',sprout:'sprout',young:'plant',flower:'flower'}[m&&m[2]];return m&&(m[1]==='after'?AFTER:BEFORE)[id]}
  case'seed':return SEED_TRUTH[q.key];
  case'part':{const m=/^Which sunflower has the (\w+) lit up\?$/.exec(q.ask);return m&&m[1]}
  case'job':return JOB_TRUTH[q.key][0]}};
for(const L of X.LEVELS)for(const n of[3,4])for(const type of L.types)for(let i=0;i<2500;i++){
  const q=X.question({type,n,last:i%5?null:lastKey[type]});lastKey[type]=q.key;made++;seen.add(type+':'+q.key);const w=`level ${L.n} ${type} ${q.key} (${n} choices)`;
  ok(q.type===type&&q.ask&&q.say&&q.explain&&q.explainSay&&q.show&&q.show.length,`${w}: missing words`);
  ok(q.choices.length===n,`${w}: should have ${n} choices, not ${q.choices.length}`);
  ok(new Set(q.choices.map(c=>c.id)).size===n&&new Set(q.choices.map(c=>c.w)).size===n,`${w}: two choices are the same`);
  ok(q.choices.filter(c=>c.id===q.ans).length===1,`${w}: the answer must be one of the choices, once`);
  ok(q.choices.every(c=>c.pic&&c.w),`${w}: a choice without a picture or words`);
  ok(q.skill&&X.SKILLS[q.skill],`${w}: unknown skill ${q.skill}`);
  ok(q.ans===truthAns(q),`${w}: the answer is ${q.ans}, should be ${truthAns(q)}`);
  const wrong=q.choices.filter(c=>c.id!==q.ans).map(c=>c.id);
  if(type==='need'){ok(wrong.every(id=>NOT_NEEDED.includes(id)),`${w}: a wrong choice that a plant needs`);ok(q.skill==='sci.plants.'+q.ans,`${w}: skill`)}
  if(type==='missing'){const t=MISSING_TRUTH[q.key];ok(wrong.every(id=>t.has.includes(id)||NOT_NEEDED.includes(id)),`${w}: a wrong choice that could be missing (${wrong})`);
    ok(!q.choices.some(c=>c.id==='air'),`${w}: air is never a choice here`);ok(q.T&&q.T.pic==='svg:'+q.key,`${w}: wrong picture`);ok(q.skill==='sci.plants.'+t.ans,`${w}: skill`)}
  if(type==='food'){ok(wrong.every(id=>id==='soil'||NOT_NEEDED.includes(id)),`${w}: a wrong choice a plant makes food from`);ok(wrong.includes('soil'),`${w}: soil should be a wrong choice (plants don't make food from soil)`)}
  if(type==='next'){ok(q.choices.every(c=>X.STAGE[c.id]&&c.say===c.w),`${w}: choices should be stages, read aloud`);
    ok(!(n===3&&/before the seed/.test(q.ask)),`${w}: Sprouts aren't asked what comes before the seed (to them the seed is the start)`)}
  if(type==='seed'){ok(q.choices.every(c=>X.GROW[c.id]),`${w}: a choice that isn't a plant`);ok(q.T&&q.T.pic===X.SEED[q.key].pic,`${w}: wrong seed picture`)}
  if(type==='part'){ok(q.choices.every(c=>!c.say&&c.pic==='svg:part-'+c.id),`${w}: part choices are pictures, not read aloud`);
    ok(q.choices.every(c=>!/\b(roots?|stems?|lea[fv]\w*|flowers?)\b/i.test(c.w)),`${w}: a picture's label names its part (that would tell)`);ok(q.skill==='sci.plants.'+q.ans,`${w}: skill`)}
  if(type==='job'){const t=JOB_TRUTH[q.key];ok(wrong.every(id=>!t.includes(id)),`${w}: ${wrong} is also true`);ok(q.skill==='sci.plants.'+t[0],`${w}: skill`)}
  if(['need','missing','food','next','seed','job'].includes(type))ok(q.choices.every(c=>c.say===c.w),`${w}: word choices should be read aloud`)}
for(const k of NEEDS)ok(seen.has('need:'+k),`need ${k} is never asked`);
for(const m of X.MISSING)ok(seen.has('missing:'+m.id),`missing ${m.id} never asked`);
for(const f of X.FOOD)ok(seen.has('food:'+f.id),`food ${f.id} never asked`);
for(const s of X.CYCLE)ok(seen.has('next:'+s),`stage ${s} never asked`);
for(const s of X.SEEDS)ok(seen.has('seed:'+s.id),`seed ${s.id} never asked`);
for(const p of X.PARTS)ok(seen.has('part:'+p.id),`part ${p.id} never asked`);
for(const j of X.JOBS)ok(seen.has('job:'+j.id),`job ${j.id} never asked`);
/* the same question twice in a row only when there's no other */
for(const L of X.LEVELS)for(const type of L.types){let last=null;for(let i=0;i<500;i++){const q=X.question({type,n:4,last});ok(q.key!==last,`level ${L.n} ${type}: ${q.key} asked twice in a row`);last=q.key}}

/* ---------- A round doesn't keep landing on the same answer ----------
   The page passes the topics asked so far this round (avoid); a topic comes back only once every other one has had a turn
   (or the only ones left belong to the question just asked). */
for(const L of X.LEVELS)for(const type of L.types){const all=new Set();for(let i=0;i<3000;i++)all.add(X.question({type,n:4}).topic);
  ok(all.size>1&&![...all].includes(undefined),`level ${L.n} ${type}: every question needs a topic`);
  for(let r=0;r<150;r++){let asked=[],last=null;for(let i=0;i<10;i++){const q=X.question({type,n:r%2?3:4,last,avoid:asked});last=q.key;
    if(asked.includes(q.topic)){ok(all.size-asked.length<=1,`level ${L.n} ${type}: ${q.topic} came back before ${[...all].filter(t=>!asked.includes(t))} had a turn`);asked=[q.topic]}else asked.push(q.topic)}}}

/* ---------- Words a child sees ---------- */
const dir=path.join(__dirname,'../plants');
const words=fs.readdirSync(dir).filter(f=>fs.statSync(path.join(dir,f)).isFile()).map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')
  .replace(/\/\*[\s\S]*?\*\//g,'').replace(/<style>[\s\S]*?<\/style>/g,'');
for(const m of words.matchAll(/(?:^|[^:\w-])(color|colors|favorite|center|centered|gray|meter|meters|practicing)(?![\w:-])/gi))ok(false,`uses "${m[1]}": Canadian spelling, please (colour, favourite, centre, grey, practising)`);
for(const m of words.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu))ok(OKEMO.has(strip(m[0])),`emoji ${m[0]} isn't on the Emoji 11 list`);
ok(!/\b(dies|dead|die|kill|poison|scary)\b/i.test(words),'uses frightening words');
/* "food from soil" only ever comes after "doesn't make" */
ok(!/plants? (eat|eats) (soil|dirt)/i.test(words)&&[...words.matchAll(/food from (the )?soil/gi)].every(m=>/doesn\\?'t make $/.test(words.slice(m.index-14,m.index))),'never says a plant gets its food from soil');

console.log(`How Plants Grow: ${X.NEEDS.length} needs, ${X.MISSING.length} plant pictures, ${X.STAGES.length} stages, ${X.SEEDS.length} seeds, ${X.PARTS.length} parts, ${X.JOBS.length} jobs, ${X.LEVELS.length} levels, ${made} questions checked (${checks} checks).`);
if(fails.length){console.log('✗ '+fails.join('\n✗ '));process.exit(1)}else console.log('✓ every answer key is right');
