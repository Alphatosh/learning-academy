/* Python Path levels and puzzles (data only). Children type real Python; python/kidpy.py runs it (in Pyodide).
   Levels 1–3 are Bolt puzzles on a board (the same map letters as Robot Path: B = Bolt, G = the charger, # = rock,
   * = gem, . = floor; dir = the way Bolt faces). Their Python (bolt.forward(), bolt.left(), bolt.right(),
   bolt.rock_ahead()) becomes the same moves, turns and looks that shared/runner.js runs for Block Builder.
   Levels 4–6 are drawings: Bolt walks on Turtle Art's 12 × 12 paper (at = [x, y, heading]; heading 0 faces up, 90 right;
   y goes down). draw = the target picture in Turtle Art's typed code (move, right, left, penup, pendown, repeat … end),
   checked with Turtle Art's line comparison, so Python's turtle.forward(3) + turtle.forward(2) = move 5.
   Every puzzle has sol: a Python answer (Show me, the Snake Hint, and the star target). best = how many lines of code
   sol has (statements; import lines, blank lines and # notes don't count). Don't work it out by hand: run
     node code-quest/tests/python.js   from the repo root. It runs every sol with real Python (python3), checks it solves the
   puzzle, checks best, and searches for a shorter program with Block Builder's or Turtle Art's search (a shorter one
   fails the check). start = code already in the box (a bug to fix, or a function to use); it must not solve the puzzle.
   need = what a practice puzzle's answer must use before Next opens: 'for', 'if', 'var' (a variable that is used),
   'def' (a function that is used) or 'nest' (a loop inside a loop). A puzzle's own need wins (null = nothing).
   Learn tabs: demo (code to watch), compare (two programs; right = the one that works), oops (code with a mistake:
   the page shows Python's kind explanation), try (type it yourself). Learn runs come from python/demos.js, which the
   check writes (--write), so Learn works before Python has downloaded. */
