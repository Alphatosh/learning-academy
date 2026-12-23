# How the videos are made

Each film has a folder here (its source) and a folder in `videos/` (the finished `film.mp4` and `poster.jpg`). Everything films have in common is in `shared/`, so a fix there helps every film.

| File | What it does |
|---|---|
| `<film>/film.py` | The script (who speaks, the caption, how to say it), the pauses, and when things happen |
| `<film>/film.html` | The film's own drawing. Open `film.html#20` to see second 20 |
| `shared/stage.js` | Paper, Pip and Hoppy, camera, signs, captions, fraction tags, the wooden board |
| `shared/voice.py` | Speaks each line with Kokoro (open-source voice) and transcribes it back as a check |
| `shared/sound.py` | Timeline, plucked strings, sound effects; warns about lines that are too fast |
| `shared/render.py` | Draws 12 pictures a second and joins them with the sound |

From a film's folder:

    python3 ../shared/voice.py && python3 ../shared/sound.py
    python3 ../shared/render.py sheet.jpg 1 12 30          # look at a few moments first
    python3 ../shared/render.py ../../cookies/film.mp4

`sound.py` prints `pauseAt` and `resumeAt`: copy them into `videos/videos.js`.

**You need:** Python with numpy, scipy, onnxruntime, OpenCV and Playwright (Chromium), ffmpeg, the font Comic Relief, and a model folder (`KOKORO_DIR`, default `/tmp/voices`) holding:

- `kokoro.onnx` and `voices.bin`: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the `model-files-v1.0` release of github.com/thewh1teagle/kokoro-onnx
- `asr/`: `sherpa-onnx-nemo-ctc-en-conformer-small` unpacked from the `asr-models` release of github.com/k2-fsa/sherpa-onnx (only for the check)

**To use a real person's voice:** record each line as a 24 kHz mono 16-bit `v_<id>.wav`, put its length in seconds in `durs.json` (`{"open": 2.4, …}`), then run `sound.py` and `render.py`. The pictures move to fit the new timing.

## What makes a film ours
1. It starts with someone being wrong, or wanting something. Not with a definition.
2. It stops and asks for a guess before showing the answer.
3. It uses a real thing first, and writes the numbers after.
4. It has one line worth repeating.
5. It ends on a new question, then sends the child to the lesson that answers it.
6. Only Academy characters, drawn as paper cut-outs.

## Checks learned from the first film
- **Calm voices:** about 150 words a minute, and a real pause after each new idea. One idea per line.
- **Don't hint before the guess.** The question is neutral, and everything needed to work it out is on screen.
- **Move in close** for a feeling or a detail, then back out to compare.
- **Nothing floats and nothing covers a face.** Put things on the table or the board.
- **Labels must be readable on a phone.**
- **The last question shows everything needed to answer it,** including the whole.
