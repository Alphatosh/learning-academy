"""Say pieces of text in the Academy voice, with clean starts and ends. Used by make.py.

Kokoro says a very short text badly when it is said on its own: "Tap it." came out with a stray sound before the first word
and a hard, clicked last "t". People don't talk in single words, and neither did the recordings that the model learned from.
So a piece is never recorded alone. A few pieces are said in one go, between a lead-in and a closing sentence, and each
piece is then cut out where the model says that it starts and ends. Each cut is checked: the voice has to be quiet there.
A choice in a list ("the boat,") runs on into whatever follows, so it is always the last thing said, with nothing after it.
A piece whose cut isn't quiet is said again with other neighbours, and then alone after each lead-in in turn. If none of those
is quiet enough, the quietest of them all is used, as long as it isn't bad.

The model has to be the one that reports how long each sound lasts: kokoro-v1.0.onnx from the model-files-v1.1 release of
github.com/thewh1teagle/kokoro-onnx (the one in model-files-v1.0 is the same voice, but doesn't report it)."""
import os
import numpy as np

SR = 24000
VOICE, SPEED = 'af_heart', 0.85          # calm for ages 4 to 8: about 150 words a minute
BEFORE, AFTER = ['Here is a picture.', 'We can all play.', 'This is how it goes.', 'Here we are now.'], 'Then we go on.'   # said around the pieces, and thrown away
GROUP = 5                                # pieces said in one go
MOST = 330                               # sounds in one go, at most: the voice starts to rush in longer texts
QUIET, WORST = -34, -24                           # dB against the piece's loudest moment: a cut has to be quieter than this
LOUD = .12                               # every piece is made equally loud (RMS of its spoken parts)


def rms(a, i, j):
    x = a[max(0, i):max(0, j)]
    return float(np.sqrt(np.mean(x ** 2) + 1e-12)) if len(x) else 1e-6


def db(x):
    return 20 * np.log10(max(x, 1e-6))


class Speaker:
    def __init__(self, folder, threads=0):
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        o = ort.SessionOptions()
        o.intra_op_num_threads = threads
        s = ort.InferenceSession(os.path.join(folder, 'kokoro-v1.0.onnx'), o, providers=['CPUExecutionProvider'])
        self.k = Kokoro.from_session(s, os.path.join(folder, 'voices-v1.0.bin'))
        if not self.k.has_timings:
            raise SystemExit('This kokoro-v1.0.onnx does not report how long each sound lasts. '
                             'Use the one from the model-files-v1.1 release (see shared/voice-make/speak.py).')
        self.style = self.k.get_voice_style(VOICE)

    def sounds(self, text):
        return self.k.tokenizer.phonemize(text, 'en-us').strip()

    def _say(self, phonemes):
        """Say these one after another → the sound, where each one starts and ends in it, and its last sound: (start, end, which)."""
        from kokoro_onnx.sliding import token_edges
        toks, spans, last = [], [], []
        for i, p in enumerate(phonemes):
            t = self.k.tokenizer.tokenize((' ' if i else '') + p)
            spans.append((len(toks), len(toks) + len(t)))
            w = (' ' if i else '') + p.rstrip(' .,!?;:')
            last.append((len(toks) + len(w), w[-1]))
            toks += t
        a, d = self.k._infer(toks, self.style[min(len(toks), len(self.style)) - 1], SPEED)
        e = token_edges(d, len(a))
        return a, [(int(e[1 + s]), int(e[1 + f])) for s, f in spans], [(int(e[n]), int(e[1 + n]), c) for n, c in last]

    def say(self, texts, lead=0):
        """texts → one sound for each (no silence around it), as float arrays, and how loud the louder of its
        two cuts is, in dB against its loudest moment. Only the last text may end in a comma."""
        last = texts[-1].endswith(',')
        ph = [self.sounds(t) for t in texts]
        out = [(None, 0)] * len(texts)
        a, spans, ends = self._say([self.sounds(BEFORE[lead])] + ph + ([] if last else [self.sounds(AFTER)]))
        step = 120                                                       # 5 ms
        def quietest(at, back, on):
            r = range(max(0, at - int(back * SR)), min(len(a) - 2 * step, at + int(on * SR)), step)
            return min(r, key=lambda i: rms(a, i, i + 2 * step)) + step
        cuts = [quietest(spans[n][0], .12, .06) for n in range(1, len(spans))] + ([len(a)] if last else [])
        for n in range(len(texts)):
            x = a[cuts[n]:cuts[n + 1]]
            if len(x) < SR // 10:
                continue
            top = max(rms(x, i, i + 240) for i in range(0, len(x) - 240, 240))
            s, e, c = ends[n + 1]
            out[n] = finish(x, s - cuts[n], e - cuts[n], c), max(db(rms(a, c - step, c + step)) - db(top) for c in cuts[n:n + 2] if c < len(a))
        return out

    def all(self, texts):
        """texts → yields (index, sound) for each, a few at a time."""
        left, best = list(range(len(texts))), {}
        size = [len(self.sounds(t)) for t in texts]
        for group, lead in [(GROUP, 0), (GROUP, 1)] + [(1, n) for n in range(len(BEFORE))]:
            again = []
            while left:
                g = [left.pop(0)]
                while left and len(g) < group and texts[g[-1]][-1] != ',' and sum(size[i] for i in g) + size[left[0]] < MOST:
                    g.append(left.pop(0))
                for i, (x, cut) in zip(g, self.say([texts[i] for i in g], lead)):
                    if x is not None and cut < QUIET:
                        yield i, x
                    else:
                        again.append(i)
                        if x is not None and cut < best.get(i, (0, WORST))[1]:
                            best[i] = x, cut
            left = again[::2] + again[1::2]
        for i in left:
            yield i, best.get(i, (None, 0))[0]


