# The Cake Problem: storyboard

**Film 3 of the Video Library** (after *The Sandwich Problem* and *The Cookie Trade*). Comparing fractions with the same top number: 1⁄3 is bigger than 1⁄4.
About 75 seconds. Two speakers, Pip the owl and Hoppy the frog, on the shared stage (`../shared/stage.js`): the same paper cut-outs, captions, signs, board and voices as the other films, and the same picnic set as *The Sandwich Problem*.

## Why this topic

- It is the next idea after equal fractions. *The Sandwich Problem* shows that more pieces can be the **same** amount; this film shows that more pieces of the same whole are **smaller** pieces. The two lines work as a pair: "More pieces isn't more sandwich" and "More pieces, smaller pieces."
- It is the mistake children really make: they see 4 > 3 and decide that 1⁄4 > 1⁄3. Hoppy says exactly that, so the film starts with someone being wrong.
- The lesson already exists and teaches it the same way: **Which is bigger? Line them up** (`math-arcade/lab/index.html#bars-compare`, lesson id `bars-compare` in `math-arcade/lab/lessons-bars.js`, ages 7–10). It opens by lining up bars to compare 1⁄2 and 1⁄4, states "When the top numbers are the same, look at the bottom", and ends with a same-top-number check, which is the film's end question.
- Long cakes fit the Lab's own story (the Fraction Bars Lab's chapter is Bix the badger's "Long Cake", and its `bars-compare` beat is "Two friends argued about who had more cake. Lining the pieces up showed the answer."), and a long cake lines up like a fraction bar.

## How it keeps the rules in `../README.md` ("What makes a film ours")

1. Starts with someone wanting something and being wrong: Hoppy wants the bigger piece and picks from the cake cut into four, "because four is more".
2. Stops for a guess before the answer (about 22.7 s to 27.5 s): "Whose piece is bigger?"
3. Real thing first: the two pieces are lined up and their ends marked before any fraction is written. The numbers (1⁄3, 1⁄4, 1⁄8) come only after.
4. One line worth repeating: **"More pieces, smaller pieces."** (Hoppy says it, shown on two big cards.)
5. Ends on a new question (two thirds or two quarters?) and sends the child to `bars-compare`.
6. Only Academy characters as paper cut-outs (Pip and Hoppy, from the shared stage).

