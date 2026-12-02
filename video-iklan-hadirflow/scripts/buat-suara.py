#!/usr/bin/env python3
"""Rekam voice over Bahasa Indonesia dengan Piper (model id_ID-news_tts-medium).

  PIPER_MODEL=/path/id_ID-news_tts-medium.onnx python3 scripts/buat-suara.py

Jika faster-whisper terpasang, tiap baris direkam beberapa kali (KANDIDAT, default 6)
lalu dipilih rekaman yang transkripsinya paling mirip dengan naskah (QA pelafalan).

Membaca src/data/naskah.json, menulis public/audio/vo/<id>.wav (48 kHz stereo,
dinormalisasi) dan src/data/durasi-suara.json (durasi tiap baris, detik).
"""
import difflib, json, os, re, subprocess, sys, tempfile, wave

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.environ.get("PIPER_MODEL", "/tmp/claude-0/piper/id_ID-news_tts-medium.onnx")
if not os.path.exists(MODEL):
    sys.exit("Set PIPER_MODEL ke id_ID-news_tts-medium.onnx (huggingface.co/rhasspy/piper-voices)")
from piper import PiperVoice, SynthesisConfig

naskah = json.load(open(os.path.join(AKAR, "src/data/naskah.json"), encoding="utf-8"))
keluar = os.path.join(AKAR, "public/audio/vo")
os.makedirs(keluar, exist_ok=True)
suara = PiperVoice.load(MODEL)
try:
    import numpy as np
    from faster_whisper import WhisperModel
    PENILAI = WhisperModel("small", device="cpu", compute_type="int8")
except Exception as e:  # tanpa whisper: satu rekaman per baris
    print("faster-whisper tidak tersedia, QA pelafalan dilewati:", e)
    PENILAI = None
KANDIDAT = int(os.environ.get("KANDIDAT", "6")) if PENILAI else 1


def norm(t):
    return re.sub(r"[^a-z ]", "", t.lower().replace("-", " ")).split()


def nilai(wav, teks):
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
    segs, _ = PENILAI.transcribe(np.frombuffer(raw, np.float32), language="id", beam_size=5)
    hasil = " ".join(s.text.strip() for s in segs)
    return difflib.SequenceMatcher(None, norm(teks), norm(hasil)).ratio() + 0.3 * difflib.SequenceMatcher(None, " ".join(norm(teks)), " ".join(norm(hasil))).ratio(), hasil


TEMPO = float(os.environ.get("TEMPO", "1.0"))  # >1 = lebih lambat
durasi = {}
for b in naskah["baris"]:
    cfg = SynthesisConfig(length_scale=b.get("tempo", TEMPO), noise_scale=0.55, noise_w_scale=0.7)
    tujuan = os.path.join(keluar, b["id"] + ".wav")
    terbaik = None
    for k in range(KANDIDAT):
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            with wave.open(tmp.name, "wb") as w:
                suara.synthesize_wav(b["ucapan"], w, syn_config=cfg)
            # rapikan: potong hening, EQ suara (hangat + jelas), kompresi ringan, normalisasi
            af = ("silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                  "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                  "highpass=f=80,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2.5,"
                  "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,"
                  "loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000")
            calon = tujuan + f".calon{k}.wav"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-af", af,
                            "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", calon], check=True)
        skor, dengar = nilai(calon, b["teks"]) if PENILAI else (0, "")
        if terbaik is None or skor > terbaik[0]:
            if terbaik:
                os.remove(terbaik[1])
            terbaik = (skor, calon, dengar)
        else:
            os.remove(calon)
        if skor >= 1.3:  # sudah sempurna
            break
    os.replace(terbaik[1], tujuan)
    if PENILAI:
        print(f"   QA {terbaik[0]:.2f}: {terbaik[2]}")
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                       "-of", "csv=p=0", tujuan]).decode().strip())
    durasi[b["id"]] = round(d, 3)
    print(f"{b['id']}: {d:5.2f}s  mulai {b['mulai']:5.2f}  selesai {b['mulai'] + d:5.2f}")
json.dump(durasi, open(os.path.join(AKAR, "src/data/durasi-suara.json"), "w"), indent=2)
