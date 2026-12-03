#!/bin/bash
# Puts the square promo video on the landing page (site/ in the repo root, see README.md):
#   site/assets/demo.mp4          out/memstats-square.mp4 for the web: H.264 crf 26, +faststart
#   site/assets/demo.webm         the same in VP9, the page's first source
#   site/assets/demo-poster.webp  its poster: Top Users filtered by bob
# The square file fits the hero column and stays readable on a phone.
# Run node render.mjs --only square first. Run from anywhere:
#   bash docs/promo/site.sh
set -euo pipefail
cd "$(dirname "$0")"
PAGE=$(cd ../../site && pwd)

SRC=out/memstats-square.mp4
POSTER_AT=11.0 # seconds: the Users scene with bob's slice picked
SIZE=720       # the hero shows it at most 440 px wide, so 720 covers 1.6x screens

ffmpeg -loglevel error -y -i "$SRC" -vf "scale=$SIZE:-2:flags=lanczos" \
  -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an \
  "$PAGE/assets/demo.mp4"

ffmpeg -loglevel error -y -i "$SRC" -vf "scale=$SIZE:-2:flags=lanczos" \
  -c:v libvpx-vp9 -crf 42 -b:v 0 -row-mt 1 -deadline good -pix_fmt yuv420p -an \
  "$PAGE/assets/demo.webm"

ffmpeg -loglevel error -y -ss "$POSTER_AT" -i "$SRC" -frames:v 1 -vf "scale=$SIZE:-2:flags=lanczos" \
  -c:v libwebp -quality 85 "$PAGE/assets/demo-poster.webp"

ls -la "$PAGE/assets/demo.mp4" "$PAGE/assets/demo.webm" "$PAGE/assets/demo-poster.webp"
