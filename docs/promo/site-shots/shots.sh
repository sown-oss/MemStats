#!/bin/bash
# Turns the PNGs of SiteShotsTests into the WebP files of the landing page.
#   bash docs/promo/site-shots/shots.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."
IN="${TMPDIR%/}/memstats-site-shots"
OUT=site/assets

for name in users-donut users-bar; do
  cwebp -quiet -q 85 "$IN/$name.png" -o "$OUT/$name.webp"
done
# Only the top of the window, down to the text under Popover sections
cwebp -quiet -q 85 -crop 0 0 880 968 "$IN/settings.png" -o "$OUT/settings.webp"
