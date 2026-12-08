#!/usr/bin/env bash
# Grab the final frame of a clip, to use as the start image of the next generation (seamless chaining).
# Usage: last-frame.sh clip.mp4 out.jpg
set -euo pipefail
ffmpeg -v error -y -sseof -0.1 -i "$1" -frames:v 1 -q:v 2 "$2" && echo "wrote $2"
