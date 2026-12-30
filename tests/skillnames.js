/* Skill names for the Academy hub and the grown-ups' page. Run from the repo root:
     node tests/skillnames.js           checks that shared/skill-names.js is up to date and that every skill id
                                        a world saves belongs to a room in shared/academy-map.js
     node tests/skillnames.js --write   rewrites shared/skill-names.js and shared/levels.js (every room's level names) from
                                        each world's own content
   Each world keeps its skill and level names in its own files; the grown-ups' page can't load them all, so this
   script reads them here (in Node, with small stand-ins for the browser) and writes one table: id → [room, name].
   Skill ids are what a world's core saves in its miss and tokens records (see "Grown-ups' page" in README.md). */
const vm=require('vm'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),F=p=>path.join(ROOT,p),OUT=F('shared/skill-names.js');
const fails=[];const bad=m=>{fails.push(m);console.log('  ✗ '+m)};
/* Load files into one sandbox, as a page would. A is a stand-in for the world's Academy core. */
const A={get:(k,d)=>d,set(){},rnd:a=>a,pick:a=>a[0],shuffle:a=>a,soundOn:()=>false,tokens:()=>({}),say(){},esc:s=>s,miss(){},trained(){},weakest:()=>null};
function load(files,extra={}){const ctx={console,Math,JSON,Date,atob,btoa,Academy:A,Arcade:A,...extra};ctx.window=ctx;
  ctx.document={querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,addEventListener(){},readyState:'complete',
    createElement:()=>({style:{},getContext:()=>null,setAttribute(){},appendChild(){}}),head:{appendChild(){}},body:null};
  ctx.matchMedia=()=>({matches:false,addEventListener(){}});ctx.localStorage={getItem:()=>null,setItem(){},removeItem(){},key:()=>null,length:0};
  ctx.sessionStorage=ctx.localStorage;ctx.navigator={};ctx.addEventListener=()=>{};ctx.location={href:'http://x/',pathname:'/'};
  vm.createContext(ctx);for(const f of files)vm.runInContext(fs.readFileSync(F(f),'utf8'),ctx,{filename:f});return ctx}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

const N={};const put=(id,room,name)=>{if(N[id]&&N[id][1]!==name)bad(`${id} has two names: "${N[id][1]}" and "${name}"`);N[id]=[room,name]};
const lvName=lv=>lv.sub?`${lv.name} (${String(lv.sub).toLowerCase()})`:lv.name;

/* ---------- Math Arcade: concept ids (misses and Turbo Tokens) ---------- */
{const c=load(['shared/profiles.js','math-arcade/shared/arcade.js'],{Arcade:undefined}).Arcade.CONCEPTS;
  for(const[id,x]of Object.entries(c))put(id,x.cup==='lab'?'math-arcade/lab/':'math-arcade/arena/',x.skill)}

/* ---------- Math Arcade, Shape Lab: its own skill ids (shape.<skill>), saved with the arcade's misses ---------- */
{const S=load(['math-arcade/shapes/shapes.js']).Shapes;if(!S||!S.SKILLS)bad('Shape Lab: no SKILLS in shapes.js');
  else for(const[id,x]of Object.entries(S.SKILLS))put(id,'math-arcade/shapes/',x.name)}
/* ---------- Math Arcade's Graph Lab: its own skill ids (data.*) and level tokens (data.lv.<n>) ---------- */
{const G=load(['math-arcade/graphs/graphs.js']).Graphs,ROOM='math-arcade/graphs/';
  if(!G||!G.SKILLS)bad('Graph Lab: no SKILLS in graphs.js');
  else{for(const[id,x]of Object.entries(G.SKILLS))put(id,ROOM,cap(x.name));for(const L of G.LEVELS)put('data.lv.'+L.n,ROOM,`Graph Lab level ${L.n} (${L.name.toLowerCase()})`)}}

