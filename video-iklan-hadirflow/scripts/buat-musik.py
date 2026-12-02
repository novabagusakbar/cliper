#!/usr/bin/env python3
"""Musik latar cinematic technology + efek suara, disintesis dari nol (bebas lisensi).

  python3 scripts/buat-musik.py

Tempo 96 BPM -> 1 bar = 2,5 detik, 4 bar = 10 detik = 1 scene.
Hasil: public/audio/musik.wav dan public/audio/sfx.wav (48 kHz stereo, 60 detik).
Waktu efek suara diambil dari src/data/timeline.json supaya selalu sinkron dengan visual.
"""
import json, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
DUR = 60.0
N = int(SR * DUR)
BPM = 96
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(7)
tl = json.load(open(os.path.join(AKAR, "src/data/timeline.json")))


def buf():
    return np.zeros((N, 2))


def hz(n):  # nomor MIDI -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x, axis=0)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def put(dst, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l, sig * r], axis=1) * np.sqrt(2)
    j = min(N, i + len(sig))
    if j > i >= 0:
        dst[i:j] += sig[: j - i] * gain


def reverb(x, sec=2.8, mix=0.3, bright=6000):
    n = int(sec * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t * 6.5 / sec)[:, None]
    ir = lp(ir, bright)
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    wet = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1)
    return x * (1 - mix) + wet * mix


def env_adsr(n, a, r, sustain_end=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    rel_start = (n / SR) - r
    e *= np.clip(1 - (t - rel_start) / r, 0, 1)
    return e


# ---------- instrumen ----------
def pad(notes, dur, a=1.2, r=1.4, cutoff=1800):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for k, m in enumerate(notes):
        for d, pan in ((-0.09, -0.6), (0.0, 0.0), (0.08, 0.6)):
            f = hz(m) * 2 ** (d / 12)
            ph = rng.uniform(0, 1)
            saw = 2 * ((f * t + ph) % 1) - 1
            l, rr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            out[:, 0] += saw * l
            out[:, 1] += saw * rr
    out = lp(out, cutoff, 2)
    out *= env_adsr(n, a, r)[:, None]
    return out / (len(notes) * 3) * 1.4


def sub_bass(m, dur, a=0.02, r=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * t)
    s = np.tanh(1.6 * s) * env_adsr(n, a, r)
    return s


def pluck(m, dur=0.45, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * bright + 0.12 * np.sin(2 * np.pi * 3 * f * t) * bright)
    return s * np.exp(-t * 9) * np.minimum(1, t / 0.003)


def bell(m, dur=2.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t * 4))
    return s * np.exp(-t * 2.2) * np.minimum(1, t / 0.002)


def kick():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 42 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.2 * np.sin(ph) * np.exp(-t * 7.5))


def hat(dur=0.06):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000, 2) * np.exp(-t * 70)


def tick():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 3200 * t) + 0.5 * np.sin(2 * np.pi * 5100 * t)) * np.exp(-t * 260)


def riser(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = t / dur
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    # sapuan band-pass naik, diproses per blok
    blk = 1024
    for i in range(0, n, blk):
        c = 300 * (1 + 25 * x[i] ** 2)
        seg = noise[max(0, i - 2048): i + blk]
        y = bp(seg, c, min(c * 1.8, SR / 2 - 100), 2)[-min(blk, n - i):]
        out[i: i + len(y)] = y
    f = 110 * 2 ** (x * 2.5)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    return (out * 1.6 + tone) * x ** 2.2


def impact():
    n = int(3.5 * SR)
    t = np.arange(n) / SR
    f = 32 + 60 * np.exp(-t * 12)
    boom = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 1.6)
    crack = lp(rng.standard_normal(n), 3000) * np.exp(-t * 14) * 0.6
    return boom + crack


