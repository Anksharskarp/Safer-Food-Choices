#!/bin/bash
# Complete a local Release archive before Xcode packages the crash symbols.
set -euo pipefail
archive=${1:?Usage: bash scripts/ios-symbols.sh path/to/Pip.xcarchive [download-directory]}
app="$archive/Products/Applications/Pip.app"
symbols="$archive/dSYMs"
[[ -d "$symbols" && ! -L "$symbols" && -d "$app/Frameworks" ]] || {
  echo "Expected a Pip device archive with a dSYMs directory." >&2
  exit 1
}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
repo=https://repo.maven.apache.org/maven2/com/facebook
react=react/react-native-artifacts/0.88.2/react-native-artifacts-0.88.2
hermes=hermes/hermes-ios/260318099.0.5/hermes-ios-260318099.0.5
downloads=${2:-$work}

fetch_symbols() {
  local path=$1 slice=$2 hash=$3 file
  file="$downloads/${path##*/}.tar.gz"
  if [[ ! -f "$file" ]]; then
    curl --retry 3 -fsSL "$repo/$path.tar.gz" -o "$work/download"
    echo "$hash  $work/download" | shasum -a 256 -c -
    mv "$work/download" "$file"
  else
    echo "$hash  $file" | shasum -a 256 -c -
  fi
  tar -xzf "$file" -C "$work" "./$slice/$name.framework.dSYM"
  source_dir="$work/$slice/$name.framework.dSYM"
}

arm64_uuid() {
  dwarfdump --uuid "$1" | awk '$3 == "(arm64)" {print $2}'
}

app_uuid=$(arm64_uuid "$app/Pip")
[[ -n "$app_uuid" && "$app_uuid" == "$(arm64_uuid "$symbols/Pip.app.dSYM")" ]] || {
  echo "Missing or mismatched Pip symbols. Check Release debug information settings." >&2
  exit 1
}
echo "Verified Pip"

for framework in "$app"/Frameworks/*.framework; do
  name=$(basename "$framework" .framework)
  target="$symbols/$name.framework.dSYM"
  source_dir="$target"
  if [[ ! -d "$target" ]]; then
    case "$name" in
      ExpoImageManipulator)
        source_dir=ios/Pods/ExpoImageManipulator/ExpoImageManipulator.xcframework/ios-arm64/dSYMs/ExpoImageManipulator.framework.dSYM ;;
      SDWebImage)
        source_dir=node_modules/expo-image-manipulator/prebuilds/spm-deps/SDWebImage/release/SDWebImage.xcframework/ios-arm64/dSYMs/SDWebImage.framework.dSYM ;;
      React)
        fetch_symbols "$react-reactnative-core-dSYM-release" ios-arm64 \
          7f3515101045033d88afe49254abd6c4bb1e1909f6a5f2983edc66828a06b792 ;;
      ReactNativeDependencies)
        fetch_symbols "$react-reactnative-dependencies-dSYM-release" ios-arm64 \
          5ba01cc4d501ccadf2c69ff0f4820a8c0ccf8be6a092fd5475bbaf04a25c31ab ;;
      hermesvm)
        fetch_symbols "$hermes-hermes-framework-dSYM-release" iphoneos \
          0973e439e6efad0ee83177d2b10f95fb51a8e10449c1e5896a15eb643e01e12e ;;
      *) echo "Missing symbols for $name" >&2; exit 1 ;;
    esac
  fi
  uuid=$(arm64_uuid "$framework/$name")
  [[ -n "$uuid" && "$uuid" == "$(arm64_uuid "$source_dir")" ]] || {
    echo "No matching arm64 symbols for $name. Check the dependency versions." >&2
    exit 1
  }
  if [[ "$source_dir" != "$target" ]]; then
    ditto "$source_dir" "$target"
  fi
  echo "Verified $name"
done