/* ---------- Reading Town ---------- */
{const R=load(['reading-town/shared/reading.js']).Reading,ROOM='reading-town/';
  for(const L of Object.values(R.LETTERS))put('read.letter.'+L.l,ROOM+'garden/',`The “${L.l}” sound`);
  for(const L of R.LEVELS)put('read.sounds.'+L.n,ROOM+'garden/',`Sound Garden level ${L.n} (${L.letters.join(' ')})`);
  for(const L of R.rhyme.LEVELS){for(const f of L.fams)put('read.rhyme.'+f,ROOM+'harbor/',`Words that rhyme with -${f}`);
    put('read.wind.'+L.n,ROOM+'harbor/',`Rhyme Harbour level ${L.n}`)}
  for(const[f,x]of Object.entries(R.yard.FAMS))put('read.build.'+f,ROOM+'yard/',`Building words with ${x.label}`);
  for(const L of R.yard.LEVELS)put('read.crane.'+L.n,ROOM+'yard/',`Builder’s Yard level ${L.n}`);
  for(const[f,x]of Object.entries(R.bridge.FAMS))put('read.blend.'+f,ROOM+'bridge/',`Words with ${x.label}`);
  for(const L of R.bridge.LEVELS)put('read.canoe.'+L.n,ROOM+'bridge/',`Blend Bridge level ${L.n}${L.name?` (${L.name.toLowerCase()})`:''}`);
  for(const L of R.sight.LEVELS){if(!L.mixed)for(const w of L.words)put('read.sight.'+w,ROOM+'speedway/',`Reading “${w}” on sight`);
    put('read.fuel.'+L.n,ROOM+'speedway/',`Sight-Word Speedway, ${L.name||'level '+L.n}`)}
  for(const[id,S]of Object.entries(R.library.STORIES))put('read.story.'+id,ROOM+'library/',`The story “${S.title}”`);
  for(const B of R.library.BOOKS)put('read.mark.'+B.key,ROOM+'library/',`Story Library, ${B.pro?'Pro':'Rookie'} shelf: ${B.name||'book '+B.key}`)}

/* ---------- Music Studio ---------- */
{const M=load(['music-studio/shared/music.js']).Music,ROOM='music-studio/',RM=M.ROOMS;
  const lv=(r,folder)=>{for(const L of RM[r].levels)put(`music.${r}.${L.n}`,ROOM+folder,`${RM[r].name} level ${L.n} (${L.name})`)};
  for(const L of RM.keys.levels)for(const n of L.notes)put('music.key.'+n,ROOM+'keys/',`Finding the ${n} key`);
  for(const L of RM.notes.levels)for(const n of L.notes)put('music.note.'+n,ROOM+'notes/',`Reading ${M.letter(n)}${n>=72?' up high':''} on the staff`);
  for(const[u,x]of Object.entries(M.U))put('music.rhythm.'+u,ROOM+'rhythm/',`The “${x.name}” rhythm`);
  Object.entries({up:'Hearing higher or lower',same:'Hearing same or different',step:'Hearing tiny steps',tune:'Spotting a changed tune'}).forEach(([k,v])=>put('music.ear.'+k,ROOM+'ear/',v));
  for(const L of RM.play.levels)for(const n of L.notes)put('music.play.'+M.letter(n),ROOM+'play/',`Playing ${M.letter(n)} on a piano`);
  Object.entries({match:'Matching a note with your voice',steady:'Holding a steady note',slide:'Sliding your voice up and down',tune:'Echoing a tune',scale:'Singing do re mi'}).forEach(([k,v])=>put('music.sing.'+k,ROOM+'sing/',v));
  for(const[r,folder]of[['keys','keys/'],['notes','notes/'],['rhythm','rhythm/'],['ear','ear/'],['play','play/'],['sing','sing/']])if(RM[r].levels.some(L=>!N[`music.${r}.${L.n}`]))lv(r,folder)}

/* ---------- Writing Workshop ---------- */
{const W=load(['writing-workshop/shared/writing.js']).Writing,ROOM='writing-workshop/';
  for(const ch of W.ALL){const g=W.glyph(ch);if(g)put('write.trace.'+ch,ROOM+'trace/',`Writing ${g.label}`)}
  for(const L of W.LEVELS)put('write.jar.'+L.n,ROOM+'trace/',`Trace a Letter level ${L.n} (${L.name.toLowerCase()})`);
  for(const L of W.SENTENCE.LEVELS){put('write.sentence.'+L.n,ROOM+'sentence/',L.name);put('write.ticket.'+L.n,ROOM+'sentence/',`Sentence Builder level ${L.n} (${L.name.toLowerCase()})`)}
  for(const L of W.FIXIT.LEVELS){put('write.punct.'+L.id,ROOM+'fixit/',L.name);put('write.battery.'+L.n,ROOM+'fixit/',`Punctuation Fix-It level ${L.n} (${L.name.toLowerCase()})`)}}

