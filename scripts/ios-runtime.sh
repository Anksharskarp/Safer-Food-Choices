#!/bin/bash
set -euo pipefail
[[ "$(uname)" == Darwin ]] || exit 0
cd modules/pip-vision
[[ ! -f onnxruntime.xcframework/Info.plist ]] || exit 0
work=$(mktemp -d)
trap 'rm -f "$work/ort.zip" "$work/ios.zip"; rmdir "$work"' EXIT
curl --retry 3 -fsSL https://api.nuget.org/v3-flatcontainer/microsoft.ml.onnxruntime/1.22.0/microsoft.ml.onnxruntime.1.22.0.nupkg -o "$work/ort.zip"
unzip -p "$work/ort.zip" runtimes/ios/native/onnxruntime.xcframework.zip > "$work/ios.zip"
echo "8a64917aecbb87ad49ca78f8a1e442f713ea633d8475e576369802fb2af6e767  $work/ios.zip" | shasum -a 256 -c -
unzip -oq "$work/ios.zip"
