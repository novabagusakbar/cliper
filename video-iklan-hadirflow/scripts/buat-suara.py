#!/usr/bin/env python3
"""Rekam voice over Bahasa Indonesia dengan Piper (model id_ID-news_tts-medium) + intonasi iklan.

  pip install piper-tts faster-whisper praat-parselmouth
  PIPER_MODEL=/path/id_ID-news_tts-medium.onnx python3 scripts/buat-suara.py

Alur per baris naskah (src/data/naskah.json):
  1. Piper merekam beberapa kandidat (KANDIDAT, default 6) dengan variasi ekspresif.
  2. Whisper mentranskripsi tiap kandidat; dipilih yang paling cocok dengan naskah (QA pelafalan).
  3. Intonasi dibentuk ulang (scripts/intonasi.py): gaya per scene + tekanan kata kunci (`tekanan`).
  4. Mastering suara (EQ, kompresi, loudness -16 LUFS) → public/audio/vo/<id>.wav (48 kHz stereo).
Durasi akhir ditulis ke src/data/durasi-suara.json (dipakai subtitle & ducking musik).
Tanpa faster-whisper: satu rekaman per baris, tanpa QA dan tanpa tekanan per kata.
"""
import difflib, json, os, re, subprocess, sys, tempfile, wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.environ.get("PIPER_MODEL", "/tmp/claude-0/piper/id_ID-news_tts-medium.onnx")
if not os.path.exists(MODEL):
    sys.exit("Set PIPER_MODEL ke id_ID-news_tts-medium.onnx (huggingface.co/rhasspy/piper-voices)")
from piper import PiperVoice, SynthesisConfig

try:
    import numpy as np
    from faster_whisper import WhisperModel
    PENILAI = WhisperModel("small", device="cpu", compute_type="int8")
except Exception as e:
    print("faster-whisper tidak tersedia, QA pelafalan dilewati:", e)
    PENILAI = None
try:
    import intonasi
except Exception as e:
    print("parselmouth tidak tersedia, intonasi dilewati:", e)
    intonasi = None

KANDIDAT = int(os.environ.get("KANDIDAT", "6")) if PENILAI else 1

# Gaya bicara per scene: register (geser), lebar nada (rentang), tekanan (aksen), tempo.
GAYA = {
    1: dict(geser=-1.0, rentang=1.35, aksen=2.2, deklinasi=1.2, akhir=-2.5, keras=2.0, tempo=1.03),  # masalah: berat, prihatin
    2: dict(geser=0.6, rentang=1.55, aksen=2.8, deklinasi=1.6, akhir=-1.8, keras=2.5, tempo=1.0),   # harapan: hangat, naik
    3: dict(geser=1.0, rentang=1.5, aksen=2.6, deklinasi=1.4, akhir=-1.5, keras=2.5, tempo=0.97),   # fitur: energik
    4: dict(geser=0.4, rentang=1.5, aksen=3.0, deklinasi=1.2, akhir=-2.2, keras=3.0, tempo=1.0),    # transformasi: tegas
    5: dict(geser=-0.3, rentang=1.45, aksen=2.6, deklinasi=1.8, akhir=-2.8, keras=2.5, tempo=1.05),  # penutup: mantap, yakin
}

MASTER = ("silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
          "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
          "highpass=f=80,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2.5,"
          "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,"
          "loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000")


def norm(t):
    return re.sub(r"[^a-z ]", "", t.lower().replace("-", " ")).split()


def dengar(wav):
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
    segs, _ = PENILAI.transcribe(np.frombuffer(raw, np.float32), language="id", beam_size=5, word_timestamps=True)
    segs = list(segs)
    kata = [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or [])]
    return " ".join(s.text.strip() for s in segs), kata


def skor(teks, hasil):
    a, b = norm(teks), norm(hasil)
    return difflib.SequenceMatcher(None, a, b).ratio() * 0.5 + 0.8 * difflib.SequenceMatcher(None, "".join(a), "".join(b)).ratio()


def durasi(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())


naskah = json.load(open(os.path.join(AKAR, "src/data/naskah.json"), encoding="utf-8"))
keluar = os.path.join(AKAR, "public/audio/vo")
os.makedirs(keluar, exist_ok=True)
hanya = set(sys.argv[1:])  # opsional: rekam ulang baris tertentu saja, mis. s1a s4b
suara = PiperVoice.load(MODEL)
dpath = os.path.join(AKAR, "src/data/durasi-suara.json")
hasil_durasi = json.load(open(dpath)) if os.path.exists(dpath) else {}

for b in naskah["baris"]:
    if hanya and b["id"] not in hanya:
        continue
    g = GAYA[b["adegan"]]
    cfg = SynthesisConfig(length_scale=b.get("tempo", 1.0) * g["tempo"], noise_scale=0.72, noise_w_scale=0.9)
    tujuan = os.path.join(keluar, b["id"] + ".wav")
    with tempfile.TemporaryDirectory() as tmp:
        calon = []
        for k in range(KANDIDAT):
            mentah = os.path.join(tmp, f"c{k}.wav")
            with wave.open(mentah, "wb") as w:
                suara.synthesize_wav(b["ucapan"], w, syn_config=cfg)
            if PENILAI:
                teks, kata = dengar(mentah)
                calon.append((skor(b["teks"], teks), mentah, kata))
            else:
                calon.append((0, mentah, []))
        calon.sort(key=lambda c: -c[0])
        # bentuk intonasi lalu QA ulang; bila pelafalan rusak, coba kandidat lain / intonasi lebih lembut
        terbaik = None
        for s0, mentah, kata in calon[:3]:
            for kuat in ((1.0, 0.65) if intonasi else (0,)):
                olah = mentah
                if intonasi:
                    olah = os.path.join(tmp, f"o{len(os.listdir(tmp))}.wav")
                    g2 = dict(g, rentang=1 + (g["rentang"] - 1) * kuat, aksen=g["aksen"] * kuat, keras=g["keras"] * kuat)
                    intonasi.bentuk(mentah, olah, kata, [p.lower() for p in b.get("tekanan", [])], g2)
                jadi = olah + ".master.wav"
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", olah, "-af", MASTER, "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", jadi], check=True)
                akhir, _ = dengar(jadi) if PENILAI else ("", [])
                s1 = skor(b["teks"], akhir) if PENILAI else 0
                if terbaik is None or s1 > terbaik[0] + 0.02 or (abs(s1 - terbaik[0]) <= 0.02 and kuat > terbaik[3]):
                    terbaik = (s1, jadi, akhir, kuat)
                if s1 >= 1.28:
                    break
            if terbaik[0] >= 1.28:
                break
        os.replace(terbaik[1], tujuan)
    d = durasi(tujuan)
    hasil_durasi[b["id"]] = round(d, 3)
    qa = f"QA {terbaik[0]:.2f} intonasi {terbaik[3]:.2f} | {terbaik[2]}"
    print(f"{b['id']}: {d:5.2f}s  {b['mulai']:5.2f}-{b['mulai'] + d:5.2f}  {qa}")

json.dump(hasil_durasi, open(dpath, "w"), indent=2)

# cek tumpang tindih antarbaris
baris = naskah["baris"]
for a, c in zip(baris, baris[1:]):
    sel = a["mulai"] + hasil_durasi[a["id"]]
    if sel > c["mulai"] - 0.15:
        print(f"PERINGATAN: {a['id']} selesai {sel:.2f}, terlalu dekat dengan {c['id']} mulai {c['mulai']:.2f}")
