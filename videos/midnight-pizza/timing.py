# Word times from align.py, pinned to the known start of every dialogue part; plus a mouth track (30 fps) for lip sync.
import json, re, numpy as np, soundfile as sf
W = json.load(open('audio/words_new.json')); L = json.load(open('audio/lines.json')); i = 0
for p in L:
    n = len(p['text'].replace('...', '... ').split()); ws = W[i:i + n]; i += n
    L0, span = p['start'], p['end'] - p['start']; chars = np.cumsum([0] + [len(w['w']) + 1 for w in ws]); guess = L0 + span * chars / chars[-1]
    for k, w in enumerate(ws):
        s = w['s'] if abs(w['s'] - guess[k]) < .45 and k else guess[k]
        w['s'] = round(float(max(s, ws[k - 1]['s'] + .08) if k else L0), 3); w['who'] = p['who']
    for k, w in enumerate(ws): w['e'] = ws[k + 1]['s'] if k + 1 < n else round(p['end'] + .15, 3)
assert i == len(W), (i, len(W))
json.dump(W, open('audio/words_new.json', 'w'), indent=0)
def track(f):
    x, sr = sf.read(f); h = sr / 30; e = np.array([np.sqrt(np.mean(x[int(k * h):int((k + 1) * h)] ** 2)) for k in range(int(len(x) / h))]); return e / max(e.max(), 1e-6)
open('web/words.js', 'w').write('const WORDS=' + json.dumps(W) + ';\nconst LINES=' + json.dumps(L) + ';\nconst VOICE=' + json.dumps([round(float(min(1, v * 1.5)), 2) for v in track('audio/vo.wav')]) + ';\nconst SCREAM=' + json.dumps([round(float(v), 2) for v in track('audio/scream.wav')]) + ';')
open('web/warp.js', 'w').write('window.WARP=null;')
