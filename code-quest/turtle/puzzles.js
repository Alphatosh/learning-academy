/* Turtle Art levels and puzzles (data only). Bolt draws with a pen on 12 × 12 paper (dots are 1 step apart; x goes right,
   y goes down, so the bottom row is y = 12). at = [x, y, heading] where Bolt starts: heading 0 faces up, 90 right,
   180 down, 270 left. draw = the target picture, written as typed code (see turtle.js: move, right, left, penup,
   pendown, repeat … end, make … end). Children never see draw: they see the picture it makes, as faint lines.
   The draw code is also the answer Bolt shows in "Watch me", so it must use the fewest blocks (a command is 1 block; a
   repeat or make is 1 plus the blocks inside it) and only numbers from the level's menus. The check proves both: run
     node code-quest/tests/turtle.js   from the repo root. It solves every puzzle with its own search and prints a
   shorter program if it finds one. On make levels it proves that no program without make is as short, so making a
   block really saves blocks.
   Each level says how children code (mode: 'blocks' or 'type'), which blocks they get (blocks), the numbers in the
   move, turn and repeat menus (moves, angles, counts), whether a repeat can go inside a repeat (nest: 2), and need:
   what a practice board must use before Next opens ('repeat', 'pen', 'nest' or 'make'; a puzzle's own need wins).
   Learn tabs: demo (a program to watch), compare (two programs; right = the one that draws the picture), try (do it),
   math (a maths corner: html, with a link to the Math Arcade). */
