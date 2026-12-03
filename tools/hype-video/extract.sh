#!/usr/bin/env bash
# Turn a video (Higgsfield clip or app recording) into 30fps 1080x1920 frames that scenes can use.
#   ./extract.sh <projectDir> <name> <video.mp4>     -> <projectDir>/fr/<name>/00001.jpg ...
# In scenes.js: frame('<name>', seconds) returns the frame at that time (speed up with frame(name, local * 2)).
set -euo pipefail
dir="$1/fr/$2"; mkdir -p "$dir"; rm -f "$dir"/*.jpg
ffmpeg -y -loglevel error -i "$3" -vf "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -q:v 3 "$dir/%05d.jpg"
echo "$2: $(ls "$dir" | wc -l) frames"
