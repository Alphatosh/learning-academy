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
/* What the Wickhollow town map (shared/mastery.js) reads for each room: how many levels it has, and the save that keeps
   each level's best game stars ({level: stars}; 3 stars = mastered). keys: the level names when they aren't 1, 2, 3...
   A room with no such save counts its My Burrow stickers (one per level), and a room with no levels (levels:0) lights up
   once it has been played. A new room, or a room that moves to another world, adds or moves its line here. */
const TRACK={
  'math-arcade/race/':{levels:0},'math-arcade/arena/':{levels:0},'math-arcade/pond/':{levels:0},'math-arcade/lab/':{levels:7},
  'math-arcade/shapes/':{levels:8,best:'shapes-best'},'math-arcade/graphs/':{levels:8,best:'graphs-best'},
  'reading-town/garden/':{levels:5,best:'read-best'},'reading-town/harbor/':{levels:5,best:'read-rhyme-best'},
  'reading-town/yard/':{levels:7,best:'read-yard-best'},'reading-town/bridge/':{levels:5,best:'read-bridge-best'},
  'reading-town/speedway/':{levels:4,best:'read-speed-best'},
  'reading-town/library/':{levels:8,best:'read-story-best',keys:['1','2','3','4','p1','p2','p3','p4']},
  'music-studio/keys/':{levels:3,best:'keys-best'},'music-studio/notes/':{levels:4,best:'notes-best'},
  'music-studio/rhythm/':{levels:3,best:'rhythm-best'},'music-studio/ear/':{levels:3,best:'ear-best'},
  'music-studio/play/':{levels:3,best:'play-best'},'music-studio/sing/':{levels:5,best:'sing-best'},
  'writing-workshop/trace/':{levels:10,best:'trace-best'},'writing-workshop/sentence/':{levels:7,best:'sentence-best'},
  'writing-workshop/fixit/':{levels:8,best:'fixit-best'},'writing-workshop/story/':{levels:0},
  'code-quest/robot-path/':{levels:4},'code-quest/loop-land/':{levels:4},'code-quest/block-builder/':{levels:4},
  'code-quest/turtle/':{levels:6},'code-quest/game-maker/':{levels:5},'code-quest/python/':{levels:6},
  'code-quest/kitchen/':{levels:4},'code-quest/binary/':{levels:4,best:'bin-best'},'code-quest/inside/':{levels:4},
  'code-quest/safe/':{levels:3},
  'science-explorers/senses/':{levels:4,best:'senses-best'},'science-explorers/float/':{levels:4,best:'float-best'},
  'science-explorers/weather/':{levels:4,best:'weather-best'},'science-explorers/plants/':{levels:4,best:'plants-best'},
  'physics-lab/forces/':{levels:4},'physics-lab/magnets/':{levels:4},'physics-lab/light/':{levels:4},
  'physics-lab/circuits/':{levels:4},'physics-lab/machines/':{levels:4},
  'biology-lab/habitats/':{levels:4},'chemistry-lab/states/':{levels:4},
  'globe-trotters/continents/':{levels:4,best:'cont-best'},'globe-trotters/canada/':{levels:4,best:'can-best'},
  'measure-lab/compare/':{levels:5,best:'cmp-best'},'measure-lab/clock/':{levels:5,best:'clock-best'},'measure-lab/ruler/':{levels:6,best:'ruler-best'}};
/* The school grades each room suits, about: [from, to], where -2 is Preschool, -1 Pre-K, 0 Kindergarten and 1 to 6 are Grades 1
   to 6. From the ages each room is written for (age 5 is Kindergarten). The grown-ups' page uses it to suggest something new
   (shared/progress.js); it never locks anything. */
const GRADES={
  'math-arcade/race/':[0,6],'math-arcade/arena/':[0,6],'math-arcade/pond/':[-1,3],'math-arcade/lab/':[0,5],'math-arcade/shapes/':[-2,2],'math-arcade/graphs/':[0,6],
  'reading-town/garden/':[-2,1],'reading-town/harbor/':[-1,1],'reading-town/yard/':[0,2],'reading-town/bridge/':[0,2],'reading-town/speedway/':[0,2],'reading-town/library/':[0,6],
  'music-studio/keys/':[0,5],'music-studio/notes/':[0,5],'music-studio/rhythm/':[0,5],'music-studio/ear/':[0,5],'music-studio/play/':[0,5],'music-studio/sing/':[0,5],
  'writing-workshop/trace/':[0,2],'writing-workshop/sentence/':[0,3],'writing-workshop/fixit/':[1,4],'writing-workshop/story/':[1,4],
  'code-quest/robot-path/':[0,2],'code-quest/loop-land/':[1,3],'code-quest/block-builder/':[2,5],'code-quest/turtle/':[3,6],'code-quest/game-maker/':[4,6],
  'code-quest/python/':[5,6],'code-quest/kitchen/':[1,4],'code-quest/binary/':[1,5],'code-quest/inside/':[1,5],'code-quest/safe/':[1,6],
  'science-explorers/senses/':[-1,3],'science-explorers/float/':[-1,3],'science-explorers/weather/':[-1,3],'science-explorers/plants/':[-1,3],
  'physics-lab/forces/':[3,6],'physics-lab/magnets/':[3,6],'physics-lab/light/':[3,6],'physics-lab/circuits/':[3,6],'physics-lab/machines/':[3,6],
  'biology-lab/habitats/':[3,6],'chemistry-lab/states/':[3,6],'globe-trotters/continents/':[0,6],'globe-trotters/canada/':[1,6],
  'measure-lab/compare/':[-2,1],'measure-lab/clock/':[1,3],'measure-lab/ruler/':[1,5]};
ROOMS.forEach(r=>Object.assign(r,{levels:0},TRACK[r.path]||{},{grades:GRADES[r.path]||null}));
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
