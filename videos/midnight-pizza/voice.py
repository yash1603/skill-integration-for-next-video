# Two-voice dialogue: each line is spoken by MAX or BONES and placed at its scene time. Writes audio/vo.wav (dialogue + screams).
import json, os, sys, numpy as np, soundfile as sf
from scipy import signal
HERE = os.path.dirname(os.path.realpath(__file__)); os.chdir(HERE)
KIT = os.path.realpath(os.path.join(HERE, '..', '..', 'animation-skills', 'kit'))
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader
k = Kokoro(f'{KIT}/models/kokoro-v1.0.onnx', f'{KIT}/models/voices-v1.0.bin',
           espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=espeakng_loader.get_data_path()))
DUR = 50.0
MAX, BONES = ('am_puck', 1.0, 1.07), ('bm_george', 1.02, .88)   # voice, speed, pitch factor
# (voice, [(text, start second), ...])
CUES = [(MAX, [("Who's knocking at my door, at midnight?!", .45)]),
        (BONES, [("Hey, Max!", 9.25), ("Open up!", 10.9), ("I've got pizza!", 12.4)]),
        (MAX, [("Wait...", 15.3), ("You're dead!", 16.7), ("Why are you delivering pizza?!", 18.4)]),
        (BONES, [("Because even dead people get hungry!", 21.9)]),
        (MAX, [("Okay... give me that pizza!", 28.5)]),
        (MAX, [("Finally!", 35.3), ("Pepperoni!", 36.8)]),
        (BONES, [("Surprise!", 42.25), ("That's your delivery driver!", 43.5)])]
SR = 24000
vo = np.zeros(int(DUR * SR)); meta = []
def say(text, v):
    name, speed, pitch = v
    x, sr = k.create(text, voice=name, speed=speed / pitch, lang='en-us')
    i = np.where(np.abs(x) > .01)[0]; x = x[max(0, i[0] - 400): i[-1] + 1400].astype(float)
    x = signal.resample(x, int(len(x) / pitch))
    if v is BONES:   # hollow, slightly rattly skull voice
        t = np.arange(len(x)) / SR
        x = x * (1 + .1 * np.sin(2 * np.pi * 31 * t)); y = np.concatenate([x, np.zeros(SR // 3)])
        for d, g in ((.011, .35), (.047, .2), (.083, .12), (.13, .07)):
            n = int(d * SR); y[n:n + len(x)] += x * g
        x = y
    return x / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * .13
for v, parts in CUES:
    for text, at in parts:
        x = say(text, v); i = int(at * SR); vo[i:i + len(x)] += x[:len(vo) - i]
        meta.append({'who': 'max' if v is MAX else 'bones', 'text': text, 'start': at, 'end': round(at + len(x) / SR, 2)}); print(meta[-1])
vo = np.tanh(vo * 1.1)
sf.write('audio/vo.wav', vo, SR); json.dump(meta, open('audio/lines.json', 'w'), indent=1)
def scream(dur, f0=430, seed=1):   # formant "AAAH"
    R = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + .55 * np.minimum(1, t / .18) - .3 * (t / dur) ** 2) * (1 + .025 * np.sin(2 * np.pi * 7.5 * t)) * (1 + .012 * signal.lfilter([.02], [1, -.98], R.standard_normal(n)) * 7)
    ph = np.cumsum(f) / SR; src = 2 * (ph % 1) - 1 + .25 * R.standard_normal(n); y = np.zeros(n)
    for fc, bw, g in ((950, 160, 1), (1450, 200, .8), (2900, 300, .45), (3900, 400, .3)):
        b, a = signal.iirpeak(fc, fc / bw, fs=SR); y += g * signal.lfilter(b, a, src)
    y *= np.minimum(1, t / .03) * np.minimum(1, (dur - t) / .25); return y / np.abs(y).max()
s = np.zeros_like(vo)
for at, d, f, g in ((39.5, 1.9, 420, .6), (45.75, 2.1, 460, .65)):
    x = scream(d, f, int(at)); i = int(at * SR); s[i:i + len(x)] += x * g
sf.write('audio/scream.wav', s, SR)
