#!/usr/bin/env bash
# Finalisasi dengan FFmpeg: normalisasi loudness (-14 LUFS, standar media sosial),
# pastikan durasi tepat 60 detik / 1800 frame, faststart untuk streaming.
set -euo pipefail
cd "$(dirname "$0")/.."
IN=out/hadirflow-iklan-raw.mp4
OUT=out/hadirflow-iklan-60s.mp4
ffmpeg -loglevel error -y -i "$IN" -t 60 -map 0:v:0 -map 0:a:0 \
  -c:v copy \
  -af "loudnorm=I=-14:TP=-1.0:LRA=9,aresample=48000" -c:a aac -b:a 256k -ar 48000 \
  -movflags +faststart "$OUT"
echo "== Verifikasi =="
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_frames,pix_fmt -of default=nw=1 "$OUT"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$OUT"
