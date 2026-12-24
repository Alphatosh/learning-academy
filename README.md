# Learning Academy

Free, interactive learning games for kids, built as plain web pages. Each subject is a **world** with the same loop: **Learn → Practice → Play → Stars**. There are no ads or accounts, nothing is timed except the Math Arcade's optional Kart Cup races, and progress is saved in the player's own browser.

**Live site (once GitHub Pages is on):** https://alphatosh.github.io/learning-academy/

## What's inside

| Folder | World | What it has |
|---|---|---|
| `index.html` | **Academy hub** | Asks "Who's playing?" once per visit (every world then uses that player), links to every world, and shows each player's stars in every world and when they last played. `grown-ups.html` is the **grown-ups' page**: per player, their stars, worlds tried, last played, the skills they missed most (by plain name, with a link to practise) and what they've practised. `manifest.webmanifest` and `shared/icons/` let the Academy be added to a phone or tablet home screen, where it opens full screen like an app |
| `math-arcade/` | **Math Arcade** (ages ~5–11) | `race/` Kart Cup (Rookie Cup and Pro Circuit, 9 races each, including missing numbers and fractions), `arena/` Training Arena (11 skill bays), `pond/` Hoppy's Number Pond, `lab/` Hands-on Lab (Pip the owl's lessons with fish rings, a number line (with fractions from 0 to 1), base-ten blocks, fraction bars, arrays, a balance scale and Canadian coins (the Coin Shop Lab: know the coins, count a handful, the fewest coins, and change at the toy stall up to $5), Pip's Forest Fair story, a mini-game per Lab, and `lab/progress.html` for grown-ups), `tests/` answer-key and play-through checks |
| `reading-town/` | **Reading Town** (ages ~3–7) | `garden/` 🌻 Sound Garden (letter sounds), `garden/sounds.html` letter-sound check for grown-ups, `harbor/` ⛵ Rhyme Harbour (rhymes), `yard/` 🧱 Builder's Yard (building words), `bridge/` 🌉 Blend Bridge (ages ~5–7, after the Yard: blends at the start and end of words, then magic e, with "change one block" questions; 5 levels), `speedway/` 🏁 Sight-Word Speedway (common words read on sight, in a kart race), `library/` 📚 Story Library (Rookie shelf: short stories read aloud with each word lighting up, then who, what and where picture questions; Pro shelf: longer stories read alone, with why, word-meaning and what-next questions answered from 4 written choices), `tests/` answer-key checks |
| `music-studio/` | **Music Studio** (ages ~5–10) | Stage 1: `keys/` 🎹 Keyboard Corner (finding keys), `notes/` 🎼 Note Reader (treble staff, middle C to top F), `rhythm/` 🥁 Rhythm Drum (ta, ti-ti, ta-a, shh and a tap-along drum parade), `ear/` 👂 Ear Games (higher or lower, same or different, tiny steps, short tunes), `play/` 🎤 Play Along (listens to a real piano through the mic; `play/test.html` is the grown-ups' listening check); Stage 3: `sing/` 🎙️ Sing Studio (range check, Match My Note, Steady Note, Slide Up and Down, Echo Me and Sing the Scale, with a live line of the child's voice) |
| `writing-workshop/` | **Writing Workshop** (ages ~5–9) | `trace/` ✏️ Trace a Letter (trace a–z, A–Z and 0–9 stroke by stroke, Firefly Night), `sentence/` 🧩 Sentence Builder (put word tiles in order to match a picture, capital first and the right end mark; 7 levels up to asking sentences and joining with and/but; Word Train), `fixit/` 🔧 Punctuation Fix-It (tap the one mistake and pick the fix: periods, capitals, question and exclamation marks, names, commas, apostrophes, quotation marks; 8 levels; Fix-It Bot), `story/` 📖 Make Your Own Story (pick a hero, a place, a problem and an ending from picture cards, fill sentence frames by tapping word cards or typing with a word bank, then read it as a little book aloud or print it; saved only in this browser), `tests/` tracing, sentence, punctuation and story answer-key checks (sharing one small grammar in `tests/grammar.js`) |
| `code-quest/` | **Code Quest** (ages ~5–11) | Phase 1: `robot-path/` 🤖 Robot Path (tap arrow tiles to program Bolt the robot: order, rocks, bug hunt, gems; puzzles in `robot-path/puzzles.js`), Phase 2: `loop-land/` 🔁 Loop Land (a repeat tile makes programs shorter; stars count tiles, not steps), Phase 3: `block-builder/` 🧩 Block Builder (drag-together Blockly blocks: move forward, turns, repeat, "if there's a rock ahead"; stars count blocks), Phase 4: `turtle/` 🐢 Turtle Art (Bolt draws with a pen: move, turn by an angle, pen up and down, repeats inside repeats, make a block with an input; blocks, then typed code; puzzles in `turtle/puzzles.js`), Phase 5: `game-maker/` 🎮 Game Maker (sprites with event blocks: when ▶ / a key / clicked / every ½ second, a score, if touching, win and game over; challenges in `game-maker/challenges.js` checked by a robot tester; Level 5 is your own game), Phase 6: `python/` 🐍 Python Path (real Python typed in the browser with Pyodide, ~14 MB the first time: Bolt with `bolt.forward()`, `for` loops and `if bolt.rock_ahead():` run by `shared/runner.js`, then `turtle` drawings checked by Turtle Art's line comparison, then variables and functions; Python's errors explained kindly; engine in `python/kidpy.py`, puzzles in `python/puzzles.js`), `kitchen/` 🍳 Algorithm Kitchen (recipe steps in order; sorting with the fewest swaps), `binary/` 💡 Binary Bulbs (make numbers with 16 8 4 2 1 bulbs), `inside/` 🖥️ Inside a Computer (tap-to-explore picture of the parts; in and out; memory and storage; Signal Run trips from part to part, and detective cases; parts, questions and models in `inside/parts.js`), `safe/` 🛡️ Safe Online (short stories with Bolt: secret passwords, private things, and stopping to ask a grown-up; nothing to type and no real details asked for; stories in `safe/stories.js`) |
| `science-explorers/` | **Science Explorers** (ages ~4–8) | `senses/` 👀 Five Senses (which body part does each sense, which sense tells you something, find the one that feels soft or sounds loud; Bea's Flower Trail), `float/` 🛁 Sink or Float (4 levels: float or sink with 20 everyday things, same size but different stuff, changing the shape with clay boats and metal bowls, and a mix with a Free tub; each level is Learn, 5 Predict → Test → Explain experiments in a tub of water, then 🛁 Bath-time Sort, putting 8 things in Floats or Sinks by tap or drag; things, reasons and the game in `float/float.js`), `weather/` ☀️ Weather & Seasons (4 levels: what's the weather, from little pictures of a tree, a house and a garden in sunny, cloudy, rainy, snowy and windy weather; ready for the weather, with what keeps you cool, dry or warm and which weather makes a kite fly or fills the puddles; the four seasons in order and a maple tree in each; and a mix with a Weather window; each level is Learn, 5 practice questions, then 🌈 Bea's Rainbow, 8 right answers to paint 7 stripes and bring out the sun; content, pictures and questions in `weather/weather.js`), `plants/` 🌱 How Plants Grow (4 levels: what plants need, with a drooping plant and a plant in a dark cupboard to work out what each is missing and how a plant makes its own food; a sunflower from seed to sprout, young plant and flower, and what grows from an acorn, a pumpkin seed or a corn kernel; the parts of a plant and what each does; and a mix with a Grow window; each level is Learn, 5 practice questions, then 🌻 Bea's Sunflower, 8 right answers to grow a sunflower from a seed; content, pictures and questions in `plants/plants.js`), `tests/` answer-key and play-through checks |
| `physics-lab/` | **Physics Lab** (ages ~8–11) | Phase 1: `forces/` 🛝 Ramps & Forces with Professor Newt: 4 levels (gravity and ramps, friction, forces and mass, balanced forces), each with Learn, 5 Predict → Test → Explain experiments and a game (🏁 Ramp Rally, 🛒 Cart Push, 🪢 Tug Team), plus a 🧪 Free lab; models and data in `forces/forces.js`. Phase 2: `magnets/` 🧲 Magnets: 4 levels (attract and repel, what is magnetic, through things and close up, the compass), the same loop, games 🗑️ Junk Sort and 🧲 Magnet Maze, and a Free lab; models, data and mazes in `magnets/magnets.js`. Phase 3: `light/` 🔦 Light & Shadows: 4 levels (straight lines, shadow sizes, shadows through the day, mirrors), the same loop, games 🪞 Laser Mirrors and 🐇 Shadow Match, and a Free lab; models, data and boards in `light/light.js`. Phase 4: `circuits/` 💡 Circuits: 4 levels (a closed loop, switches, conductors and insulators, series and parallel), the same loop, the game 🏘️ Light the Town (draw wire on a grid, 16 boards), a safety card and a Free lab; models, data and boards in `circuits/circuits.js`. Phase 5: `machines/` ⚙️ Simple Machines: 4 levels (the six machines around the house, levers, pulleys, the trade of force for distance), the same loop, the game 🏋️ Lift It! (16 rounds, with an extra star for the least rope pulled) and a Free lab; models, data and rounds in `machines/machines.js` |
| `biology-lab/` | **Biology Lab** (ages ~8–11) | Phase 1: `habitats/` 🦊 Habitats & Adaptations with Dr. Wren: 4 levels (what a habitat gives, body features that help, getting through winter, how adaptations happen over many generations), each with Learn, 5 investigations (Predict → Test → Explain, or Observe → Sort) and a game (🐾 Habitat Hop, with a season dial in level 3, and 🍽️ Beak Buffet, with mixed food in level 4), plus a 🧪 Free lab and a Try it at home card with a safety note; animal tables, models and games in `habitats/habitats.js`. Food Chains & Webs, Sorting Living Things, Body Systems and Cells & Microbes come next |
| `globe-trotters/` | **Globe Trotters** (geography, ages ~5–11) | `continents/` 🌍 Continents & Oceans with Skye the snow goose: 4 levels (the seven continents; the five oceans; biggest, coldest and home, with Canada's three oceans; and a mix with a Free globe), each with Learn on a world map, 5 practice questions (tap a place on the map, name the place that's lit up, or a fact with one right answer; Pros get more facts) and ✈️ Skye's Big Trip (8 right answers stamp a passport); content and questions in `continents/continents.js`, the map in `continents/worldmap.js` (made by `tools/build_map.py` from Natural Earth, public domain). Canada, Countries of the World, Flags and Globe Quest come next |
| `videos/` | **Video Library** | Films of about a minute that open an idea, stop for a guess, then lead to a lesson. `sandwich/` The Sandwich Problem (equal fractions), `cookies/` The Cookie Trade (ten ones make a ten), `cake/` The Cake Problem (a third is bigger than a quarter). The list is in `videos.js`; how films are made is in `make/README.md` |

