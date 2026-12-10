# Unikorn listing

The MemStats page on [Unikorn](https://unikorn.vn), a site for tech products made by Vietnamese makers.
Submit at https://unikorn.vn/products/new as "Sản phẩm của tôi" (cannot change after submit).

## Files

| File | Field | Source |
| --- | --- | --- |
| `logo.png` | Logo (square, 256x256) | `MemStats/MemStats/Assets.xcassets/AppIcon.appiconset/icon_256x256.png` |
| `01-wide-178.jpg` | Image 1, the cover | Promo still, frame 178: the popover, "Know who is using your RAM" |
| `02-wide-274.jpg` | Image 2 | Frame 274: Top Users donut |
| `03-wide-504.jpg` | Image 3 | Frame 504: History heatmap with the growth hint |
| `04-wide-659.jpg` | Image 4 | Frame 659: Top Apps treemap |
| `05-wide-746.jpg` | Image 5 | Frame 746: Quit and Force Quit menu |
| `06-wide-1094.jpg` | Image 6 | Frame 1094: "Small and quiet" numbers |
| `listing.md` | Every text field | Written for this listing |

Unikorn takes at most 6 images and shows the first one as the cover.

## Make the images again

From `docs/promo` (see its README for setup):

```sh
node render.mjs --only wide --stills 178,274,504,659,746,1094
i=1; for f in 178 274 504 659 746 1094; do
  sips -s format jpeg -s formatOptions 88 out/stills/wide-$f.png --out unikorn/0$i-wide-$f.jpg
  i=$((i+1))
done
cp ../../MemStats/MemStats/Assets.xcassets/AppIcon.appiconset/icon_256x256.png unikorn/logo.png
```

If a scene changes length in `src/timeline.ts`, check the frame numbers in Remotion Studio first.

Always render the stills again from the current code: do not pick old PNGs from `out/stills/`.
That folder keeps stills from earlier renders, and one taken before the panel and text color
were added showed Top Apps with a black title and no background.
