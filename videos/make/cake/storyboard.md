# The Cake Problem: storyboard

**Film 3 of the Video Library** (after *The Sandwich Problem* and *The Cookie Trade*). Comparing fractions with the same top number: 1⁄3 is bigger than 1⁄4.
77.8 seconds (1 minute 18 seconds). Two speakers, Pip the owl and Hoppy the frog, on the shared stage (`../shared/stage.js`): the same paper cut-outs, captions, signs, board and voices as the other films, and the same picnic set as *The Sandwich Problem*.

## Why this topic

- It is the next idea after equal fractions. *The Sandwich Problem* shows that more pieces can be the **same** amount; this film shows that more pieces of the same whole are **smaller** pieces. The two lines work as a pair: "More pieces isn't more sandwich" and "More pieces, smaller pieces."
- It is the mistake children really make: they see 4 > 3 and decide that 1⁄4 > 1⁄3. Hoppy says exactly that, so the film starts with someone being wrong.
- The lesson already exists and teaches it the same way: **Which is bigger? Line them up** (`math-arcade/lab/index.html#bars-compare`, lesson id `bars-compare` in `math-arcade/lab/lessons-bars.js`, ages 7–10). It opens by lining up bars to compare 1⁄2 and 1⁄4, states "When the top numbers are the same, look at the bottom", and ends with a check of the same kind (two fractions with the same top number), the kind of question the film ends on.
- Long cakes fit the Lab's own story (the Fraction Bars Lab's chapter is Bix the badger's "Long Cake", and its `bars-compare` beat is "Two friends argued about who had more cake. Lining the pieces up showed the answer."), and a long cake lines up like a fraction bar.

## How it keeps the rules in `../README.md` ("What makes a film ours")

1. Starts with someone wanting something and being wrong: Hoppy wants the bigger piece and picks from the cake cut into four, "because four is more".
2. Stops for a guess before the answer (24.1 s to 28.8 s; the library pauses at 25.5 s): "Whose piece is bigger?"
3. Real thing first: the two pieces are lined up and their ends marked before any fraction is written. The numbers (1⁄3, 1⁄4, 1⁄8) come only after.
4. One line worth repeating: **"More pieces, smaller pieces."** (Hoppy says it, shown on two big cards.)
5. Ends on a new question (two thirds or two quarters?) and sends the child to `bars-compare`.
6. Only Academy characters as paper cut-outs (Pip and Hoppy, from the shared stage).

