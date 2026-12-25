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

If an image changes size, update its `width` and `height` in `site/`.
