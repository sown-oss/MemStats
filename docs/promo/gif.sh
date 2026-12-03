#!/bin/bash
# Turns the start of the wide promo video into the GIF of the repo README
# (assets/output.gif): a README plays a GIF by itself, not an MP4.
# The first 12.1 s (Intro, Open, Users: frames 0 to 363), 800 wide (fits the
# README column), 10 fps, 96 colors, a fine ordered dither so the glows of
# the backdrop do not band into rings: about 1.6 MB.
# Run node render.mjs --only wide first. Run from anywhere:
#   bash docs/promo/gif.sh [output, default out/memstats.gif]
set -euo pipefail
# An output given relative to the caller's folder, before moving to this one
OUT=${1:-}
[[ -n "$OUT" && "$OUT" != /* ]] && OUT="$PWD/$OUT"
cd "$(dirname "$0")"

SRC=out/memstats-wide.mp4
OUT=${OUT:-out/memstats.gif}
SECONDS_IN=12.13 # Intro + Open + Users, ends as Users has faded out

ffmpeg -loglevel error -y -t "$SECONDS_IN" -i "$SRC" -filter_complex \
  "fps=10,scale=800:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  "$OUT"

ls -la "$OUT"