def whoosh(dur=0.9, up=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = t / dur
    e = np.sin(np.pi * x) ** 2
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 512
    for i in range(0, n, blk):
        c = 400 + 4000 * (x[i] if up else 1 - x[i])
        seg = noise[max(0, i - 2048): i + blk]
        y = bp(seg, c, c * 2.2, 2)[-min(blk, n - i):]
        out[i: i + len(y)] = y
    return out * e * 2


def pop(m=84):
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    f = hz(m) * (1 + 0.6 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)


def ping():
    return bell(91, 0.6) * 0.6 + bell(96, 0.6) * 0.3


# ---------- aransemen ----------
musik = buf()
padbus = buf()
drum = buf()
arpbus = buf()

A, F, C, G, E, D = 57, 53, 48, 55, 52, 50
CH = {
    "Am": [57, 60, 64, 69], "Am9": [57, 60, 64, 71], "Fmaj7": [53, 57, 60, 64], "F": [53, 57, 60, 65],
    "C": [48, 55, 60, 64], "Cadd9": [48, 55, 62, 64], "G": [55, 59, 62, 67], "Gsus": [55, 60, 62, 67], "E": [52, 56, 59, 64],
    "Dm": [50, 57, 62, 65],
}
ROOT = {"Am": 33, "Am9": 33, "Fmaj7": 29, "F": 29, "C": 36, "Cadd9": 36, "G": 31, "Gsus": 31, "E": 28, "Dm": 26}

# progresi per bar (24 bar = 60 dtk)
prog = (["Am", "Am", "F", "E"] +            # 0-10 masalah, tegang
        ["Fmaj7", "C", "Am9", "Gsus"] +     # 10-20 HadirFlow muncul
        ["Am", "F", "C", "G"] * 2 +         # 20-40 fitur, bergerak
        ["F", "C", "Dm", "Gsus"] +          # 40-50 transformasi, hangat
        ["Fmaj7", "G", "Cadd9", "Cadd9"])   # 50-60 penutup, resolusi

for i, ch in enumerate(prog):
    t0 = i * BAR
    scene = i // 4
    cutoff = [900, 1600, 2400, 2400, 2000, 2600][scene]
    lvl = [0.5, 0.6, 0.55, 0.55, 0.6, 0.75][scene]
    if scene == 5 and i == 23:
        continue
    d = BAR * (2 if (scene == 5 and i == 22) else 1) + 1.2
    put(padbus, pad(CH[ch], d, a=0.6 if scene else 1.5, r=1.2, cutoff=cutoff), t0, lvl)
    # sub bass
    if scene == 0:
        put(musik, sub_bass(ROOT[ch], BAR, a=0.8, r=0.6), t0, 0.32)
    elif scene in (2, 3):
        for k in range(8):  # 8th pulse
            put(musik, sub_bass(ROOT[ch], BEAT / 2 * 0.9, a=0.005, r=0.12), t0 + k * BEAT / 2, 0.30 if k % 2 == 0 else 0.2)
    elif scene == 4:
        for k in range(4):
            put(musik, sub_bass(ROOT[ch], BEAT * 0.95, a=0.01, r=0.2), t0 + k * BEAT, 0.26)
    else:
        put(musik, sub_bass(ROOT[ch], BAR * (2 if i == 22 else 1), a=0.05, r=1.0), t0, 0.3)

    # arpeggio
    notes = CH[ch] + [CH[ch][1] + 12]
    if scene == 1 and i >= 5:
        for k in range(8):
            m = notes[[0, 2, 1, 3, 4, 3, 2, 1][k]] + 12
            put(arpbus, pluck(m, 0.5, 0.6), t0 + k * BEAT / 2, 0.16, pan=-0.4 if k % 2 else 0.4)
    if scene in (2, 3):
        for k in range(16):
            m = notes[[0, 1, 2, 3, 4, 3, 2, 1][k % 8]] + 12
            put(arpbus, pluck(m, 0.35, 0.8), t0 + k * BEAT / 4, 0.12 + (0.04 if k % 4 == 0 else 0), pan=-0.5 if k % 2 else 0.5)
    if scene == 4:
        for k in range(4):
            put(arpbus, bell(notes[[0, 2, 3, 4][k]] + 12, 1.5), t0 + k * BEAT, 0.08, pan=[-0.5, 0.2, -0.2, 0.5][k])

    # drum
    if scene == 0:
        for k in range(8):  # jam berdetak: tegang
            put(drum, tick(), t0 + k * BEAT / 2, 0.20 if k % 2 == 0 else 0.11, pan=0.3)
        if i >= 1:
            put(drum, kick(), t0, 0.35)
            put(drum, kick(), t0 + 2 * BEAT, 0.25)
    if scene in (2, 3):
        for k in range(4):
            put(drum, kick(), t0 + k * BEAT, 0.5)
        for k in range(8):
            put(drum, hat(), t0 + k * BEAT / 2 + BEAT / 4, 0.12, pan=0.25)
        for k in (1, 3):  # clap lembut
            n = int(0.2 * SR)
            cl = bp(rng.standard_normal(n), 900, 4000) * np.exp(-np.arange(n) / SR * 22)
            put(drum, cl, t0 + k * BEAT, 0.16)
    if scene == 4:
        put(drum, kick(), t0, 0.35)
        put(drum, kick(), t0 + 2.5 * BEAT, 0.22)
        for k in range(4):
            put(drum, hat(0.05), t0 + k * BEAT + BEAT / 2, 0.07, pan=-0.2)

# riser + impact di tiap batas scene
for b in tl["batas"]:
    put(musik, riser(2.2), b - 2.2, 0.22)
    put(musik, impact(), b, 0.55 if b in (10, 50) else 0.4)
# lonceng resolusi di akhir
for k, m in enumerate([72, 76, 79, 84]):
    put(arpbus, bell(m, 4.0), 55.0 + k * 0.12, 0.10, pan=[-0.5, -0.15, 0.15, 0.5][k])

padbus = reverb(padbus, 3.2, 0.35)
arpbus = reverb(arpbus, 2.4, 0.3)
# delay stereo untuk arpeggio
d = int(BEAT * 0.75 * SR)
arp_d = np.zeros_like(arpbus)
arp_d[d:, 0] = arpbus[:-d, 1] * 0.35
arp_d[d:, 1] = arpbus[:-d, 0] * 0.35
musik += padbus + arpbus + arp_d + drum
musik = reverb(musik, 1.5, 0.12)

# ---------- SFX ----------
sfx = buf()
for t in tl["sfx"]["whoosh"]:
    put(sfx, whoosh(0.8), t - 0.4, 0.22)
for t in tl["sfx"]["pop"]:
    put(sfx, pop(84), t, 0.13)
for t in tl["sfx"]["ping"]:
    put(sfx, ping(), t, 0.10, pan=float(rng.uniform(-0.6, 0.6)))
for t in tl["sfx"]["klik"]:
    put(sfx, tick() * 1.5, t, 0.25)
sfx = reverb(sfx, 1.2, 0.2)

# fade in/out, normalisasi puncak
fade = np.ones(N)
fi, fo = int(0.3 * SR), int(1.6 * SR)
fade[:fi] = np.linspace(0, 1, fi)
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
for x, nama, puncak in ((musik, "musik.wav", 0.85), (sfx, "sfx.wav", 0.7)):
    x *= fade[:, None]
    x *= puncak / max(1e-9, np.abs(x).max())
    wavfile.write(os.path.join(AKAR, "public/audio", nama), SR, (x * 32767).astype(np.int16))
    print("tulis", nama)
