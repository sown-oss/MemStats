#!/bin/sh

set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
PROJECT_PATH="$ROOT_DIR/MemStats/MemStats.xcodeproj"
EXPORT_OPTIONS_PATH="$ROOT_DIR/MemStats/ExportOptions.plist"
CHANGELOG_PATH="$ROOT_DIR/CHANGELOG.md"
SCHEME_NAME="MemStats"
CONFIGURATION_NAME="Release"
TAG_RELEASE=0
ALLOW_DIRTY=0
NOTARY_PROFILE="${NOTARY_PROFILE:-}"
SKIP_NOTARIZE="${SKIP_NOTARIZE:-0}"
# The longest wait for the notary service when notarizing through Xcode.
NOTARY_TIMEOUT="${NOTARY_TIMEOUT:-1800}"

usage() {
  cat <<EOF
Usage: $0 [options]

Build the release zip from MARKETING_VERSION in the Xcode project: signed with
the Developer ID of the team in MemStats/ExportOptions.plist, notarized and
stapled.

Options:
  --tag          Create an annotated local tag named v<version> after the build.
  --allow-dirty  Allow uncommitted changes. Do not use this for a public release.
  -h, --help     Show this help.

Environment:
  NOTARY_PROFILE   Notarize with this notarytool keychain profile. Without it,
                   the script notarizes through the Apple ID signed in to Xcode.
  SKIP_NOTARIZE=1  Archive, sign and check the signature only. Writes nothing to
                   dist/. Not allowed with --tag.
  NOTARY_TIMEOUT   Seconds to wait for the notary service through Xcode
                   (default 1800).

Artifacts are written to dist/:
  MemStats-<version>.zip
  MemStats-<version>.sha256
  MemStats-<version>-RELEASE_NOTES.md
EOF
}

fail() {
  printf 'release: %s\n' "$1" >&2
  exit 1
}

step() {
  printf '\n== %s\n' "$1"
}

# Zips the app with no extended attributes. Plain `ditto -c -k` stores
# them as `._*` files; Finder's Archive Utility cannot put them back on
# the symlinks inside a framework, leaves `._*` files there, and
# Gatekeeper then says "Apple could not verify" the app.
zip_app() {
  ditto -c -k --keepParent --norsrc --noextattr --noqtn --noacl "$1" "$2"
  listing=$(zipinfo -1 "$2")
  if printf '%s\n' "$listing" | grep -Eq '(^|/)\._|^__MACOSX/'; then
    fail "AppleDouble (._) files in $2: Finder would break the signature"
  fi
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --tag)
      TAG_RELEASE=1
      ;;
    --allow-dirty)
      ALLOW_DIRTY=1
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      usage >&2
      fail "unknown option: $1"
      ;;
  esac
  shift
done

for tool in xcodebuild xcrun codesign spctl plutil ditto shasum; do
  command -v "$tool" >/dev/null 2>&1 || fail "$tool is required"
done
[ -f "$CHANGELOG_PATH" ] || fail "missing CHANGELOG.md"
[ -f "$EXPORT_OPTIONS_PATH" ] || fail "missing MemStats/ExportOptions.plist"

if [ "$TAG_RELEASE" -eq 1 ] && [ "$SKIP_NOTARIZE" = 1 ]; then
  fail "a tagged release must be notarized; unset SKIP_NOTARIZE"
fi

if [ "$TAG_RELEASE" -eq 1 ] && [ "$ALLOW_DIRTY" -eq 0 ] && [ -n "$(git -C "$ROOT_DIR" status --porcelain)" ]; then
  fail "working tree is not clean; commit release changes or pass --allow-dirty"
fi

TEAM_ID=$(plutil -extract teamID raw -o - "$EXPORT_OPTIONS_PATH" 2>/dev/null) \
  || fail "MemStats/ExportOptions.plist has no teamID"

BUILD_SETTINGS=$(xcodebuild \
  -project "$PROJECT_PATH" \
  -scheme "$SCHEME_NAME" \
  -configuration "$CONFIGURATION_NAME" \
  -showBuildSettings 2>/dev/null) \
  || fail "xcodebuild -showBuildSettings failed; run it without 2>/dev/null to see why"
VERSION=$(printf '%s\n' "$BUILD_SETTINGS" | awk -F ' = ' '/ MARKETING_VERSION = / { print $2; exit }')
PROJECT_TEAM_ID=$(printf '%s\n' "$BUILD_SETTINGS" | awk -F ' = ' '/ DEVELOPMENT_TEAM = / { print $2; exit }')

