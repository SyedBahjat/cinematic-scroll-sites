#!/usr/bin/env bash
# Turn one video into a scroll-scrub frame sequence.
# Usage: extract-frames.sh input.mp4 outdir [fps=12] [desktopWidth=1600] [mobileWidth=828]
# Writes: outdir/d/f_0001.<ext>…  outdir/m/f_0001.<ext>…  outdir/poster.<ext>  outdir/manifest.json
# Encoder: ffmpeg libwebp → cwebp → JPEG fallback (always available).
# Budget rule of thumb: frames ≈ seconds × fps. 40–60 s at 10–12 fps (400–700 frames) is the
# sweet spot: smooth under the engine's inertia, ~15–30 MB desktop, loaded coarse-to-fine.
set -euo pipefail
command -v ffmpeg >/dev/null || { echo "ffmpeg is required (brew install ffmpeg / apt install ffmpeg)"; exit 1; }
in=$1; out=$2; fps=${3:-12}; dw=${4:-1600}; mw=${5:-828}
mkdir -p "$out/d" "$out/m"
rm -f "$out"/d/f_* "$out"/m/f_* "$out"/poster.*

scale() { echo "fps=$fps,scale='min($1,iw)':-2:flags=lanczos"; }

if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libwebp; then
  ext=webp
  ffmpeg -v error -y -i "$in" -vf "$(scale "$dw")" -c:v libwebp -quality 72 -compression_level 6 "$out/d/f_%04d.webp"
  ffmpeg -v error -y -i "$in" -vf "$(scale "$mw")" -c:v libwebp -quality 60 -compression_level 6 "$out/m/f_%04d.webp"
elif command -v cwebp >/dev/null; then
  ext=webp
  tmp=$(mktemp -d)
  ffmpeg -v error -y -i "$in" -vf "$(scale "$dw")" "$tmp/d_%04d.png"
  ffmpeg -v error -y -i "$in" -vf "$(scale "$mw")" "$tmp/m_%04d.png"
  # parallel encode; cwebp is single-threaded
  ls "$tmp"/d_*.png | xargs -P 8 -I{} sh -c 'f={}; n=$(basename "$f" .png); cwebp -quiet -q 72 -m 6 "$f" -o "'"$out"'/d/f_${n#d_}.webp"'
  ls "$tmp"/m_*.png | xargs -P 8 -I{} sh -c 'f={}; n=$(basename "$f" .png); cwebp -quiet -q 60 -m 6 "$f" -o "'"$out"'/m/f_${n#m_}.webp"'
  rm -rf "$tmp"
else
  ext=jpg
  ffmpeg -v error -y -i "$in" -vf "$(scale "$dw")" -q:v 4 "$out/d/f_%04d.jpg"
  ffmpeg -v error -y -i "$in" -vf "$(scale "$mw")" -q:v 6 "$out/m/f_%04d.jpg"
fi

cp "$out/d/f_0001.$ext" "$out/poster.$ext"
count=$(ls "$out/d" | wc -l | tr -d ' ')
printf '{ "count": %s, "fps": %s, "pad": 4, "desktop": "d/f_{i}.%s", "mobile": "m/f_{i}.%s" }\n' \
  "$count" "$fps" "$ext" "$ext" > "$out/manifest.json"
echo "frames: $count ($ext)  desktop: $(du -sh "$out/d" | cut -f1)  mobile: $(du -sh "$out/m" | cut -f1)"
echo "use: data-count=\"$count\" data-frames=\".../d/f_{i}.$ext\"   frame for second S = round(S*$fps)+1"
