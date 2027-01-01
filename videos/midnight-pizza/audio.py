import numpy as np, soundfile as sf, json
from scipy import signal
SR = 44100
DUR = 50.6
def toNew(x): return x
N = int(DUR * SR)
rng = np.random.default_rng(3)
def T(n): return np.arange(n) / SR
def env(n, a=.005, d=.2, curve=4):
    t = T(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4)); return e
def place(buf, x, at, g=1.0):
    i = int(toNew(at) * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)

# ---------------- SFX ----------------
def whoosh(dur=.35, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 250, 1200), bp(x, 1500, 6000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * e * 1.6
def thud(f0=70, dur=.35, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * .6
    return x * g
def clang(f0=520, dur=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for k, (r, a, d) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]):
        x += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * d)
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 60) * .8
    return x * .5 + thud(90, dur, .7)[:n]
def pluck(f, dur=.5, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * .5 * (buf[i % p] + buf[(i + 1) % p]) * .996 if False else .5 * (buf[i % p] + buf[(i + 1) % p]) * .995
    return out
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): n = int(.04 * SR); t = T(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet():
    out = np.zeros(int(1.2 * SR))
    for i in range(4):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .25)
    return out
def scribble(dur=.18):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / dur) * .5
def riser(dur=2.8):
    n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.5))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(n), 800, 5000) * .3 * (t / dur)
    return x * (t / dur) ** 2