Each world keeps its own shared files in its `shared/` folder:

- `math-arcade/shared/arcade.css`, `arcade.js`: look, saving, question generators and drawings for the arcade.
- `reading-town/shared/academy.css`, `academy.js`, `reading.js`: the Academy look and core (saving per player, stars, speech) plus the reading content.
- `music-studio/shared/academy.css`, `academy.js`, `music.css`, `music.js`: the Academy look and core (with kid profiles) plus the music content, the browser-made instrument sounds and the room engine. `listen.js` is the listening engine (YIN pitch detection, loudness gate, new-note detection, tuning); nothing heard is recorded, saved or sent; `sing.js` holds Sing Studio's judging (any octave, a zone that narrows as a child improves, a moving target for slides, notes in order for tunes and scales).
- `writing-workshop/shared/academy.css`, `academy.js`, `writing.css`, `writing.js`, `pad.js`, `build.js`: the Academy look and core (with kid profiles), the letter strokes and tracing checker, the sentences, Fix-It sentences and story cards and frames, the tracing pad and the sentence tile line.
- `science-explorers/shared/academy.css`, `academy.js`, `science.js`: the Academy look and core (with kid profiles, saves start `sci-`) plus the science content (senses, "Which sense?" lines, objects and their describing words, the question maker). Sink or Float and Weather & Seasons keep their own content in `float/float.js` and `weather/weather.js`.
- `code-quest/shared/academy.css`, `academy.js`, `code.css`, `code.js`, `bolt.js`, `runner.js`: the Academy look and core (with kid profiles), the room engine, Bolt the robot, and the command runner every Code Quest stage uses (arrow tiles, Blockly blocks and typed Python all become the same command list).
- `physics-lab/shared/academy.css`, `academy.js`, `physics.css`, `physics.js`, `sim.js`, `lab.js`: the Academy look and core (with kid profiles), the room engine and Professor Newt, the simulation clock, and the Predict → Test → Explain experiment engine every module uses. Each module keeps its models (plain functions that also run in Node) apart from its pictures.
- `biology-lab/shared/academy.css`, `academy.js`, `biology.css`, `biology.js`, `sim.js`, `lab.js`: the Academy look and core (with kid profiles, saves start `bio-`), the room engine and Dr. Wren, and copies of the Physics Lab's simulation clock and Predict → Test → Explain engine, with Observe → Sort questions added. Each module keeps its tables and models (plain functions that also run in Node) apart from its pictures.
- `globe-trotters/shared/academy.css`, `academy.js`, `skye.js`: the Academy look and core (with kid profiles, saves start `geo-`), Skye the snow goose, and the world-map drawing every module uses (`map()` builds it once, `paint()` lights places up, names them and moves Skye).

