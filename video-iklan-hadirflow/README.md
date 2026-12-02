# Video Iklan HadirFlow AI Agent (Remotion)

Iklan motion graphics **60 detik**, **1080 × 1920 (9:16)**, **30 fps**, **MP4 H.264 + AAC**, Bahasa Indonesia.

Hasil akhir: [`out/hadirflow-iklan-60s.mp4`](out/hadirflow-iklan-60s.mp4)

## Struktur

```
video-iklan-hadirflow/
├── public/
│   ├── images/logo-hadirflow.png   # logo asli HadirFlow (dari kuistes/logo-hadirflow.png)
│   ├── fonts/                      # Plus Jakarta Sans (OFL), dimuat lokal
│   └── audio/
│       ├── vo/*.wav                # voice over per baris narasi (Piper TTS, id_ID)
│       ├── musik.wav               # musik cinematic tech (disintesis, bebas lisensi)
│       └── sfx.wav                 # whoosh, pop, ping, klik (disintesis)
├── src/
│   ├── data/naskah.json            # SUMBER TUNGGAL narasi + subtitle + waktu mulai
│   ├── data/durasi-suara.json      # durasi rekaman (ditulis otomatis oleh skrip suara)
│   ├── data/timeline.json          # batas scene, waktu fitur, waktu efek suara
│   ├── timeline.ts                 # konversi detik→frame, subtitle sinkron
│   ├── theme.ts                    # palet emerald/putih/emas + font
│   ├── Video.tsx                   # komposisi utama: scene, transisi, subtitle, audio + ducking
│   ├── components/                 # Background, Logo, Character, Ui (dashboard), Icons, Subtitles, Transition, Disclaimer
│   └── scenes/
│       ├── Scene1Masalah.tsx       # 0–10 dtk
│       ├── Scene2HadirFlow.tsx     # 10–20 dtk
│       ├── Scene3Fitur.tsx         # 20–40 dtk (10 fitur + ekosistem)
│       ├── fitur/Demos.tsx         # demo mini dashboard tiap fitur
│       ├── Scene4Transformasi.tsx  # 40–50 dtk
│       └── Scene5CTA.tsx           # 50–60 dtk
└── scripts/
    ├── buat-suara.py               # rekam VO (Piper) + QA pelafalan otomatis (Whisper, pilih kandidat terbaik)
    ├── buat-musik.py               # sintesis musik + SFX (96 BPM: 4 bar = 10 dtk = 1 scene)
    ├── still.mjs                   # render frame tertentu ke PNG untuk evaluasi
    ├── lembar-kontak.py            # gabungkan PNG jadi lembar kontak
    ├── render.sh                   # render penuh Remotion → finalisasi
    └── finalisasi.sh               # FFmpeg: loudness -14 LUFS, durasi tepat 60 dtk, faststart
```

## Cara pakai

```bash
npm install
npm run preview          # Remotion Studio (edit & pratinjau langsung)
node scripts/still.mjs 300 900 1650   # cek frame tertentu → out/stills/
npm run render           # → out/hadirflow-iklan-60s.mp4
```

Butuh Node 18+, FFmpeg, dan Chromium (Remotion mengunduhnya otomatis; atau set `REMOTION_BROWSER`).

### Mengubah narasi / subtitle
1. Edit `src/data/naskah.json` — `teks` (subtitle, ejaan baku), `ucapan` (ejaan untuk mesin suara,
   mis. "Ei Ai Ejen" agar "AI Agent" terucap benar), `potongan` (pemecahan subtitle), `mulai` (detik).
2. Rekam ulang: `pip install piper-tts faster-whisper` lalu
   `PIPER_MODEL=/path/id_ID-news_tts-medium.onnx python3 scripts/buat-suara.py`
   (model: huggingface.co/rhasspy/piper-voices → id/id_ID/news_tts/medium).
   Skrip merekam hingga 6 kandidat per baris dan memilih yang transkripsinya paling cocok dengan naskah.
3. Jika waktu fitur/efek berubah, edit `src/data/timeline.json` lalu `python3 scripts/buat-musik.py`.

Untuk voice over manusia/profesional: cukup ganti `public/audio/vo/<id>.wav` dan perbarui
`src/data/durasi-suara.json` (durasi dipakai untuk sinkron subtitle dan ducking musik).

## Catatan produksi
- **Logo**: memakai berkas logo asli HadirFlow; tidak ada logo karangan. Teks "HADIRFLOW / AI AGENT" hanya tipografi.
- **Kejujuran klaim**: semua dashboard adalah simulasi visual. Di layar muncul catatan
  "Tampilan dashboard merupakan simulasi visual. Angka bersifat ilustrasi." selama dashboard tampil (13,6–49,9 dtk).
  Nama Shopee/TikTok Shop hanya ditulis sebagai teks, tanpa logo platform.
- **Audio**: musik otomatis turun (ducking) saat narasi berbicara; final dinormalisasi ke -14 LUFS.
- **Zona aman 9:16**: subtitle berada ±330 px dari bawah, di atas area tombol/keterangan platform.