[ -n "$VERSION" ] || fail "could not read MARKETING_VERSION from Xcode"
printf '%s\n' "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' \
  || fail "MARKETING_VERSION must use x.y.z, got: $VERSION"
[ "$PROJECT_TEAM_ID" = "$TEAM_ID" ] \
  || fail "DEVELOPMENT_TEAM of the Release build ($PROJECT_TEAM_ID) is not the teamID in ExportOptions.plist ($TEAM_ID)"

TAG_NAME="v$VERSION"
if [ "$TAG_RELEASE" -eq 1 ] && git -C "$ROOT_DIR" show-ref --tags --verify --quiet "refs/tags/$TAG_NAME"; then
  fail "tag already exists: $TAG_NAME"
fi

ARTIFACT_DIR="$ROOT_DIR/dist"
TEMP_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/memstats-release.XXXXXX")
ARCHIVE_PATH="$TEMP_ROOT/MemStats.xcarchive"
EXPORT_DIR="$TEMP_ROOT/export"
APP_PATH="$EXPORT_DIR/MemStats.app"
ZIP_PATH="$ARTIFACT_DIR/MemStats-$VERSION.zip"
CHECKSUM_PATH="$ARTIFACT_DIR/MemStats-$VERSION.sha256"
NOTES_PATH="$ARTIFACT_DIR/MemStats-$VERSION-RELEASE_NOTES.md"
TEMP_ZIP_PATH="$TEMP_ROOT/MemStats-$VERSION.zip"
TEMP_CHECKSUM_PATH="$TEMP_ROOT/MemStats-$VERSION.sha256"
TEMP_NOTES_PATH="$TEMP_ROOT/MemStats-$VERSION-RELEASE_NOTES.md"

cleanup() {
  rm -rf "$TEMP_ROOT"
}
# sh resumes after a signal trap that does not exit, so INT and TERM exit
# and the EXIT trap cleans up.
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Read the release notes before the build, so a missing section stops the
# script before the minutes of notarizing.
awk -v version="$VERSION" '
  index($0, "## [" version "]") == 1 { found = 1 }
  found && index($0, "## [") == 1 && index($0, "## [" version "]") != 1 { exit }
  found { print }
' "$CHANGELOG_PATH" > "$TEMP_NOTES_PATH"
[ -s "$TEMP_NOTES_PATH" ] || fail "CHANGELOG.md has no section for $VERSION"

# Fails unless the app is signed with the team's Developer ID, with the
# hardened runtime and no get-task-allow: the notary service refuses both.
check_signature() {
  app=$1
  codesign --verify --deep --strict "$app"
  details=$(codesign -dvv "$app" 2>&1)
  printf '%s\n' "$details" | grep -q '^Authority=Developer ID Application' \
    || fail "not signed with a Developer ID: $details"
  printf '%s\n' "$details" | grep -qx "TeamIdentifier=$TEAM_ID" \
    || fail "not signed by team $TEAM_ID: $details"
  printf '%s\n' "$details" | grep -q '^CodeDirectory .*flags=.*runtime' \
    || fail "no hardened runtime: the notary service would refuse it"
  printf '%s\n' "$details" | grep -q '^Timestamp=' \
    || fail "no secure timestamp: the notary service would refuse it"
  if codesign -d --entitlements - "$app" 2>/dev/null | grep -q get-task-allow; then
    fail "the get-task-allow entitlement is set: the notary service would refuse it"
  fi
  printf '%s\n' "$details" | grep -E '^(Authority=Developer ID Application|TeamIdentifier=)'
}

notarize_with_profile() {
  zip_app "$APP_PATH" "$TEMP_ROOT/notarize.zip"
  # A refused submission exits non-zero: read its status and log below.
  result=$(xcrun notarytool submit "$TEMP_ROOT/notarize.zip" \
    --keychain-profile "$NOTARY_PROFILE" \
    --wait \
    --output-format json) || true
  status=$(printf '%s' "$result" | plutil -extract status raw -o - - 2>/dev/null) || status=""
  if [ "$status" != Accepted ]; then
    printf 'Notarization: %s\n' "${status:-failed}" >&2
    if id=$(printf '%s' "$result" | plutil -extract id raw -o - - 2>/dev/null); then
      xcrun notarytool log "$id" --keychain-profile "$NOTARY_PROFILE" >&2 || true
    else
      # No submission id (a login or network error): what notarytool said.
      printf '%s\n' "$result" >&2
    fi
    exit 1
  fi
  xcrun stapler staple "$APP_PATH"
}

