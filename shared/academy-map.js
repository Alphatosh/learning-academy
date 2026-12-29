/* The Academy map: every world, its rooms, and which skill ids belong to which room.
   Used by the Academy hub (index.html) and the grown-ups' page (grown-ups.html), which can't load each world's own
   files. Skill names come from shared/skill-names.js, made by `node tests/skillnames.js --write`.
   A new world or room: add it here, add its skill ids to tests/skillnames.js, then run the checks in README.md.

   world: id, save prefix (the one its core passes to Profiles.adopt), folder, name, icon, accent colour.
   room: folder (inside the world), name, icon, what it teaches, and the skill-id prefixes it saves
         (misses and tokens). A skill id belongs to the room whose prefix is longest. */
window.AcademyMap=(()=>{
const WORLDS=[
  {id:'arcade',prefix:'arcade-',folder:'math-arcade/',name:'Math Arcade',icon:'🏎️',c:'#e8412c',subject:'Math'},
  {id:'reading',prefix:'academy-',folder:'reading-town/',name:'Reading Town',icon:'📚',c:'#7b4fd6',subject:'Reading'},
  {id:'music',prefix:'music-',folder:'music-studio/',name:'Music Studio',icon:'🎹',c:'#c2338a',subject:'Music'},
  {id:'write',prefix:'write-',folder:'writing-workshop/',name:'Writing Workshop',icon:'✏️',c:'#14958f',subject:'Writing'},
  {id:'code',prefix:'code-',folder:'code-quest/',name:'Code Quest',icon:'🤖',c:'#0a7ea4',subject:'Coding'},
  {id:'sci',prefix:'sci-',folder:'science-explorers/',name:'Science Explorers',icon:'🐝',c:'#3d8331',subject:'Science'},
  {id:'phys',prefix:'phys-',folder:'physics-lab/',name:'Physics Lab',icon:'🧲',c:'#1f6fc0',subject:'Physics'},
  {id:'bio',prefix:'bio-',folder:'biology-lab/',name:'Biology Lab',icon:'🦊',c:'#2a7d37',subject:'Biology'},
  {id:'chem',prefix:'chem-',folder:'chemistry-lab/',name:'Chemistry Lab',icon:'⚗️',c:'#b35a10',subject:'Chemistry'},
  {id:'geo',prefix:'geo-',folder:'globe-trotters/',name:'Globe Trotters',icon:'🌍',c:'#a0522d',subject:'Geography'},
  {id:'meas',prefix:'meas-',folder:'measure-lab/',name:'Measure Lab',icon:'📏',c:'#3c4fa8',subject:'Measurement'}];
const R=(world,folder,icon,name,skill,ids)=>({world,folder,icon,name,skill,ids});
const ROOMS=[
  R('arcade','race/','🏁','Kart Cup','Racing with adding, taking away, times tables and more',[]),
  R('arcade','arena/','🥊','Training Arena','Learning each racing skill with pictures and no clock',[]),
  R('arcade','pond/','🐸','Hoppy’s Number Pond','The number line, hopping to add and take away, and patterns',[]),
  R('arcade','lab/','🔬','Hands-on Lab','Counting, place value, fractions, arrays, balance and coins with things to move',[]),
  R('arcade','shapes/','🔷','Shape Lab','Flat shapes and solids: corners, rolling and stacking, sorting rules, building and paint prints',['shape.']),
  R('arcade','graphs/','📊','Graph Lab','Sorting, tally marks, graphs and chance',['data.']),
  R('reading','garden/','🌻','Sound Garden','Which sound each letter makes',['read.letter.','read.sounds.']),
  R('reading','harbor/','⛵','Rhyme Harbour','Hearing words that rhyme',['read.rhyme.','read.wind.']),
  R('reading','yard/','🧱','Builder’s Yard','Blending sounds into short words',['read.build.','read.crane.']),
  R('reading','bridge/','🌉','Blend Bridge','Blends at the start and end of words, and magic e',['read.blend.','read.canoe.']),
  R('reading','speedway/','🏁','Sight-Word Speedway','Reading common words on sight',['read.sight.','read.fuel.']),
  R('reading','library/','📚','Story Library','Understanding what you read',['read.story.','read.mark.']),
  R('music','keys/','🎹','Keyboard Corner','Finding the keys on a piano',['music.key.','music.keys.']),
  R('music','notes/','🎼','Note Reader','Reading notes on the staff',['music.note.','music.notes.']),
  R('music','rhythm/','🥁','Rhythm Drum','Keeping the beat and tapping rhythms',['music.rhythm.']),
  R('music','ear/','👂','Ear Games','Hearing higher, lower, same and different',['music.ear.']),
  R('music','play/','🎤','Play Along','Playing a real piano while the studio listens',['music.play.']),
  R('music','sing/','🎙️','Sing Studio','Singing in tune',['music.sing.']),
  R('write','trace/','✏️','Trace a Letter','Writing letters and numbers stroke by stroke',['write.trace.','write.jar.']),
  R('write','sentence/','🧩','Sentence Builder','Putting words in order to make a sentence',['write.sentence.','write.ticket.']),
  R('write','fixit/','🔧','Punctuation Fix-It','Capitals, end marks, commas, apostrophes and quotation marks',['write.punct.','write.battery.']),
  R('write','story/','📖','Make Your Own Story','Writing a story from sentence frames',['write.story.']),
  R('code','robot-path/','🤖','Robot Path','Making a program from arrow tiles',['code.path.']),
  R('code','loop-land/','🔁','Loop Land','Repeats that make programs shorter',['code.loop.']),
  R('code','block-builder/','🧩','Block Builder','Drag-together blocks: repeat and “if”',['code.blocks.']),
  R('code','turtle/','🐢','Turtle Art','Drawing shapes with angles, loops and your own blocks',['code.turtle.']),
  R('code','game-maker/','🎮','Game Maker','Making games with events, a score and a way to win',['code.game.']),
  R('code','python/','🐍','Python Path','Typing real Python',['code.python.']),
  R('code','kitchen/','🍳','Algorithm Kitchen','Steps in order, and sorting with the fewest swaps',['code.kitchen.']),
  R('code','binary/','💡','Binary Bulbs','Making numbers with bulbs, like a computer',['code.bin.']),
  R('code','inside/','🖥️','Inside a Computer','The parts of a computer and what each one does',['code.inside.']),
  R('code','safe/','🛡️','Safe Online','Secret passwords, private things, and asking a grown-up',['code.safe.']),
  R('sci','senses/','👀','Five Senses','Which body part does each sense',['sci.senses.','sci.sun.senses.']),
  R('sci','float/','🛁','Sink or Float','What floats, what sinks, and why',['sci.float.','sci.sun.float.']),
  R('sci','weather/','☀️','Weather & Seasons','The weather, what to wear, and the four seasons',['sci.weather.','sci.sun.weather.']),
  R('sci','plants/','🌱','How Plants Grow','What a plant needs, and seed to flower',['sci.plants.','sci.sun.plants.']),
  R('phys','forces/','🛝','Ramps & Forces','Gravity, friction, pushes and balanced forces',['phys.forces.']),
  R('phys','magnets/','🧲','Magnets','Poles, what sticks, and the compass',['phys.magnets.']),
  R('phys','light/','🔦','Light & Shadows','Straight lines, shadows and mirrors',['phys.light.']),
  R('phys','circuits/','💡','Circuits','Closed loops, switches, conductors, series and parallel',['phys.circuits.']),
  R('phys','machines/','⚙️','Simple Machines','Levers, pulleys, and swapping force for distance',['phys.machines.']),
  R('bio','habitats/','🦊','Habitats & Adaptations','Where animals live, body features that help, and getting through winter',['bio.habitats.']),
  R('chem','states/','🧊','Solids, Liquids & Gases','Melting, freezing, evaporating, the particle model and the water cycle',['chem.states.']),
  R('geo','continents/','🌍','Continents & Oceans','The seven continents, the five oceans, and Canada’s three coasts',['geo.cont.','geo.ocean.','geo.fact.','geo.compass.cont.']),
  R('geo','canada/','🍁','Canada','The provinces and territories, their capitals, and their neighbours',['geo.can.','geo.cap.','geo.canfact.','geo.ticket.can.']),
  R('meas','compare/','🐭','Compare It','Taller, longer, heavier and holds more, and putting things in order',['meas.cmp.','meas.head.cmp.']),
  R('meas','clock/','🕐','Tell the Time',"O'clock to the minute, on a clock with hands and a digital clock",['meas.clock.','meas.head.clock.']),
  R('meas','ruler/','📏','Ruler Room','Paper clips, centimetres, metres, all the way round a shape, and millimetres',['meas.len.','meas.head.len.'])];
ROOMS.forEach(r=>{r.path=WORLDS.find(w=>w.id===r.world).folder+r.folder});
const world=id=>WORLDS.find(w=>w.id===id);
const roomAt=path=>ROOMS.find(r=>r.path===path)||null;
/* names: shared/skill-names.js, {id: [room path, plain name]} */
const names=()=>window.SKILL_NAMES||{};
/* Which room a skill id (or token id) belongs to, and its plain name. world: the world whose save it came from. */
function skill(id,worldId){const n=names()[id];let room=n?roomAt(n[0]):null;
  if(!room){let best=0;for(const r of ROOMS)for(const p of r.ids)if(id.startsWith(p)&&p.length>best){best=p.length;room=r}}
  const w=world(room?room.world:worldId);
  return{id,room,world:w,name:n?n[1]:null}}
return{WORLDS,ROOMS,world,roomAt,skill}})();
