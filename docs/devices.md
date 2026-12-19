# Test Pip on a phone

Use non-sensitive test meals. No account or server is needed to run the app. The package name on both platforms is `app.pip.fieldguide`. A release build embeds the JavaScript, fonts, catalog, OCR support and image encoder. A development client expects Metro.

## Choose the build

| Goal | Use |
| --- | --- |
| Edit screens with fast refresh | [Development client and Metro](../README.md#first-run) |
| Verify offline behavior | Release configuration on a simulator, emulator or phone |
| Try the internal iOS beta | [Install through TestFlight](#testflight) |
| Install on a registered iPhone | [Individual team signing checks](signing.md) and the iPhone steps below |
| Prepare a store build | [Distribution checklist](release.md) |

## Android

Use a test phone with USB debugging enabled. Unlock it and approve the computer. Select the intended serial explicitly if several devices are connected. The local APK targets arm64-v8a. If you just cloned the repository, build it first using the instructions below.

```sh
adb devices -l
export SERIAL=replace-with-the-selected-serial
adb -s "$SERIAL" shell getprop ro.product.cpu.abilist
adb -s "$SERIAL" install -r dist/Pip-Android-arm64.apk
adb -s "$SERIAL" shell am start -W -n app.pip.fieldguide/.MainActivity
```

Replace the placeholder with the serial shown by `adb devices -l`. Installation with `-r` replaces a compatible build while retaining its app data. A different signing key causes an update failure. Preserve any diary before deciding whether to uninstall. The local release APK uses a development key. Keep it out of Play Console.

To rebuild from source, run `npm ci` in the root and use `npx expo run:android --variant release --device`. For a standalone arm64 test artifact on macOS, set ANDROID_HOME and JAVA_HOME for JDK 17, then run the following from the root.

```sh
npx expo prebuild --platform android
(cd android && NODE_ENV=production ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a)
mkdir -p dist
cp android/app/build/outputs/apk/release/app-release.apk dist/Pip-Android-arm64.apk
"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify dist/Pip-Android-arm64.apk
"$ANDROID_HOME/build-tools/37.0.0/zipalign" -c -P 16 4 dist/Pip-Android-arm64.apk
```

If Gradle runs out of memory, add `'-Dorg.gradle.jvmargs=-Xmx6g -XX:MaxMetaspaceSize=1536m'` to the Gradle command on a host with sufficient RAM. Consult the [ADB instructions](https://developer.android.com/tools/adb) for USB authorization issues.

## TestFlight

Preserve any important diary entries before replacing a local install. Install Apple’s TestFlight app on the iPhone. Open the invitation for **Pip - Food Identifier** using the invited account, then choose **View in TestFlight → Accept → Install**. If you already accepted, open TestFlight and select Pip. Confirm the version and build against [current status](progress.md), launch offline and run the [hardware checklist](#hardware-acceptance). Report the build number and steps with personal information removed.

## iPhone

For Pip’s signed build, use **William Zhang (Individual), team `3CWB876YY4`**. Follow [signing and ownership](signing.md) first. That guide covers the personal Apple Account, the exact local setting and verification of both Xcode configurations. Never select the company or the free Personal Team.

1. Run `npm ci` from the root on macOS. Follow the signing guide to generate or verify the workspace. Open `ios/Pip.xcworkspace`. Check the Pip scheme and target.
2. Connect the phone by USB, unlock it, trust the Mac and enable Developer Mode if prompted. Check the phone in Xcode’s Devices and Simulators list. Choose it as the run destination.
3. For offline testing, choose Product → Scheme → Edit Scheme → Run → Release. Build and run. Review provisioning requests against the individual team before allowing changes. Verify the signed app using [the certificate and profile checks](signing.md#verify-the-signed-app). See [Apple’s device instructions](https://developer.apple.com/documentation/xcode/running-your-app-in-simulator-or-on-a-device).
4. Quit and reopen Pip without Metro. Expect Scan. Record the version, build and which checks below passed. Switch the Run configuration back to Debug for development with Metro.

When provided, `dist/Pip-iPhone-Development.ipa` is a private development build for devices included in its provisioning profile. Keep the archive local because the profile identifies registered devices. To reinstall on an authorized device using Apple Configurator, select the connected iPhone and add the IPA as an app. An expired or revoked development profile requires a new build. Never upload this file to Transporter. See [App Store signing checks](signing.md#check-an-ipa-before-transporter).

For a simulator without signing, extract `dist/Pip-iOS-Simulator-arm64.zip` into a fresh folder and drag Pip.app onto a booted Apple silicon simulator. That app cannot run on an iPhone. From source use `npm run ios` for development. Local dist files are intentionally ignored and must be built or supplied separately on another machine.

## Hardware acceptance

1. Stop Metro. Enable airplane mode before a fresh launch. Confirm Scan opens, initial controls respond during launch, photo import works with camera access denied and the settings link restores access. Background the app and reopen it. Verify the camera releases and recovers.
2. Photograph a tomato, a mixed plate, an unfamiliar food and a non-food object. Time shutter to suggestions on a cold and warm run. Correct a miss by name, crop a second item, save one and check that neither counts as eaten.
3. Mark tomato and white beans on hand. Open the toast, follow beans to the mash and plan lunch. Log twice quickly. Expect one entry, updated recommendations and no intake from tomorrow’s plan. Edit date and amount, undo, repeat and reopen. Check a substitution survives reopening the recipe.
4. Capture a real package’s ingredients and Nutrition Facts separately. Verify printed units, glare, a clipped line, possible cross-contact and an avoid-list match. Confirm, edit and revisit the label. Check an unknown portion and a name-only entry leave totals partial.
5. Try the largest text setting, Reduce Motion and VoiceOver or TalkBack. Check keyboard dismissal, portrait layout and navigation after interruptions. Delete only disposable test data. Relaunch and confirm local records are empty and original library photos remain.

Record model, OS version, commit, build configuration, timings, expected result, actual result and remaining failures. Redact personal details. Before distribution repeat on the signed store candidates, review actual privacy behavior and permissions, complete listings and verify publisher ownership. Store upload and public release are separate decisions.
