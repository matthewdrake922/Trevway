#!/bin/bash
# Re-encode hero videos: 720p for phones, 1080p for desktop. No audio, fast start.
set -e
cd "$(dirname "$0")/.."
declare -A N=( [8e89ceb3d17630a627c3a60e50d6225c]=home [b1d4b823d8243bd04ce6814db70ae3db]=window-cleaning [fbf274be948ffbf938bf667e2bf1837f]=pressure-washing [64d0a94b41b8a31605a88ff7402b6351]=gutter-cleaning )
for id in "${!N[@]}"; do
  n=${N[$id]}; in=src/blobs/$id.mp4
  ffmpeg -y -loglevel error -i $in -an -vf "scale=-2:720,fps=30" -c:v libx264 -preset slow -crf 31 -profile:v high -pix_fmt yuv420p -movflags +faststart build/media/video/$n-720.mp4
  ffmpeg -y -loglevel error -i $in -an -vf "fps=30" -c:v libx264 -preset slow -crf 28 -profile:v high -pix_fmt yuv420p -movflags +faststart build/media/video/$n-1080.mp4
done
ls -la build/media/video
