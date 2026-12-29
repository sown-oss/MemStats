# Landing page screenshots

`SiteShotsTests.swift` draws `users-donut.webp`, `users-bar.webp` and `settings.webp` of `site/assets/`: dark, 2x, with made-up users. The other screenshots there are older and have no script yet.

From the repo root, on a Retina display:

```sh
cp docs/promo/site-shots/SiteShotsTests.swift MemStats/MemStatsTests/
xcodebuild -project MemStats/MemStats.xcodeproj -scheme MemStats -destination 'platform=macOS' \
  CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= \
  -only-testing:MemStatsTests/SiteShotsTests test
rm MemStats/MemStatsTests/SiteShotsTests.swift
bash docs/promo/site-shots/shots.sh   # needs cwebp
```

`activity-monitor-windowserver.webp` (WindowServer guide) is a real capture of Activity Monitor, 2026-12-29, Memory tab, searched for `WindowServer`. The PNG is next to this file:

```sh
cwebp -q 85 docs/promo/site-shots/activity-monitor-windowserver.png -o site/assets/activity-monitor-windowserver.webp
```

To take it again, type `WindowServer` in the search field, note the window id and run `screencapture -x -o -l <id> out.png`. A second copy of Activity Monitor opens with an empty list, so use the one that is already open.

`activity-monitor-edge.webp` (the "so much RAM" guide) was taken the same way on 2026-12-29, searched for `Microsoft Edge`:

```sh
cwebp -q 85 docs/promo/site-shots/activity-monitor-edge.png -o site/assets/activity-monitor-edge.webp
```

If an image changes size, update its `width` and `height` in `site/`.
