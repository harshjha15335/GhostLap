"""Synthesize every sound effect for LANCE PARKED IT from scratch (numpy + stdlib wave).

All sounds are original, generated here, and released as CC0 (see CREDITS.md). They are
sound-ALIKES of common meme effects; none copies a recording, and the "shutdown" chime is an
original three-note motif, not any operating system's sound.

Run from reel-studio/:  python3 brainrot/sfx/make_sfx.py   → public/brainrot/sfx/*.wav (48 kHz mono)
Deterministic: fixed RNG seed.
"""
import os
import wave

import numpy as np

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "brainrot", "sfx")
rng = np.random.default_rng(18)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.1, shape=1.0):
    """attack/release envelope over n samples"""
    x = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    x[:na] = np.linspace(0, 1, na)
    x[-nr:] *= np.linspace(1, 0, nr) ** shape
    return x


def expdecay(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def lowpass(x, cutoff):
    """one-pole low-pass"""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def sweep(f0, f1, d, kind="sine"):
    tt = t(d)
    f = f0 * (f1 / f0) ** (tt / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    if kind == "saw":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if kind == "square":
        return np.sign(np.sin(ph))
    return np.sin(ph)


def tone(f, d, kind="sine", vib=0.0, vibf=5.5):
    tt = t(d)
    ph = 2 * np.pi * f * tt + (vib / vibf) * np.sin(2 * np.pi * vibf * tt) * f / 50
    if kind == "saw":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if kind == "square":
        return np.sign(np.sin(ph)) * 0.6
    if kind == "tri":
        return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    return np.sin(ph)


def noise(d):
    return rng.uniform(-1, 1, int(SR * d))


def cat(*xs):
    return np.concatenate(xs)


def sil(d):
    return np.zeros(int(SR * d))


def mix(*xs):
    n = max(len(x) for x in xs)
    out = np.zeros(n)
    for x in xs:
        out[: len(x)] += x
    return out


def write(name, x, peak=0.89):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) or 1
    x = x / m * peak
    pcm = (x * 32767).astype(np.int16)
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{name}.wav  {len(x) / SR:.2f}s")


S = {}

# vine-boom-alike: deep sine drop + saturated sub thump + short noise click
d = 1.6
x = sweep(110, 38, d) * expdecay(int(SR * d), 0.45)
x = np.tanh(3.2 * (x + 0.5 * sweep(55, 30, d) * expdecay(int(SR * d), 0.6)))
x[: int(0.01 * SR)] += noise(0.01) * 0.6
S["vine_boom"] = x

# bonk: hollow wooden knock (two inharmonic partials) + pitch bend
d = 0.5
n = int(SR * d)
S["bonk"] = (sweep(520, 380, d) * 0.9 + sweep(1310, 900, d) * 0.4) * expdecay(n, 0.08) + noise(d) * expdecay(n, 0.006) * 0.4

# original descending 3-note "shutdown" motif (soft pad), not any OS sound
notes = [(659.25, 0.28), (493.88, 0.28), (329.63, 0.7)]
S["shutdown"] = cat(*[(tone(f, dd) + 0.35 * tone(2 * f, dd, "tri")) * env(int(SR * dd), 0.02, dd * 0.7) for f, dd in notes])

# sad kazoo: buzzy saw with vibrato, falling "wah wah wah waaah"
kz = []
for f, dd in [(392, 0.32), (370, 0.32), (349, 0.32), (330, 0.9)]:
    buzz = tone(f, dd, "saw", vib=6 if dd > 0.5 else 2, vibf=6) * (0.6 + 0.4 * np.sign(tone(f * 2, dd)))
    kz.append(lowpass(buzz, 2600) * env(int(SR * dd), 0.02, 0.12))
S["sad_kazoo"] = cat(*kz)

# record scratch: band-limited noise with fast pitch wobble
d = 0.55
x = highpass(lowpass(noise(d), 3500), 500) * np.abs(np.sin(2 * np.pi * t(d) * 9)) ** 0.5
x += 0.5 * sweep(900, 200, d, "saw") * np.abs(np.sin(2 * np.pi * t(d) * 9))
S["record_scratch"] = x * env(int(SR * d), 0.005, 0.15)

# air horn: stacked detuned squares, three blasts
blast = lambda dd: lowpass(sum(tone(f, dd, "square") for f in (466, 470, 587, 591, 698)), 4000) * env(int(SR * dd), 0.01, 0.05)
S["air_horn"] = cat(blast(0.22), sil(0.06), blast(0.22), sil(0.06), blast(0.7))

# crickets: high chirps, amplitude-modulated trains
d = 2.6
car = tone(4700, d) * (np.sin(2 * np.pi * 32 * t(d)) > 0.2)
gate = (np.sin(2 * np.pi * 1.6 * t(d)) > 0.55).astype(float)
S["crickets"] = lowpass(car * gate, 6000) * 0.6 + lowpass(tone(5200, d) * (np.sin(2 * np.pi * 28 * t(d) + 1) > 0.3) * (np.sin(2 * np.pi * 1.3 * t(d) + 2) > 0.6), 6000) * 0.4

# reversing beeps: 1 kHz beeps
S["reverse_beeps"] = cat(*[cat(tone(1000, 0.22) * env(int(0.22 * SR), 0.004, 0.02), sil(0.22)) for _ in range(5)])

# car-lock chirp: two quick rising chirps
ch = lambda: sweep(1800, 3200, 0.07) * env(int(0.07 * SR), 0.002, 0.03)
S["lock_chirp"] = cat(ch(), sil(0.05), ch())

# gavel / stamp: woody thud
d = 0.35
n = int(SR * d)
S["gavel"] = (sweep(180, 90, d) + 0.6 * lowpass(noise(d), 1500)) * expdecay(n, 0.05)
S["stamp"] = (sweep(140, 70, d) + 0.9 * lowpass(noise(d), 900)) * expdecay(n, 0.04)

# siren synth: two-tone wail
d = 2.0
f = 750 + 250 * np.sign(np.sin(2 * np.pi * 1.6 * t(d)))
S["siren"] = lowpass(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 2500) * env(int(SR * d), 0.05, 0.3) * 0.7

# tape rewind: fast rising squeal + flutter
d = 0.9
S["tape_rewind"] = lowpass(sweep(300, 2400, d, "saw") * (0.7 + 0.3 * np.sin(2 * np.pi * 37 * t(d))), 4000) * env(int(SR * d), 0.02, 0.1)

# long bleep (radio card)
S["bleep_long"] = tone(1000, 1.1) * env(int(1.1 * SR), 0.005, 0.02)

# ding
d = 1.2
S["ding"] = (tone(1568, d) + 0.4 * tone(3136, d) + 0.2 * tone(4704, d)) * expdecay(int(SR * d), 0.35)

# whoosh: noise swept through a resonant-ish band
d = 0.7
x = noise(d)
k = np.sin(np.pi * t(d) / d) ** 2
S["whoosh"] = highpass(lowpass(x, 3000), 250) * k

# accordion squeeze: reedy chord swelling
d = 1.1
reed = sum(tone(f, d, "saw") for f in (220, 277.2, 329.6, 440))
S["accordion"] = lowpass(reed, 2200) * (np.sin(np.pi * t(d) / d) ** 1.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 7 * t(d)))

