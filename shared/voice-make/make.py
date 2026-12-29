"""Record a room's lines in the Academy voice (Kokoro af_heart, Pip's voice in the films) as small MP3 clips.

Usage, from the repo root:   python3 shared/voice-make/make.py science-explorers/float

It reads the room's lines from <room>/voice/heard.json (found by playing the room with harvest.js) and
<room>/voice/lines.js (listed by hand, if the room has one), cuts each line into pieces with shared/voice.js (so the page
and this script cut lines the same way), records each new piece once, then packs the room's clips into a few large files
with shared/voice-make/pack.js, which writes <room>/voice/clips.js (piece → clip, and which pack holds each clip).
A clip's file name comes from its words and the voice settings, so changing a line or the voice records it again and
unchanged clips are kept. Clips nothing uses any more are deleted. Then run  node shared/voice-make/offline-list.js .

A clip recorded somewhere else (another branch, say) that sits loose in <room>/voice/ as <10 hex>.mp3 is used as it is:
nothing is recorded again, so this script then only needs Node and Python, not Kokoro, and packs it with the rest.

You need: Node, ffmpeg, and Python with numpy and kokoro-onnx (pip install kokoro-onnx), and the model folder
KOKORO_DIR (default /tmp/voices) holding kokoro-v1.0.onnx and voices-v1.0.bin from the model-files-v1.0 release of
github.com/thewh1teagle/kokoro-onnx (the same files the films use; see videos/make/README.md).
"""
import sys, os, re, json, hashlib, subprocess

VOICE, SPEED = 'af_heart', 0.82          # calm for ages 4 to 8: about 150 words a minute
LEAD, TAIL = 0.06, 0.30                  # seconds of quiet before and after a piece, so pieces join like sentences
KBPS = 40                                # mono MP3; about 5 KB a second
# How to say a word the voice gets wrong: written words → words to say (the page still shows the written words).
SAYAS = {'St. ': 'Saint '}       # St. John's, St. Lawrence

room = sys.argv[1].rstrip('/')
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
out = os.path.join(root, room, 'voice')
lines = []
if os.path.exists(os.path.join(out, 'heard.json')):          # found by playing the room: shared/voice-make/harvest.js
    lines += json.load(open(os.path.join(out, 'heard.json')))
if os.path.exists(os.path.join(out, 'lines.js')):            # listed by hand
    lines += json.loads(subprocess.check_output(['node', os.path.join(out, 'lines.js')], cwd=root))
page = os.path.join(root, room, 'index.html')
if os.path.exists(page) and 'shared/guide.js' in open(page, encoding='utf-8').read():   # "Tap Next to go on." and the like
    lines += json.loads(subprocess.check_output(['node', '-p', 'JSON.stringify(Object.values(require("./shared/guide.js").LINES))'], cwd=root))
lines = list(dict.fromkeys(lines))
pieces = json.loads(subprocess.check_output(['node', '-e', '''
const V=require(process.argv[1]),L=JSON.parse(require('fs').readFileSync(0,'utf8')),m=new Map();
for(const l of L)for(const p of V.split(l)){const k=V.key(p);if(!m.has(k))m.set(k,p)}
console.log(JSON.stringify([...m].map(([k,t])=>({k,t}))))''', os.path.join(root, 'shared', 'voice.js')],
    input=json.dumps(lines).encode(), cwd=root))

def name(k):
    return hashlib.sha1(f'{VOICE}|{SPEED}|{LEAD}|{TAIL}|{KBPS}|{k}'.encode()).hexdigest()[:10] + '.mp3'

pack = os.path.join(root, 'shared', 'voice-make', 'pack.js')
have = set(json.loads(subprocess.check_output(['node', pack, room, '--have'], cwd=root)))   # in the room's packs or loose
todo = [p for p in pieces if name(p['k']) not in have]
print(f'{len(lines)} lines, {len(pieces)} pieces, {len(todo)} to record')
if todo:
    import numpy as np
    from kokoro_onnx import Kokoro
    d = os.environ.get('KOKORO_DIR', '/tmp/voices')
    K = Kokoro(d + '/kokoro-v1.0.onnx', d + '/voices-v1.0.bin')
    SR = 24000
    import random; random.shuffle(todo)                    # two runs on one room share the work instead of doing it twice
    for p in todo:
        if os.path.exists(os.path.join(out, name(p['k']))): continue
        t = p['t']
        for a, b in SAYAS.items(): t = t.replace(a, b)
        t = re.sub('[\U0001F000-\U0001FFFF\u2190-\u21FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F]', '', t).strip() or t   # emoji aren't said
        if t == 'or': t = 'or,'
        elif t[-1] not in '.!?': t += ','            # a choice in a list: say it like one ("The coin, ...")
        a, sr = K.create(t, voice=VOICE, speed=SPEED, lang='en-us')
        i = np.where(abs(a) > .01)[0]; a = a[max(0, i[0] - 240):i[-1] + 600]
        loud = a[abs(a) > .02]; a = np.clip(a * .12 / np.sqrt(np.mean(loud ** 2)), -.95, .95)   # every piece equally loud
        a = np.concatenate([np.zeros(int(LEAD * sr)), a, np.zeros(int(TAIL * sr))])
        pcm = (a * 32767).astype(np.int16).tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', f'{KBPS}k', '-ar', '24000', os.path.join(out, name(p['k']))],
                       input=pcm, check=True)
        w = len(p['t'].split()) / (len(a) / sr) * 60
        print(f'{len(a)/sr:5.2f}s {w:4.0f}wpm  {p["t"]}')

clips = {p['k']: name(p['k']) for p in sorted(pieces, key=lambda p: p['k'])}
os.makedirs(out, exist_ok=True)
subprocess.run(['node', pack, room, '--map', '--note', f'{VOICE}, speed {SPEED}'], input=json.dumps(clips).encode(), cwd=root, check=True)
