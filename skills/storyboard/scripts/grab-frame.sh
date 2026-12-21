#!/bin/bash
# Grab one still from a clip for a storyboard panel. Never writes to the footage folder.
# usage: bash grab-frame.sh <video> <seconds> <output.jpg> [height]
set -euo pipefail
video=$1; t=$2; out=$3; height=${4:-1280}
mkdir -p "$(dirname "$out")"
ffmpeg -hide_banner -loglevel error -y -ss "$t" -i "$video" -frames:v 1 -vf "scale=-2:$height" -q:v 4 "$out"
echo "$out"