def finish(x, start, end, sound):
    """Trim the quiet at both ends, soften a clicked last letter, set the loudness, and fade the ends.
    start, end, sound: where the last sound of the last word is, and which one it is."""
    step = 120                                                           # 5 ms
    frames = [rms(x, i, i + step) for i in range(0, len(x) - step + 1, step)]
    top = max(rms(x, i, i + 240) for i in range(0, len(x) - 240, 240))
    stop = min(end + int(.03 * SR), len(x))                              # from here on it is faded away
    near = range(max(0, start - int(.02 * SR)) // step, min(len(frames), (end + int(.03 * SR)) // step))
    if sound in 'tkp' and near:
        # A last t, k or p is a silent gap and then a puff of air. Keep the puff well under the voice, and short.
        gap = min(near, key=lambda i: frames[i])
        after = range(gap, min(len(frames), gap + 30))                   # the puff comes within 0.15 s of the gap
        puff = max(after, key=lambda i: frames[i])
        if db(frames[gap]) - db(top) < -26 and puff > gap:
            x = x.copy()
            over = db(frames[puff]) - db(top) + 18
            if over > 0:
                x[gap * step:] *= 10 ** (-over / 20)
            stop = min(stop, puff * step + int(.04 * SR))
    # A long faint tail is a breath too, even inside the last sound's time: end soon after the last clear moment.
    clear = [i for i, r in enumerate(frames) if db(r) - db(top) > -28]
    if clear:
        stop = min(stop, clear[-1] * step + int(.12 * SR))
    x = x[:min(len(x), stop + int(.08 * SR))].astype(np.float32).copy()  # the voice often breathes out after a line: leave that off
    if len(x) > stop:
        x[stop:] *= np.linspace(1, 0, len(x) - stop) ** 2
    on = [i for i in range(0, len(x) - step, step) if db(rms(x, i, i + step)) - db(top) > -42]
    x = x[max(0, on[0] - 360):on[-1] + step + 720]                       # keep 15 ms before and 30 ms after
    loud = x[abs(x) > .02]
    x *= LOUD / np.sqrt(np.mean(loud ** 2))
    peak = np.max(np.abs(x))
    if peak > .95:                                                       # turn it down rather than cut the tops off
        x *= .95 / peak
    i, o = int(.008 * SR), int(.03 * SR)
    x[:i] *= np.linspace(0, 1, i) ** 2
    x[-o:] *= np.linspace(1, 0, o)
    return x
