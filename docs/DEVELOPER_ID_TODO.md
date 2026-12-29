# Developer ID signing and notarization

Written 2026-12-15. MemStats 1.3.1 and earlier were signed ad hoc and not notarized, so first
launch needed Open Anyway. From the release after 1.3.1, the GitHub Releases zip is signed with
the Developer ID of the company team, INSPIREUI COMPANY LIMITED, Team ID `S9RPAM8224`, and
notarized. The owner has no
paid Apple Developer account of their own yet. The app stays outside the Mac App Store
(`docs/archived/PLAN_RELEASE.md`), so App Store Connect app transfer does not apply.

## Done

- [x] Release build: `CODE_SIGN_STYLE = Automatic`, `DEVELOPMENT_TEAM = S9RPAM8224`
  (`MemStats/MemStats.xcodeproj/project.pbxproj`, Release of the MemStats target). Debug keeps the
  personal free team `XU63Q33Z25`
- [x] `MemStats/ExportOptions.plist`: `developer-id`, the team, automatic signing
- [x] `scripts/release.sh`: archive, export with the Developer ID, check the signature (Developer
  ID, team, hardened runtime, no `get-task-allow`), notarize through Xcode's signed-in Apple ID
  (or a `notarytool` profile with `NOTARY_PROFILE`), staple, `spctl`, zip. The script stops when
  the Release `DEVELOPMENT_TEAM` and the `teamID` in `ExportOptions.plist` differ
- [x] `SKIP_NOTARIZE=1 ./scripts/release.sh --allow-dirty` passed on 2026-12-15: signed by
  "Developer ID Application: INSPIREUI COMPANY LIMITED (S9RPAM8224)"
- [x] README, `docs/RELEASING.md`, the release skill and the CHANGELOG updated

## Before and after the first notarized release

- [x] 1.3.2, the first notarized release (2026-12-15): `./scripts/release.sh --tag` notarized
  through Xcode in about a minute; the downloaded zip is `accepted`, `source=Notarized Developer ID`
- [ ] Agree with the company that its Developer ID signs this app: the company name shows in the
  signature, and the company can revoke the certificate
- [ ] Test the update from 1.3.1 (ad hoc) to the notarized build on a Mac with Open at Login on:
  does it stay on, and does System Settings > Login Items show the app once. Settings live in
  `UserDefaults` by bundle ID, so they should stay. MemStats uses no Keychain, no TCC permission
  and no sandbox, so nothing else is tied to the signature
  - 2026-12-25, 1.3.1 replaced by 1.4.0 on macOS 26.6: settings stayed, and System Events still
    lists MemStats once as a login item. Left to check: that it opens after the next login

- [ ] Debug builds and tests sign with the personal free team `XU63Q33Z25`, which has no
  certificate on the Mac used on 2026-12-15, so `xcodebuild test` fails to sign there. Tests ran
  with `CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM=`. Ask the owner: move Debug
  and `MemStatsTests` to `S9RPAM8224`, or keep the
  override in the docs

## At the first notarized release

The site goes live on each push to `main`, so change these with the release, not before:

- [x] `site/index.html`: the "Open it once" card with the `xattr` command and its Copy button, the
  FAQ "Why does macOS block the first launch?", and the same FAQ text in the JSON-LD (1.3.2)
- [x] `site/terms.html`: "The app is not notarized yet..." (1.3.2)
- [x] `site/llms.txt`: "The build is not notarized yet..." (1.3.2)
- [x] `docs/promo/unikorn/listing.md` step 3 (1.3.2)
- [ ] The live Unikorn listing, if it is already posted: same step 3 change
- [x] Bring back Homebrew (own tap `chungxon/homebrew-tap`, approved 2026-12-29), dropped on 2026-10-04
  because the app was not notarized

## Moving to the owner's own account later

A Developer ID app has no transfer: the owner signs and notarizes the next build with their own
certificate, and users update as usual.

- [ ] Owner: enroll in the Apple Developer Program, then the Account Holder makes a "Developer ID
  Application" certificate
- [ ] Set the owner's Team ID in the Release `DEVELOPMENT_TEAM` and in `ExportOptions.plist`
  (`teamID`). Update the team and certificate names in `docs/RELEASING.md`, the release skill and
  this file
- [ ] Sign in to Xcode with the owner's account, or store a new `notarytool` profile
- [ ] CHANGELOG line for that release: if Open at Login turns off after the update, turn it on
  again (not verified whether it does)
- [ ] Ask the company to keep its Developer ID certificate valid until most users run an
  owner-signed build. If it is revoked, older zips signed with it may stop opening on new
  installs (not verified)

What users see after the move: the developer name in Login Items changes, and Open at Login may
need turning on again. The bundle ID `com.chungxon.MemStats` stays. MemStats has no capability
that needs a provisioning profile, and the 2026-12-15 run made none for it, so no App ID should
block the owner's team. Check the company team's Identifiers list before the move anyway.
