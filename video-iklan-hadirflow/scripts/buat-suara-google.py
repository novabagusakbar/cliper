#!/usr/bin/env python3
"""Voice over dengan Google Cloud Text-to-Speech (suara neural Chirp 3 HD, id-ID).

Kunci API: disimpan sebagai Network secret environment untuk host texttospeech.googleapis.com
(header X-Goog-Api-Key) — proxy menyisipkannya otomatis — ATAU set variabel GOOGLE_TTS_API_KEY.

  python3 scripts/buat-suara-google.py --daftar            # tampilkan suara id-ID yang tersedia
  python3 scripts/buat-suara-google.py                     # rekam semua baris (suara default)
  SUARA=id-ID-Chirp3-HD-Charon python3 scripts/buat-suara-google.py s2b s5a

Hasil: public/audio/vo/<id>.wav (48 kHz stereo, mastering sama dengan pipeline lain)
dan src/data/durasi-suara.json. Lafal khusus bisa diatur lewat field `ucapan_google` di naskah.
"""
import base64, json, os, subprocess, sys, tempfile, urllib.request

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://texttospeech.googleapis.com/v1"
SUARA = os.environ.get("SUARA", "id-ID-Chirp3-HD-Charon")
LAJU = {1: 0.97, 2: 1.0, 3: 1.06, 4: 1.0, 5: 0.95}  # kecepatan bicara per scene

MASTER = ("silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
          "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
          "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=100,"
          "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000")


def panggil(path, data=None):
    req = urllib.request.Request(API + path, data=json.dumps(data).encode() if data else None,
                                 headers={"Content-Type": "application/json"})
    if os.environ.get("GOOGLE_TTS_API_KEY"):
        req.add_header("X-Goog-Api-Key", os.environ["GOOGLE_TTS_API_KEY"])
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


if "--daftar" in sys.argv:
    for v in panggil("/voices?languageCode=id-ID")["voices"]:
        print(v["name"], v.get("ssmlGender"))
    sys.exit()

naskah = json.load(open(os.path.join(AKAR, "src/data/naskah.json"), encoding="utf-8"))
hanya = set(a for a in sys.argv[1:] if not a.startswith("-"))
dpath = os.path.join(AKAR, "src/data/durasi-suara.json")
durasi = json.load(open(dpath)) if os.path.exists(dpath) else {}
for b in naskah["baris"]:
    if hanya and b["id"] not in hanya:
        continue
    teks = b.get("ucapan_google") or b["teks"].replace("HadirFlow", "Hadir Flow")
    res = panggil("/text:synthesize", {
        "input": {"text": teks},
        "voice": {"languageCode": "id-ID", "name": SUARA},
        "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 48000, "speakingRate": LAJU[b["adegan"]]},
    })
    tujuan = os.path.join(AKAR, "public/audio/vo", b["id"] + ".wav")
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        tmp.write(base64.b64decode(res["audioContent"]))
        tmp.flush()
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-af", MASTER, "-ac", "2", "-ar", "48000",
                        "-c:a", "pcm_s16le", tujuan], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", tujuan]))
    durasi[b["id"]] = round(d, 3)
    print(f"{b['id']}: {d:5.2f}s  {b['mulai']:5.2f}-{b['mulai'] + d:5.2f}  {teks}")
json.dump(durasi, open(dpath, "w"), indent=2)
baris = naskah["baris"]
for a, c in zip(baris, baris[1:]):
    if a["mulai"] + durasi[a["id"]] > c["mulai"] - 0.15:
        print(f"PERINGATAN: {a['id']} terlalu dekat dengan {c['id']} — geser 'mulai' di naskah.json")
