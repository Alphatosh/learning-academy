/* Loop Land levels and puzzles (data only). Same map letters as Robot Path: B = Bolt, G = the charger, # = rock,
   * = gem, . = floor. A program here can hold 🔁 repeat tiles: {repeat:3, body:['right']} does 'right' 3 times.
   best = the fewest TILES that solve the puzzle (an arrow is 1 tile, a repeat is 1 tile plus the arrows inside it),
   not the fewest steps. Don't work it out by hand: run  node code-quest/tests/puzzles.js --write  from the repo root.
   counts = the numbers a repeat tile can be set to on this level (Levels 1–2: always 3).
   Learn tabs: demo (a program to watch), compare (two programs side by side), try (build it yourself). */
(function(root){
const L3=n=>({repeat:3,body:Array.isArray(n)?n:[n]});
const LEVELS=[
{n:1,name:'Again and again',sub:'A repeat tile does an arrow 3 times',skill:'code.loop.1',icon:'🔁',counts:[3],
 learn:[
  {id:'same',title:'Same path, fewer tiles',map:['B..G'],compare:[['right','right','right'],[L3('right')]],
   text:'Both programs take Bolt to the charger. Program B uses a 🔁 repeat tile: it does the arrow inside it 3 times. Count the tiles: A has 3, B has only 2.',
   say:'Both programs take Bolt to the charger. Program B uses a repeat tile. It does the arrow inside it 3 times. Count the tiles. A has 3. B has only 2.'},
  {id:'inside',title:'Round and round',map:['B','.','.','G'],demo:[L3('down')],
   text:'Press ▶ and watch the arrow inside the loop light up 3 times. Each time round is called a lap: lap 1, lap 2, lap 3.',
   say:'Press play and watch the arrow inside the loop light up 3 times. Each time round is called a lap. Lap 1, lap 2, lap 3.'},
  {id:'try',title:'Your turn',map:['B..G','....'],try:true,
   text:'Tap 🔁 Repeat, then the arrow to put inside it, then ✔ Close the loop. Press ▶. Can you do it in 2 tiles?',
   say:'Tap repeat, then the arrow to put inside it, then close the loop. Press play. Can you do it in 2 tiles?'}],
 practice:[
  {id:'L1-1',map:['B..G'],best:2},
  {id:'L1-2',map:['.B.','...','...','.G.'],best:2},
  {id:'L1-3',map:['B...','###.','###.','###G'],best:4},
  {id:'L1-4',map:['...B','.###','....','G###'],best:4},
  {id:'L1-5',map:['B...','###.','G...'],best:6}],
 play:[
  {id:'L1-p1',map:['B..*','###.','###.','G..*'],best:6},
  {id:'L1-p2',map:['*..B','.###','.###','...G'],best:6},
  {id:'L1-p3',map:['B..*','###.','###.','*..G'],best:8}]},

{n:2,name:'Spot the pattern',sub:'Put two arrows in a loop to climb stairs',skill:'code.loop.2',icon:'🪜',counts:[3],
 learn:[
  {id:'stairs',title:'Stairs',map:['B.##','..##','#..#','##.G'],compare:[['down','right','down','right','down','right'],[L3(['down','right'])]],
   text:'Down, right, down, right, down, right. That’s a pattern! Program B puts down and right inside one loop. 3 tiles instead of 6.',
   say:'Down, right, down, right, down, right. That’s a pattern! Program B puts down and right inside one loop. 3 tiles instead of 6.'},
  {id:'every',title:'Every lap, the whole inside',map:['##.G','#..#','..##','B.##'],demo:[L3(['up','right'])],
   text:'On every lap, Bolt does everything inside the loop, in order: up, then right. Then round again. Watch!',
   say:'On every lap, Bolt does everything inside the loop, in order. Up, then right. Then round again. Watch!'},
  {id:'try',title:'Your turn',map:['G.##','..##','#..#','##.B'],try:true,
   text:'Say the pattern out loud first: which two arrows happen again and again? Put both inside one loop.',
   say:'Say the pattern out loud first. Which two arrows happen again and again? Put both inside one loop.'}],
 practice:[
  {id:'L2-1',map:['B.##','..##','#..#','##.G'],best:3},
  {id:'L2-2',map:['##.G','#..#','..##','B.##'],best:3},
  {id:'L2-3',map:['G.##','..##','#..#','##.B'],best:3},
  {id:'L2-4',map:['B..###','#...##','##...#','###..G'],best:5},
  {id:'L2-5',map:['##..B','#..##','..###','G####'],best:4}],
 play:[
  {id:'L2-p1',map:['B.###','.*.##','##..#','###*G'],best:4},
  {id:'L2-p2',map:['B.###','..*##','#...#','##..*','###.G'],best:5},
  {id:'L2-p3',map:['G.###','*.###','#..##','##..#','###.B'],best:5}]},

{n:3,name:'Change the number',sub:'Repeat 2, 3, 4 or 5 times',skill:'code.loop.3',icon:'🔢',counts:[2,3,4,5],
 learn:[
  {id:'number',title:'Tap the number',map:['B....G'],demo:[{repeat:5,body:['right']}],
   text:'A loop can go round 2, 3, 4 or 5 times. Tap the ×3 on a loop to change it. This loop goes round 5 times. Watch!',
   say:'A loop can go round 2, 3, 4 or 5 times. Tap the times 3 on a loop to change it. This loop goes round 5 times. Watch!'},
  {id:'count',title:'Count the squares',map:['B...G'],compare:[[L3('right'),'right'],[{repeat:4,body:['right']}]],
   text:'Bolt needs 4 steps right. A loop of 3 and one more arrow works, but a loop of 4 is shorter: count the squares, then set the number.',
   say:'Bolt needs 4 steps right. A loop of 3 and one more arrow works, but a loop of 4 is shorter. Count the squares, then set the number.'},
  {id:'try',title:'Your turn',map:['B....','####.','####G'],try:true,
   text:'Count the squares to the corner, set the loop’s number, then finish the path. Can you do it in 4 tiles?',
   say:'Count the squares to the corner, set the loop’s number, then finish the path. Can you do it in 4 tiles?'}],
 practice:[
  {id:'L3-1',map:['B...G'],best:2},
  {id:'L3-2',map:['B','.','.','.','.','G'],best:2},
  {id:'L3-3',map:['B....','####.','####.','####G'],best:4},
  {id:'L3-4',map:['G....','####.','B....'],best:6},
  {id:'L3-5',map:['B.###','..###','#..##','##..#','###.G'],best:3}],
 play:[
  {id:'L3-p1',map:['B....*','#####.','#####.','*....G'],best:8},
  {id:'L3-p2',map:['*.....','.####.','.####.','B####G'],best:6},
  {id:'L3-p3',map:['*....B','.#####','G....*'],best:8}]},

{n:4,name:'Loop quest',sub:'Use loops to grab gems in the fewest tiles',skill:'code.loop.4',icon:'💎',counts:[2,3,4,5],
 learn:[
  {id:'two',title:'Two loops',map:['B....','####.','####.','####.','####G'],compare:[['right','right','right','right','down','down','down','down'],[{repeat:4,body:['right']},{repeat:4,body:['down']}]],
   text:'A program can have more than one loop. Program B uses two loops, one for each straight line. 4 tiles instead of 8.',
   say:'A program can have more than one loop. Program B uses two loops, one for each straight line. 4 tiles instead of 8.'},
  {id:'plan',title:'Look for straight lines',map:['B...*','####.','G....'],demo:[{repeat:4,body:['right']},{repeat:2,body:['down']},{repeat:4,body:['left']}],
   text:'Before you tap, find the straight lines on the board and count each one. Each straight line can be one loop. Watch!',
   say:'Before you tap, find the straight lines on the board and count each one. Each straight line can be one loop. Watch!'},
  {id:'try',title:'Your turn',map:['B..*','###.','###.','G...'],try:true,
   text:'Get the gem with loops, then go to the charger. Look for the straight lines first.',
   say:'Get the gem with loops, then go to the charger. Look for the straight lines first.'}],
 practice:[
  {id:'L4-1',map:['B...*','####.','G....'],best:6},
  {id:'L4-2',map:['B##G','.##.','.##.','.##.','*...'],best:6},
  {id:'L4-3',map:['B.###','..*##','#...#','##..*','###.G'],best:3},
  {id:'L4-4',map:['*...B','.####','G....'],best:4},
  {id:'L4-5',map:['B...*','####.','####.','G....'],best:6}],
 play:[
  {id:'L4-p1',map:['B....*','#####.','#####.','#####.','G.....'],best:6},
  {id:'L4-p2',map:['B#..*.','.#.##.','.#.##.','...##G'],best:10},
  {id:'L4-p3',map:['B....#','####.#','*....#','.#####','.....G'],best:10}]}];
root.LoopLevels=LEVELS;if(typeof module!=='undefined'&&module.exports)module.exports=LEVELS;
})(typeof window!=='undefined'?window:globalThis);
