"""Pembentuk intonasi voice over (Praat / PSOLA lewat parselmouth).

Suara TTS cenderung datar. Modul ini membentuk ulang kontur nada (F0) agar terdengar
seperti pembaca iklan:
  * rentang nada diperlebar (`rentang`, kelipatan jarak dari nada tengah),
  * register digeser per scene (`geser`, semiton),
  * kata kunci diberi tekanan: nada naik + sedikit lebih keras,
  * deklinasi alami (nada perlahan turun sepanjang kalimat) dan nada turun di akhir kalimat.
Waktu tiap kata diambil dari transkripsi Whisper (word timestamps).
"""
import math

import numpy as np
import parselmouth
from parselmouth.praat import call


def _bump(t, a, b, puncak=0.4):
    """Lonjakan halus 0..1..0 di dalam rentang [a, b], puncak di `puncak` (fraksi)."""
    if t <= a or t >= b:
        return 0.0
    p = a + (b - a) * puncak
    x = (t - a) / (p - a) if t < p else (b - t) / (b - p)
    return math.sin(x * math.pi / 2) ** 2


def bentuk(wav_in, wav_out, kata, tekanan, gaya):
    """
    kata    : [(teks_kata, mulai, selesai), ...] dari Whisper
    tekanan : awalan kata (huruf kecil) yang diberi penekanan, mis. ["kompleks", "hadir"]
    gaya    : dict(geser=semiton, rentang=faktor, aksen=semiton, deklinasi=semiton, akhir=semiton, keras=dB)
    """
    snd = parselmouth.Sound(wav_in)
    dur = snd.get_total_duration()
    manip = call(snd, "To Manipulation", 0.01, 75, 500)
    pt = call(manip, "Extract pitch tier")
    n = int(call(pt, "Get number of points"))
    if n < 3:
        snd.save(wav_out, "WAV")
        return
    titik = [(call(pt, "Get time from index", i), call(pt, "Get value at index", i)) for i in range(1, n + 1)]
    f_tengah = float(np.median([f for _, f in titik]))

    def norm(w):
        return "".join(c for c in w.lower() if c.isalpha())

    rentang_tekan = []
    for w, a, b in kata:
        nw = norm(w)
        if nw and any(nw.startswith(p) for p in tekanan):
            rentang_tekan.append((max(0.0, a - 0.03), min(dur, b + 0.05)))

    akhir = gaya.get("akhir", -2.0)
    baru = call("Create PitchTier", "baru", 0, dur)
    for t, f in titik:
        st = 12 * math.log2(f / f_tengah)
        st = st * gaya.get("rentang", 1.4) + gaya.get("geser", 0.0)
        # deklinasi: mulai sedikit tinggi, turun perlahan
        st += gaya.get("deklinasi", 1.5) * (0.5 - t / dur)
        # tekanan kata kunci
        st += gaya.get("aksen", 2.5) * max([_bump(t, a, b) for a, b in rentang_tekan] or [0.0])
        # nada turun di akhir kalimat (pernyataan)
        if t > dur - 0.45:
            st += akhir * ((t - (dur - 0.45)) / 0.45) ** 1.5
        call(baru, "Add point", t, f_tengah * 2 ** (st / 12))
    call([baru, manip], "Replace pitch tier")
    hasil = call(manip, "Get resynthesis (overlap-add)")

    # penekanan kerasnya suara pada kata kunci (+dB halus)
    x = hasil.values.copy()
    sr = hasil.sampling_frequency
    tt = np.arange(x.shape[1]) / sr
    gain = np.ones_like(tt)
    k = 10 ** (gaya.get("keras", 2.0) / 20) - 1
    for a, b in rentang_tekan:
        m = (tt > a) & (tt < b)
        gain[m] += k * np.sin(np.pi * (tt[m] - a) / (b - a)) ** 2
    x *= gain
    peak = np.abs(x).max()
    if peak > 0.98:
        x *= 0.98 / peak
    parselmouth.Sound(x, sampling_frequency=sr).save(wav_out, "WAV")
