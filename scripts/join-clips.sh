#!/usr/bin/env bash
# Join clips into one continuous journey. Clips that continue each other (generated from the
# previous clip's last frame) join with a hard cut; scene changes get a short crossfade.
# Usage: join-clips.sh out.mp4 [--fade SECONDS] clip1.mp4 clip2.mp4 ...
#   --fade applies a crossfade before every following clip; pass 0 for hard cuts.
#   To mix (cut here, fade there), join in two steps.
set -euo pipefail
command -v ffmpeg >/dev/null || { echo "ffmpeg is required (brew install ffmpeg / apt install ffmpeg)"; exit 1; }
out=$1; shift
fade=0
if [[ ${1:-} == --fade ]]; then fade=$2; shift 2; fi
(( $# >= 2 )) || { echo "need at least two clips"; exit 1; }

# normalise every input to the first clip's size, 24 fps, no audio (frames never need sound)
read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$1" | tr x ' ')
inputs=(); filters=""; i=0
for c in "$@"; do
  inputs+=(-i "$c")
  filters+="[$i:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=24,format=yuv420p,setpts=PTS-STARTPTS[v$i];"
  i=$((i+1))
done

if python3 -c "import sys; sys.exit(0 if float('$fade') <= 0 else 1)"; then
  chain=""; for ((k=0;k<i;k++)); do chain+="[v$k]"; done
  filters+="${chain}concat=n=$i:v=1:a=0[out]"
else
  prev="v0"; offset=0
  for ((k=1;k<i;k++)); do
    d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "${@:k:1}")
    offset=$(python3 -c "print(round($offset + $d - $fade, 3))")
    filters+="[$prev][v$k]xfade=transition=fade:duration=$fade:offset=$offset[x$k];"
    prev="x$k"
  done
  filters="${filters%;}"; filters+=";[$prev]null[out]"
fi
ffmpeg -v error -y "${inputs[@]}" -filter_complex "$filters" -map "[out]" -c:v libx264 -crf 16 -preset slow -an "$out"
echo "wrote $out ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")s)"