The root `shared/` folder holds what every world uses: `profiles.js` (kid profiles and the grown-up check, a sum to type before unlocking every level or removing a player; used by the Math Arcade, Reading Town, Music Studio, Writing Workshop, Code Quest, Science Explorers, the Physics Lab, the Chemistry Lab, the Biology Lab and Globe Trotters) and `fonts/` (the two fonts, `fonts.css` and their licence, `OFL.txt`). `profiles.js` also keeps "last played": each world's core calls `Profiles.played()` when it saves something for a player, which notes the room and time in `hub-p1.played` (at most once a minute per room; settings like sound don't count). `academy-map.js` lists every world and room and which skill ids each room saves; `skill-names.js` gives each skill id a plain name for the grown-ups' page and is made by `node tests/skillnames.js --write` from the worlds' own content, so run that after adding or renaming a level or skill. `icons/` holds the app icon (`icon.svg`, and PNGs made from it by `node shared/icons/render.js shared/icons`).

**Adding a room or world:** add it to `shared/academy-map.js` (and a world's card on the hub), add its skill ids to `tests/skillnames.js`, run `node tests/skillnames.js --write`, and give every new page the manifest and icon links that the other pages have in their `<head>`.

Every page uses **relative links only**, so the same files work on GitHub Pages, from a local web server, and straight from a folder on a computer.

## Run it on your computer

**Quickest:** download the repo (green **Code** button → **Download ZIP**), unzip it, and double-click `index.html`. Everything works this way except that some browsers keep progress separately for each page opened from a file.

**Recommended (a tiny local web server):** from the repo folder, run one of these and open http://localhost:8000

```sh
python3 -m http.server 8000
# or
npx serve -l 8000
```

The fonts (Baloo 2 and Nunito, under the SIL Open Font License) are kept in `shared/fonts/`, so no page asks another site for them; a browser that won't load them from a folder falls back to the system font and the page still works. Reading Town speaks words with the device's built-in voice (best in Chrome, Edge or Safari).

## Checks

Some worlds have answer-key checks that run with Node from the repo root:

```sh
node music-studio/tests/keys.js
node music-studio/tests/beatplay.js        # Play Along in a real browser with a pretend piano: wait mode, the timing check and the steady beat (shared/beat.js; needs Playwright)
node music-studio/tests/listen.js          # the listening engine on a synthetic piano and voice
node music-studio/tests/sing.js            # Sing Studio: synthetic children's voices (vibrato, sliding in, wrong octave, off-key, silence; slides, tunes and scales sung well and badly) judged end to end
node music-studio/tests/singplay.js        # Sing Studio in a real browser with a pretend microphone: every level's Learn, Practice and Play (needs Playwright)
node writing-workshop/tests/tracekeys.js   # traces every letter and number many ways: good traces pass, backwards and wrong-order ones fail
node writing-workshop/tests/sentencekeys.js  # reads every order of every sentence's tiles: each must make only one sensible sentence (--show lists the near misses)
node writing-workshop/tests/fixitkeys.js    # tries every small change of every word of every Fix-It sentence: only one may make it right
node writing-workshop/tests/storykeys.js    # fills every story frame with every hero, place and word card: each sentence must be right, and the Pros' checklist must follow the same rules
node code-quest/tests/kitchen.js          # every recipe and sorting puzzle (fewest swaps checked by brute force)
node code-quest/tests/puzzles.js          # solves every Robot Path, Loop Land and Block Builder puzzle; add --write to save each puzzle's best length
node code-quest/tests/game.js            # plays every Game Maker challenge's solution with a robot tester, and checks every block is needed
node code-quest/tests/turtle.js           # solves every Turtle Art picture and checks the typed-code reader (about 3 minutes; --quick skips the searches)
node code-quest/tests/inside.js           # every Inside a Computer question, trip and detective case against facts written out separately in the script (--table lists the keys)
node code-quest/tests/insideplay.js       # plays every Inside a Computer level on a phone and a computer (needs Playwright)
node code-quest/tests/safe.js             # every Safe Online question: exactly one right answer against rules written out separately, calm words, and no box to type in (--table lists the keys)
node code-quest/tests/safeplay.js         # plays every Safe Online level on a phone and a computer (needs Playwright)
node code-quest/tests/python.js           # runs every Python Path answer with python3, checks the fewest lines and 44 kind error messages (--write after editing kidpy.py; --quick skips searches)
node code-quest/tests/pyplay.js           # plays Python Path in Chromium, with python3 standing in for Pyodide
node reading-town/tests/yardkeys.js       # every Builder's Yard question: the word can be built, and extra blocks never make another real word
node reading-town/tests/blendkeys.js      # every Blend Bridge question: one right answer, extra blocks never spell another real word, every word decodable, magic-e pairs real, pictures from the allowed emoji list
node reading-town/tests/speedkeys.js      # every Sight-Word Speedway question: exactly one right answer, and no wrong choice sounds like the word
node reading-town/tests/librarykeys.js    # every Story Library story and question: Rookie stories use only taught words, and each question has one answer
node science-explorers/tests/sensekeys.js  # every Five Senses question: exactly one right answer, and each "Which sense?" line names something only one sense can tell
node science-explorers/tests/floatkeys.js  # every Sink or Float thing against a float-or-sink table written out separately, one right prediction and one right reason per experiment (the thing's own material or shape), every Bath-time Sort can be finished, Emoji 11 pictures only
node science-explorers/tests/weatherkeys.js  # every Weather & Seasons picture, piece of clothing, bit of weather fun, season and maple tree against tables written out separately; 70,000 questions with exactly one right answer (a rainy picture is cloudy too, so "cloudy" is never a wrong choice for it); pictures' lines never name the weather; Emoji 11 and Canadian spelling
node tests/skillnames.js                  # every skill id a world saves has a room on the Academy map and a plain name; shared/skill-names.js is up to date (--write remakes it)
node physics-lab/tests/forceskeys.js     # every Ramps & Forces answer key against its model, the physics facts, and every game challenge can be won
node physics-lab/tests/magnetkeys.js     # every Magnets answer key against its model, the magnet facts, every Junk Sort heap, and every maze solved from every position
node physics-lab/tests/lightkeys.js       # every Light & Shadows answer key against its model, the light facts (straight lines, shadows, the Sun, mirrors), every Laser Mirrors board solved, every Shadow Match round
node physics-lab/tests/circuitkeys.js      # Circuits answer keys against a circuit solver (and a second one), and the fewest wire pieces for every Light the Town board
node physics-lab/tests/machinekeys.js     # Simple Machines answer keys against the models (and worked out again from turning, sharing and slopes), force × distance never changes, and every Lift It! round
node physics-lab/tests/playthrough.js    # plays every Ramps & Forces, Magnets, Light & Shadows, Circuits and Simple Machines level on a phone and a computer (needs Playwright)
node biology-lab/tests/habitatkeys.js    # every Habitats & Adaptations answer key against the animal tables and models, the biology facts we keep true, and every game round winnable with one right answer
node biology-lab/tests/playthrough.js    # plays every Habitats & Adaptations level, game and Free lab tab on a phone and a computer (needs Playwright)
node globe-trotters/tests/continentkeys.js  # 🌍 Continents & Oceans: 61 known places (cities, seas, the poles) land in the right continent or ocean on the map, every fact against a table written out separately, and 40,000 questions with exactly one right answer (an ocean that also touches both places far in the north or south is never a wrong choice)
node math-arcade/tests/keys.js            # runs every Hands-on Lab lesson, mini-game and race question kind many times and checks every answer key
node math-arcade/tests/coinkeys.js        # Coin Shop Lab: runs the real coin tool through every lesson and Pay Exactly; fewest coins tried every way, change, counting words, penny rounding
node math-arcade/tests/linekeys.js        # Number Line Lab: runs the real number line tool through every lesson and Lily Pad Hop; watch me finishes every build, wrong builds are refused, fraction labels and Hoppy's bubble are right
```

The Hands-on Lab also has a play-through check that finishes every lesson in a real browser, on a phone-sized and a computer-sized screen, by getting things wrong first, so Pip's hints and "watch me" help run. It needs Playwright (`npm i -D playwright && npx playwright install chromium`):

```sh
node tests/academy.js                     # the hub and grown-ups' page on a phone, a tablet and a computer: asking who's playing once, old saves from before kid profiles, every player's stars, last played, misses by name, removing a player, and the app manifest on every page
node tests/pages.js                       # opens every page on a phone, a tablet and a computer: no script errors, missing files, sideways scrolling, broken links, or pages with no way back (ONLY=<text> for some pages)
node videos/tests/watch.js                # watches each film's guess and end question on a phone and a computer, and checks its lesson link
node math-arcade/tests/playthrough.js     # add part of a lesson id, such as array-turn or scale, to play just those
node science-explorers/tests/senseplay.js    # plays every Five Senses level (Learn, Practice, Flower Trail) on a phone and a computer, with Sunshine and the coach's pick
node science-explorers/tests/weatherplay.js  # plays every Weather & Seasons level (Learn or the Weather window, Practice, Bea's Rainbow) on a phone and a computer, with Sunshine and the coach's pick
node writing-workshop/tests/sentenceplay.js  # plays every Sentence Builder level (practice and Word Train) on a phone and a computer, with drag, tap and keyboard
node writing-workshop/tests/fixitplay.js     # plays every Punctuation Fix-It level (practice and Fix-It Bot) on a phone and a computer, with taps and keyboard
node writing-workshop/tests/storyplay.js     # makes stories as a Rookie (taps) and a Pro (typing, keyboard only), reads the book, prints, deletes; checks typed words never leave the page
```

## Turn on GitHub Pages

1. On GitHub, open the repo and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
4. Wait a minute or two, then refresh the page. The address appears at the top: https://alphatosh.github.io/learning-academy/

After that, every merge to `main` updates the live site within a couple of minutes. (Pages on a public repo is free.)

## How we work

- One branch per task, named `<world>/<task>` (for example `math-arcade/profiles`). Never commit straight to `main`.
- Open a pull request when the work is done and checked; a grown-up reviews and merges it.
- To add a game to a world, add a folder such as `math-arcade/newgame/index.html` that loads `../shared/…`, then add a card for it on that world's hub.
- To add a world, add its folder, link back to `../index.html` from its hub, and add a card for it on the Academy hub and a row in `shared/academy-map.js`.

## Use it like an app

On an iPhone or iPad, open the Academy in Safari, tap the Share button, then **Add to Home Screen**. On Android, open it in Chrome, tap ⋮, then **Add to Home screen** or **Install app**. It opens full screen from its own icon. There is no browser back button in that mode, so every page links back to its world or the Academy (`tests/pages.js` checks this). On iPhone and iPad the home-screen app keeps its own saves, apart from Safari's. There's no offline mode yet: the pages load from the site each time.