/* ---------- Code Quest: each level's skill is also its token ---------- */
{const ROOM='code-quest/',rooms=[['path','robot-path/puzzles.js','PathLevels','robot-path/'],['loop','loop-land/puzzles.js','LoopLevels','loop-land/'],
    ['blocks','block-builder/puzzles.js','BlockLevels','block-builder/'],['turtle','turtle/puzzles.js','TurtleLevels','turtle/'],
    ['game','game-maker/challenges.js','GameLevels','game-maker/'],['python','python/puzzles.js','PythonLevels','python/'],
    ['kitchen','kitchen/kitchen.js','Kitchen.LEVELS','kitchen/'],['inside','inside/parts.js','Inside.LEVELS','inside/'],['safe','safe/stories.js','SafeOnline.LEVELS','safe/']];
  for(const[r,file,where,folder]of rooms){const c=load([ROOM+file]),levels=where.split('.').reduce((o,k)=>o&&o[k],c);
    if(!Array.isArray(levels)){bad(`Code Quest ${r}: no levels found in ${file}`);continue}
    for(const L of levels){const id=L.skill||`code.${r}.${L.n}`;put(id,ROOM+folder,lvName(L));if(id!==`code.${r}.${L.n}`)put(`code.${r}.${L.n}`,ROOM+folder,lvName(L))}}
  /* Binary Bulbs names its three skills in shared/code.js (BINWHAT) */
  const src=fs.readFileSync(F(ROOM+'shared/code.js'),'utf8'),m=src.match(/const BINWHAT=(\{[^;]*\});/);
  if(!m)bad('Code Quest: BINWHAT not found in shared/code.js');else for(const[id,[what]]of Object.entries(vm.runInNewContext('('+m[1]+')')))put(id,ROOM+'binary/',what)}

/* ---------- Science Explorers ---------- */
{const ROOM='science-explorers/',c=load([ROOM+'shared/science.js',ROOM+'float/float.js',ROOM+'weather/weather.js']);
  const ing=v=>v.endsWith('ee')?v+'ing':v.replace(/e$/,'')+'ing';
  for(const s of c.Science.SENSES)put('sci.senses.'+s.id,ROOM+'senses/',`${cap(ing(s.verb))} with ${s.partOne}`);
  for(const L of c.Science.LEVELS)put('sci.sun.senses.'+L.n,ROOM+'senses/',`Five Senses level ${L.n} (${L.name.toLowerCase()})`);
  for(const[id,t]of Object.entries(c.Float.TOPIC))put('sci.float.'+id,ROOM+'float/',cap(t.name));
  for(const L of c.Float.LEVELS)put('sci.sun.float.'+L.n,ROOM+'float/',`Sink or Float level ${L.n} (${L.name.toLowerCase()})`);
  for(const[id,s]of Object.entries(c.Weather.SKILLS))put(id,ROOM+'weather/',cap(s.name));
  for(const L of c.Weather.LEVELS)put('sci.sun.weather.'+L.n,ROOM+'weather/',`Weather & Seasons level ${L.n} (${L.name.toLowerCase()})`);
  /* How Plants Grow, once it's built: names come from plants/plants.js if it has the same shape as weather.js */
  if(fs.existsSync(F(ROOM+'plants/plants.js')))try{const p=load([ROOM+'plants/plants.js']),P=p.Plants||p.Plant;
    if(P&&P.SKILLS)for(const[id,s]of Object.entries(P.SKILLS))put(id,ROOM+'plants/',cap(s.name));
    if(P&&P.LEVELS)for(const L of P.LEVELS)put('sci.sun.plants.'+L.n,ROOM+'plants/',`How Plants Grow level ${L.n} (${L.name.toLowerCase()})`)}catch(e){console.log('  (How Plants Grow names not read: '+e.message+')')}}