(function(root){
const M8=[1,2,3,4,5,6,7,8],C8=[2,3,4,5,6,7,8];
const LEVELS=[
{n:1,name:'Move and turn',sub:'Draw lines and corners',skill:'code.turtle.1',icon:'✏️',mode:'blocks',blocks:['move','right','left'],moves:M8,angles:[90],counts:[],
 learn:[
  {id:'line',title:'Bolt has a pen',at:[3,9,90],draw:'move 6',demo:'move 6',
   text:'Bolt holds a pen. “move 6” walks Bolt 6 steps the way it faces, and the pen draws a line. The dots on the paper are 1 step apart. Press ▶ Watch.',
   say:'Bolt holds a pen. Move 6 walks Bolt 6 steps the way it faces, and the pen draws a line. The dots on the paper are 1 step apart. Press watch.'},
  {id:'turn',title:'Turn 90 degrees',at:[3,9,0],draw:'move 4\nright 90\nmove 4',compare:['move 4\nleft 90\nmove 4','move 4\nright 90\nmove 4'],right:1,
   text:'“turn right 90” makes Bolt turn a quarter of the way round, on the spot. 90 degrees is a square corner. Which program draws the faint picture?',
   say:'Turn right 90 makes Bolt turn a quarter of the way round, on the spot. 90 degrees is a square corner. Which program draws the faint picture?'},
  {id:'try',title:'Your turn',at:[3,9,0],draw:'move 3\nright 90\nmove 5',try:true,
   text:'Snap blocks under “when ▶ is pressed” to draw the faint picture. Tap the number on a block to change it. Then press ▶ Play.',
   say:'Snap blocks under when play is pressed to draw the faint picture. Tap the number on a block to change it. Then press play.'}],
 practice:[
  {id:'T1-1',at:[3,9,0],draw:'move 5\nright 90\nmove 4'},
  {id:'T1-2',at:[3,9,0],draw:'move 5\nright 90\nmove 4\nright 90\nmove 5'},
  {id:'T1-3',at:[2,10,0],draw:'move 2\nright 90\nmove 2\nleft 90\nmove 2\nright 90\nmove 2\nleft 90\nmove 2'},
  {id:'T1-4',at:[4,9,0],draw:'move 4\nright 90\nmove 4\nright 90\nmove 4\nright 90\nmove 4'},
  {id:'T1-5',at:[3,10,0],draw:'move 7\nright 90\nmove 4\nright 90\nmove 3\nright 90\nmove 4'}],
 play:[
  {id:'T1-p1',at:[6,10,0],alt:'A big letter T',draw:'move 6\nleft 90\nmove 3\nright 90\nright 90\nmove 6'},
  {id:'T1-p2',at:[2,6,90],alt:'A plus sign',draw:'move 8\nleft 90\nleft 90\nmove 4\nright 90\nmove 4\nright 90\nright 90\nmove 8'},
  {id:'T1-p3',at:[2,10,0],alt:'A chair seen from the side',draw:'move 8\nright 90\nright 90\nmove 4\nleft 90\nmove 4\nright 90\nmove 4'}]},

{n:2,name:'Shapes and angles',sub:'Repeat, and turn all the way round',skill:'code.turtle.2',icon:'🔺',mode:'blocks',blocks:['move','right','left','repeat'],moves:M8,angles:[45,60,72,90,120],counts:C8,need:'repeat',
 learn:[
  {id:'repeat',title:'Repeat a side',at:[3,9,0],draw:'repeat 4\nmove 4\nright 90\nend',compare:['move 4\nright 90\nmove 4\nright 90\nmove 4\nright 90\nmove 4','repeat 4\nmove 4\nright 90\nend'],right:'both',
   text:'A square is “move, turn” four times. Program A is 7 blocks. Program B puts move and turn inside a 🔁 repeat 4: just 3 blocks for the same square.',
   say:'A square is move, turn, four times. Program A is 7 blocks. Program B puts move and turn inside a repeat 4. Just 3 blocks for the same square.'},
  {id:'round',title:'All the way round',at:[4,9,90],draw:'repeat 3\nmove 5\nleft 120\nend',demo:'repeat 3\nmove 5\nleft 120\nend',math:true,
   text:'To draw a shape, Bolt turns all the way round: 360 degrees. A square has 4 corners, so each turn is 360 ÷ 4 = 90. A triangle has 3 corners: 360 ÷ 3 = 120.',
   say:'To draw a shape, Bolt turns all the way round: 360 degrees. A square has 4 corners, so each turn is 360 divided by 4, which is 90. A triangle has 3 corners: 360 divided by 3 is 120.'},
  {id:'try',title:'Your turn: a hexagon',at:[5,10,90],draw:'repeat 6\nmove 2\nleft 60\nend',try:true,
   text:'A hexagon has 6 sides. How many degrees is each turn? (360 ÷ 6.) Use a 🔁 repeat block.',
   say:'A hexagon has 6 sides. How many degrees is each turn? 360 divided by 6. Use a repeat block.'}],
 practice:[
  {id:'T2-1',at:[4,9,0],draw:'repeat 4\nmove 4\nright 90\nend'},
  {id:'T2-2',at:[3,9,90],draw:'repeat 3\nmove 5\nleft 120\nend'},
  {id:'T2-3',at:[5,10,90],draw:'repeat 6\nmove 2\nleft 60\nend'},
  {id:'T2-4',at:[4,10,90],draw:'repeat 5\nmove 3\nleft 72\nend'},
  {id:'T2-5',at:[5,11,90],draw:'repeat 8\nmove 2\nleft 45\nend'}],
 play:[
  {id:'T2-p1',at:[3,8,0],alt:'A long rectangle',draw:'repeat 2\nmove 3\nright 90\nmove 6\nright 90\nend'},
  {id:'T2-p2',at:[2,10,0],alt:'Stairs going up',draw:'repeat 5\nmove 1\nright 90\nmove 1\nleft 90\nend'},
  {id:'T2-p3',at:[3,9,0],alt:'A triangle inside a square',draw:'repeat 4\nmove 5\nright 90\nend\nrepeat 3\nmove 5\nright 120\nend'}]},

{n:3,name:'Pen up, loops in loops',sub:'Lift the pen; a repeat inside a repeat',skill:'code.turtle.3',icon:'🌸',mode:'blocks',blocks:['move','right','left','up','down','repeat'],moves:M8,angles:[45,60,90,120],counts:C8,nest:2,pen:true,need:'nest',
 learn:[
  {id:'pen',title:'Pen up, pen down',at:[2,6,90],draw:'repeat 4\nmove 1\npenup\nmove 1\npendown\nend',demo:'repeat 4\nmove 1\npenup\nmove 1\npendown\nend',
   text:'“pen up” lifts Bolt’s pen: Bolt walks without drawing. “pen down” puts it back. Watch Bolt draw a dashed line.',
   say:'Pen up lifts Bolt’s pen. Bolt walks without drawing. Pen down puts it back. Watch Bolt draw a dashed line.'},
  {id:'nest',title:'A repeat inside a repeat',at:[6,6,0],draw:'repeat 4\nrepeat 4\nmove 3\nright 90\nend\nright 90\nend',compare:['repeat 4\nmove 3\nright 90\nend\nright 90\nrepeat 4\nmove 3\nright 90\nend\nright 90\nrepeat 4\nmove 3\nright 90\nend\nright 90\nrepeat 4\nmove 3\nright 90\nend','repeat 4\nrepeat 4\nmove 3\nright 90\nend\nright 90\nend'],right:'both',
   text:'Program A draws a square, turns, and does that 4 times: 15 blocks. Program B puts the square’s repeat inside another repeat: 5 blocks. The inside repeat goes round 4 times on every lap of the outside one.',
   say:'Program A draws a square, turns, and does that 4 times. 15 blocks. Program B puts the square’s repeat inside another repeat. 5 blocks. The inside repeat goes round 4 times on every lap of the outside one.'},
  {id:'try',title:'Your turn',at:[6,6,0],draw:'repeat 6\nrepeat 6\nmove 1\nright 60\nend\nright 60\nend',try:true,
   text:'Six hexagons around a middle. Put a hexagon’s repeat inside another repeat. How far does Bolt turn between hexagons?',
   say:'Six hexagons around a middle. Put a hexagon’s repeat inside another repeat. How far does Bolt turn between hexagons?'}],
 practice:[
  {id:'T3-1',at:[2,6,90],draw:'repeat 4\nmove 1\npenup\nmove 1\npendown\nend',need:'pen'},
  {id:'T3-2',at:[6,6,0],draw:'repeat 4\nrepeat 4\nmove 2\nright 90\nend\nright 90\nend'},
  {id:'T3-3',at:[6,6,0],draw:'repeat 6\nrepeat 6\nmove 1\nright 60\nend\nright 60\nend'},
  {id:'T3-4',at:[6,11,0],draw:'repeat 3\nmove 2\npenup\nmove 1\npendown\nend',need:'pen'},
  {id:'T3-5',at:[3,8,90],draw:'repeat 3\nrepeat 3\nmove 2\nleft 120\nend\nmove 2\nend'}],
 play:[
  {id:'T3-p1',at:[6,6,0],alt:'Eight squares turning round like a flower',draw:'repeat 8\nrepeat 4\nmove 2\nright 90\nend\nright 45\nend'},
  {id:'T3-p2',at:[1,8,0],alt:'Three squares in a row with gaps between them',draw:'repeat 3\nrepeat 4\nmove 2\nright 90\nend\npenup\nright 90\nmove 3\nleft 90\npendown\nend',need:'pen'},
  {id:'T3-p3',at:[2,10,0],alt:'A dashed square',draw:'repeat 4\nrepeat 4\nmove 1\npenup\nmove 1\npendown\nend\nright 90\nend',need:'pen'}]},

{n:4,name:'Make a block',sub:'Teach Bolt a new word: square(size)',skill:'code.turtle.4',icon:'🧱',mode:'blocks',blocks:['move','right','left','repeat','make'],moves:M8,angles:[60,72,90,120],counts:C8,nest:2,make:true,need:'make',
 learn:[
  {id:'make',title:'Teach Bolt a new block',at:[3,9,0],draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nsquare 4\nsquare 6',demo:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nsquare 4\nsquare 6',
   text:'A 🧱 make block teaches Bolt a new word, “square”. Its input, “size”, is a number you choose each time: square 2, square 4, square 6. Inside, “move size” uses that number.',
   say:'A make block teaches Bolt a new word, square. Its input, size, is a number you choose each time. Square 2, square 4, square 6. Inside, move size uses that number.'},
  {id:'save',title:'Why make a block?',at:[3,9,0],draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nsquare 4\nsquare 6',compare:['repeat 4\nmove 2\nright 90\nend\nrepeat 4\nmove 4\nright 90\nend\nrepeat 4\nmove 6\nright 90\nend','make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nsquare 4\nsquare 6'],right:'both',
   text:'Both programs draw the same squares. Program A writes the square out three times: 9 blocks. Program B makes it once and uses it three times: 7 blocks. The more you use it, the more you save.',
   say:'Both programs draw the same squares. Program A writes the square out three times. 9 blocks. Program B makes it once and uses it three times. 7 blocks. The more you use it, the more you save.'},
  {id:'try',title:'Your turn',at:[3,9,90],draw:'make tri size\nrepeat 3\nmove size\nleft 120\nend\nend\ntri 2\ntri 4\ntri 6',try:true,
   text:'Drag out a 🧱 make block, give it a name (like tri) and put a triangle inside, using “size” for the move. Then use your new block three times: 2, 4 and 6.',
   say:'Drag out a make block, give it a name, like tri, and put a triangle inside, using size for the move. Then use your new block three times. 2, 4 and 6.'}],
 practice:[
  {id:'T4-1',at:[3,9,0],draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 1\nsquare 2\nsquare 3\nsquare 4'},
  {id:'T4-2',at:[3,9,90],draw:'make tri size\nrepeat 3\nmove size\nleft 120\nend\nend\ntri 2\ntri 4\ntri 6'},
  {id:'T4-3',at:[5,11,90],draw:'make hex size\nrepeat 6\nmove size\nleft 60\nend\nend\nhex 1\nhex 2\nhex 3'},
  {id:'T4-4',at:[4,11,90],draw:'make penta size\nrepeat 5\nmove size\nleft 72\nend\nend\npenta 1\npenta 2\npenta 4'},
  {id:'T4-5',at:[2,10,0],draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 1\nsquare 3\nsquare 5\nsquare 7'}],
 play:[
  {id:'T4-p1',at:[2,10,0],alt:'Five squares growing from one corner',draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 1\nsquare 2\nsquare 3\nsquare 4\nsquare 5'},
  {id:'T4-p2',at:[6,6,0],alt:'A windmill of four squares, each one bigger',draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nright 90\nsquare 3\nright 90\nsquare 4\nright 90\nsquare 5'},
  {id:'T4-p3',at:[2,11,90],alt:'Four triangles growing from one corner',draw:'make tri size\nrepeat 3\nmove size\nleft 120\nend\nend\ntri 2\ntri 4\ntri 6\ntri 8'}]},

{n:5,name:'Type it',sub:'The same commands, typed as code',skill:'code.turtle.5',icon:'⌨️',mode:'type',moves:M8,angles:[45,60,72,90,120,144],counts:C8,nest:2,pen:true,need:'repeat',
 learn:[
  {id:'words',title:'Blocks become words',at:[4,9,0],draw:'repeat 4\nmove 4\nright 90\nend',demo:'repeat 4\n  move 4\n  right 90\nend',blocksToo:true,
   text:'Real programmers type their code. Each block is one line: move 4, right 90. A repeat starts with “repeat 4” and finishes with “end”. The lines inside are pushed in with spaces, so they’re easy to see.',
   say:'Real programmers type their code. Each block is one line. Move 4. Right 90. A repeat starts with repeat 4 and finishes with end. The lines inside are pushed in with spaces, so they’re easy to see.'},
  {id:'star',title:'A star turns 144',at:[3,8,90],draw:'repeat 5\nmove 6\nright 144\nend',demo:'repeat 5\n  move 6\n  right 144\nend',math:true,
   text:'A star’s point is sharp, so Bolt turns a lot: 144 degrees. 5 turns of 144 is 720, which is all the way round twice. That’s why the lines cross.',
   say:'A star’s point is sharp, so Bolt turns a lot: 144 degrees. 5 turns of 144 is 720, which is all the way round twice. That’s why the lines cross.'},
  {id:'try',title:'Your turn: type it',at:[5,10,90],draw:'repeat 6\nmove 2\nleft 60\nend',try:true,
   text:'Type a program that draws the hexagon. The buttons under the box add words for you, if you like. Bolt tells you kindly if it doesn’t understand a line.',
   say:'Type a program that draws the hexagon. The buttons under the box add words for you, if you like. Bolt tells you kindly if it doesn’t understand a line.'}],
 practice:[
  {id:'T5-1',at:[4,9,0],draw:'repeat 4\nmove 4\nright 90\nend'},
  {id:'T5-2',at:[3,8,90],draw:'repeat 5\nmove 6\nright 144\nend'},
  {id:'T5-3',at:[2,10,0],draw:'repeat 4\nmove 2\nright 90\nmove 2\nleft 90\nend'},
  {id:'T5-4',at:[6,6,0],draw:'repeat 8\nrepeat 4\nmove 2\nright 90\nend\nright 45\nend'},
  {id:'T5-5',at:[2,6,90],draw:'repeat 5\nmove 1\npenup\nmove 1\npendown\nend'}],
 play:[
  {id:'T5-p1',at:[6,6,0],alt:'Six triangles turning round like a pinwheel',draw:'repeat 6\nrepeat 3\nmove 3\nright 120\nend\nright 60\nend'},
  {id:'T5-p2',at:[2,6,90],alt:'Two stars side by side',draw:'repeat 2\nrepeat 5\nmove 4\nright 144\nend\npenup\nmove 5\npendown\nend'},
  {id:'T5-p3',at:[5,10,90],alt:'A dashed hexagon',draw:'repeat 6\nmove 1\npenup\nmove 1\npendown\nmove 1\nleft 60\nend'}]},

{n:6,name:'Type your own block',sub:'make … end, with an input',skill:'code.turtle.6',icon:'🧠',mode:'type',moves:M8,angles:[45,60,72,90,120,144],counts:C8,nest:2,pen:true,make:true,need:'make',
 learn:[
  {id:'make',title:'make … end',at:[3,9,0],draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nsquare 4\nsquare 6',demo:'make square size\n  repeat 4\n    move size\n    right 90\n  end\nend\nsquare 2\nsquare 4\nsquare 6',blocksToo:true,
   text:'Typed, a made block starts with “make”, its name and its input, and finishes with “end”. Then you use it by its name and a number: square 2. In other languages it’s called a function, and it looks like square(2).',
   say:'Typed, a made block starts with make, its name and its input, and finishes with end. Then you use it by its name and a number. Square 2. In other languages it’s called a function.'},
  {id:'stars',title:'Stars of every size',at:[2,6,90],draw:'make star size\nrepeat 5\nmove size\nright 144\nend\nend\nstar 3\nstar 6\nstar 9',demo:'make star size\n  repeat 5\n    move size\n    right 144\n  end\nend\nstar 3\nstar 6\nstar 9',
   text:'One make block, three stars. Watch how the same lines draw a small star and a big one: only the input changes.',
   say:'One make block, three stars. Watch how the same lines draw a small star and a big one. Only the input changes.'},
  {id:'try',title:'Your turn',at:[5,11,90],draw:'make hex size\nrepeat 6\nmove size\nleft 60\nend\nend\nhex 1\nhex 2\nhex 3',try:true,
   text:'Type a make block for a hexagon with an input, then use it three times: 1, 2 and 3.',
   say:'Type a make block for a hexagon with an input, then use it three times. 1, 2 and 3.'}],
 practice:[
  {id:'T6-1',at:[3,9,0],draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 1\nsquare 2\nsquare 3\nsquare 4'},
  {id:'T6-2',at:[2,6,90],draw:'make star size\nrepeat 5\nmove size\nright 144\nend\nend\nstar 3\nstar 6\nstar 9'},
  {id:'T6-3',at:[5,11,90],draw:'make hex size\nrepeat 6\nmove size\nleft 60\nend\nend\nhex 1\nhex 2\nhex 3'},
  {id:'T6-4',at:[2,11,90],draw:'make tri size\nrepeat 3\nmove size\nleft 120\nend\nend\ntri 3\ntri 6\ntri 9'},
  {id:'T6-5',at:[5,11,90],draw:'make oct size\nrepeat 8\nmove size\nleft 45\nend\nend\noct 1\noct 2\noct 3'}],
 play:[
  {id:'T6-p1',at:[6,6,0],alt:'A windmill of four squares, each one bigger',draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 2\nright 90\nsquare 3\nright 90\nsquare 4\nright 90\nsquare 5'},
  {id:'T6-p2',at:[6,6,0],alt:'Four squares fanning out, each one bigger',draw:'make square size\nrepeat 4\nmove size\nright 90\nend\nend\nsquare 1\nright 45\nsquare 2\nright 45\nsquare 3\nright 45\nsquare 4'},
  {id:'T6-p3',at:[1,9,90],alt:'Four triangles side by side, each one bigger',draw:'make tri size\nrepeat 3\nmove size\nleft 120\nend\nmove size\nend\ntri 1\ntri 2\ntri 3\ntri 4'}]}];
root.TurtleLevels=LEVELS;if(typeof module!=='undefined'&&module.exports)module.exports=LEVELS;
})(typeof window!=='undefined'?window:globalThis);