# Needs no app-specific password: Xcode uploads with its signed-in Apple ID,
# then exports the app stapled once the notary service accepts it.
notarize_with_xcode() {
  upload_options="$TEMP_ROOT/ExportOptions-upload.plist"
  notarized_dir="$TEMP_ROOT/notarized"
  notarized_log="$TEMP_ROOT/notarized.log"
  cp "$EXPORT_OPTIONS_PATH" "$upload_options"
  plutil -replace destination -string upload "$upload_options"
  xcodebuild -exportArchive \
    -archivePath "$ARCHIVE_PATH" \
    -exportOptionsPlist "$upload_options" \
    -exportPath "$TEMP_ROOT/upload" \
    -allowProvisioningUpdates \
    -quiet
  printf 'Uploaded. Waiting for the notary service (usually a few minutes)...\n'
  waited=0
  until xcodebuild -exportNotarizedApp \
    -archivePath "$ARCHIVE_PATH" \
    -exportPath "$notarized_dir" >"$notarized_log" 2>&1; do
    if [ "$waited" -ge "$NOTARY_TIMEOUT" ]; then
      cat "$notarized_log" >&2
      fail "not notarized after ${NOTARY_TIMEOUT}s; rerun with NOTARY_PROFILE to see the notary log"
    fi
    sleep 30
    waited=$((waited + 30))
  done
  APP_PATH="$notarized_dir/MemStats.app"
  [ -d "$APP_PATH" ] || fail "the notarized export did not contain MemStats.app"
}

step "Archive MemStats $VERSION (team $TEAM_ID)"
xcodebuild archive \
  -project "$PROJECT_PATH" \
  -scheme "$SCHEME_NAME" \
  -configuration "$CONFIGURATION_NAME" \
  -destination 'generic/platform=macOS' \
  -derivedDataPath "$TEMP_ROOT/DerivedData" \
  -archivePath "$ARCHIVE_PATH" \
  -allowProvisioningUpdates \
  -quiet \
  MARKETING_VERSION="$VERSION"

step "Export with Developer ID"
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportOptionsPlist "$EXPORT_OPTIONS_PATH" \
  -exportPath "$EXPORT_DIR" \
  -allowProvisioningUpdates \
  -quiet
[ -d "$APP_PATH" ] || fail "the export did not contain MemStats.app"

step "Check the signature"
check_signature "$APP_PATH"

if [ "$SKIP_NOTARIZE" = 1 ]; then
  step "Signed and checked. Not notarized (SKIP_NOTARIZE=1), so no zip was written"
  exit 0
fi

if [ -n "$NOTARY_PROFILE" ]; then
  step "Notarize with the notarytool profile $NOTARY_PROFILE"
  notarize_with_profile
else
  step "Notarize through Xcode"
  notarize_with_xcode
fi

step "Check the notarized app"
check_signature "$APP_PATH"
xcrun stapler validate "$APP_PATH"
spctl --assess --type execute --verbose=2 "$APP_PATH"

step "Zip"
zip_app "$APP_PATH" "$TEMP_ZIP_PATH"

(cd "$TEMP_ROOT" && shasum -a 256 "$(basename "$TEMP_ZIP_PATH")" > "$(basename "$TEMP_CHECKSUM_PATH")")
{
  printf '\n### SHA-256\n\n'
  cat "$TEMP_CHECKSUM_PATH"
} >> "$TEMP_NOTES_PATH"

mkdir -p "$ARTIFACT_DIR"
mv -f "$TEMP_ZIP_PATH" "$ZIP_PATH"
mv -f "$TEMP_CHECKSUM_PATH" "$CHECKSUM_PATH"
mv -f "$TEMP_NOTES_PATH" "$NOTES_PATH"

if [ "$TAG_RELEASE" -eq 1 ]; then
  git -C "$ROOT_DIR" tag -a "$TAG_NAME" -m "Release $TAG_NAME"
  printf 'Created local tag %s. Push it with: git push origin %s\n' "$TAG_NAME" "$TAG_NAME"
fi

printf '\nRelease artifacts:\n  %s\n  %s\n  %s\n' "$ZIP_PATH" "$CHECKSUM_PATH" "$NOTES_PATH"