And the checks learned from the first film: one idea per line (Pip's naming line and "A third is bigger." are two lines, with a pause between, as in the refined *Sandwich*), the camera moves in close for Hoppy's feelings and Pip's bites and back out to compare, the lined-up pieces sit on the wooden board, and the end question shows both whole cakes.

## Beats

Times are from the **planned** timeline (`python3 film.py`, each line's length guessed from its phonemes, fitted to the voiced *Cookie Trade* and *Sandwich*). They move a little once the real voices are made; the pictures follow the voice automatically, because every event in `film.py` is tied to a line.

| Time (s) | On screen | Who says what | Sound |
|---|---|---|---|
| 0.0–2.0 | Red title sign "The Cake Problem". Pip (left) and Hoppy (right) behind a picnic table. Two identical long cakes (pink icing, sprinkles, cream and jam layers) lie one above the other on the table. | | Plucked strings start |
| 2.0–6.9 | The knife chops the top cake into 3 equal pieces (at 4.4 and 4.8), then the bottom cake into 4 (6.1, 6.4, 6.7). Small gaps open at each cut. Pip looks down at the cakes. | **Pip:** Two cakes, the same size. This one's cut in three, this one in four. | 5 chops |
| 7.7–9.3 | Hoppy bounces, arms up. | **Hoppy:** Ooh! Can I have a piece? | |
| 9.9–12.0 | Hoppy eyes the cakes, frowning in thought. | **Pip:** One piece. You pick the cake. | |
| 12.6–15.7 | The camera moves in on Hoppy. He points and jumps. At 13.1 the last quarter of the bottom cake slides out toward him. Pip raises a brow. | **Hoppy:** That one! Four is more than three, so I get more! | Slide |
| 16.6–19.0 | Back out. At 17.4 the first third of the top cake slides out toward Pip. Hoppy grins. The two pieces now sit apart, on different rows, so you can't compare them by eye. | **Pip:** Then I'll take one from the three. | Slide |
| 19.5–22.6 | Pip turns to the viewer. | **Pip:** Whose piece is bigger? What do you think? | |
| **22.7–27.5** | **The guess.** A paper sign "Whose piece is bigger?" pops up with three yellow cards: **Pip's**, **Hoppy's**, **The same** (none of them over a face). Hoppy glances back and forth. The library pauses the film here (`pauseAt` 24.1) and shows the same question. | (silence) | Pop, music stops, a soft wood tick each second |
| 27.8–29.4 | The sign goes. A wooden board comes down on the table. Pip and Hoppy step to the sides and shrink a little; the rest of both cakes slides away off the table; the two pieces move up onto the board in two rows with their left ends together (Pip's third on top, Hoppy's quarter below). | **Pip:** Let's line them up. | Slide |
| 30.9–33.6 | A red string drops down at the left ends (31.6): both start in the same place. A purple dashed line marks where Pip's piece ends (32.1), then a green one where Hoppy's ends (32.7). Pip's line is clearly further right. | **Pip:** Look where they end. Mine goes further! | Pops |
| 34.6–36.5 | The camera moves in on Hoppy: he scowls, arms out. | **Hoppy:** But four is more than three! | |
| 37.1–41.6 | Back out. Dotted outlines fill in the rest of a whole cake behind each piece, counted with pops and numbers: 1, 2, 3, 4 under Hoppy's row (from 38.1), then 1, 2, 3 above Pip's (from 40.2). Both whole cakes end at the same place: same cake, different numbers of pieces. | **Pip:** It takes four of yours to make a whole cake. Only three of mine. | 4 pops, then 3 |
| 42.6–46.4 | Now the numbers: tag **1⁄3** on Pip's piece and at the top (43.8), tag **1⁄4** on Hoppy's and at the top (45.8). The counting numbers fade. | **Pip:** So mine is one third, and yours is one quarter. | 2 pops |
| 47.0–48.4 | The words "bigger than" pop up between the two tags (47.2): **1⁄3 bigger than 1⁄4**. | **Pip:** A third is bigger. | Pop |
| 49.8–52.3 | Hoppy, arms up, cross. A third identical cake slides in from the right into a third row (50.3). The dotted outlines fade. | **Hoppy:** Fine! Then cut one into eight for me! | Slide |
| 52.4–53.6 | Rat-a-tat: the knife chops it into 8 equal pieces, one after another. Hoppy bounces with each chop. | | 7 quick chops |
| 54.1–56.0 | All but the first eighth slide away (54.3). Its green dashed end line and a **1⁄8** tag appear (54.7); the comparison along the top slides over and grows: **1⁄3 bigger than 1⁄4 bigger than 1⁄8**. The red string stretches down to the new row. | **Pip:** One eighth. Even smaller! | Slide, pop |
| 56.6–58.1 | Hoppy, disappointed, looks down at the tiny piece. | **Hoppy:** That's just a nibble! | |
| 58.3–60.0 | Hoppy gulps the eighth in one go (it flies to his mouth and shrinks). The camera moves in on Pip, who lifts the third and eats it in three bites (from 58.8). Dashed lines and Pip's tag go. | | 1 gulp, 3 munches |
| 60.1–61.9 | Pip, eyes closed, happy. Hoppy watches, a bit glum. | **Pip:** Yum. Mine was lovely. | |
| 62.8–64.9 | Back out. **The line to remember**, on two big paper signs: "More pieces," (white) and "smaller pieces." (yellow). Hoppy, sheepish. No caption strip for this line, as in the other films. | **Hoppy:** More pieces, smaller pieces. | |
| 66.0–70.9 | Hoppy's quarter slides away. A sign drops in: **Your turn!** / "Two cakes the same size. Which is more cake?". Two fresh cakes slide up onto the board, one above the other. At 70.3 red dashed lines show one cut into 3, the other into 4; all but the first two pieces of each go pale, and tags **2⁄3** and **2⁄4** pop up beside them. Pip faces the viewer; Hoppy smiles. | **Pip:** Your turn! Which is more cake: two thirds, or two quarters? | Slide, pops |
| 70.9–74.9 | Hold on the question. | | Closing chord |

## The guess (paused at about 24.1 s)

**Whose piece is bigger?** Pip's / Hoppy's / The same. No answer is marked: the film shows it. (Pip's is bigger: a third of a cake is more than a quarter of the same cake.)

## The after-question (when the film ends)

**Which is more cake: 2⁄3 or 2⁄4?** (both cakes the same size). One right answer: **2⁄3**.

| Choice | Reason shown |
|---|---|
| **2⁄3** (right) | Yes! Both are 2 pieces, but thirds are bigger pieces than quarters. So 2⁄3 is more cake. |
| 2⁄4 | 4 is the bigger number, but it means the cake is cut into more pieces, so each quarter is smaller. Which pieces are bigger? |
| The same | Both have 2 pieces, but the pieces aren't the same size. Line them up: which one reaches further? |

## Library entry (draft, not yet in `videos/videos.js`)

It is kept here, not in `videos.js`, because the library does not cope with a missing film yet: `videos/index.html` would show a broken poster on the card and a video that can't play, and `tests/watch.js` expects the lesson to link back to the film. Add it once `videos/cake/film.mp4` and `poster.jpg` exist, with `pauseAt`, `resumeAt` and the length taken from what `sound.py` prints (the numbers below are from the plan).

```js
{id:'cake',title:'The Cake Problem',world:'Math Arcade',icon:'🍰',ages:'7–10',length:'1 minute 15 seconds',
 blurb:'Hoppy picks a piece from the cake cut into four, because four is more. Is his piece bigger?',idea:'Comparing fractions with the same top number: 1⁄3 is bigger than 1⁄4, because more parts of the same whole are smaller parts',remember:'More pieces, smaller pieces.',
 pauseAt:24.1,resumeAt:27.5,
 guess:{q:'Whose piece is bigger?',choices:['Pip’s','Hoppy’s','The same']},
 after:{q:'Two cakes the same size. Which is more cake: 2⁄3 or 2⁄4?',ans:'2⁄3',
  choices:[
   ['2⁄3','Yes! Both are 2 pieces, but thirds are bigger pieces than quarters. So 2⁄3 is more cake.'],
   ['2⁄4','4 is the bigger number, but it means the cake is cut into more pieces, so each quarter is smaller. Which pieces are bigger?'],
   ['The same','Both have 2 pieces, but the pieces aren’t the same size. Line them up: which one reaches further?']]},
 lesson:{href:'../math-arcade/lab/index.html#bars-compare',label:'Now try it: Which is bigger? Line them up'},
 talk:'Ask at the next snack: “Would you rather have one piece of a muffin cut in 3, or one piece of the same muffin cut in 4?” Then ask how they know.'}
```

## To finish it (once the voice and render tools are approved)

1. From this folder (see `../README.md` for what the tools need):

       python3 ../shared/voice.py && python3 ../shared/sound.py
       python3 ../shared/render.py sheet.jpg 1 13 24 32 39 47 55 70     # look at a few moments first
       mkdir -p ../../cake && python3 ../shared/render.py ../../cake/film.mp4
       ffmpeg -ss <pauseAt minus 1.5> -i ../../cake/film.mp4 -frames:v 1 ../../cake/poster.jpg

   Listen to the `heard:` lines from `voice.py`; fix a phoneme in `film.py` if a word comes back wrong, or slow a line with `SLOW`. `sound.py` warns about lines that are too fast, and replaces the planned `timeline.js` with the real one. The poster is the moment just before the guess, with the two pieces apart on the table.
2. Watch it, then open `film.html#25` (or any second) to fix a single picture.
3. Add the entry above to `videos/videos.js` with the printed `pauseAt` / `resumeAt` and the real length.
4. Add `video:'cake'` to the `bars-compare` lesson in `math-arcade/lab/lessons-bars.js`, so the lesson links back to the film.
5. Add the film to the Video Library row in the top `README.md`, then run `node videos/tests/watch.js`.

Before voicing, `python3 film.py` rewrites `timeline.js` from guessed lengths, so `film.html` can be checked in a browser with no voice files (the mouths move on a pretend beat). Don't render from a planned timeline: run `voice.py` and `sound.py` first.
