# MemStats release process

This project publishes a zipped macOS app through GitHub Releases. Since the release after 1.3.1,
the app is signed with the Developer ID of the company team `S9RPAM8224` and notarized by Apple
(`docs/DEVELOPER_ID_TODO.md`). 1.3.1 and earlier were signed ad hoc. First launch steps live in
`README.md` only: do not repeat them, or a `Distribution` section, in `CHANGELOG.md` or the
release notes.

## 0. Once per Mac

- The "Developer ID Application: INSPIREUI COMPANY LIMITED (S9RPAM8224)" certificate with its
  private key in the login keychain (`security find-identity -v -p codesigning`). Only the
  Account Holder can make one: import the `.p12` exported from a Mac that has it.
- Xcode signed in (Settings > Accounts) to an Apple ID on that team. The script notarizes through
  it, so no app-specific password is needed.
- Optional: a `notarytool` keychain profile, used when `NOTARY_PROFILE` is set. It shows the
  notary log when Apple refuses a build:

  ```bash
  xcrun notarytool store-credentials memstats-notary --apple-id <Apple ID> --team-id S9RPAM8224
  ```

## 1. Prepare the release

1. Update `MARKETING_VERSION` in `MemStats/MemStats.xcodeproj/project.pbxproj` to the next three-part
   version, for example `1.0.0`, and raise `CURRENT_PROJECT_VERSION` by one. The release build uses
   both as they are, and About shows them as `1.0.0 (1)`.
2. Update `CHANGELOG.md` with the release status and user-visible changes. Before publishing,
   replace `Unreleased` with the actual publication date.
   List only user-visible changes (Added, Changed, Fixed). Do not copy the `Distribution` block
   from an older entry.
3. Update `README.md` or the planning docs if the release changes requirements or installation.
   Recheck Stats and iStat Menus in `site/compare.html`, then update its "Checked" line,
   `dateModified` and `site/sitemap.xml`. The Homebrew cask updates itself once a day.
4. Run the checks from the repository root:

   ```bash
   xcrun swift-format lint --recursive MemStats/MemStats MemStats/MemStatsTests
   xcodebuild -project MemStats/MemStats.xcodeproj \
     -scheme MemStats \
     -destination 'platform=macOS' \
     test
   ```

   If the local environment blocks `testmanagerd`, record that as an environment limitation and
   still run the Release archive build.

5. Review the diff and make sure unrelated user changes are not included. The tagging command
   requires a clean worktree by default.

## 2. Check the signing

```bash
SKIP_NOTARIZE=1 ./scripts/release.sh --allow-dirty
```

It archives the app, exports it with the Developer ID and checks the signature (Developer ID,
team, hardened runtime, no `get-task-allow`). It writes nothing to `dist/`. Notarizing takes a few
minutes, so the full build runs once, in section 3.

## 3. Commit, build and tag

Commit the version, changelog and release workflow changes. Then build and tag:

```bash
./scripts/release.sh --tag
```

The script reads the version from Xcode, archives and exports the app, checks the signature,
notarizes it (through Xcode, or with `NOTARY_PROFILE=<profile>`), staples the ticket, checks it
with `spctl`, creates the zip with `ditto` without extended attributes (Finder would otherwise break the
signature of any framework inside), writes a SHA-256 file to `dist/`, and creates the
annotated tag `v1.0.0` locally. It does not push anything automatically.

Expected files for version `1.0.0`:

```text
dist/MemStats-1.0.0.zip
dist/MemStats-1.0.0.sha256
dist/MemStats-1.0.0-RELEASE_NOTES.md
```

Check the artifact manually before uploading:

```bash
cat dist/MemStats-1.0.0.sha256
(cd dist && shasum -a 256 -c MemStats-1.0.0.sha256)
unzip -l dist/MemStats-1.0.0.zip
```

The zip must contain `MemStats.app/` at its top level. Do not use Finder Compress or plain `zip`.

Push the branch and tag:

```bash
git push origin main
git push origin v1.0.0
```

## 4. Create the GitHub Release

On `https://github.com/sown-oss/MemStats/releases/new`:

1. Select the pushed tag, for example `v1.0.0`.
2. Set the release title to `MemStats 1.0.0`.
3. Paste the contents of `dist/MemStats-1.0.0-RELEASE_NOTES.md` into the release notes.
4. Upload `dist/MemStats-1.0.0.zip`.
5. Publish the release.

If GitHub CLI is available, the equivalent command is:

```bash
gh release create v1.0.0 \
  dist/MemStats-1.0.0.zip \
  --title 'MemStats 1.0.0' \
  --notes-file dist/MemStats-1.0.0-RELEASE_NOTES.md
```

The script has already selected the `1.0.0` section and appended the checksum to that notes file.

## 5. Verify the published release

1. Download the zip from the published release on a clean Mac.
2. Verify its checksum against the value in the release notes.
3. Extract it with Finder, as users do (`ditto -x -k` can pass where Finder fails, and `unzip`
   always gives an app that `spctl` rejects), and move `MemStats.app` to `/Applications`.
4. Open the app. macOS asks once whether to open an app downloaded from the internet, with no
   Open Anyway step. Check the ticket:

   ```bash
   spctl -a -vv /Applications/MemStats.app   # accepted, source=Notarized Developer ID
   ```

5. Smoke-test the menu bar item, donut, history, Settings, Open at Login, Show System Users,
   Check for Updates, Report a Bug, About and Quit.
6. Confirm the About or Settings version and build number match the project and that the
   latest-release link opens the new GitHub release.