And the checks learned from the first film: one idea per line (Pip's naming line and "A third is bigger." are two lines, with a pause between, as in the refined *Sandwich*), the camera moves in close for Hoppy's feelings and Pip's bites and back out to compare, the lined-up pieces sit on the wooden board, and the end question shows both whole cakes.

## Beats

Times are from the **voiced** timeline (`voice.py` then `sound.py`, Dec 23, 2026). Every event in `film.py` is tied to a line, so if a line is re-voiced the pictures follow it.

| Time (s) | On screen | Who says what | Sound |
|---|---|---|---|
| 0.0–2.0 | Red title sign "The Cake Problem". Pip (left) and Hoppy (right) behind a picnic table. Two identical long cakes (pink icing, sprinkles, cream and jam layers) lie one above the other on the table, high enough that a two-line caption never covers them. | | Plucked strings start |
| 2.0–7.2 | One knife chops the top cake into 3 equal pieces (4.6 and 4.9), then moves to the bottom cake and chops it into 4 (6.4, 6.7, 7.0). Only one knife is ever in the air. Small gaps open at each cut. Pip looks down at the cakes. | **Pip:** Two cakes, the same size. This one's cut in three, this one in four. | 5 chops |
| 8.0–10.0 | Hoppy bounces, arms up. | **Hoppy:** Ooh! Can I have a piece? | |
| 10.6–13.0 | Hoppy eyes the cakes, brows up, puzzled. | **Pip:** One piece. You pick the cake. | |
| 13.6–17.3 | The camera moves in on Hoppy. He throws his arms out and jumps. At 14.2 the last quarter of the bottom cake slides out toward him. Pip raises a brow. | **Hoppy:** That one! Four is more than three, so I get more! | Slide |
| 18.2–20.5 | Back out. At 18.9 the first third of the top cake slides out toward Pip. Hoppy grins. The two pieces now sit apart, on different rows. | **Pip:** Then I'll take one from the three. | Slide |
| 21.0–24.0 | Pip turns to the viewer. | **Pip:** Whose piece is bigger? What do you think? | |
| **24.1–28.8** | **The guess.** A paper sign "Whose piece is bigger?" pops up with three yellow cards: **Pip's**, **Hoppy's**, **The same** (none of them over a face). Hoppy glances back and forth. The library pauses the film at 25.5 (`pauseAt`) and carries on from 28.8 (`resumeAt`). | (silence) | Pop, music stops, a soft wood tick about every second |
| 29.2–30.7 | The sign goes. A wooden board comes down on the table. Pip and Hoppy step to the sides and shrink a little; the rest of both cakes slides away off the table; the two pieces move up onto the board in two rows with their left ends together (Pip's third on top, Hoppy's quarter below; 280 and 210 long, so the third is a third longer). | **Pip:** Let's line them up. | Slide |
| 32.2–35.0 | A red string drops down at the left ends (32.9): both start in the same place. A purple dashed line marks where Pip's piece ends (33.5), then a green one where Hoppy's ends (34.0). Pip's line is clearly further right. | **Pip:** Look where they end. Mine goes further! | Pops |
| 36.0–38.1 | Close-up on Hoppy (zoom 2): he scowls, arms out. | **Hoppy:** But four is more than three! | |
| 38.7–43.4 | Back out. Dotted outlines fill in the rest of a whole cake behind each piece, counted with pops: numbers 1, 2, 3, 4 on paper discs in the middle of each quarter (from 39.7), then 1, 2, 3 on each third (from 41.9). Both whole cakes end at the same place. | **Pip:** It takes four of yours to make a whole cake. Only three of mine. | 4 pops, then 3 |
| 44.4–48.2 | Now the numbers: the counting discs fade, tag **1⁄3** on Pip's piece and at the top (45.6), tag **1⁄4** on Hoppy's and at the top (47.6). | **Pip:** So mine is one third, and yours is one quarter. | 2 pops |
| 48.8–50.3 | The words "bigger than" pop up between the two tags (49.1): **1⁄3 bigger than 1⁄4**. | **Pip:** A third is bigger. | Pop |
| 51.7–54.5 | Hoppy, arms up, cross. A third identical cake slides in from the right into a third row (52.2). The dotted outlines fade. | **Hoppy:** Fine! Then cut one into eight for me! | Slide |
| 54.6–55.6 | Rat-a-tat: the knife chops it into 8 equal pieces, one after another. Hoppy bounces with each chop. | | 7 quick chops |
| 56.3–58.4 | All but the first eighth slide away (56.5). Its green dashed end line and a **1⁄8** tag appear (56.9); the comparison along the top slides over and grows: **1⁄3 bigger than 1⁄4 bigger than 1⁄8**. The red string stretches down to the new row. | **Pip:** One eighth. Even smaller! | Slide, pop |
| 59.0–60.5 | Hoppy, disappointed (brows up in the middle), looks down at the tiny piece. | **Hoppy:** That's just a nibble! | |
| 60.6–62.4 | Hoppy gulps the eighth in one go (60.6). The camera moves in on Pip, who lifts the third up beside Pip’s own face (clear of the eyes) and eats it in three bites (from 61.2). Dashed lines and Pip's tag go. | | 1 gulp, 3 munches |
| 62.5–64.6 | Pip, eyes closed, happy. Hoppy watches, a bit glum. | **Pip:** Yum. Mine was lovely. | |
| 65.5–67.7 | Back out. **The line to remember**, on two big paper signs: "More pieces," (white) and "smaller pieces." (yellow). Hoppy, sheepish. No caption strip for this line, as in the other films. | **Hoppy:** More pieces, smaller pieces. | |
| 69.4–73.8 | Hoppy's quarter slides away (68.8). A sign drops in: **Your turn!** / "Two cakes the same size. Which is more cake?". Two fresh cakes slide up onto the board, one above the other. At 73.2 red dashed lines show one cut into 3, the other into 4; all but the first two pieces of each go pale, and tags **2⁄3** and **2⁄4** pop up beside them. Pip faces the viewer; Hoppy smiles. | **Pip:** Your turn! Which is more cake: two thirds, or two quarters? | Slide, pops |
| 73.8–77.8 | Hold on the question. | | Closing chord |

## The guess (paused at 25.5 s)

**Whose piece is bigger?** Pip's / Hoppy's / The same. No answer is marked: the film shows it. (Pip's is bigger: a third of a cake is more than a quarter of the same cake.)

## The after-question (when the film ends)

**Which is more cake: 2⁄3 or 2⁄4?** (both cakes the same size). One right answer: **2⁄3**.

| Choice | Reason shown |
|---|---|
| **2⁄3** (right) | Yes! Both are 2 pieces, but thirds are bigger pieces than quarters. So 2⁄3 is more cake. |
| 2⁄4 | 4 is the bigger number, but it means the cake is cut into more pieces, so each quarter is smaller. Which pieces are bigger? |
| The same | Both have 2 pieces, but the pieces aren't the same size. Line them up: which one reaches further? |

## Library entry (in `videos/videos.js`)

Added on Dec 23, 2026, once `videos/cake/film.mp4` and `poster.jpg` existed, with `pauseAt`, `resumeAt` and the length from `sound.py`. The `bars-compare` lesson has `video:'cake'`, so it links back to the film.

```js
{id:'cake',title:'The Cake Problem',world:'Math Arcade',icon:'🍰',ages:'7–10',length:'1 minute 18 seconds',
 blurb:'Hoppy picks a piece from the cake cut into four, because four is more. Is his piece bigger?',idea:'Comparing fractions with the same top number: 1⁄3 is bigger than 1⁄4, because more parts of the same whole are smaller parts',remember:'More pieces, smaller pieces.',
 pauseAt:25.5,resumeAt:28.8,
 guess:{q:'Whose piece is bigger?',choices:['Pip’s','Hoppy’s','The same']},
 after:{q:'Two cakes the same size. Which is more cake: 2⁄3 or 2⁄4?',ans:'2⁄3',
  choices:[
   ['2⁄3','Yes! Both are 2 pieces, but thirds are bigger pieces than quarters. So 2⁄3 is more cake.'],
   ['2⁄4','4 is the bigger number, but it means the cake is cut into more pieces, so each quarter is smaller. Which pieces are bigger?'],
   ['The same','Both have 2 pieces, but the pieces aren’t the same size. Line them up: which one reaches further?']]},
 lesson:{href:'../math-arcade/lab/index.html#bars-compare',label:'Now try it: Which is bigger? Line them up'},
 talk:'Ask at the next snack: “Would you rather have one piece of a muffin cut into 3 equal pieces, or one piece of a muffin the same size cut into 4?” Then ask how they know.'}
```

## How it was made (Dec 23, 2026)

From this folder (see `../README.md` for what the tools need):

    python3 ../shared/voice.py && python3 ../shared/sound.py
    python3 ../shared/render.py ../../cake/film.mp4
    ffmpeg -ss 24.0 -i ../../cake/film.mp4 -frames:v 1 -q:v 2 ../../cake/poster.jpg

No Chromium was available, so `render.py` ran through a browser-free stand-in for Playwright that draws the same canvas code with Skia (it matched the published *Sandwich* film to within compression). The contact sheets were made from stills the same way.

The poster is the moment just before the guess (24.0 s), with the two pieces apart on the table, like the other films' posters (caption strip included).

### Voice fixes
- Hoppy's quick lines were slowed to 185 words a minute or under with `SLOW` (`want` .72, `four` .86, `but` .88, `again` .88), and Pip's `mine` .92 and `line` .9.
- "Ooh!" is said `ˈuː` (long), and "Can **I** have a piece?" stresses *I*. The speech check hears "Ooh" as "you"; it has no word for "ooh", and the sound is right.
- Every other line is heard back word for word ("whose peace" for *whose piece* is the same sound). A stray "a" or "he" before some lines is the checker hearing the breath at the start, as it does on *The Cookie Trade*.

### Picture fixes after the first contact sheet
- One knife per cake moves along it, instead of up to three knives in the air at once.
- When Pip eats the third, it is lifted beside Pip’s face, not over an eye.
- The close-up on "But four is more than three!" is on Hoppy (zoom 2). The camera can't centre past x=960 at that zoom, so in the second pass Hoppy also steps in toward the board for the shot.
- The counting numbers sit on paper discs in the middle of each piece, larger (36 px), instead of small numbers on the board's edge.
- Pip stands a little further left once the board is down, so the board doesn’t cover a wing; the red string stops at the board's edge.

### Second pass (Dec 23, 2026), pictures only
A review against *The Sandwich Problem* and *The Cookie Trade* found these, all fixed in `film.html`. No line, pause or timing changed, so the sound track is the draft's, copied unchanged.
- The two-line caption of the opening line covered the bottom cake while it was cut into four. Both cakes now sit higher on the table, so every cut shows above the caption, as the objects do in *The Cookie Trade*.
- Hoppy's sad moments looked cross (brows down in the middle). "That's just a nibble!" and "More pieces, smaller pieces." now have raised, worried brows, he looks puzzled at the cakes before he picks, and he looks cross only where he is cross ("But four is more than three!", "Fine!").
- The end question's 2⁄3 and 2⁄4 tags were the small size (30); they are now 38, easier to read on a phone.
- The sun peeked out from behind the "Your turn!" sign like a torn corner; it now sits further right (1165, 112), clear of every sign.
- A fresh review then found more, also fixed: the cakes sat only 8 px apart, so the knife cutting the bottom cake stabbed into the top one and the two read as one layered cake (now 18 px apart, 414 and 512); the board popped up over Pip's eye and Hoppy's face while they were still stepping aside (they now step aside 0.35 s sooner); the close-up on Hoppy was mostly empty board (he now steps in to it, drawn in front of the board); the tags on the pieces were small (1⁄3 and 1⁄4 now 36, 1⁄8 32, the row along the top 50, as in *The Sandwich Problem*); and the cake in eight hung off the board's edge (smaller gaps between its pieces).
- Redrawn with a browser-free stand-in again (the same canvas code run by Skia through `@napi-rs/canvas`, with Comic Relief Bold), and the poster taken again at 24.0 s.

### Checked
- Faces never covered; guess cards readable and clear of faces; the line-up starts at one red string; the third is visibly a third longer than the quarter (280 vs 210), the eighth half the quarter (105); captions stay inside the frame; the end question shows both whole cakes.
- Film: 1280×720, 24 fps H.264 (12 drawings a second), AAC mono 24 kHz, like *The Cookie Trade*. Length 77.83 s.
- Loudness (ffmpeg `ebur128`): −18.1 LUFS integrated, true peak −0.4 dBFS, range 3.8 LU. *The Cookie Trade*: −18.1 LUFS, −1.0 dBFS, 4.3 LU.
- Voice level: every line within 0.7 dB of the others in the finished film (−14.7 to −15.4 dBFS where speaking). Music is about 20 dB under the voice while anyone speaks, and about 4 dB louder between lines (the same as *The Cookie Trade*); it stops during the guess.
- The finished film's sound, transcribed back, matches the script except "Ooh" (heard "you") and three spellings of the checker's ("pice", "linene", "the fne"): 3.8% word errors. *The Cookie Trade* scores 7.7% with the same checker.
- `node videos/tests/watch.js` needs Playwright with Chromium, which wasn't available, so it hasn't been run on this film yet. The library entry, the lesson link back, one right answer and the two files were checked by reading `videos.js` and the lesson files with Node.

To change a single picture, open `film.html#25` (or any second) in a browser.