# heartbeat: lub-dub ×3
thump = lambda f, dd: sweep(f, f * 0.6, dd) * expdecay(int(SR * dd), 0.05)
S["heartbeat"] = cat(*[cat(thump(70, 0.18), sil(0.06), thump(60, 0.2), sil(0.4)) for _ in range(3)])

# engine sputter + death rattle
d = 1.8
pulses = (np.sin(2 * np.pi * np.cumsum(28 - 18 * t(d) / d) / SR) > 0.6).astype(float)
S["sputter"] = lowpass(pulses * noise(d) * 0.8 + pulses * tone(55, d, "saw") * 0.6, 1500) * env(int(SR * d), 0.02, 0.4)

# engines rise
d = 1.8
S["engines_rise"] = lowpass(sweep(90, 260, d, "saw") + 0.6 * sweep(180, 520, d, "saw"), 3500) * env(int(SR * d), 0.2, 0.3)

# sad violin: three slow notes with vibrato
vn = [(493.9, 0.55), (466.2, 0.55), (392.0, 1.0)]
S["sad_violin"] = cat(*[lowpass(tone(f, dd, "saw", vib=5, vibf=5.2), 3000) * env(int(SR * dd), 0.12, 0.25) for f, dd in vn])

# radio beep
S["radio_beep"] = cat(tone(1200, 0.08), sil(0.05), tone(1600, 0.1)) * 0.8

# "huh?" sound-alike: rising synth question blip (no voice)
d = 0.45
S["huh"] = lowpass(sweep(220, 520, d, "saw"), 1800) * env(int(SR * d), 0.02, 0.1)

# crowd "ohhh" sound-alike: many detuned formant-ish voices falling
d = 1.4
crowd = sum(lowpass(tone(170 + 40 * rng.random(), d, "saw", vib=3), 900) for _ in range(14))
S["crowd_ohh"] = crowd * env(int(SR * d), 0.08, 0.6) * (1 - 0.3 * t(d) / d)

# cash register: ding + drawer rattle
d = 0.9
S["cash_register"] = mix(S["ding"][: int(0.9 * SR)] * 0.8, cat(sil(0.25), lowpass(noise(0.3), 2500) * expdecay(int(0.3 * SR), 0.06)))

# snore: filtered noise breathing in/out
d = 2.2
S["snore"] = lowpass(noise(d), 450) * (np.sin(np.pi * ((t(d) % 1.1) / 1.1)) ** 2) * (0.6 + 0.4 * tone(28, d))

# placeholder music bed: quiet chill loop (simple chords + soft kick), original
bpm, bars = 100, 8
beat = 60 / bpm
chords = [(220, 261.6, 329.6), (196, 246.9, 293.7), (174.6, 220, 261.6), (196, 246.9, 329.6)]
bed = []
for b in range(bars):
    c = chords[b % 4]
    dd = beat * 4
    pad = lowpass(sum(tone(f, dd, "tri") for f in c), 1800) * env(int(SR * dd), 0.08, 0.3)
    kick = np.zeros(int(SR * dd))
    for k in range(4):
        s0 = int(k * beat * SR)
        kk = sweep(120, 45, 0.25) * expdecay(int(0.25 * SR), 0.06)
        kick[s0 : s0 + len(kk)] += kk[: len(kick) - s0]
    bed.append(pad * 0.6 + kick * 0.5)
S["music_bed"] = cat(*bed)

for name, x in S.items():
    write(name, x)
