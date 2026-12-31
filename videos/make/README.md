# How the films are made

Each film has a folder here (its source) and one in `videos/` (the finished `film.mp4` and `poster.jpg`). What the films share is in `shared/`, so a fix there helps every film.

**The finished files are not on main**, where every old version would stay in the history for good. They are on a branch of their own, `recorded-films`, which is always one commit (never merge it, and never open a pull request from it). `films.json` says which files the app needs.

    node videos/make/files.js fetch      # after a clone or a pull: puts the films in videos/
    node videos/make/files.js publish    # after making a film, before the pull request: adds it to the branch and to films.json
    node videos/make/files.js check      # do the list, videos.js and the files agree?

The site's publishing step runs `fetch` too. If a film can't be had, nothing is published and the site stays as it was.

## Where a film shows
`videos/videos.js` lists every film: its words, its guess, its last question, and `part`, the seconds that show the idea. `shared/film.js` plays it, in two places in its own lesson and in the library:

1. **Before the lesson, the first time.** The child can skip it, and a film they've seen isn't offered again.
2. **When they're stuck.** After two wrong answers, "See it in the film" plays only `part` and goes back to the same question.

The Hands-on Lab calls `Film.first` and `Film.help` for a lesson with a `video`. The rooms with levels call `Film.lesson`, `Film.button` and `Film.slip`, which find the film from its `lesson` link in `videos.js`. So a new film for a level needs only its entry there, and `videos/videos.js` and `shared/film.js` on the room's page.

## Making one

| File | What it does |
|---|---|
| `<film>/film.py` | The script: who speaks, the caption, each sentence with the silence after it, and when things happen |
| `<film>/film.html` | The film's own drawing. Open `film.html#20` to see second 20 |
| `shared/stage.js`, `hollow.js`, `acts.js` | Paper, camera, signs and captions; Wick, Hoppy and the hollow by day or at dusk; hops, arrows and rings |
| `shared/plan.py` | A guessed timeline, to check the drawing before the voices are made |
| `shared/say.py` | Records each sentence with Kokoro and reads it back with a speech checker |
| `shared/pace.py` | Lists sentences said too fast: `pace.py 235` |
| `shared/build.sh` | Lays out voices, music and effects (`sound.py`), then measures every pause (`pauses.py`) |
| `shared/render.js`, `render.sh` | Stills to look at first, then the whole film |

From a film's folder:

    python3 ../shared/plan.py && node ../shared/render.js . sheet /tmp/sheet.jpg 1 12 30
    python3 ../shared/say.py                    # LOOK marks a sentence to say again
    bash ../shared/build.sh                     # must end with "all pauses are there"
    bash ../shared/render.sh ../../<id>/film.mp4

`build.sh` prints `pauseAt` and `resumeAt`: copy them into `videos/videos.js`. Recordings and mixes stay out of the repo.

**You need:** Python with numpy, scipy, onnxruntime and kokoro-onnx, ffmpeg, Node with `@napi-rs/canvas`, the fonts Comic Relief and Baloo 2, and a model folder (`KOKORO_DIR`, default `/tmp/voices`) holding:

- `kokoro-v1.0.onnx` and `voices-v1.0.bin` from github.com/thewh1teagle/kokoro-onnx (the model from release `model-files-v1.1`, see `shared/voice-make/speak.py`)
- `asr/`: `sherpa-onnx-nemo-ctc-en-conformer-small` unpacked from the `asr-models` release of github.com/k2-fsa/sherpa-onnx, for reading the lines back

**To use a real person's voice:** record each sentence as a 24 kHz mono 16-bit `p_<line>_<n>.wav`, then run `build.sh` and `render.sh`. The pictures move to fit the new timing.

## What makes a film ours
1. It starts with someone being wrong, or wanting something. Not with a definition.
2. It stops and asks for a guess before showing the answer.
3. It uses a real thing first, and writes the numbers after.
4. It has one line worth repeating.
5. It ends on a new question, then sends the child to the lesson that answers it.
6. Only our own characters, drawn as paper cut-outs: Wick asks and shows, Hoppy is the one who gets it wrong.

## Checks learned from the first film
- **Calm voices, and a real break after every sentence.** The voice runs sentences together whatever the punctuation says ("Ha! I've got" had 0.07 seconds between them), so each one is recorded on its own and `film.py` says how long the silence after it is: 0.5 to 0.6 seconds after a cry like "Ha!", 0.65 to 0.8 between sentences, 0.2 to 0.35 for a breath inside one. `pauses.py` measures them in the finished sound.
- **Don't hint before the guess.** The question is neutral, and everything needed to work it out is on screen.
- **Move in close** for a feeling or a detail, then back out to compare.
- **Nothing floats and nothing covers a face.** Put things on the table or the board.
- **Labels must be readable on a phone.**
- **The last question shows everything needed to answer it,** including the whole.