/* ---------- Physics Lab: level skills are phys.<topic>; tokens are phys.<module>.<level> ---------- */
{const ROOM='physics-lab/';
  for(const[mod,file,G]of[['forces','forces/forces.js','Forces'],['magnets','magnets/magnets.js','Magnets'],['light','light/light.js','Light'],['circuits','circuits/circuits.js','Circuits'],['machines','machines/machines.js','Machines']]){
    const c=load([ROOM+file]),levels=c[G]&&c[G].LEVELS;if(!levels){bad(`Physics Lab ${mod}: no LEVELS in ${file}`);continue}
    for(const L of levels){put(L.skill,ROOM+mod+'/',lvName(L));put(`phys.${mod}.${L.n}`,ROOM+mod+'/',`${lvName(L)}, game`)}}}

/* ---------- Biology Lab and Chemistry Lab: like the Physics Lab (level skills, and tokens <world>.<module>.<level>) ---------- */
for(const[world,mod,file,G,folder]of[['bio','habitats','biology-lab/habitats/habitats.js','Habitats','biology-lab/habitats/'],['chem','states','chemistry-lab/states/states.js','States','chemistry-lab/states/']]){
  const c=load([file]),levels=c[G]&&c[G].LEVELS;if(!levels){bad(`${world}: no LEVELS in ${file}`);continue}
  for(const L of levels){put(L.skill,folder,lvName(L));put(`${world}.${mod}.${L.n}`,folder,`${lvName(L)}, game`)}}

/* ---------- Globe Trotters: skill names are in Continents.SKILLS and Canada.SKILLS; tokens are geo.compass.cont.<level> and geo.ticket.can.<level> ---------- */
{const C=load(['globe-trotters/continents/continents.js']).Continents,ROOM='globe-trotters/continents/';
  if(!C||!C.SKILLS)bad('Globe Trotters: no SKILLS in continents.js');
  else{for(const[id,x]of Object.entries(C.SKILLS))put(id,ROOM,x.fact?`${x.name}?`:cap(x.name));
    for(const L of C.LEVELS)put('geo.compass.cont.'+L.n,ROOM,`Continents & Oceans level ${L.n} (${L.name.toLowerCase()})`)}}
{const C=load(['globe-trotters/canada/canada.js']).Canada,ROOM='globe-trotters/canada/';
  if(!C||!C.SKILLS)bad('Globe Trotters: no SKILLS in canada.js');
  else{for(const[id,x]of Object.entries(C.SKILLS))put(id,ROOM,x.fact?`${x.name}?`:cap(x.name));
    for(const L of C.LEVELS)put('geo.ticket.can.'+L.n,ROOM,`Canada level ${L.n} (${L.name.toLowerCase()})`)}}

/* ---------- Measure Lab: skill names are in Compare.SKILLS, Clock.SKILLS and Ruler.SKILLS; tokens are meas.head.cmp.<level>, meas.head.clock.<level> and meas.head.len.<level> ---------- */
for(const[file,G,room,tok,title]of[['measure-lab/compare/compare.js','Compare','measure-lab/compare/','meas.head.cmp.','Compare It'],['measure-lab/clock/clock.js','Clock','measure-lab/clock/','meas.head.clock.','Tell the Time'],['measure-lab/ruler/ruler.js','Ruler','measure-lab/ruler/','meas.head.len.','Ruler Room']]){
  const C=load(['measure-lab/shared/milli.js',file])[G];
  if(!C||!C.SKILLS){bad(`Measure Lab: no SKILLS in ${file}`);continue}
  for(const[id,x]of Object.entries(C.SKILLS))put(id,room,x.name);
  for(const L of C.LEVELS)put(tok+L.n,room,`${title} level ${L.n} (${L.name.toLowerCase()})`)}

/* ---------- Every room's levels, for the grown-ups' page (shared/levels.js) ----------
   One line per level that's built: k (the level's key in the room's saves and its #link), n (a plain name), t (the token id
   practising it saves), s (the skill ids it teaches, so a missed skill can point to its level) and g (its school grade, where
   the level has one: -2 Preschool, -1 Pre-K, 0 Kindergarten, 1 to 6). */
