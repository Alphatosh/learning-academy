"""Record a room's lines in the Academy voice (Kokoro af_heart, Pip's voice in the films) as small MP3 clips.

Usage, from the repo root:   python3 shared/voice-make/make.py science-explorers/float [--jobs 4]

It reads the room's lines from <room>/voice/heard.json (found by playing the room with harvest.js) and
<room>/voice/lines.js (listed by hand, if the room has one), cuts each line into pieces with shared/voice.js (so the page
and this script cut lines the same way), records each new piece once, then packs the room's clips into a few large files
with shared/voice-make/pack.js, which writes <room>/voice/clips.js (piece → clip, and which pack holds each clip).
A clip's file name comes from its words and the voice settings, so changing a line or the voice records it again and
unchanged clips are kept. Clips nothing uses any more are deleted. Then run  node shared/voice-make/offline-list.js .

A clip recorded somewhere else (another branch, say) that sits loose in <room>/voice/ as <10 hex>.mp3 is used as it is:
nothing is recorded again, so this script then only needs Node and Python, not Kokoro, and packs it with the rest.
A stopped run can be started again: it goes on from the clips it already made.

You need: Node, ffmpeg, and Python with numpy and kokoro-onnx (pip install kokoro-onnx), and the model folder
KOKORO_DIR (default /tmp/voices) holding kokoro-v1.0.onnx and voices-v1.0.bin from the model-files-v1.1 release of
github.com/thewh1teagle/kokoro-onnx. How a piece is said and cut is in shared/voice-make/speak.py.
"""
import sys, os, re, json, hashlib, subprocess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
VOICE, SPEED, MAKER = 'af_heart', 0.85, 2   # as in speak.py. MAKER goes up when the way of recording changes, so clips are made again
LEAD = 0.06                              # seconds of quiet before a piece
TAIL, TAIL_LIST, TAIL_OR = 0.30, 0.16, 0.08   # and after a sentence, after a choice in a list, and after the "or" between choices
KBPS = 40                                # mono MP3; about 5 KB a second
# How to say a word the voice gets wrong: written words → words to say (the page still shows the written words).
SAYAS = {'St. ': 'Saint '}       # St. John's, St. Lawrence

room = sys.argv[1].rstrip('/')
jobs = int(sys.argv[sys.argv.index('--jobs') + 1]) if '--jobs' in sys.argv else 1
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
out = os.path.join(root, room, 'voice')
lines = []
if os.path.exists(os.path.join(out, 'heard.json')):          # found by playing the room: shared/voice-make/harvest.js
    lines += json.load(open(os.path.join(out, 'heard.json')))
if os.path.exists(os.path.join(out, 'lines.js')):            # listed by hand
    lines += json.loads(subprocess.check_output(['node', os.path.join(out, 'lines.js')], cwd=root))
page = os.path.join(root, room, 'index.html')
if os.path.exists(page) and 'shared/guide.js' in open(page, encoding='utf-8').read():   # "Tap Next to go on." and the like
    lines += json.loads(subprocess.check_output(['node', '-e', 'const G=require("./shared/guide.js");console.log(JSON.stringify([...Object.values(G.LINES),...(G.HOW[process.argv[1]]||[]).map(h=>h[1])]))', room], cwd=root))
lines = list(dict.fromkeys(lines))
pieces = json.loads(subprocess.check_output(['node', '-e', '''
const V=require(process.argv[1]),L=JSON.parse(require('fs').readFileSync(0,'utf8')),m=new Map();
for(const l of L)for(const p of V.split(l)){const k=V.key(p);if(!m.has(k))m.set(k,p)}
console.log(JSON.stringify([...m].map(([k,t])=>({k,t}))))''', os.path.join(root, 'shared', 'voice.js')],
    input=json.dumps(lines).encode(), cwd=root))

def name(k):
    return hashlib.sha1(f'{VOICE}|{SPEED}|{MAKER}|{LEAD}|{TAIL}|{TAIL_LIST}|{TAIL_OR}|{KBPS}|{k}'.encode()).hexdigest()[:10] + '.mp3'

pack = os.path.join(root, 'shared', 'voice-make', 'pack.js')
have = set(json.loads(subprocess.check_output(['node', pack, room, '--have'], cwd=root)))   # in the room's packs or loose
todo = [p for p in pieces if name(p['k']) not in have]
print(f'{len(lines)} lines, {len(pieces)} pieces, {len(todo)} to record')

def words(t):
    """The words to say for a piece."""
    for a, b in SAYAS.items(): t = t.replace(a, b)
    t = re.sub('[\U0001F000-\U0001FFFF\u2190-\u21FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F]', '', t).strip() or t   # emoji aren't said
    t = t.replace('"', '').lstrip(' .,!?;:').rstrip() or t   # nor are quotation marks, or a mark in front
    return t if t[-1] in '.!?' else t.rstrip(',;:…') + ','       # a choice in a list: say it like one ("The coin, ...")

def record(part, threads):
    import numpy as np
    import speak
    S = speak.Speaker(os.environ.get('KOKORO_DIR', '/tmp/voices'), threads)
    bad = 0
    for i, a in S.all([words(p['t']) for p in part]):
        p = part[i]
        if a is None:
            bad += 1; print('NOT RECORDED (no clean cut):', p['t'], flush=True); continue
        tail = TAIL_OR if p['k'] == 'or' else TAIL if words(p['t'])[-1] in '.!?' else TAIL_LIST
        a = np.concatenate([np.zeros(int(LEAD * speak.SR)), a, np.zeros(int(tail * speak.SR))])
        f = os.path.join(out, name(p['k']))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(speak.SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame',
                        '-b:a', f'{KBPS}k', '-ar', '24000', '-f', 'mp3', f + '.part'], input=(a * 32767).astype(np.int16).tobytes(), check=True)
        os.replace(f + '.part', f)                         # so a run that is stopped never leaves half a clip
        print(f'{len(a)/speak.SR:5.2f}s  {p["t"]}', flush=True)
    return bad

if todo:
    import random
    os.makedirs(out, exist_ok=True)
    random.Random(1).shuffle(todo)                         # neighbours from different lessons, and long and short ones mixed
    if jobs > 1:
        from concurrent.futures import ProcessPoolExecutor
        import multiprocessing
        with ProcessPoolExecutor(jobs, mp_context=multiprocessing.get_context('fork')) as pool:
            bad = sum(pool.map(record, [todo[n::jobs] for n in range(jobs)], [1] * jobs))
    else:
        bad = record(todo, 0)
    if bad: sys.exit(f'{bad} pieces were not recorded; nothing was packed.')

clips = {p['k']: name(p['k']) for p in sorted(pieces, key=lambda p: p['k'])}
os.makedirs(out, exist_ok=True)
subprocess.run(['node', pack, room, '--map', '--note', f'{VOICE}, speed {SPEED}'], input=json.dumps(clips).encode(), cwd=root, check=True)
