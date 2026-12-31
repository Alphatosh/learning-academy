/* The films, for the Video Library and for the lessons they belong to (shared/film.js). To add a film: put film.mp4 and
   poster.jpg in videos/<id>/, run node videos/make/files.js publish (they are kept apart from the code), and add an entry here.
   pauseAt: where the film stops for a guess; resumeAt: where it carries on after one.
   guess: no answer is marked, because the film shows it. part: [from, to], the seconds that show the idea, for a child who is stuck
   in the lesson. after: a question with one right answer and a reason for each choice. */
window.VIDEOS=[
{id:'sandwich',title:'The Sandwich Problem',world:'Math Arcade',icon:'🥪',grades:'Grades 2 to 5',length:'1 minute 18 seconds',
 blurb:'Hoppy cuts his half in two and says he has more. Does he?',idea:'Equal fractions: 1⁄2 = 2⁄4 = 4⁄8',remember:'More pieces isn’t more sandwich.',
 pauseAt:21.6,resumeAt:25,part:[25,46.3],
 guess:{q:'Does Hoppy have more sandwich?',choices:['More','The same']},
 after:{q:'Hoppy cuts his half into 3 equal pieces. How much of the whole sandwich does he have?',ans:'3⁄6',
  choices:[
   ['3⁄6','Yes! Pieces that size cut the whole sandwich into 6, and he has 3 of them. 3⁄6 is still one half.'],
   ['1⁄3','He has 3 pieces, not 1. How many pieces that size would make the whole sandwich?'],
   ['3⁄3','3⁄3 would be the whole sandwich, but Hoppy only has half. Count the pieces Wick’s half would make too.'],
   ['3⁄4','That’s more than half, and no sandwich was added! How many pieces that size would make the whole sandwich?']]},
 lesson:{href:'../math-arcade/lab/index.html#bars-equal',label:'Now try it: Equal fractions'},
 talk:'Ask tomorrow: “If I cut your toast into more pieces, do you get more toast?” Then ask how they know.'},
{id:'cookies',title:'The Cookie Trade',world:'Math Arcade',icon:'🍪',grades:'Grades 1 to 3',length:'1 minute 29 seconds',
 blurb:'Wick offers one pack for ten of Hoppy’s cookies. Is it a bad trade?',idea:'Trading 10 ones for 1 ten doesn’t change how many there are. 13 is one ten and three ones.',remember:'Ten ones make one ten.',
 pauseAt:24.3,resumeAt:27.6,part:[43.9,62.9],
 guess:{q:'If Hoppy trades 10 cookies for 1 pack, he will have…',choices:['Fewer cookies','The same']},
 after:{q:'Hoppy has 2 packs and 14 loose cookies. He trades 10 loose ones for a pack. What does he have now?',ans:'3 packs, 4 loose',
  choices:[
   ['2 packs, 4 loose','He gave Wick 10 loose cookies. What did Wick give him back?'],
   ['3 packs, 4 loose','Yes! One more pack, and 10 fewer loose ones. It was 34 cookies before, and it’s still 34.'],
   ['3 packs, 14 loose','He did get a new pack, but he paid for it. How many loose ones did he give away?'],
   ['4 packs, 3 loose','Those numbers are swapped around. He had 2 packs and got 1 more. How many packs is that?']]},
 lesson:{href:'../math-arcade/lab/index.html#trade-tens',label:'Now try it: Trade 10 ones for a ten'},
 talk:'Put 13 small things on the table, like coins or pasta. Ask your child to swap ten of them for one cup of ten, then ask how many there are now. Tomorrow, write 13 and ask what the 1 means.'},
{id:'cake',title:'The Cake Problem',world:'Math Arcade',icon:'🍰',grades:'Grades 2 to 4',length:'1 minute 24 seconds',
 blurb:'Hoppy picks a piece from the cake cut into four, because four is more. Is his piece bigger?',idea:'Comparing fractions with the same top number: 1⁄3 is bigger than 1⁄4, because more parts of the same whole are smaller parts',remember:'More pieces, smaller pieces.',
 pauseAt:28.8,resumeAt:32.2,part:[32.2,38.9],
 guess:{q:'Whose piece is bigger?',choices:['Wick’s','Hoppy’s','The same']},
 after:{q:'Two cakes the same size. Which is more cake: 2⁄3 or 2⁄4?',ans:'2⁄3',
  choices:[
   ['2⁄3','Yes! Both are 2 pieces, but thirds are bigger pieces than quarters. So 2⁄3 is more cake.'],
   ['2⁄4','4 is the bigger number, but it means the cake is cut into more pieces, so each quarter is smaller. Which pieces are bigger?'],
   ['The same','Both have 2 pieces, but the pieces aren’t the same size. Line them up: which one reaches further?']]},
 lesson:{href:'../math-arcade/lab/index.html#bars-compare',label:'Now try it: Which is bigger? Line them up'},
 talk:'Ask at the next snack: “Would you rather have one piece of a muffin cut into 3 equal pieces, or one piece of a muffin the same size cut into 4?” Then ask how they know.'}
];
if(typeof module!=='undefined')module.exports=window.VIDEOS;
