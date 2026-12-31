#!/usr/bin/env bash
# Rebuilds falling-elevator.mp4 from audio/vo.wav, web/ and audio.py.
# First time on a new machine: bash animation-skills/kit/setup.sh --voice   (from the repo root)
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bash "$DIR/../../animation-skills/skills/stick-figure/engine/make.sh" "$DIR"
cd "$DIR"
# final mix: same picture, with a second limiter so the sound does not clip
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p \
  -af "alimiter=limit=0.8:attack=2:release=60,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000,alimiter=limit=0.75:level=false" \
  -c:a aac -b:a 192k -shortest -movflags +faststart falling-elevator.part.mp4
mv falling-elevator.part.mp4 falling-elevator.mp4
