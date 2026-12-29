# Promo video

A 43 s silent demo of MemStats, made with [Remotion](https://www.remotion.dev) from code.
One scene tree renders three frames:

| File | Size | For |
| --- | --- | --- |
| `out/memstats-wide.mp4` | 1920x1080 | YouTube, the site, X, Product Hunt |
| `out/memstats-tall.mp4` | 1080x1920 | Reels, Shorts, TikTok, stories |
| `out/memstats-square.mp4` | 1080x1080 | Feeds |

All three are 30 fps, H.264, yuv420p, no audio track.

`out/` is not committed. After a render, upload the three MP4s to the shared Drive folder
[MemStats promo](https://drive.google.com/drive/u/0/folders/1Bz30i4bwwBoyKDuHqKwJWZyzzRfn29BT),
replacing the old ones. The code here makes them again.

## Make it again

Node 22 or later. From this folder:

```sh
npm ci
node render.mjs                         # all three MP4s into out/
node render.mjs --only wide             # one format (wide, tall, square, comma separated)
node render.mjs --stills 274,746        # PNGs of those frames into out/stills/
npx remotion studio                     # live preview in the browser
npx tsc --noEmit                        # typecheck
bash gif.sh ../../assets/output.gif     # the repo README GIF: first 12 s of the wide MP4
```

`render.mjs` bundles once and renders PNG frames into H.264 at `crf 18`.

## On the site

The hero of the landing page (`site/` in the repo root) plays the square video: it fits the hero
column and stays readable on a phone.

```sh
node render.mjs --only square
bash site.sh
```

`site.sh` writes `site/assets/demo.mp4` (H.264 `crf 26`, `+faststart`, about 0.9 MB),
`site/assets/demo.webm` (VP9, about 0.7 MB), both 720x720, and `site/assets/demo-poster.webp`
(Top Users filtered by bob, at 11 s). Commit those three files; a push to `main` deploys the site.

## How it is built

The UI is drawn again in React from the app's screenshots (`site/assets/`), at the
popover's own size in points, then scaled up, so it stays sharp at any size. The numbers are made up:
a 16 GB Mac shared by alice, bob and guest. App icons are stand-in letters, not the apps' real icons.

The backdrop and the menu bar run under the whole video. Its RAM item follows `ramAt` in
`src/timeline.ts`: it climbs from 41% to 88% in the Intro and drops to 68% once node is force quit.

| Scene | Frames | Shows |
| --- | --- | --- |
| `Intro` | 118 | "RAM" climbs to 88% and turns orange, then flies into the menu bar and gets clicked |
| `Open` | 96 | The popover drops from the item: Top Users and History |
| `Users` | 150 | The donut by user; hover alice, click bob to filter |
| `History` | 165 | The line colored by pressure, bob's dashed line and growth hint, then the heatmap |
| `Apps` | 165 | Helpers roll up into apps, then the list turns into a treemap |
| `Quit` | 180 | Right-click node, Force Quit, confirm at the row with Return; RAM drops to green |
| `Settings` | 140 | History to heatmap, hide Top Apps, move Top Processes up |
| `Light` | 120 | ~35 MB, 0.2% CPU, 8 languages, 0 network requests (the site's numbers until 2026-12-29, now ~50 MB: change `Light.tsx` at the next render) |
| `Outro` | 150 | Icon, name, line, requirements, memstats.chungxon.dev |

- `src/timeline.ts`: scene lengths (`LEN`), their starts and the RAM of the menu bar.
- `src/stage.ts`: the text and picture boxes and the menu bar per format.
- `src/data.ts`: users, history samples, apps and processes.
- `src/ui/`: the popover sections (`Users`, `History`, `Apps`, `Procs`, `Settings`, `Popover`),
  the menu bar, the pointer (`Cursor`) and `Kit` (the feature scene shell, `Fit`, `Words`).
- `public/icon.png`: the app icon, a copy of `AppIcon.appiconset/icon_512x512.png`.
- Symbols are drawn as SVG in `src/ui/Icons.tsx`, so no glyph falls back to a system font.
  Inter and JetBrains Mono come from npm, pinned in `package.json`.

Change the length of a scene in `LEN`; the frames inside a scene are counted from its start.
