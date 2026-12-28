---
name: release
description: Release a new MemStats version end to end. Bumps the version, dates the CHANGELOG, runs the checks, builds the zip and tag with scripts/release.sh, publishes the GitHub Release, and updates the landing page in `site/`. Use when the user asks to release, ship or publish a version (for example "release 1.3.0").
argument-hint: "<x.y.z>"
---

# /release

Releases MemStats `<x.y.z>` from `main`. `docs/RELEASING.md` is the manual version of the same
process. `scripts/release.sh` builds the artifacts and creates the tag; this skill wraps it with
the steps around it. Write all prose without the em dash character.

## 0. Preconditions

Stop and report if any of these fail:

- The version is three-part `x.y.z` and greater than the current `MARKETING_VERSION` in
  `MemStats/MemStats.xcodeproj/project.pbxproj`.
- On `main`, working tree clean, and up to date with `origin/main` (`git pull --ff-only`). Feature
  PRs for this release are already merged.
- Tag `v<x.y.z>` does not exist locally or on `origin`, and `gh release view v<x.y.z>` fails.
- `CHANGELOG.md` has an `## [Unreleased]` section with entries.
- Signing works on this Mac: `security find-identity -v -p codesigning` lists "Developer ID
  Application: INSPIREUI COMPANY LIMITED (S9RPAM8224)", and
  `SKIP_NOTARIZE=1 ./scripts/release.sh --allow-dirty` passes (`docs/RELEASING.md` section 0).

## 1. Prepare the release commit

1. In `project.pbxproj`, set every `MARKETING_VERSION` to `<x.y.z>` and raise every
   `CURRENT_PROJECT_VERSION` by one. All build configurations must end up with the same values.
2. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [<x.y.z>] - DD/MM/YYYY` with today's date,
   and add a one-sentence summary below the heading, like earlier releases. Keep only Added,
   Changed and Fixed sections. Never add a `Distribution` section: first-launch steps live in the
   README only.
3. If a `docs/PLAN_*.md` file tracks this release, tick its release item.
4. Run the checks from the repository root:

   ```bash
   xcrun swift-format lint --recursive MemStats/MemStats MemStats/MemStatsTests
   xcodebuild -project MemStats/MemStats.xcodeproj -scheme MemStats -destination 'platform=macOS' test
   ```

5. Commit as `chore(release): prepare v<x.y.z>`, with a body naming the new version and build
   number. No `Co-Authored-By` line.

## 2. Build and tag

```bash
./scripts/release.sh --tag
```

It needs a clean tree. It signs with the Developer ID, notarizes through Xcode (or with
`NOTARY_PROFILE=<profile>`) and staples, which takes a few minutes: run it with
`run_in_background` and wait for it to exit. It writes `dist/MemStats-<x.y.z>.zip`, `.sha256` and
`-RELEASE_NOTES.md`, and creates the local annotated tag `v<x.y.z>`. If notarizing fails, the tag
is not created: fix the cause and run it again. Then verify:

```bash
(cd dist && shasum -a 256 -c MemStats-<x.y.z>.sha256)
unzip -l dist/MemStats-<x.y.z>.zip | head   # MemStats.app/ must be at the top level
```

Extract the zip to a temporary folder with `ditto -x -k` (not `unzip`, which breaks the `spctl`
check). Check that `spctl -a -vv MemStats.app` says `accepted` and
`source=Notarized Developer ID`, and that `CFBundleShortVersionString` and `CFBundleVersion` in
`MemStats.app/Contents/Info.plist` match the new version and build number.

## 3. Publish

Pushing and publishing are visible to everyone. Unless the user already asked to publish this
release, show the version, build number, release notes and checksum, and wait for a go.

```bash
git push origin main
git push origin v<x.y.z>
gh release create v<x.y.z> dist/MemStats-<x.y.z>.zip \
  --title 'MemStats <x.y.z>' \
  --notes-file dist/MemStats-<x.y.z>-RELEASE_NOTES.md
```

Check that the release is Latest and lists the zip. `gh release view --json` has no Latest
field, so ask the API, which must print `v<x.y.z>` and the zip name:

```bash
gh api repos/sown-oss/MemStats/releases/latest --jq '.tag_name, .assets[].name'
```

Download the asset with `gh release download v<x.y.z> -p 'MemStats-<x.y.z>.zip' -D <scratch>`
and compare its SHA-256 with the notes.

## 4. Update the landing page

The site (https://memstats.chungxon.dev/) is the `site/` folder of `main`, deployed by Cloudflare
Workers Builds (Worker `memstats-site`) on each push to `main` that changes `site/`. Every path
below is in `site/`. (Until 2026-12-03 the site was the `page` branch. That branch is deleted;
its history is in `main` under `site/`.)

1. `index.html`: set `"softwareVersion"` in the JSON-LD and the `Version x.y.z.` note under the
   download buttons.
2. `sitemap.xml`: set the `<lastmod>` of `/` to today (`YYYY-MM-DD`).
   `compare.html` names the version and date each app was checked. When you update it, recheck the
   other apps too, and keep the table on `index.html` in line with it.
3. Describe the user-visible changes from the CHANGELOG in the matching feature cards, and in the
   FAQ when users would ask about them. Do not add claims about other apps to the comparison
   table unless checked against their public pages. When the CHANGELOG renames an app button or
   menu item, update every page that names it (`privacy.html` lists the menu and Settings actions
   that open the browser). Leave the site's own nav buttons alone.
   For the first notarized release, also do the site items in `docs/DEVELOPER_ID_TODO.md`
   (the "not notarized yet" text and the `xattr` card), and tick them there.
4. Screenshots, only when the UI changed, and only the ones showing changed text or layout
   (`settings.webp` shows the Popover sections footer): dark appearance, fake data (users alice, bob and carol),
   one section cropped to 732 px wide, saved as WebP with `cwebp -q 85`. Give every `<img>` its
   real `width` and `height`, `loading="lazy"`, `decoding="async"` and a descriptive `alt`.
   `docs/promo/site-shots/` draws the Top Users and Settings ones: follow its README.
   To render the popover with fake data for the others, add a temporary Swift Testing file to `MemStatsTests`
   that hosts `PopoverRootView` in a borderless window with a stub `ProcessTerminating` and a
   process provider that never returns, so no real `top` output reaches the image. Capture the
   window with `screencapture -l <windowNumber>`, then delete the file before committing.
   If `screencapture` fails from the test (it did on 2026-12-15, likely Screen Recording), draw
   the window frame view instead: `window.contentView?.superview`,
   `bitmapImageRepForCachingDisplay(in:)`, `cacheDisplay(in:to:)`, then write the PNG. It keeps
   the title bar. Run the test with `CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM=`
   when the Debug team has no certificate on this Mac. Crop with `magick <in> -crop WxH+0+0`
   (`sips -c` crops from the center).
5. Commit as `docs(site): update for v<x.y.z>` with a body listing what changed, and push
   `main`.
6. Verify the deploy, not just the live page: the `Workers Builds: memstats-site` check-run on the
   pushed commit (`gh api repos/sown-oss/MemStats/commits/<sha>/check-runs`) must succeed, then
   the live page must show the new version
   (`curl -s https://memstats.chungxon.dev/ | rg 'Version x.y.z'`).

## 5. Report

List the release URL, tag, zip checksum, the landing page commit and its deploy status, and
anything left for the user. Smoke-testing the downloaded app on a Mac is in
`docs/RELEASING.md` section 5. Keep that and any unchecked items of
`docs/MANUAL_TEST_TODO.md` in the report until they are done.
