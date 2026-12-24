/* Answer-key check for ☀️ Weather & Seasons. Run from the repo root:  node science-explorers/tests/weatherkeys.js
   It loads weather/weather.js (the same file the page uses) and checks that:
   - every weather picture shows the weather agreed in the table written out separately below (and draws it: a sun only when
     sunny, drops only when rainy, flakes only when snowy, gusts only when windy), and its line never names the weather;
   - every piece of clothing and every bit of weather fun matches the tables below, and the seasons go spring, summer, fall,
     winter, with the maple tree drawn right for each (blossoms in spring, green in summer, red and orange in fall, bare in winter);
   - thousands of questions for every level and both bands (3 and 4 choices) have exactly one right answer, the right one by the
     tables (read from the question's own words where it can be), and no wrong choice that is also true (a rainy picture is cloudy too, so "cloudy" is never wrong for it);
   - every Learn card, picture and skill is complete, the coach's pick leads to a real Learn card, Bea's Rainbow has 7 stripes
     and needs 8 right answers, every emoji is from Emoji 11 or older, and the words use Canadian spelling.
   Exits with code 1 if anything fails. */
const X=require('../weather/weather.js'),fs=require('fs'),path=require('path');
const fails=[];let checks=0,made=0;
const ok=(c,m)=>{checks++;if(!c&&fails.length<60)fails.push(m)};

/* ---------- The facts, written out by hand ---------- */
const KINDS='sunny cloudy rainy snowy windy'.split(' ');
/* Each picture's weather, and the weathers also true of it (rain, snow and a strong wind come with a cloudy sky here). */
const SCENE_TRUTH={};for(const k of KINDS)for(const v of['tree','house','garden'])SCENE_TRUTH[k+'-'+v]={k,also:k==='rainy'||k==='snowy'||k==='windy'?['cloudy']:[]};
/* Clothes: the weather each is for, and the weathers it is also fine for (so never a wrong choice there). */
const WEAR_TRUTH={sunhat:['sunny','rainy'],sunglasses:['sunny','snowy'],sunscreen:['sunny','snowy'],tshirt:['sunny'],shorts:['sunny'],sandals:['sunny'],
  raincoat:['rainy','snowy'],rainboots:['rainy','snowy'],umbrella:['rainy','sunny'],
  coat:['snowy','rainy'],mittens:['snowy'],scarf:['snowy'],toque:['snowy','rainy'],snowboots:['snowy','rainy']};
/* What each question about clothes asks for: cool and safe in the sun, dry in the rain, warm in the snow. */
const WEAR_WORD={sunny:/cool and safe/,rainy:/dry/,snowy:/warm/};
/* Weather fun: the weather that makes it happen, and any that can be there too. */
const FUN_TRUTH={kite:['windy'],chime:['windy'],snowman:['snowy'],tongue:['snowy'],puddles:['rainy'],drops:['rainy'],shadow:['sunny','windy']};
const ORDER='spring summer fall winter';
const AFTER={spring:'summer',summer:'fall',fall:'winter',winter:'spring'},BEFORE={summer:'spring',fall:'summer',winter:'fall',spring:'winter'};
const CLUE_TRUTH={tulips:'spring',hottest:'summer',pumpkins:'fall',coldest:'winter'};
/* Words that name a weather; a picture's line must not use them (the picture is the clue). */
const NAMES=/sun|rain|snow|wind|cloud|storm/i;
/* Emoji from Emoji 11.0 (2018) or older, so they show on older tablets. */
const EMOJI='☀️ ☁️ 🌧️ 🌨️ 🌬️ 👒 🕶️ 🧴 👕 ☔ ☂️ 🧥 🧣 🎐 ⛄ ❄️ 💦 🌱 🌻 🍂 🌷 🏖️ 🎃 🥶 🌡️ 💧 🔄 🌲 🐝 🔊 ⭐ 🏡 ★ ☆ 🔒'.split(' ');
const strip=e=>e.replace(/\uFE0F/g,'');const OKEMO=new Set(EMOJI.map(strip));

