/* Block Builder levels and puzzles (data only). Same map letters as Robot Path: B = Bolt, G = the charger, # = rock,
   * = gem, . = floor. dir = the way Bolt faces at the start (up, down, left, right). Bolt faces a way here: the blocks
   are 'fwd' (move forward), 'turnL' and 'turnR' (turn on the spot), {repeat:n, body:[…]} and, from Level 3,
   {if:'rock', then:[…], else:[]} ("if there's a rock ahead"). Only a rock counts as "a rock ahead", never the edge.
   best = the fewest BLOCKS that solve the puzzle (a move or turn is 1 block, a repeat or an if is 1 block plus the
   blocks inside it). Don't work it out by hand: run  node code-quest/tests/puzzles.js --write  from the repo root.
   Each level says which blocks the child gets (blocks), the numbers a repeat can be set to (counts), and need: the
   block a practice board must use before Next opens ('repeat' or 'if').
   Learn tabs: demo (a program to watch), compare (two programs side by side), try (build it yourself with blocks). */
(function(root){
const F='fwd',L='turnL',R='turnR',rep=(n,...body)=>({repeat:n,body}),ifRock=(...then)=>({if:'rock',then,else:[]});
const MOVES=['fwd','turnL','turnR'],UPTO10=[2,3,4,5,6,7,8,9,10];
const LEVELS=[
{n:1,name:'Face the way',sub:'Move forward and turn',skill:'code.blocks.1',icon:'🧭',blocks:MOVES,counts:[],
 learn:[
  {id:'face',title:'Bolt faces a way',map:['B..G'],dir:'right',demo:[F,F,F],
   text:'Now Bolt faces a way: look at the yellow arrow on Bolt. The “move forward” block moves Bolt one square the way it faces. Press ▶ Watch.',
   say:'Now Bolt faces a way. Look at the yellow arrow on Bolt. The move forward block moves Bolt one square the way it faces. Press watch.'},
  {id:'turn',title:'Turn on the spot',map:['B..','..G'],dir:'right',compare:[[F,F,F],[F,F,R,F]],
   text:'“Turn right” and “turn left” turn Bolt on the spot: it doesn’t move, it only faces a new way. Watch both programs. Which one turns at the right place?',
   say:'Turn right and turn left turn Bolt on the spot. It doesn’t move. It only faces a new way. Watch both programs. Which one turns at the right place?'},
  {id:'try',title:'Drag the blocks',map:['B.','.G'],dir:'down',try:true,
   text:'Drag blocks from the left and snap them under “when ▶ is pressed”, top to bottom. Then press ▶ Play. To take a block away, drag it back to the left.',
   say:'Drag blocks from the left and snap them under when play is pressed, top to bottom. Then press play. To take a block away, drag it back to the left.'}],
 practice:[
  {id:'B1-1',map:['B..G'],dir:'right',best:3},
  {id:'B1-2',map:['B..','...','..G'],dir:'right',best:5},
  {id:'B1-3',map:['G.B'],dir:'right',best:4},
  {id:'B1-4',map:['G..','#..','B..'],dir:'right',best:6},
  {id:'B1-5',map:['B#G','...'],dir:'down',best:6}],
 play:[
  {id:'B1-p1',map:['B.*','##.','G..'],dir:'right',best:8},
  {id:'B1-p2',map:['B.#G','*...','....'],dir:'right',best:8},
  {id:'B1-p3',map:['..*','.#.','B#G'],dir:'up',best:8}]},

{n:2,name:'Repeat blocks',sub:'A repeat block holds other blocks',skill:'code.blocks.2',icon:'🔁',blocks:[...MOVES,'repeat'],counts:[2,3,4,5],need:'repeat',
 learn:[
  {id:'hold',title:'A block that holds blocks',map:['B....G'],dir:'right',compare:[[F,F,F,F,F],[rep(5,F)]],
   text:'A 🔁 repeat block holds other blocks and does them again and again. Program B is 2 blocks: the repeat, and the move inside it.',
   say:'A repeat block holds other blocks and does them again and again. Program B is 2 blocks. The repeat, and the move inside it.'},
  {id:'stairs',title:'Stairs',map:['B.###','..###','#..##','##..#','###.G'],dir:'right',demo:[rep(4,R,F,L,F)],
   text:'Turn, move down, turn back, move across. That’s one stair. A repeat with those 4 blocks inside climbs all 4 stairs. Watch!',
   say:'Turn, move down, turn back, move across. That’s one stair. A repeat with those 4 blocks inside climbs all 4 stairs. Watch!'},
  {id:'try',title:'Your turn',map:['B...','....','....','G...'],dir:'right',try:true,
   text:'Bolt has to turn first, then go down 3 squares. Put a move inside a repeat. Can you do it in 3 blocks?',
   say:'Bolt has to turn first, then go down 3 squares. Put a move inside a repeat. Can you do it in 3 blocks?'}],
 practice:[
  {id:'B2-1',map:['B....G'],dir:'right',best:2},
  {id:'B2-2',map:['B....','####.','####.','####.','####G'],dir:'right',best:5},
  {id:'B2-3',map:['G...B'],dir:'right',best:4},
  {id:'B2-4',map:['B.##','..##','#..#','##.G'],dir:'down',best:5},
  {id:'B2-5',map:['B....','.###.','.###.','....G'],dir:'down',best:5}],
 play:[
  {id:'B2-p1',map:['B...*','####.','####.','####.','G...*'],dir:'right',best:8},
  {id:'B2-p2',map:['B.###','.*###','#..##','##*.#','###.G'],dir:'down',best:5},
  {id:'B2-p3',map:['*...B','.####','.####','G####'],dir:'left',best:5}]},

{n:3,name:'If there’s a rock',sub:'Bolt looks ahead, then decides',skill:'code.blocks.3',icon:'🪨',blocks:[...MOVES,'repeat','if'],counts:UPTO10,need:'if',
 learn:[
  {id:'look',title:'Bolt looks first',map:['B..#','##.#','##G#'],dir:'right',demo:[rep(4,ifRock(R),F)],
   text:'The ❓ if block makes Bolt look at the square in front. If there’s a rock, Bolt does the blocks inside the if. If not, it skips them. Watch Bolt look on every lap.',
   say:'The if block makes Bolt look at the square in front. If there’s a rock, Bolt does the blocks inside the if. If not, it skips them. Watch Bolt look on every lap.'},
  {id:'long',title:'One small program, a long path',map:['B...#','###.#','#G#.#','#...#','#####'],dir:'right',compare:[[rep(3,F),R,rep(3,F),R,rep(2,F),R,F],[rep(9,F,ifRock(R))]],
   text:'Program A counts every straight line. Program B just says: move forward, and if there’s a rock, turn right. 4 blocks instead of 10.',
   say:'Program A counts every straight line. Program B just says. Move forward, and if there’s a rock, turn right. 4 blocks instead of 10.'},
  {id:'try',title:'Your turn',map:['#...B','#.###','#..G#','#####'],dir:'left',try:true,
   text:'This path turns the other way. Put an if inside a repeat. Can you do it in 4 blocks? A bigger number is fine: Bolt stops at the charger.',
   say:'This path turns the other way. Put an if inside a repeat. Can you do it in 4 blocks? A bigger number is fine. Bolt stops at the charger.'}],
 practice:[
  {id:'B3-1',map:['B...#','###.#','#G..#','#####'],dir:'right',best:4},
  {id:'B3-2',map:['#...B','#.###','#..G#','#####'],dir:'left',best:4},
  {id:'B3-3',map:['B##G#','.##.#','....#','#####'],dir:'down',best:4},
  {id:'B3-4',map:['B...#','###.#','#G#.#','#...#','#####'],dir:'right',best:4},
  {id:'B3-5',map:['#...B','#.###','#.#G#','#...#','#####'],dir:'left',best:4}],
 play:[
  {id:'B3-p1',map:['B....#','####.#','#.G#*#','#.##.#','#.*..#','######'],dir:'right',best:5},
  {id:'B3-p2',map:['#*...B','#.####','#.#G.#','#.##.#','#...*#','######'],dir:'left',best:5},
  {id:'B3-p3',map:['######','#.*..#','#.##.#','#.#G.#','#.#.*#','#B####'],dir:'up',best:6}]},

{n:4,name:'Plan the route',sub:'Two loops: count the laps',skill:'code.blocks.4',icon:'🗺️',blocks:[...MOVES,'repeat','if'],counts:UPTO10,need:'if',
 learn:[
  {id:'two',title:'Right, then left',map:['B...#','###.#','#...#','#.###','#...G','#####'],dir:'right',demo:[rep(5,F,ifRock(R)),rep(7,F,ifRock(L))],
   text:'This path turns right twice, then left twice. One loop can’t do both, so use two: the first turns right, the second turns left.',
   say:'This path turns right twice, then left twice. One loop can’t do both, so use two. The first turns right, the second turns left.'},
  {id:'count',title:'Count the laps',map:['B...#','###.#','#...#','#.###','#...G','#####'],dir:'right',compare:[[rep(7,F,ifRock(R)),rep(7,F,ifRock(L))],[rep(5,F,ifRock(R)),rep(7,F,ifRock(L))]],
   text:'The first loop must stop at the right square. In Program A it goes round 7 times, 2 too many, so Bolt turns right where it should turn left. Count the laps!',
   say:'The first loop must stop at the right square. In Program A it goes round 7 times, 2 too many, so Bolt turns right where it should turn left. Count the laps!'},
  {id:'try',title:'Your turn',map:['#...B','#.###','#...#','###.#','G...#','#####'],dir:'left',try:true,
   text:'First the path turns left twice, then right twice. Plan two loops before you drag. Can you do it in 8 blocks?',
   say:'First the path turns left twice, then right twice. Plan two loops before you drag. Can you do it in 8 blocks?'}],
 practice:[
  {id:'B4-1',map:['B..#.','##.#.','#..#.','#.###','#...G','#####'],dir:'right',best:8},
  {id:'B4-2',map:['.#..B','.#.##','.#..#','###.#','G...#','#####'],dir:'left',best:8},
  {id:'B4-3',map:['B...#','###.#','#...#','#.###','#..G#','#####'],dir:'right',best:8},
  {id:'B4-4',map:['#...B','#.###','#...#','###.#','#G..#','#####'],dir:'left',best:8},
  {id:'B4-5',map:['#####','#...G','#.###','#...#','###.#','B...#'],dir:'right',best:8}],
 play:[
  {id:'B4-p1',map:['B....#','####*#','#....#','#.####','#.*..G','######'],dir:'right',best:8},
  {id:'B4-p2',map:['#....B','#*####','#....#','####.#','G..*.#','######'],dir:'left',best:8},
  {id:'B4-p3',map:['B...#.','###*#.','#...#.','#.####','#..*G#','######'],dir:'right',best:8}]}];
/* Every board uses Bolt's facing moves. */
for(const lv of LEVELS)for(const p of [...lv.learn,...lv.practice,...lv.play])p.tiles=MOVES;
root.BlockLevels=LEVELS;if(typeof module!=='undefined'&&module.exports)module.exports=LEVELS;
})(typeof window!=='undefined'?window:globalThis);