(function(root){
const B=t=>'import bolt\n'+t, T=t=>'import turtle\n'+t;
const LEVELS=[
{n:1,name:'Hello, Bolt',sub:'Type commands, one on each line',skill:'code.python.1',icon:'🤖',kind:'bolt',need:null,
 opts:{counts:[]},
 learn:[
  {id:'hello',title:'Real Python!',map:['B..G'],dir:'right',demo:B('bolt.forward()\nbolt.forward()\nbolt.forward()\n'),
   text:'This is real Python, the language grown-up programmers use. The first line, import bolt, lets Python talk to Bolt. Then each line is one command: bolt.forward() moves Bolt one square the way it faces. Press ▶ Watch and see each line light up.',
   say:'This is real Python, the language grown-up programmers use. The first line, import bolt, lets Python talk to Bolt. Then each line is one command. bolt dot forward moves Bolt one square the way it faces. Press watch and see each line light up.'},
  {id:'oops',title:'When Python is puzzled',map:['B..G'],dir:'right',oops:B('bolt.forward()\nbolt.foward()\nbolt.forward()\n'),
   text:'Python is very fussy: spelling, small letters, the dot and the brackets ( ) all matter. Here one word is spelled wrong. Press ▶ Run to see what Python says, and how we explain it. Mistakes are normal: every programmer reads error messages all day!',
   say:'Python is very fussy. Spelling, small letters, the dot and the brackets all matter. Here one word is spelled wrong. Press run to see what Python says, and how we explain it. Mistakes are normal. Every programmer reads error messages all day!'},
  {id:'try',title:'Your turn',map:['B..','..G'],dir:'right',try:true,best:4,sol:B('bolt.forward()\nbolt.forward()\nbolt.right()\nbolt.forward()\n'),
   text:'Type the commands under import bolt, one on each line, or tap the buttons under the box. bolt.left() and bolt.right() turn Bolt on the spot. Then press ▶ Run.',
   say:'Type the commands under import bolt, one on each line, or tap the buttons under the box. bolt dot left and bolt dot right turn Bolt on the spot. Then press run.'}],
 practice:[
  {id:'P1-1',map:["B..G"],dir:'right',best:3,sol:B("bolt.forward()\nbolt.forward()\nbolt.forward()\n")},
  {id:'P1-2',map:["B..","..G"],dir:'right',best:4,sol:B("bolt.forward()\nbolt.forward()\nbolt.right()\nbolt.forward()\n")},
  {id:'P1-3',map:["B.",".G"],dir:'down',best:3,start:B("bolt.forward()\nbolt.left()\nBolt.forward()\n"),sol:B("bolt.forward()\nbolt.left()\nbolt.forward()\n")},
  {id:'P1-4',map:["G..","#..","B.."],dir:'up',best:7,sol:B("bolt.right()\nbolt.forward()\nbolt.left()\nbolt.forward()\nbolt.forward()\nbolt.left()\nbolt.forward()\n")},
  {id:'P1-5',map:["..G",".#.","B.."],dir:'right',best:5,start:B("bolt.forward()\nbolt.forward\nbolt.left()\nbolt.forward()\nbolt.forward()\n"),sol:B("bolt.forward()\nbolt.forward()\nbolt.left()\nbolt.forward()\nbolt.forward()\n")}],
 play:[
  {id:'P1-p1',map:["*.B",".##","..G"],dir:'left',best:8,sol:B("bolt.forward()\nbolt.forward()\nbolt.left()\nbolt.forward()\nbolt.forward()\nbolt.left()\nbolt.forward()\nbolt.forward()\n")},
  {id:'P1-p2',map:["....","*...","B.#G"],dir:'right',best:8,sol:B("bolt.left()\nbolt.forward()\nbolt.right()\nbolt.forward()\nbolt.forward()\nbolt.forward()\nbolt.right()\nbolt.forward()\n")},
  {id:'P1-p3',map:["*..",".#.","G#B"],dir:'up',best:8,sol:B("bolt.forward()\nbolt.forward()\nbolt.left()\nbolt.forward()\nbolt.forward()\nbolt.left()\nbolt.forward()\nbolt.forward()\n")}]},

{n:2,name:'for loops',sub:'Repeat with for i in range()',skill:'code.python.2',icon:'🔁',kind:'bolt',need:'for',
 opts:{counts:[2,3,4,5,6,7,8,9,10]},
 learn:[
  {id:'for',title:'A for loop',map:['B.....G'],dir:'right',demo:B('for i in range(6):\n    bolt.forward()\n'),
   text:'for i in range(6): means “do this 6 times”. The line ends with a colon, and the lines to repeat are pushed in with 4 spaces. That push-in is called indenting, and it is how Python knows what is inside the loop. 2 lines instead of 6!',
   say:'for i in range 6 means do this 6 times. The line ends with a colon, and the lines to repeat are pushed in with 4 spaces. That push in is called indenting, and it is how Python knows what is inside the loop. 2 lines instead of 6!'},
  {id:'indent',title:'Spaces matter',map:['##.G','#...','...#','B.##'],dir:'right',
   compare:[B('for i in range(3):\n    bolt.forward()\n    bolt.left()\n    bolt.forward()\nbolt.right()\n'),B('for i in range(3):\n    bolt.forward()\n    bolt.left()\n    bolt.forward()\n    bolt.right()\n')],right:1,
   text:'These two programs have the same words. The only difference is the spaces in front of bolt.right(). In which one is bolt.right() inside the loop, so it happens on every lap? Watch both.',
   say:'These two programs have the same words. The only difference is the spaces in front of bolt dot right. In which one is bolt dot right inside the loop, so it happens on every lap? Watch both.'},
  {id:'try',title:'Your turn',map:['B....','....G'],dir:'right',try:true,best:4,sol:B('for i in range(4):\n    bolt.forward()\nbolt.right()\nbolt.forward()\n'),
   text:'Use a for loop for the long straight part. Tap the for button, change the number, then push the next line in with ⇥. Enter keeps lines pushed in; ⇤ pulls a line back out.',
   say:'Use a for loop for the long straight part. Tap the for button, change the number, then push the next line in. Enter keeps lines pushed in. The pull out button pulls a line back out.'}],
 practice:[
  {id:'P2-1',map:["B....G"],dir:'right',best:2,sol:B("for i in range(5):\n    bolt.forward()\n")},
  {id:'P2-2',map:["B.....",".....G"],dir:'right',best:4,sol:B("for i in range(5):\n    bolt.forward()\nbolt.right()\nbolt.forward()\n")},
  {id:'P2-3',map:["##.G","#...","...#","B.##"],dir:'right',best:5,start:B("for i in range(3)\n    bolt.forward()\n    bolt.left()\n    bolt.forward()\n    bolt.right()\n"),sol:B("for i in range(3):\n    bolt.forward()\n    bolt.left()\n    bolt.forward()\n    bolt.right()\n")},
  {id:'P2-4',map:["B...","##.#","##.#","G..."],dir:'right',best:5,sol:B("for i in range(3):\n    bolt.forward()\n    bolt.forward()\n    bolt.right()\n    bolt.forward()\n")},
  {id:'P2-5',map:["##.B","##..","#..#","G.##"],dir:'down',best:5,sol:B("for i in range(3):\n    bolt.forward()\n    bolt.right()\n    bolt.forward()\n    bolt.left()\n")}],
 play:[
  {id:'P2-p1',map:["G...*","####.","####.","####.","B...*"],dir:'right',best:8,sol:B("for i in range(4):\n    bolt.forward()\nbolt.left()\nfor i in range(4):\n    bolt.forward()\nbolt.left()\nfor i in range(4):\n    bolt.forward()\n")},
  {id:'P2-p2',map:["###.B","###*.","##..#","#.*##","G.###"],dir:'down',best:5,sol:B("for i in range(4):\n    bolt.forward()\n    bolt.right()\n    bolt.forward()\n    bolt.left()\n")},
  {id:'P2-p3',map:["G####",".####",".####","*...B"],dir:'left',best:5,sol:B("for i in range(4):\n    bolt.forward()\nbolt.right()\nfor i in range(3):\n    bolt.forward()\n")}]},

{n:3,name:'if rock ahead',sub:'Look before you step',skill:'code.python.3',icon:'❓',kind:'bolt',need:'if',
 opts:{counts:[2,3,4,5,6,7,8,9,10],ifs:['if']},
 learn:[
  {id:'if',title:'if bolt.rock_ahead():',map:['#####','#G..#','###.#','B...#'],dir:'right',demo:B('for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.left()\n'),
   text:'bolt.rock_ahead() makes Bolt look at the square in front of it. It answers True (yes, a rock) or False. if …: runs the lines pushed in under it only when the answer is True. So on each lap Bolt steps, looks, and turns only at a rock. Only rocks count, not the edge of the board.',
   say:'bolt dot rock ahead makes Bolt look at the square in front of it. It answers True, yes a rock, or False. if runs the lines pushed in under it only when the answer is True. So on each lap Bolt steps, looks, and turns only at a rock. Only rocks count, not the edge of the board.'},
  {id:'deeper',title:'In, and in again',map:['#####','#..G#','#.###','#...B'],dir:'left',
   compare:[B('for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n    bolt.right()\n'),B('for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.right()\n')],right:1,
   text:'An if inside a for loop is pushed in once, and the lines inside the if are pushed in again: 8 spaces. One of these programs forgot. Watch both, and read what Python says.',
   say:'An if inside a for loop is pushed in once, and the lines inside the if are pushed in again. 8 spaces. One of these programs forgot. Watch both, and read what Python says.'},
  {id:'try',title:'Your turn',map:['#G##B','#.##.','#....','#####'],dir:'down',try:true,best:4,sol:B('for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.right()\n'),
   text:'You may have solved boards like this in 🧩 Block Builder. Now type it: a for loop, then bolt.forward(), then an if that turns at a rock.',
   say:'You may have solved boards like this in Block Builder. Now type it. A for loop, then bolt dot forward, then an if that turns at a rock.'}],
 practice:[
  {id:'P3-1',map:["#####","#G..#","###.#","B...#"],dir:'right',best:4,sol:B("for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.left()\n")},
  {id:'P3-2',map:["#####","#..G#","#.###","#...B"],dir:'left',best:4,sol:B("for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.right()\n")},
  {id:'P3-3',map:["#G##B","#.##.","#....","#####"],dir:'down',best:4,start:B("for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead:\n        bolt.right()\n"),sol:B("for i in range(7):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.right()\n")},
  {id:'P3-4',map:["#####","#...#","#G#.#","###.#","B...#"],dir:'right',best:4,sol:B("for i in range(9):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.left()\n")},
  {id:'P3-5',map:["B...#","###.#","#G#.#","#...#","#####"],dir:'right',best:4,sol:B("for i in range(9):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.right()\n")}],
 play:[
  {id:'P3-p1',map:["######","#.*..#","#.##.#","#.G#*#","####.#","B....#"],dir:'right',best:5,sol:B("for i in range(10):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.left()\n        bolt.forward()\n")},
  {id:'P3-p2',map:["######","#...*#","#.##.#","#.#G.#","#.####","#*...B"],dir:'left',best:5,sol:B("for i in range(10):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.right()\n        bolt.forward()\n")},
  {id:'P3-p3',map:["######","#..*.#","#.##.#","#.G#.#","#*.#.#","####B#"],dir:'up',best:6,sol:B("for i in range(2):\n    bolt.forward()\nfor i in range(10):\n    bolt.forward()\n    if bolt.rock_ahead():\n        bolt.left()\n")}]},

{n:4,name:'Turtle drawing',sub:'Draw shapes with a pen and loops',skill:'code.python.4',icon:'🐢',kind:'turtle',need:'for',
 opts:{moves:[1,2,3,4,5,6],angles:[60,90,120,144],counts:[2,3,4,5,6],nest:2,pen:true},
 learn:[
  {id:'pen',title:'import turtle',at:[3,8,90],draw:'move 6',demo:T('turtle.forward(6)\n'),
   text:'In real Python, “turtle” is a robot with a pen that draws on the screen. Here, Bolt is the turtle! import turtle, then turtle.forward(6) walks 6 dots and draws a line. turtle.right(90) and turtle.left(90) turn by an angle in degrees.',
   say:'In real Python, turtle is a robot with a pen that draws on the screen. Here, Bolt is the turtle! import turtle, then turtle dot forward 6 walks 6 dots and draws a line. turtle dot right 90 and turtle dot left 90 turn by an angle in degrees.'},
  {id:'square',title:'A square in 3 lines',at:[4,8,0],draw:'repeat 4\nmove 4\nright 90\nend',
   compare:[T('for i in range(4):\n    turtle.forward(4)\n    turtle.right(90)\n'),T('for i in range(4):\n    turtle.forward(4)\nturtle.right(90)\n')],right:0,
   text:'A square is “forward, turn 90” 4 times, so a for loop draws it in 3 lines. Which program pushes in both lines so they repeat?',
   say:'A square is forward, turn 90, 4 times, so a for loop draws it in 3 lines. Which program pushes in both lines so they repeat?'},
  {id:'try',title:'Your turn',at:[3,9,0],draw:'repeat 3\nmove 4\nright 120\nend',try:true,best:3,sol:T('for i in range(3):\n    turtle.forward(4)\n    turtle.right(120)\n'),
   text:'Draw the triangle. A triangle has 3 corners, and Bolt turns all the way round once (360 degrees), so each turn is 360 ÷ 3 = 120.',
   say:'Draw the triangle. A triangle has 3 corners, and Bolt turns all the way round once, 360 degrees, so each turn is 360 divided by 3, which is 120.'}],
 practice:[
  {id:'T4-1',at:[3,9,0],draw:'move 5\nright 90\nmove 4',need:null,best:3,sol:T("turtle.forward(5)\nturtle.right(90)\nturtle.forward(4)\n")},
  {id:'T4-2',at:[4,8,90],draw:'repeat 4\nmove 3\nright 90\nend',best:3,start:T("for i in range(4):\n    turtle.forward(3)\nturtle.right(90)\n"),sol:T("for i in range(4):\n    turtle.forward(3)\n    turtle.right(90)\n")},
  {id:'T4-3',at:[3,9,90],draw:'repeat 3\nmove 5\nleft 120\nend',best:3,sol:T("for i in range(3):\n    turtle.forward(5)\n    turtle.left(120)\n")},
  {id:'T4-4',at:[5,9,90],draw:'repeat 6\nmove 2\nleft 60\nend',best:3,sol:T("for i in range(6):\n    turtle.forward(2)\n    turtle.left(60)\n")},
  {id:'T4-5',at:[2,10,0],draw:'repeat 4\nmove 2\nright 90\nmove 2\nleft 90\nend',best:5,sol:T("for i in range(4):\n    turtle.forward(2)\n    turtle.right(90)\n    turtle.forward(2)\n    turtle.left(90)\n")}],
 play:[
  {id:'T4-p1',at:[6,6,0],draw:'repeat 6\nrepeat 4\nmove 3\nright 90\nend\nright 60\nend',alt:'A flower made of 6 squares',best:5,sol:T("for i in range(6):\n    for j in range(4):\n        turtle.forward(3)\n        turtle.right(90)\n    turtle.right(60)\n")},
  {id:'T4-p2',at:[3,3,90],draw:'repeat 4\nrepeat 3\nmove 1\npenup\nmove 1\npendown\nend\nright 90\nend',alt:'A square drawn with dashes',best:7,sol:T("for i in range(4):\n    for j in range(3):\n        turtle.forward(1)\n        turtle.penup()\n        turtle.forward(1)\n        turtle.pendown()\n    turtle.right(90)\n")},
  {id:'T4-p3',at:[3,5,90],draw:'repeat 5\nmove 6\nright 144\nend',alt:'A star with 5 points',best:3,sol:T("for i in range(5):\n    turtle.forward(6)\n    turtle.right(144)\n")}]},

{n:5,name:'Variables',sub:'Names for numbers that change',skill:'code.python.5',icon:'📦',kind:'turtle',need:'var',
 opts:{moves:[1,2,3,4,5,6,7,8,9,10,11],angles:[60,90,120],counts:[2,3,4,5,6],nest:1,pen:false},
 learn:[
  {id:'box',title:'A name for a number',at:[3,8,0],draw:'move 5\nright 90\nmove 5',demo:T('size = 5\nturtle.forward(size)\nturtle.right(90)\nturtle.forward(size)\n'),
   text:'size = 5 makes a variable: a box called size with 5 in it. After that, Python reads size as 5. Change 5 to 3 in one place, and both lines change. (= here means “put in”, not “is equal to”.)',
   say:'size equals 5 makes a variable. A box called size with 5 in it. After that, Python reads size as 5. Change 5 to 3 in one place, and both lines change. Equals here means put in, not is equal to.'},
  {id:'grow',title:'A number that grows',at:[6,6,0],draw:'move 1\nright 90\nmove 2\nright 90\nmove 3\nright 90\nmove 4\nright 90\nmove 5\nright 90',
   demo:T('size = 1\nfor i in range(5):\n    turtle.forward(size)\n    turtle.right(90)\n    size = size + 1\nprint(size)\n'),
   text:'size = size + 1 means “take what is in size, add 1, put it back”. So each lap draws a longer line, and the lines make a spiral. A loop on its own can’t do that! print(size) shows what is in the box at the end. Why is it 6?',
   say:'size equals size plus 1 means take what is in size, add 1, and put it back. So each lap draws a longer line, and the lines make a spiral. A loop on its own can’t do that! print size shows what is in the box at the end. Why is it 6?'},
  {id:'try',title:'Your turn',at:[6,6,0],draw:'move 2\nright 90\nmove 3\nright 90\nmove 4\nright 90\nmove 5\nright 90',try:true,start:T('size = 2\n'),best:5,sol:T('size = 2\nfor i in range(4):\n    turtle.forward(size)\n    turtle.right(90)\n    size = size + 1\n'),
   text:'Make this spiral. It starts at 2 and grows by 1 each time, 4 times. The first line is there for you.',
   say:'Make this spiral. It starts at 2 and grows by 1 each time, 4 times. The first line is there for you.'}],
 practice:[
  {id:'T5-1',at:[4,8,0],draw:'repeat 4\nmove 4\nright 90\nend',best:4,start:T("size = 2\nfor i in range(4):\n    turtle.forward(size)\n    turtle.right(90)\n"),sol:T("size = 4\nfor i in range(4):\n    turtle.forward(size)\n    turtle.right(90)\n")},
  {id:'T5-2',at:[6,6,0],draw:'move 1\nright 90\nmove 2\nright 90\nmove 3\nright 90\nmove 4\nright 90\nmove 5\nright 90\nmove 6\nright 90',best:5,sol:T("size = 1\nfor i in range(6):\n    turtle.forward(size)\n    turtle.right(90)\n    size = size + 1\n")},
  {id:'T5-3',at:[6,7,0],draw:'move 2\nright 90\nmove 4\nright 90\nmove 6\nright 90\nmove 8\nright 90\nmove 10\nright 90',best:5,sol:T("size = 2\nfor i in range(5):\n    turtle.forward(size)\n    turtle.right(90)\n    size = size + 2\n")},
  {id:'T5-4',at:[5,6,90],draw:'move 1\nright 120\nmove 2\nright 120\nmove 3\nright 120\nmove 4\nright 120\nmove 5\nright 120\nmove 6\nright 120\nmove 7\nright 120',best:5,sol:T("size = 1\nfor i in range(7):\n    turtle.forward(size)\n    turtle.right(120)\n    size = size + 1\n")},
  {id:'T5-5',at:[2,2,90],draw:'move 7\nright 90\nmove 6\nright 90\nmove 5\nright 90\nmove 4\nright 90\nmove 3\nright 90\nmove 2\nright 90\nmove 1\nright 90',best:5,sol:T("size = 7\nfor i in range(7):\n    turtle.forward(size)\n    turtle.right(90)\n    size = size - 1\n")}],
 play:[
  {id:'T5-p1',at:[5,6,0],draw:'move 1\nright 90\nmove 2\nright 90\nmove 3\nright 90\nmove 4\nright 90\nmove 5\nright 90\nmove 6\nright 90\nmove 7\nright 90\nmove 8\nright 90\nmove 9\nright 90\nmove 10\nright 90\nmove 11\nright 90',alt:'A big square spiral',best:5,sol:T("size = 1\nfor i in range(11):\n    turtle.forward(size)\n    turtle.right(90)\n    size = size + 1\n")},
  {id:'T5-p2',at:[6,6,90],draw:'move 1\nleft 60\nmove 2\nleft 60\nmove 3\nleft 60\nmove 4\nleft 60\nmove 5\nleft 60\nmove 6\nleft 60',alt:'A spiral with 6 sides',best:5,sol:T("size = 1\nfor i in range(6):\n    turtle.forward(size)\n    turtle.left(60)\n    size = size + 1\n")},
  {id:'T5-p3',at:[1,11,0],draw:'move 1\nright 90\nmove 1\nleft 90\nmove 2\nright 90\nmove 2\nleft 90\nmove 3\nright 90\nmove 3\nleft 90\nmove 4\nright 90\nmove 4\nleft 90',alt:'Stairs that grow',best:7,sol:T("size = 1\nfor i in range(4):\n    turtle.forward(size)\n    turtle.right(90)\n    turtle.forward(size)\n    turtle.left(90)\n    size = size + 1\n")}]},

{n:6,name:'Functions',sub:'Make your own command with def',skill:'code.python.6',icon:'🧱',kind:'turtle',need:'def',
 opts:{moves:[1,2,3,4,5,6],angles:[45,60,72,90,120,144],counts:[2,3,4,5,6,8],nest:1,pen:false},
 learn:[
  {id:'def',title:'def makes a command',at:[3,9,0],draw:'repeat 4\nmove 2\nright 90\nend\nrepeat 4\nmove 4\nright 90\nend',
   demo:T('def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\nsquare(2)\nsquare(4)\n'),
   text:'def square(size): teaches Python a new command called square. The lines pushed in under it are what square does. size is its input (a parameter): square(2) runs those lines with size = 2, and square(4) with size = 4. It’s Turtle Art’s “make a block”, in Python.',
   say:'def square size teaches Python a new command called square. The lines pushed in under it are what square does. size is its input, called a parameter. square 2 runs those lines with size as 2, and square 4 with size as 4. It is Turtle Art’s make a block, in Python.'},
  {id:'call',title:'Teach it, then use it',at:[3,9,0],draw:'repeat 4\nmove 3\nright 90\nend',
   compare:[T('def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\n'),T('def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\nsquare(3)\n')],right:1,
   text:'A def only teaches Python the command. Nothing is drawn until you use it (we say “call” it) on a line that isn’t pushed in. Watch both.',
   say:'A def only teaches Python the command. Nothing is drawn until you use it, we say call it, on a line that isn’t pushed in. Watch both.'},
  {id:'try',title:'Your turn',at:[3,9,0],draw:'repeat 4\nmove 3\nright 90\nend\nrepeat 4\nmove 5\nright 90\nend',try:true,best:6,sol:T('def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\nsquare(3)\nsquare(5)\n'),
   start:T('def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\n'),
   text:'The square function is ready. Call it twice to draw both squares: one of size 3 and one of size 5.',
   say:'The square function is ready. Call it twice to draw both squares. One of size 3 and one of size 5.'}],
 practice:[
  {id:'T6-1',at:[3,9,0],draw:'repeat 4\nmove 2\nright 90\nend\nrepeat 4\nmove 3\nright 90\nend\nrepeat 4\nmove 4\nright 90\nend',best:7,
   start:T('def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\n'),sol:T("def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\nsquare(2)\nsquare(3)\nsquare(4)\n")},
  {id:'T6-2',at:[2,10,90],draw:'repeat 3\nmove 2\nleft 120\nend\nrepeat 3\nmove 4\nleft 120\nend\nrepeat 3\nmove 6\nleft 120\nend',best:7,sol:T("def triangle(size):\n    for i in range(3):\n        turtle.forward(size)\n        turtle.left(120)\ntriangle(2)\ntriangle(4)\ntriangle(6)\n")},
  {id:'T6-3',at:[5,8,90],draw:'repeat 6\nmove 1\nleft 60\nend\nrepeat 6\nmove 2\nleft 60\nend\nrepeat 6\nmove 3\nleft 60\nend',best:7,sol:T("def hexagon(size):\n    for i in range(6):\n        turtle.forward(size)\n        turtle.left(60)\nhexagon(1)\nhexagon(2)\nhexagon(3)\n")},
  {id:'T6-4',at:[4,9,90],draw:'repeat 3\nmove 3\nleft 120\nend\nrepeat 4\nmove 3\nleft 90\nend\nrepeat 6\nmove 2\nleft 60\nend',best:7,
   start:T('def shape(sides, size):\n    for i in range(sides):\n        turtle.forward(size)\n        turtle.left(360 / sides)\nshape(3, 3)\n'),sol:T("def shape(sides, size):\n    for i in range(sides):\n        turtle.forward(size)\n        turtle.left(360 / sides)\nshape(3, 3)\nshape(4, 3)\nshape(6, 2)\n")},
  {id:'T6-5',at:[4,10,90],draw:'repeat 5\nmove 2\nleft 72\nend\nrepeat 6\nmove 2\nleft 60\nend\nrepeat 8\nmove 1\nleft 45\nend',best:7,sol:T("def shape(sides, size):\n    for i in range(sides):\n        turtle.forward(size)\n        turtle.left(360 / sides)\nshape(5, 2)\nshape(6, 2)\nshape(8, 1)\n")}],
 play:[
  {id:'T6-p1',at:[2,10,0],draw:'repeat 4\nmove 1\nright 90\nend\nrepeat 4\nmove 2\nright 90\nend\nrepeat 4\nmove 3\nright 90\nend\nrepeat 4\nmove 4\nright 90\nend\nrepeat 4\nmove 5\nright 90\nend',alt:'Five squares in a corner',best:9,sol:T("def square(size):\n    for i in range(4):\n        turtle.forward(size)\n        turtle.right(90)\nsquare(1)\nsquare(2)\nsquare(3)\nsquare(4)\nsquare(5)\n")},
  {id:'T6-p2',at:[4,9,90],draw:'repeat 3\nmove 2\nleft 120\nend\nrepeat 4\nmove 2\nleft 90\nend\nrepeat 5\nmove 2\nleft 72\nend\nrepeat 6\nmove 2\nleft 60\nend',alt:'A triangle, square, pentagon and hexagon',best:8,sol:T("def shape(sides, size):\n    for i in range(sides):\n        turtle.forward(size)\n        turtle.left(360 / sides)\nshape(3, 2)\nshape(4, 2)\nshape(5, 2)\nshape(6, 2)\n")},
  {id:'T6-p3',at:[2,7,90],draw:'repeat 5\nmove 2\nright 144\nend\nrepeat 5\nmove 4\nright 144\nend\nrepeat 5\nmove 6\nright 144\nend',alt:'Three stars of different sizes',best:7,sol:T("def star(size):\n    for i in range(5):\n        turtle.forward(size)\n        turtle.right(144)\nstar(2)\nstar(4)\nstar(6)\n")}]}];

/* The command buttons under the code box, per kind. ¦ marks the part that is selected after inserting, so typing replaces it. */
const CHIPS={
  bolt:[['bolt.forward()','bolt.forward()'],['bolt.left()','bolt.left()'],['bolt.right()','bolt.right()'],['for i in range(3):','for i in range(¦3):\n    '],['if bolt.rock_ahead():','if bolt.rock_ahead():\n    ']],
  turtle:[['turtle.forward(3)','turtle.forward(¦3)'],['turtle.right(90)','turtle.right(¦90)'],['turtle.left(90)','turtle.left(¦90)'],['turtle.penup()','turtle.penup()'],['turtle.pendown()','turtle.pendown()'],['for i in range(4):','for i in range(¦4):\n    '],
    ['size = 3','¦size = 3'],['size = size + 1','size = size + ¦1'],['print(size)','print(¦size)'],['def square(size):','def ¦square(size):\n    ']]};
/* Which buttons each level shows (a level gets every button of the levels before it, of the same kind). */
const SHOW={1:3,2:4,3:5,4:6,5:9,6:10};
/* Bolt faces a way and turns on the spot here (as in Block Builder), so every Bolt board gets those moves. */
for(const L of LEVELS)if(L.kind==='bolt')for(const p of [...L.learn,...L.practice,...L.play])p.tiles=['fwd','turnL','turnR'];
const PythonLevels=LEVELS;PythonLevels.CHIPS=CHIPS;PythonLevels.SHOW=SHOW;
root.PythonLevels=PythonLevels;if(typeof module!=='undefined'&&module.exports)module.exports=PythonLevels;
})(typeof window!=='undefined'?window:globalThis);
