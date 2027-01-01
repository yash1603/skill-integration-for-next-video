#!/usr/bin/env bash
# Rebuilds midnight-pizza.mp4. First time on a new machine: bash animation-skills/kit/setup.sh --voice   (from the repo root)
# NEW_VOICE=1 re-records the dialogue from voice.py first. AUDIO_ONLY=1 keeps the last picture.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
ENG="$(cd ../../animation-skills/skills/stick-figure/engine && pwd)"; KIT="$(cd ../../animation-skills/kit && pwd)"
PY="$KIT/.venv/bin/python"; export NODE_PATH="$KIT/node_modules"; WORKERS="${WORKERS:-4}"
if [ "${NEW_VOICE:-0}" = 1 ]; then "$PY" voice.py; "$PY" "$ENG/tools/align.py" audio/vo.wav; "$PY" timing.py; rm -f audio/warp.json audio/words_ref.json; fi
"$PY" audio.py
if [ "${AUDIO_ONLY:-0}" != 1 ] || [ ! -f silent.mp4 ]; then
  rm -rf seg; mkdir seg; N=$(grep -c '^SHOTS.push' web/shots.js); pids=()
  for ((w = 0; w < WORKERS; w++)); do ids=$(seq -s, "$w" "$WORKERS" $((N - 1))); node "$ENG/tools/render.js" segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); done
  for p in "${pids[@]}"; do wait "$p"; done
  for ((i = 0; i < N; i++)); do printf "file 'shot_%02d.mp4'\n" "$i"; done > seg/list.txt
  ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
fi
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-2:LRA=9,aresample=48000,alimiter=limit=0.7:level=false" -c:a aac -b:a 192k -shortest -movflags +faststart midnight-pizza.part.mp4
mv midnight-pizza.part.mp4 midnight-pizza.mp4; echo "done: $PWD/midnight-pizza.mp4"
