#!/usr/bin/env bash
# Render video final: Remotion (H.264 + AAC) lalu finalisasi FFmpeg.
set -euo pipefail
cd "$(dirname "$0")/.."
PW=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
BROWSER=${REMOTION_BROWSER:-}
[ -z "$BROWSER" ] && [ -x "$PW" ] && BROWSER=$PW
mkdir -p out
npx remotion render src/index.ts HadirFlowIklan out/hadirflow-iklan-raw.mp4 \
  ${BROWSER:+--browser-executable "$BROWSER"} --gl=swangle --log=warn
bash scripts/finalisasi.sh
