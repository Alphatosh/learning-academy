/* The video library. To add a film: put film.mp4 and poster.jpg in videos/<id>/ and add an entry here.
   pauseAt: where the film stops for a guess; resumeAt: where it carries on after one.
   guess: no answer is marked, because the film shows it. after: a question with one right answer and a reason for each choice. */
window.VIDEOS=[
{id:'sandwich',title:'The Sandwich Problem',world:'Math Arcade',icon:'🥪',ages:'7–11',length:'58 seconds',
 blurb:'Hoppy cuts his half in two and says he has more. Does he?',idea:'Equal fractions: 1⁄2 = 2⁄4 = 4⁄8',remember:'More pieces isn’t more sandwich.',
 pauseAt:15.3,resumeAt:18.8,
 guess:{q:'Does Hoppy have more sandwich?',choices:['More','The same']},
 after:{q:'Hoppy cuts his half into 3 equal pieces. How much of the whole sandwich does he have?',ans:'3⁄6',
  choices:[
   ['3⁄6','Yes! Pieces that size cut the whole sandwich into 6, and he has 3 of them. 3⁄6 is still one half.'],
   ['1⁄3','He has 3 pieces, not 1. How many pieces that size would make the whole sandwich?'],
   ['3⁄3','3⁄3 would be the whole sandwich, but Hoppy only has half. Count the pieces Pip’s half would make too.'],
   ['3⁄4','That’s more than half, and no sandwich was added! How many pieces that size would make the whole sandwich?']]},
 lesson:{href:'../math-arcade/lab/index.html#bars-equal',label:'Now try it: Equal fractions'},
 talk:'Ask tomorrow: “If I cut your toast into more pieces, do you get more toast?” Then ask how they know.'}
];