const LV={},level=(room,k,n,t,s=[],g)=>{(LV[room]=LV[room]||[]).push({k:String(k),n,t,...(s.length?{s}:{}),...(g!=null?{g}:{})})};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const bySkill=(S,n)=>Object.keys(S).filter(id=>S[id].level===n);
const FIRSTGRADE={Preschool:-2,'Pre-K':-1,Kindergarten:0},gradeOf=t=>{if(!t)return null;const m=String(t).match(/^(Preschool|Pre-K|Kindergarten|Grade (\d))/);return m?m[2]?+m[2]:FIRSTGRADE[m[1]]:null};
/* the Hands-on Lab's seven mini-games, in the order of their stickers (lab-groups, lab-line, ...) */
{const names=['Making equal groups','Hopping on a number line','Tens and ones blocks','Fraction bars','Rows and columns','Balance scale','Canadian coins'];
  names.forEach((n,i)=>level('math-arcade/lab/',i+1,n))}
{const S=load(['math-arcade/shapes/shapes.js']).Shapes;for(const L of S.LEVELS)level('math-arcade/shapes/',L.n,L.name,null,bySkill(S.SKILLS,L.n),gradeOf(L.grade))}
{const G=load(['math-arcade/graphs/graphs.js']).Graphs;for(const L of G.LEVELS)level('math-arcade/graphs/',L.n,L.name,'data.lv.'+L.n,bySkill(G.SKILLS,L.n),gradeOf(L.grade))}
{const R=load(['reading-town/shared/reading.js']).Reading,ROOM='reading-town/',mix=(L,ls,k)=>ls.slice(0,ls.indexOf(L)).every(M=>!M[k].some(x=>L[k].includes(x)));
  for(const L of R.LEVELS){const own=mix(L,R.LEVELS,'letters');level(ROOM+'garden/',L.n,own?`Letter sounds ${L.letters.join(', ')}`:'Every letter sound','read.sounds.'+L.n,own?L.letters.map(l=>'read.letter.'+l):[])}
  for(const L of R.rhyme.LEVELS){const own=mix(L,R.rhyme.LEVELS,'fams');level(ROOM+'harbor/',L.n,own?`Words that rhyme with ${list(L.fams.map(f=>'-'+f))}`:'Mixed rhymes','read.wind.'+L.n,own?L.fams.map(f=>'read.rhyme.'+f):[])}
  for(const L of R.yard.LEVELS){const own=mix(L,R.yard.LEVELS,'fams'),f=L.fams.map(x=>R.yard.FAMS[x].label);level(ROOM+'yard/',L.n,own?`Building words with ${list(f)}`:'Building mixed words','read.crane.'+L.n,own?L.fams.map(x=>'read.build.'+x):[])}
  for(const L of R.bridge.LEVELS){const own=mix(L,R.bridge.LEVELS,'fams');level(ROOM+'bridge/',L.n,L.name,'read.canoe.'+L.n,own?L.fams.map(f=>'read.blend.'+f):[])}
  for(const L of R.sight.LEVELS)level(ROOM+'speedway/',L.n,L.mixed?'Every sight word':`Sight words, ${L.name.toLowerCase()} (${L.words.slice(0,4).join(', ')}…)`,'read.fuel.'+L.n,L.mixed?[]:L.words.map(w=>'read.sight.'+w));
  for(const B of[...R.library.BOOKS,...R.library.pro.BOOKS])level(ROOM+'library/',B.key,`Stories: ${B.name}`,'read.mark.'+B.key,B.stories.map(x=>'read.story.'+x).filter(id=>N[id]))}
{const M=load(['music-studio/shared/music.js']).Music.ROOMS;for(const r of['keys','notes','rhythm','ear','play','sing']){const taught=new Set();
  for(const L of M[r].levels){const ids=r==='keys'?L.notes.map(n=>'music.key.'+n):r==='notes'?L.notes.map(n=>'music.note.'+n):[],s=ids.filter(x=>!taught.has(x));s.forEach(x=>taught.add(x));
    level(`music-studio/${r}/`,L.n,L.name,`music.${r}.${L.n}`,s)}}}
{const W=load(['writing-workshop/shared/writing.js']).Writing,ROOM='writing-workshop/',seen=new Set();
  for(const L of W.LEVELS){const s=[...L.list].map(c=>'write.trace.'+c).filter(x=>!seen.has(x));s.forEach(x=>seen.add(x));level(ROOM+'trace/',L.n,L.n===10?'Every letter and number':/^\w+$/.test(L.name)?`Writing ${L.name.toLowerCase()}`:/^Capitals/.test(L.name)?`Writing capitals: ${L.name.split(': ')[1]}`:`Writing letters: ${L.name.charAt(0).toLowerCase()+L.name.slice(1)}`,'write.jar.'+L.n,s)}
  for(const L of W.SENTENCE.LEVELS)level(ROOM+'sentence/',L.n,cap(L.name),'write.ticket.'+L.n,['write.sentence.'+L.n]);
  for(const L of W.FIXIT.LEVELS)level(ROOM+'fixit/',L.n,L.name,'write.battery.'+L.n,['write.punct.'+L.id])}
{const ROOM='code-quest/';for(const[r,file,where,folder]of[['path','robot-path/puzzles.js','PathLevels','robot-path/'],['loop','loop-land/puzzles.js','LoopLevels','loop-land/'],['blocks','block-builder/puzzles.js','BlockLevels','block-builder/'],
    ['turtle','turtle/puzzles.js','TurtleLevels','turtle/'],['game','game-maker/challenges.js','GameLevels','game-maker/'],['python','python/puzzles.js','PythonLevels','python/'],['kitchen','kitchen/kitchen.js','Kitchen.LEVELS','kitchen/'],
    ['bin','binary/bulbs.js','Bulbs.LEVELS','binary/'],['inside','inside/parts.js','Inside.LEVELS','inside/'],['safe','safe/stories.js','SafeOnline.LEVELS','safe/']]){
  const levels=where.split('.').reduce((o,k)=>o&&o[k],load([ROOM+file]))||[];for(const L of levels)level(ROOM+folder,L.n,L.name,`code.${r}.${L.n}`,r==='bin'?[]:[L.skill||`code.${r}.${L.n}`])}}
{const ROOM='science-explorers/',c=load([ROOM+'shared/science.js',ROOM+'float/float.js',ROOM+'weather/weather.js',ROOM+'plants/plants.js']);
  for(const L of c.Science.LEVELS)level(ROOM+'senses/',L.n,L.name,'sci.sun.senses.'+L.n);
  for(const L of c.Float.LEVELS)level(ROOM+'float/',L.n,L.name,'sci.sun.float.'+L.n,c.Float.TOPIC[L.topic]?['sci.float.'+L.topic]:[]);
  for(const[X,r]of[[c.Weather,'weather'],[c.Plants,'plants']])for(const L of X.LEVELS)level(ROOM+r+'/',L.n,L.name,`sci.sun.${r}.${L.n}`,bySkill(X.SKILLS,L.n))}