/* ---------- Weathers and pictures ---------- */
ok(X.WEATHERS.map(w=>w.id).join(' ')===KINDS.join(' '),'there must be exactly the five weathers');
for(const w of X.WEATHERS)for(const k of['e','w','learn','tip','sceneWhy'])ok(w[k],`weather ${w.id} has no ${k}`);
ok(Object.keys(SCENE_TRUTH).length===X.SCENES.length,`pictures and the table differ`);
for(const s of X.SCENES){const t=SCENE_TRUTH[s.id],w=`picture ${s.id}`;ok(t,`${w}: not in the table`);if(!t)continue;
  ok(s.k===t.k,`${w}: says ${s.k}, but it is ${t.k}`);
  ok(s.maybe.slice().sort().join()===t.also.slice().sort().join(),`${w}: also-true weathers ${s.maybe} should be ${t.also}`);
  ok(!NAMES.test(s.w),`${w}: the line "${s.w}" names the weather`);
  const g=X.svg(s.id);ok(/^<svg viewBox="0 0 160 110" role="img" aria-label="[^"]+">/.test(g),`${w}: no picture`);
  /* what is drawn: the sun's yellow circle, blue drops, white flakes (three crossed strokes), white gusts */
  const has={sun:g.includes('<circle cx="132" cy="24" r="14" fill="#ffcf3d"/>'),drops:/stroke="#2f78c4"/.test(g),
    flakes:/stroke="#ffffff" stroke-width="2" stroke-linecap="round"><path d="M\S+ \S+ h9/.test(g),gusts:g.includes('stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".95"')};
  ok(has.sun===(t.k==='sunny'),`${w}: the sun should show only on a sunny day`);
  ok(has.drops===(t.k==='rainy'),`${w}: drops should show only on a rainy day`);
  ok(has.flakes===(t.k==='snowy'),`${w}: flakes should show only on a snowy day`);
  ok(has.gusts===(t.k==='windy'),`${w}: gusts should show only on a windy day`);
  if(s.v==='house')ok(g.includes(t.k==='windy'?'q8 -4 16 0':'h7 v20 h-7Z'),`${w}: the flag should ${t.k==='windy'?'fly straight out':'hang still'}`)}
for(const k of KINDS)ok(!/\b(flag|tree|house|roof|kite|flower|garden|fence)/i.test(X.WEATHER[k].sceneWhy),`weather ${k}: its reason names something not in every picture`);
/* each clothes skill leads to the card for that weather's clothes */
ok(X.SKILLS['sci.weather.hot'].card==='hot'&&X.SKILLS['sci.weather.wet'].card==='wet'&&X.SKILLS['sci.weather.cold'].card==='cold','clothes misses should lead to that weather\'s clothes card');
ok(X.WHICH.join()==='sunny,rainy,snowy,windy','"Which picture?" asks about sunny, rainy, snowy and windy (not cloudy, which the others share)');

/* ---------- Clothes, fun, seasons, trees ---------- */
ok(Object.keys(WEAR_TRUTH).length===X.WEAR.length,'clothes and the table differ');
for(const x of X.WEAR){const t=WEAR_TRUTH[x.id],w=`clothes ${x.id}`;ok(t,`${w}: not in the table`);if(!t)continue;
  ok(x.for===t[0],`${w}: is for ${x.for}, should be ${t[0]}`);
  ok(x.maybe.slice().sort().join()===t.slice(1).sort().join(),`${w}: also fine for ${x.maybe}, should be ${t.slice(1)}`);
  ok(x.why&&x.why.length>10&&x.short,`${w}: no reason`)}
for(const[k,re]of Object.entries(WEAR_WORD))ok(re.test(X.WEAR_ASK[k]),`the clothes question for ${k} should ask about "${re.source}"`);
ok(Object.keys(X.WEAR_ASK).join()==='sunny,rainy,snowy','clothes questions are for sunny, rainy and snowy days');
ok(Object.keys(FUN_TRUTH).length===X.FUN.length,'weather fun and the table differ');
for(const f of X.FUN){const t=FUN_TRUTH[f.id],w=`fun ${f.id}`;ok(t,`${w}: not in the table`);if(!t)continue;
  ok(f.ans===t[0],`${w}: says ${f.ans}, should be ${t[0]}`);
  ok(f.maybe.slice().sort().join()===t.slice(1).sort().join(),`${w}: also-true ${f.maybe}, should be ${t.slice(1)}`);
  ok(KINDS.filter(k=>!t.includes(k)).length>=3,`${w}: needs at least 3 weathers that are surely wrong, for Rookies' 4 choices`);
  ok(/^Which weather /.test(f.ask)&&f.ask.endsWith('?')&&f.why,`${w}: question or reason missing`)}
ok(X.ORDER.join(' ')===ORDER,`the seasons should go ${ORDER}`);
for(const s of X.ORDER){ok(X.after(s)===AFTER[s],`after ${s} comes ${AFTER[s]}`);ok(X.before(s)===BEFORE[s],`before ${s} comes ${BEFORE[s]}`)}
for(const s of X.SEASONS){const w=`season ${s.id}`;for(const k of['e','w','learn','tree','treeWhy'])ok(s[k],`${w} has no ${k}`);
  ok(!new RegExp(s.id+'|autumn','i').test(s.tree),`${w}: the tree's line names the season`);
  const g=X.svg('tree-'+s.id),leafy=/fill="#(4f9e3f|6dbb55)"/.test(g),pink=/#b5302a/.test(g),warm=/#(e8412c|f28c28)/.test(g),snowy=/fill="#f6f9fc"/.test(g);
  ok(/^<svg viewBox="0 0 100 110" role="img" aria-label="[^"]+">/.test(g),`${w}: no tree picture`);
  ok(pink===(s.id==='spring'),`${w}: tiny red flowers only in spring`);ok(s.id!=='winter'||!/<circle/.test(g),`${w}: the winter tree should be bare (no leaves or flowers)`);ok(leafy===(s.id==='summer'),`${w}: full green leaves only in summer`);
  ok(warm===(s.id==='fall'),`${w}: red and orange leaves only in fall`);ok(snowy===(s.id==='winter'),`${w}: snow on the ground only in winter`)}
ok(/hottest/.test(X.SEASON.summer.learn)&&/coldest/.test(X.SEASON.winter.learn)&&/red, orange and yellow/.test(X.SEASON.fall.learn)&&/tiny red flowers/.test(X.SEASON.spring.learn)&&!/pink|blossom/i.test(JSON.stringify(X.SEASONS)),'the Learn lines should say summer is hottest, winter coldest, fall leaves change colour, spring has tiny red flowers (a maple has no pink blossoms)');
for(const c of X.CLUES){ok(CLUE_TRUTH[c.id]===c.s,`clue ${c.id} should be ${CLUE_TRUTH[c.id]}`);ok(!/spring|summer|fall|winter|autumn/i.test(c.w),`clue ${c.id} names a season`)}
ok(Object.keys(CLUE_TRUTH).length===X.CLUES.length,'clues and the table differ');

/* ---------- Pictures and labels ---------- */
const allPics=[...X.SCENES.map(s=>s.pic),...X.WEAR.map(x=>x.pic),...X.FUN.map(x=>x.pic),...X.CLUES.map(c=>c.pic),...X.SEASONS.map(s=>'svg:tree-'+s.id),
  ...X.LEVELS.flatMap(L=>L.learn.flatMap(c=>[c.e,...c.show.map(x=>x.pic)]))];
for(const p of allPics){if(p.startsWith('svg:'))ok(X.svg(p.slice(4)).startsWith('<svg'),`no SVG called ${p}`);else ok(OKEMO.has(strip(p)),`emoji ${p} isn't on the Emoji 11 list`)}
{const a=X.pic('svg:rainy-tree','a label'),b=X.pic('svg:rainy-tree',''),c=X.pic('☔','an umbrella'),d=X.pic('☔','');
 ok(a.includes('aria-label="a label"')&&b.includes('aria-hidden="true"')&&!b.includes('aria-label')&&c.includes('aria-label="an umbrella"')&&d.includes('aria-hidden')&&!d.includes('aria-label'),'pictures should be labelled, or hidden inside a named button')}

/* ---------- Levels, Learn and skills ---------- */
ok(X.LEVELS.map(L=>L.n).join()==='1,2,3,4','there should be levels 1 to 4');
const TYPES={1:'scene,which',2:'wear,do',3:'order,tree,season',4:'scene,which,wear,do,order,tree,season'};
for(const L of X.LEVELS){const w=`level ${L.n}`;ok(L.types.join()===TYPES[L.n],`${w}: question kinds ${L.types}`);ok(L.name&&L.blurb,`${w}: no name`);
  ok(L.n===4?!L.learn.length:L.learn.length>=4,`${w}: Learn should have at least 4 cards (level 4 is the Weather window)`);
  for(const c of L.learn){ok(c.id&&c.e&&c.title&&c.say&&c.show.length,`${w} Learn ${c.id}: incomplete`);ok(!/-/.test(c.id),`${w} Learn ${c.id}: a card id can't have a dash (it's in the page's address)`);
    for(const x of c.show)ok(x.pic&&x.w&&x.say,`${w} Learn ${c.id}: a picture without words`)}
  if(L.n===1)for(const c of L.learn)ok(c.show.length===3&&c.show.every(x=>X.SCENE[x.pic.slice(4)].k===c.id),`level 1 Learn ${c.id}: should show its 3 ${c.id} pictures`);
  if(L.n===2){const by=id=>L.learn.find(c=>c.id===id).show.map(x=>x.w).sort().join();
    ok(by('hot')===X.WEAR.filter(x=>x.for==='sunny').map(x=>x.short).sort().join()&&by('wet')===X.WEAR.filter(x=>x.for==='rainy').map(x=>x.short).sort().join()&&by('cold')===X.WEAR.filter(x=>x.for==='snowy').map(x=>x.short).sort().join(),'level 2 Learn: each card shows its own clothes')}}
const learnIds=L=>X.levelOf(L).learn.map(c=>c.id);
for(const[id,k]of Object.entries(X.SKILLS)){ok(learnIds(k.level).includes(k.card),`skill ${id}: Learn card ${k.level}-${k.card} doesn't exist`);ok(['was','were'].includes(k.be)&&k.name,`skill ${id}: no name`)}
ok(X.STRIPES.length===7&&X.GOAL===8,"Bea's Rainbow: 7 stripes and 8 right answers");

/* ---------- Questions ---------- */
const seen=new Set(),lastKey={};
const truthAns=q=>{switch(q.type){
  case'scene':return SCENE_TRUTH[q.key].k;
  case'which':return q.choices.find(c=>SCENE_TRUTH[c.id].k===q.key).id;
  case'wear':return null; /* checked below: any one thing for that weather */
  case'do':return X.FUNS[q.key]&&q.ask===X.FUNS[q.key].ask?FUN_TRUTH[q.key][0]:'(question and key differ)';
  case'order':{const m=/comes right (after|before) (\w+)\?$/.exec(q.ask);return m&&(m[1]==='after'?AFTER:BEFORE)[m[2]]}
  case'tree':{const m=/look like in (\w+)\?$/.exec(q.ask);return m&&m[1]}
  case'season':{const[kind,id]=q.key.split(':');return kind==='tree'?id:CLUE_TRUTH[id]}}};
for(const L of X.LEVELS)for(const n of[3,4])for(const type of L.types)for(let i=0;i<2500;i++){
  const q=X.question({type,n,last:i%5?null:lastKey[type]});lastKey[type]=q.key;made++;seen.add(type+':'+q.key);const w=`level ${L.n} ${type} ${q.key} (${n} choices)`;
  ok(q.type===type&&q.ask&&q.say&&q.explain&&q.explainSay&&q.show&&q.show.length,`${w}: missing words`);
  ok(q.choices.length===n,`${w}: should have ${n} choices, not ${q.choices.length}`);
  ok(new Set(q.choices.map(c=>c.id)).size===n&&new Set(q.choices.map(c=>c.w)).size===n,`${w}: two choices are the same`);
  ok(q.choices.filter(c=>c.id===q.ans).length===1,`${w}: the answer must be one of the choices, once`);
  ok(q.choices.every(c=>c.pic&&c.w),`${w}: a choice without a picture or words`);
  ok(q.skill&&X.SKILLS[q.skill],`${w}: unknown skill ${q.skill}`);
  const t=truthAns(q);
  if(type==='wear'){const k=q.key;ok(WEAR_TRUTH[q.ans]&&WEAR_TRUTH[q.ans][0]===k,`${w}: ${q.ans} isn't for ${k}`);
    for(const c of q.choices)if(c.id!==q.ans)ok(!WEAR_TRUTH[c.id].includes(k),`${w}: ${c.id} is also fine on a ${k} day`);
    ok(q.ask===X.WEAR_ASK[k]&&q.skill===({sunny:'sci.weather.hot',rainy:'sci.weather.wet',snowy:'sci.weather.cold'})[k],`${w}: wrong question or skill`)}
  else ok(q.ans===t,`${w}: the answer is ${q.ans}, should be ${t}`);
  if(type==='scene'){const tr=SCENE_TRUTH[q.key];for(const c of q.choices)if(c.id!==q.ans)ok(!tr.also.includes(c.id),`${w}: "${c.id}" is also true of this picture`);
    ok(q.T&&q.T.pic==='svg:'+q.key&&q.skill==='sci.weather.'+tr.k,`${w}: wrong picture or skill`)}
  if(type==='which'){const v=q.choices.map(c=>c.id.split('-')[1]);ok(new Set(v).size===1,`${w}: the pictures should all be of the same place`);
    ok(new Set(q.choices.map(c=>SCENE_TRUTH[c.id].k)).size===n,`${w}: two pictures of the same weather`);
    for(const c of q.choices)if(c.id!==q.ans)ok(!SCENE_TRUTH[c.id].also.includes(q.key),`${w}: ${c.id} is also ${q.key}`);
    ok(q.choices.every(c=>!c.say),`${w}: picture choices must not be read aloud (that would tell)`)}
  if(type==='do')for(const c of q.choices)if(c.id!==q.ans)ok(!FUN_TRUTH[q.key].includes(c.id),`${w}: ${c.id} is also true`);
  if(type==='tree')ok(q.choices.every(c=>!c.say&&/^svg:tree-/.test(c.pic)),`${w}: tree choices are pictures, not read aloud`);
  if(['scene','do','order','season','wear'].includes(type))ok(q.choices.every(c=>c.say===c.w),`${w}: word choices should be read aloud`);
  if(['order','tree','season'].includes(type))ok(q.choices.every(c=>X.SEASON[c.id]),`${w}: a choice that isn't a season`);
  if(['scene','do'].includes(type))ok(q.choices.every(c=>X.WEATHER[c.id]),`${w}: a choice that isn't a weather`)}
for(const s of X.SCENES)ok(seen.has('scene:'+s.id),`picture ${s.id} is never asked`);
for(const k of X.WHICH)ok(seen.has('which:'+k),`"Which picture shows a ${k} day?" is never asked`);
for(const f of X.FUN)ok(seen.has('do:'+f.id),`fun ${f.id} is never asked`);
for(const s of X.ORDER){ok(seen.has('order:'+s),`season order ${s} never asked`);ok(seen.has('tree:'+s),`tree ${s} never asked`);ok(seen.has('season:tree:'+s),`season from tree ${s} never asked`)}
for(const c of X.CLUES)ok(seen.has('season:clue:'+c.id),`clue ${c.id} never asked`);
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
const dir=path.join(__dirname,'../weather');
const words=fs.readdirSync(dir).filter(f=>fs.statSync(path.join(dir,f)).isFile()).map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')
  .replace(/\/\*[\s\S]*?\*\//g,'').replace(/<style>[\s\S]*?<\/style>/g,'');
for(const m of words.matchAll(/(?:^|[^:\w-])(color|colors|favorite|center|centered|gray|meter|meters|beanie)(?![\w:-])/gi))ok(false,`uses "${m[1]}": Canadian spelling and words, please (colour, favourite, centre, grey, toque)`);
for(const m of words.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu))ok(OKEMO.has(strip(m[0])),`emoji ${m[0]} isn't on the Emoji 11 list`);
ok(/Never look right at the sun/.test(X.WEATHER.sunny.learn),'the sunny card should say never to look right at the sun');
ok(!/\b(tornado|hurricane|lightning|danger|scary)\b/i.test(words),'uses frightening words');
ok(/four seasons, like most of Canada/.test(fs.readFileSync(path.join(dir,'index.html'),'utf8')),'the grown-ups note should say seasons differ by place');

console.log(`Weather & Seasons: ${X.SCENES.length} weather pictures, ${X.WEAR.length} things to wear, ${X.FUN.length} weather fun, ${X.SEASONS.length} seasons, ${X.LEVELS.length} levels, ${made} questions checked (${checks} checks).`);
if(fails.length){console.log('✗ '+fails.join('\n✗ '));process.exit(1)}else console.log('✓ every answer key is right');
