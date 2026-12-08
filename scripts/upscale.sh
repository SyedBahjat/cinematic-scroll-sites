#!/usr/bin/env bash
# 2x AI upscale of the journey before frame extraction: 720p AI clips → 2560 px frames that stay
# crisp on retina screens. Real-ESRGAN (realesr-animevideov3), local, free: ~2–3 min for 600 frames
# on Apple Silicon or any Vulkan GPU.
#
# Usage: upscale.sh journey.mp4 journey-2x.mp4 [fps=12]
# then:  extract-frames.sh journey-2x.mp4 public/frames 12 2560 1280
#
# Needs realesrgan-ncnn-vulkan (with its models/ folder beside it) on PATH, or REALESRGAN=/path/to/binary.
# Get it: https://github.com/xinntao/Real-ESRGAN/releases  (realesrgan-ncnn-vulkan-*-{macos,ubuntu,windows}.zip)
set -euo pipefail
in=$1; out=$2; fps=${3:-12}
bin=${REALESRGAN:-$(command -v realesrgan-ncnn-vulkan || true)}
[ -x "$bin" ] || { echo "realesrgan-ncnn-vulkan not found: download it (see header) or set REALESRGAN"; exit 1; }
models="$(dirname "$bin")/models"

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/in" "$tmp/out"
ffmpeg -v error -y -i "$in" -vf "fps=$fps" "$tmp/in/f_%05d.png"
"$bin" -i "$tmp/in" -o "$tmp/out" -n realesr-animevideov3 -s 2 -m "$models" -f png >/dev/null 2>&1
# near-lossless intermediate: extract-frames.sh does the real compression
ffmpeg -v error -y -framerate "$fps" -i "$tmp/out/f_%05d.png" -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p "$out"
echo "upscaled $(ls "$tmp/out" | wc -l | tr -d ' ') frames → $out ($(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$out"))"