def waves(dur):
    n = int(dur * SR); t = T(n); x = lp(rng.standard_normal(n), 700, 2)
    return x * (0.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .5
def heartbeat():
    out = np.zeros(int(.8 * SR)); place(out, thud(55, .3, .8), 0); place(out, thud(50, .3, .6), .22); return out

def midi(m): return 440 * 2 ** ((m - 69) / 12)
plk_cache = {}
def pizz(m, dur=.45, g=1.0):
    k = ('pz', m, round(dur, 2))
    if k not in plk_cache:
        x = pluck(midi(m), dur); n = len(x); t = T(n)
        x = bp(x, 180, 3500) * np.exp(-t * 7) + bp(rng.standard_normal(n), 1500, 5000) * np.exp(-t * 300) * .15
        plk_cache[k] = x / (np.max(np.abs(x)) + 1e-9)
    return plk_cache[k] * g
def glock(m, dur=1.2, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    return x * np.exp(-t * 3.5) * np.minimum(1, t / .002) * .5 * g
def reed(m, dur=.22, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m); ph = (f * t) % 1
    x = lp(np.sign(np.sin(2 * np.pi * ph)) * .6 + (2 * ph - 1) * .4, 900)
    return x * np.minimum(1, t / .015) * np.exp(-t * 6) * np.minimum(1, (dur - t) / .03) * .5 * g
def strings(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    x = lp(x / (len(ms) * 3), 1100); e = np.minimum(1, t / .5) * np.minimum(1, (dur - t) / .5)
    return x * e * g

# ---------------- cues ----------------
def knock():
    n = int(.35 * SR); t = T(n); x = np.zeros(n)
    for f, a, d in ((118, 1, 20), (236, .6, 30), (410, .45, 45), (760, .25, 70)): x += a * np.sin(2 * np.pi * f * t * (1 + .25 * np.exp(-t * 60))) * np.exp(-t * d)
    return x + bp(rng.standard_normal(n), 300, 2600) * np.exp(-t * 90) * 1.2
def creak(dur, f0=90, f1=210):   # stick-slip: irregular clicks through a wooden resonance
    n = int(dur * SR); x = np.zeros(n); t = 0
    while t < dur - .02:
        k = t / dur; x[int(t * SR)] += .6 + .4 * rng.random(); t += 1 / (f0 + (f1 - f0) * np.sin(np.pi * k) * (.8 + .4 * np.sin(k * 23))) * (1 + .12 * rng.standard_normal())
    y = bp(x, 420, 760) * 2 + bp(x, 1300, 2100) * 1.4 + bp(x, 2900, 3600) * .6; y *= np.sin(np.pi * np.arange(n) / n) ** .5
    return y / np.abs(y).max() * .7
def bell(f=196, dur=3.0):
    n = int(dur * SR); t = T(n); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((.5, .5, 1), (1, 1, 1.4), (1.19, .6, 2), (1.5, .35, 2.4), (2, .5, 3), (2.74, .25, 5), (4.1, .15, 8))) * .4
def growl(dur=1.1):
    n = int(dur * SR); t = T(n); f = 62 + 26 * np.sin(2 * np.pi * 2.3 * t) + 12 * np.sin(2 * np.pi * 7 * t); ph = np.cumsum(f) / SR
    return lp(2 * (ph % 1) - 1, 520) * (.55 + .45 * np.sin(2 * np.pi * 17 * t)) * np.sin(np.pi * t / dur) * 1.1
def clack(): n = int(.05 * SR); t = T(n); return (np.sin(2 * np.pi * 1500 * t) + .6 * np.sin(2 * np.pi * 2450 * t)) * np.exp(-t * 130)
def sting(ms, dur=1.5):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms: ph = np.cumsum(midi(m) * (1 + .006 * np.sin(2 * np.pi * 7 * t))) / SR; x += 2 * (ph % 1) - 1
    return lp(x / len(ms), 3200) * np.exp(-t * 2.4) * np.minimum(1, t / .005)
def wind(dur):
    n = int(dur * SR); t = T(n); x = rng.standard_normal(n); return (bp(x, 250, 480) * (.5 + .5 * np.sin(2 * np.pi * t / 5.3)) + bp(x, 500, 900) * (.5 + .5 * np.sin(2 * np.pi * t / 3.7 + 1)) * .6) * np.minimum(1, t / .3) * np.minimum(1, (dur - t) / .3)
def zip_off(): n = int(.5 * SR); t = T(n); return np.sin(2 * np.pi * np.cumsum(300 + 2600 * (t / .5) ** 2) / SR) * np.exp(-t * 5) * .5

sfx, music = np.zeros(N), np.zeros(N)
for a in (0, .2): place(sfx, knock(), a, .3)
for a in np.arange(.5, 4, 1): place(sfx, tick(), a, .3)
for a in (2.9, 3.5): place(sfx, bell(), a, .55)
for a in (4.5, 5.2, 5.9): place(sfx, knock(), a, 1.5); place(sfx, thud(62, .4), a, .9); place(sfx, tick(), a + .06, .5)
place(sfx, whoosh(.6), 7.05, .35); place(sfx, boing(380, .35), 7.95, .5); place(sfx, sting((62, 68, 74), .9), 7.95, .3)
for a, d in ((6.7, 2.3), (9, 6), (21.8, 6.4), (42.2, 3.5), (48, 2.6)): place(sfx, wind(d), a, .55)
place(sfx, sparkle_sfx(), 13.15, .45); place(sfx, creak(.4, 120, 260), 12.75, .3)
place(sfx, thud(50, .7), 16.68, 1.2); place(sfx, sting((50, 56, 62, 68), 1.4), 16.68, .5)
place(sfx, growl(), 25.1, 1.3); place(sfx, growl(.6), 26.3, .5)
for i in range(4): place(sfx, pop(420 + i * 90), 25.5 + i * .22, .55)
for a in np.arange(26.4, 28, .1): place(sfx, clack(), a, .16)
place(sfx, creak(1.45), 30.7, 1.0); place(sfx, thud(70, .3), 32.2, .5); place(sfx, whoosh(.5), 32.45, .3); place(sfx, pop(500), 33.9, .5); place(sfx, sparkle_sfx(), 34.1, .3)
n = int(.7 * SR); place(sfx, bp(rng.standard_normal(n), 900, 3500) * np.sin(np.pi * T(n) / .7) ** 2, 35.95, .35)
place(sfx, creak(1.0, 60, 150), 38.1, .9); place(sfx, riser(1.0), 38.05, .5)
place(sfx, sting((62, 63, 69, 75, 81), 1.8), 39.05, .9); place(sfx, thud(48, .8), 39.05, 1.3); place(sfx, boing(500, .4), 39.08, .4)
for a in np.arange(41.55, 42.15, .11): place(sfx, clack(), a, .5)
place(sfx, pop(700), 43.3, .6); place(sfx, sparkle_sfx(), 42.35, .5); place(sfx, chime(1046, 1), 42.3, .4)
for a in np.arange(45.75, 46.5, .1): place(sfx, thud(140, .08), a, .5)
place(sfx, zip_off(), 46.55, .7); place(sfx, whoosh(.5), 46.6, .6); place(sfx, thud(60, .4), 47.0, .7)
for a in np.arange(46.9, 47.9, .13): place(sfx, clack(), a, .3)
place(sfx, bell(147, 2.5), 48.05, .6)
for w in (2.6, 6.7, 15, 18.2, 21.8, 28.2, 35, 42.2, 48): place(sfx, whoosh(.36), w - .22, .3)

# ---------------- music: sneaky minor pizzicato + music box ----------------
BEAT = 60 / 108
walk = [38, 45, 41, 44, 38, 45, 46, 45, 36, 43, 39, 42, 37, 44, 45, 33]
box = [(0, 74), (1, 77), (1.5, 76), (2, 74), (3, 73), (4, 74), (5, 81), (6, 80), (7, 77)]
def creep(t0, t1, g=1.0, mel=True):
    t, i = t0, 0
    while t < t1 - .05:
        place(music, pizz(walk[i % 16], .5, .9), t, g); place(music, reed(walk[i % 16] + 12, .18, .35), t, g)
        if i % 2: [place(music, pizz(m, .3, .25), t, g) for m in ((62, 65, 69) if i % 16 < 8 else (61, 64, 70))]
        if mel and i % 8 == 0: [place(music, glock(m, 1.3, .4), t + b * BEAT, g) for b, m in box if t + b * BEAT < t1]
        t += BEAT; i += 1
creep(0, 4.35, .8); creep(6.7, 16.55, .8)
place(music, strings((38, 45, 51), 2.6, .4), 4.2)
creep(18.3, 24.9, .7, False); creep(28.2, 30.6, .8, False)
place(music, strings((38, 50, 57, 63), 4.3, .5), 30.6)
creep(35, 38, .9); creep(42.3, 45.6, 1.0)
t = 45.75; i = 0
while t < 47.9: place(music, pizz((50, 57, 53, 56)[i % 4], .25, 1), t, 1.1); t += BEAT / 2; i += 1
creep(48.05, 50.2, .9)
music = lp(music, 6000)

# ---------------- mix ----------------
def load(p): x, sr = sf.read(p); x = signal.resample_poly(x, SR, sr); y = np.zeros(N); y[:min(N, len(x))] = x[:N]; return y
VO = hp(load('audio/vo.wav'), 80); VO = np.tanh(VO / np.abs(VO).max() * 1.6) * .75
SC = load('audio/scream.wav')
duck = 1 - .5 * np.clip(lp(np.abs(VO), 6) / .05, 0, 1)
mix = VO + SC * .55 + music * .24 * duck + sfx * .5 * (.55 + .45 * duck)
d1, d2 = int(.013 * SR), int(.019 * SR); wet = lp(sfx * .5 + SC * .5, 3000)
L = mix + .18 * np.roll(wet, d1 * 3); R = mix + .18 * np.roll(wet, d2 * 3)
out = np.stack([L, R], 1); fl = int(.35 * SR); out[-fl:] *= np.linspace(1, 0, fl)[:, None]
sf.write('audio/mix.wav', out / np.abs(out).max() * .9, SR); print('mix', out.shape)
