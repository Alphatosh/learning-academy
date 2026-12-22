# How the videos are made

Each film has a folder here (its source) and a folder in `videos/` (the finished `film.mp4` and `poster.jpg`).

| File | What it does |
|---|---|
| `lines.py` | The script: who speaks, the caption, and how to say it |
| `voice.py` | Speaks each line with Kokoro (open-source voice), saves `v_<id>.wav`, and transcribes it back as a check |
| `sound.py` | Puts the lines on a timeline, adds plucked strings and sound effects, writes `mix.wav` and `timeline.js` |
| `film.html` | Draws the paper cut-out scene at any moment (open `film.html#20` to see second 20) |
| `render.py` | Draws 12 pictures a second and joins them with the sound |

From a film's folder:

    python3 voice.py && python3 sound.py && python3 render.py ../../sandwich/film.mp4

**You need:** Python with numpy, scipy, onnxruntime and Playwright (Chromium), ffmpeg, the font Comic Relief, and a model folder (`KOKORO_DIR`, default `/tmp/voices`) holding:

- `kokoro.onnx` and `voices.bin`: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the `model-files-v1.0` release of github.com/thewh1teagle/kokoro-onnx
- `asr/`: `sherpa-onnx-nemo-ctc-en-conformer-small` unpacked from the `asr-models` release of github.com/k2-fsa/sherpa-onnx (only for the check)

**To use a real person's voice:** record each line as a 24 kHz mono 16-bit `v_<id>.wav`, put its length in seconds in `durs.json` (`{"open": 2.4, …}`), then run `sound.py` and `render.py`. The pictures move to fit the new timing.

**After a new timing:** copy `ask` + 1.3 and `askEnd` from `timeline.js` into `pauseAt` and `resumeAt` in `videos/videos.js`.

## What makes a film ours
1. It starts with someone being wrong, or wanting something. Not with a definition.
2. It stops and asks for a guess before showing the answer.
3. It uses a real thing first, and writes the numbers after.
4. It has one line worth repeating.
5. It ends on a new question, then sends the child to the lesson that answers it.
6. Only Academy characters, drawn as paper cut-outs.
