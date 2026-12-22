/* The video library. To add a film: put film.mp4 and poster.jpg in videos/<id>/ and add an entry here.
   pauseAt: where the film stops for a guess; resumeAt: where it carries on after one.
   guess: no answer is marked, because the film shows it. after: a question with one right answer and a reason for each choice. */
window.VIDEOS=[
{id:'sandwich',title:'The Sandwich Problem',world:'Math Arcade',icon:'🥪',ages:'7–11',length:'1 minute 13 seconds',
 blurb:'Hoppy cuts his half in two and says he has more. Does he?',idea:'Equal fractions: 1⁄2 = 2⁄4 = 4⁄8',remember:'More pieces isn’t more sandwich.',
 pauseAt:18.7,resumeAt:22,
 guess:{q:'Does Hoppy have more sandwich?',choices:['More','The same']},
 after:{q:'Hoppy cuts his half into 3 equal pieces. How much of the whole sandwich does he have?',ans:'3⁄6',
  choices:[
   ['3⁄6','Yes! Pieces that size cut the whole sandwich into 6, and he has 3 of them. 3⁄6 is still one half.'],
   ['1⁄3','He has 3 pieces, not 1. How many pieces that size would make the whole sandwich?'],
   ['3⁄3','3⁄3 would be the whole sandwich, but Hoppy only has half. Count the pieces Pip’s half would make too.'],
   ['3⁄4','That’s more than half, and no sandwich was added! How many pieces that size would make the whole sandwich?']]},
 lesson:{href:'../math-arcade/lab/index.html#bars-equal',label:'Now try it: Equal fractions'},
 talk:'Ask tomorrow: “If I cut your toast into more pieces, do you get more toast?” Then ask how they know.'},
{id:'cookies',title:'The Cookie Trade',world:'Math Arcade',icon:'🍪',ages:'6–9',length:'1 minute 22 seconds',
 blurb:'Pip offers one pack for ten of Hoppy’s cookies. Is it a bad trade?',idea:'Trading 10 ones for 1 ten doesn’t change how many there are. 13 is one ten and three ones.',remember:'Ten ones make one ten.',
 pauseAt:21.4,resumeAt:24.8,
 guess:{q:'If Hoppy trades 10 cookies for 1 pack, he will have…',choices:['Fewer cookies','The same']},
 after:{q:'Hoppy has 2 packs and 14 loose cookies. He trades 10 loose ones for a pack. What does he have now?',ans:'3 packs, 4 loose',
  choices:[
   ['2 packs, 4 loose','He gave Pip 10 loose cookies. What did Pip give him back?'],
   ['3 packs, 4 loose','Yes! One more pack, and 10 fewer loose ones. It was 34 cookies before, and it’s still 34.'],
   ['3 packs, 14 loose','He did get a new pack, but he paid for it. How many loose ones did he give away?'],
   ['4 packs, 3 loose','Those numbers are swapped around. He had 2 packs and got 1 more. How many packs is that?']]},
 lesson:{href:'../math-arcade/lab/index.html#trade-tens',label:'Now try it: Trade 10 ones for a ten'},
 talk:'Put 13 small things on the table, like coins or pasta. Ask your child to swap ten of them for one cup of ten, then ask how many there are now. Tomorrow, write 13 and ask what the 1 means.'}
];