for(const[world,mod,file,G,folder]of[['phys','forces','physics-lab/forces/forces.js','Forces','physics-lab/forces/'],['phys','magnets','physics-lab/magnets/magnets.js','Magnets','physics-lab/magnets/'],['phys','light','physics-lab/light/light.js','Light','physics-lab/light/'],
    ['phys','circuits','physics-lab/circuits/circuits.js','Circuits','physics-lab/circuits/'],['phys','machines','physics-lab/machines/machines.js','Machines','physics-lab/machines/'],
    ['bio','habitats','biology-lab/habitats/habitats.js','Habitats','biology-lab/habitats/'],['chem','states','chemistry-lab/states/states.js','States','chemistry-lab/states/']])
  for(const L of load([file])[G].LEVELS)level(folder,L.n,L.name,`${world}.${mod}.${L.n}`,[L.skill]);
{const C=load(['globe-trotters/continents/continents.js']).Continents;for(const L of C.LEVELS)level('globe-trotters/continents/',L.n,L.name,'geo.compass.cont.'+L.n,bySkill(C.SKILLS,L.n))}
{const C=load(['globe-trotters/canada/canada.js']).Canada;for(const L of C.LEVELS)level('globe-trotters/canada/',L.n,L.name,'geo.ticket.can.'+L.n,bySkill(C.SKILLS,L.n))}
for(const[file,G,room,tok]of[['measure-lab/compare/compare.js','Compare','measure-lab/compare/','meas.head.cmp.'],['measure-lab/clock/clock.js','Clock','measure-lab/clock/','meas.head.clock.'],['measure-lab/ruler/ruler.js','Ruler','measure-lab/ruler/','meas.head.len.']]){
  const C=load(['measure-lab/shared/milli.js',file])[G];for(const L of C.LEVELS)level(room,L.n,L.name,tok+L.n,bySkill(C.SKILLS,L.n),L.stage)}

