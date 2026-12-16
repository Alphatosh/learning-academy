/* Robot Path levels and puzzles (data only). Map letters: B = Bolt, G = the charger, # = rock, * = gem, . = floor.
   best = the fewest steps that solve the puzzle. Don't work it out by hand: run  node code-quest/tests/puzzles.js --write
   from the repo root, which solves every puzzle, checks it, and writes the best lengths back into this file.
   start = a program already on the board (Bug hunt: one step is wrong, and one change fixes it).
   Learn tabs: demo (a program to watch), compare (two programs side by side), bug (tap the wrong step), try (build it yourself). */
(function(root){
const LEVELS=[
{n:1,name:'Go, Bolt, go!',sub:'Put the steps in order',skill:'code.path.1',icon:'➡️',
 learn:[
  {id:'say',title:'Bolt does what you say',map:['B..','...','..G'],demo:['right','right','down','down'],
   text:'This is Bolt. Bolt is a robot. Bolt does exactly what the arrows say, one step at a time, in order. Press ▶ to watch Bolt go to the charger.',
   say:'This is Bolt. Bolt is a robot. Bolt does exactly what the arrows say, one step at a time, in order. Press play to watch Bolt go to the charger.'},
  {id:'order',title:'Order matters',map:['B.#','..G'],compare:[['right','down','right'],['right','right','down']],
   text:'These two programs have the same arrows in a different order. Watch both. Only one gets Bolt to the charger!',
   say:'These two programs have the same arrows in a different order. Watch both. Only one gets Bolt to the charger!'},
  {id:'gem',title:'Shiny gems',map:['B*.','..G'],demo:['right','right','down'],
   text:'In the Gem quest, Bolt picks up a gem by stepping on it. Get the gem first, then go to the charger. Watch!',
   say:'In the Gem quest, Bolt picks up a gem by stepping on it. Get the gem first, then go to the charger. Watch!'},
  {id:'try',title:'Your turn',map:['B..','..G'],try:true,
   text:'Tap the arrows to tell Bolt where to go. Then press ▶. If Bolt goes the wrong way, that’s fine: change an arrow and try again.',
   say:'Tap the arrows to tell Bolt where to go. Then press play. If Bolt goes the wrong way, that’s fine. Change an arrow and try again.'}],
 practice:[
  {id:'1-1',map:['...','B.G','...'],best:2},
  {id:'1-2',map:['B..','...','G..'],best:2},
  {id:'1-3',map:['B..','...','..G'],best:4},
  {id:'1-4',map:['..G','...','B..'],best:4},
  {id:'1-5',map:['...','B#G','...'],best:4}],
 play:[
  {id:'1-p1',map:['B...','..*.','....','...G'],best:6},
  {id:'1-p2',map:['G..B','....','*...','....'],best:7},
  {id:'1-p3',map:['B.*.','....','.*..','...G'],best:8}]},

{n:2,name:'Rocks in the way',sub:'Plan a path around rocks',skill:'code.path.2',icon:'🪨',
 learn:[
  {id:'bonk',title:'Bonk!',map:['B.#G','....'],demo:['right','right','right'],
   text:'Bolt can’t walk through rocks, or off the edge of the board. If an arrow points at a rock, Bolt bumps and stops. Watch!',
   say:'Bolt can’t walk through rocks, or off the edge of the board. If an arrow points at a rock, Bolt bumps and stops. Watch!'},
  {id:'around',title:'Go around',map:['B.#G','....'],demo:['right','down','right','right','up'],
   text:'To get past a rock, go around it: down, along, and back up.',
   say:'To get past a rock, go around it. Down, along, and back up.'},
  {id:'plan',title:'Plan first',map:['B#.','...','.#G'],try:true,
   text:'Before you tap, trace the path with your finger. Count the squares. Then tap the arrows and press ▶.',
   say:'Before you tap, trace the path with your finger. Count the squares. Then tap the arrows and press play.'}],
 practice:[
  {id:'2-1',map:['B.#','..#','..G'],best:4},
  {id:'2-2',map:['..G','##.','B..'],best:4},
  {id:'2-3',map:['B..#','##..','G...'],best:6},
  {id:'2-4',map:['B#..','....','#.#G'],best:5},
  {id:'2-5',map:['...G','.##.','B...'],best:5}],
 play:[
  {id:'2-p1',map:['B#*.','....','.#.G'],best:7},
  {id:'2-p2',map:['B..*','##.#','G...'],best:8},
  {id:'2-p3',map:['*.#G','.#..','B..#'],best:9}]},

{n:3,name:'Bug hunt',sub:'Find the wrong step and fix it',skill:'code.path.3',icon:'🐞',
 learn:[
  {id:'bug',title:'What is a bug?',map:['B.#','...','..G'],demo:['right','right','down','down'],
   text:'A bug is a mistake in a program. Bolt does exactly what the program says, even when it’s wrong. Watch where Bolt bumps.',
   say:'A bug is a mistake in a program. Bolt does exactly what the program says, even when it’s wrong. Watch where Bolt bumps.'},
  {id:'find',title:'Find the bug',map:['B.#','...','..G'],bug:['down','right','left','down'],
   text:'This program ends in the wrong place. Press ▶ to watch, then tap the step that goes the wrong way.',
   say:'This program ends in the wrong place. Press play to watch, then tap the step that goes the wrong way.'},
  {id:'fix',title:'Fix it',map:['B.#','...','..G'],try:true,start:['down','right','left','down'],
   text:'Tap the wrong step, then tap the arrow it should be. Press ▶ to test your fix. Testing and fixing is called debugging.',
   say:'Tap the wrong step, then tap the arrow it should be. Press play to test your fix. Testing and fixing is called debugging.'}],
 practice:[
  {id:'3-1',map:['B..','...','..G'],start:['right','right','down','right'],best:4},
  {id:'3-2',map:['B#G','...','...'],start:['down','right','right','down'],best:4},
  {id:'3-3',map:['..G','.#.','B..'],start:['up','up','right'],best:4},
  {id:'3-4',map:['B...','##.#','...G'],start:['right','right','down','down','left'],best:5},
  {id:'3-5',map:['G..','#.#','..B'],start:['left','up','up','up','left'],best:4}],
 play:[
  {id:'3-p1',map:['B...','.##*','....','*..G'],start:['down','down','down','up','up','right','right','up','down','down'],best:10},
  {id:'3-p2',map:['*..#G','.#...','B..#*'],start:['up','up','right','right','right','right','right','down','up','up'],best:10},
  {id:'3-p3',map:['B.#.','..#*','*...','.#.G'],start:['down','down','right','up','right','up','down','down'],best:8}]},

{n:4,name:'Gem hunt',sub:'Collect every gem in the fewest steps',skill:'code.path.4',icon:'💎',
 learn:[
  {id:'gems',title:'Collect every gem',map:['B.*','...','*.G'],demo:['right','right','down','left','left','down','right','right'],
   text:'Bolt picks up a gem by stepping on it. The charger only works when Bolt has every gem. Watch!',
   say:'Bolt picks up a gem by stepping on it. The charger only works when Bolt has every gem. Watch!'},
  {id:'short',title:'Short and sweet',map:['B*.','...','.*G'],compare:[['right','right','down','down','left','right'],['right','down','down','right']],
   text:'Both programs work. One uses fewer steps. Programmers like short programs, and the fewest steps earns an extra star.',
   say:'Both programs work. One uses fewer steps. Programmers like short programs, and the fewest steps earns an extra star.'},
  {id:'try',title:'Your turn',map:['B.*','...','*.G'],try:true,
   text:'Get both gems, then go to the charger. Can you do it in the fewest steps?',
   say:'Get both gems, then go to the charger. Can you do it in the fewest steps?'}],
 practice:[
  {id:'4-1',map:['B*..','....','...G'],best:5},
  {id:'4-2',map:['B..*','....','*..G'],best:9},
  {id:'4-3',map:['*.B.','....','.*.G'],best:7},
  {id:'4-4',map:['B.#*','..#.','*...','...G'],best:10},
  {id:'4-5',map:['.*..','B##G','..*.'],best:9}],
 play:[
  {id:'4-p1',map:['B.*.','.#..','*..G','..#*'],best:11},
  {id:'4-p2',map:['*...*','.#.#.','..B..','.#.#.','....G'],best:12},
  {id:'4-p3',map:['G..#*','.#...','*..#.','.#..B'],best:11}]}];
root.PathLevels=LEVELS;if(typeof module!=='undefined'&&module.exports)module.exports=LEVELS;
})(typeof window!=='undefined'?window:globalThis);
