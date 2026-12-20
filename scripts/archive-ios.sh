#!/bin/bash
# Maintainer only. Produce a local archive for review in Organizer. Never upload.
set -euo pipefail
cd "$(dirname "$0")/.."
export EXPO_NO_TELEMETRY=1 NODE_ENV=production
team=3CWB876YY4
bundle=app.pip.fieldguide
version=$(node -p 'require("./app.json").expo.version')
build=$(node -p 'require("./app.json").expo.ios.buildNumber')
[[ "$version" =~ ^[0-9]+(\.[0-9]+){1,2}$ && "$build" =~ ^[1-9][0-9]*$ ]] || exit 1
archive="$PWD/dist/Pip-$version-$build.xcarchive"
if [[ -e "$archive" ]]; then
  echo "Archive already exists at $archive. Review it or move it before rebuilding." >&2
  exit 1
fi
config=$(npx --no-install expo config --type prebuild --json | node -e '
  const {ios} = JSON.parse(require("node:fs").readFileSync(0,"utf8"))
  console.log(ios.appleTeamId,ios.bundleIdentifier)
')
[[ "$config" == "$team $bundle" ]] || {
  echo 'Unexpected Expo team or bundle ID. See docs/signing.md.' >&2
  exit 1
}
args=(-workspace ios/Pip.xcworkspace -scheme Pip -configuration Release -destination generic/platform=iOS)
settings=$(xcodebuild "${args[@]}" -showBuildSettings)
for check in "DEVELOPMENT_TEAM = $team" "PRODUCT_BUNDLE_IDENTIFIER = $bundle"; do
  grep -Fqx "    $check" <<<"$settings" || { echo "Expected $check" >&2; exit 1; }
done
version_check() {
  [[ "$(plutil -extract CFBundleVersion raw "$1")" == "$build" &&
     "$(plutil -extract CFBundleShortVersionString raw "$1")" == "$version" ]] || {
    echo "Expected $version ($build) in $1. See docs/release.md." >&2
    exit 1
  }
}
version_check ios/Pip/Info.plist
mkdir -p dist
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
xcodebuild "${args[@]}" -derivedDataPath "$work" -archivePath "$archive" \
  DEVELOPMENT_TEAM="$team" archive
app="$archive/Products/Applications/Pip.app"
version_check "$app/Info.plist"
codesign --verify --deep --strict "$app"
codesign -dv --verbose=4 "$app" 2>&1 | grep -Fx "TeamIdentifier=$team"
[[ "$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")" == "$bundle" ]]
bash scripts/ios-symbols.sh "$archive"
echo "Review in Xcode with open \"$archive\""