/* ---------- Every skill id a world saves must belong to a room on the map ---------- */
const map=load(['shared/academy-map.js'],{SKILL_NAMES:N}).AcademyMap;
for(const[id,[room]]of Object.entries(N))if(!map.roomAt(room))bad(`${id}: room ${room} is not in shared/academy-map.js`);
/* Literal skill-id prefixes in the worlds' code: each must start a room's prefix list (so new rooms can't be missed) */
const seen=new Set();(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(f==='node_modules'||f==='make'||f.startsWith('.'))continue;
  if(fs.statSync(p).isDirectory())walk(p);else if(/\.(js|html)$/.test(f)&&!p.includes(path.sep+'tests'+path.sep))
    for(const m of fs.readFileSync(p,'utf8').matchAll(/['"`]((?:read|write|music|code|sci|phys|bio|chem|geo|shape|data|meas)\.[a-z]+\.)/g))seen.add(m[1])}})(ROOT);
for(const pre of seen){const ok=map.ROOMS.some(r=>r.ids.some(i=>pre.startsWith(i)||i.startsWith(pre)))||Object.keys(N).some(k=>k.startsWith(pre));
  if(!ok)bad(`skill ids starting "${pre}" are saved by a world but no room in shared/academy-map.js lists them`)}
for(const id of Object.keys(N)){const s=map.skill(id);if(!s.room)bad(`${id}: no room found`)}

/* Every level named above is one the room has, and every room with levels has its names. (The Shape Lab's cards for Grades 3
   to 6 say "coming": the map counts them, this list doesn't, because nobody can play them yet.) */
for(const r of map.ROOMS){const n=(LV[r.path]||[]).length;if(r.levels&&!n)bad(`${r.path}: no level names for the grown-ups' page`);
  if(n>r.levels)bad(`${r.path}: ${n} level names, but ${r.levels} levels on the map`);if(n<r.levels&&r.path!=='math-arcade/shapes/')bad(`${r.path}: ${n} level names, but ${r.levels} levels on the map`);
  if(r.keys)for(const L of LV[r.path]||[])if(!r.keys.includes(L.k))bad(`${r.path}: level key ${L.k} is not on the map`);
  for(const L of LV[r.path]||[]){if(!L.n||/undefined|null/.test(L.n))bad(`${r.path}: level ${L.k} has no name`);for(const id of L.s||[])if(!N[id])bad(`${r.path} level ${L.k}: skill ${id} has no name`)}}

const body=`/* Made by \`node tests/skillnames.js --write\` from each world's own content. Don't edit by hand.
   id (a skill or token a world saves for a player) → [room folder, plain name for grown-ups]. */
window.SKILL_NAMES=${JSON.stringify(Object.fromEntries(Object.entries(N).sort(([a],[b])=>a<b?-1:1)),null,0).replace(/\],"/g,'],\n"')};
`;
const OUT2=F('shared/levels.js'),body2=`/* Made by \`node tests/skillnames.js --write\` from each world's own content. Don't edit by hand.
   room folder → its levels: k (key), n (plain name), t (token id for practising it), s (skill ids it teaches), g (school grade,
   -2 Preschool to 6). Used by shared/progress.js for the grown-ups' page. */
window.LEVELS=${JSON.stringify(LV).replace(/\],"/g,(m,i,all)=>all[i-1]==='}'?'],\n"':m)};
`;
if(process.argv.includes('--write')){fs.writeFileSync(OUT2,body2);fs.writeFileSync(OUT,body);console.log(`Wrote ${Object.keys(N).length} names to shared/skill-names.js`)}
else if(!fs.existsSync(OUT)||fs.readFileSync(OUT,'utf8')!==body)bad('shared/skill-names.js is out of date: run node tests/skillnames.js --write');
if(!process.argv.includes('--write')&&(!fs.existsSync(OUT2)||fs.readFileSync(OUT2,'utf8')!==body2))bad('shared/levels.js is out of date: run node tests/skillnames.js --write');
console.log(`${Object.keys(N).length} skill names, ${seen.size} id prefixes in the worlds' code`);
if(fails.length){console.log(`\n${fails.length} problem(s).`);process.exit(1)}
console.log('✓ every skill id has a room and a name, and shared/skill-names.js is up to date');
