# Test Pip on a phone

Use non-sensitive test meals. No account or server is needed to run the app. The package name on both platforms is `app.pip.fieldguide`. A release build embeds the JavaScript, fonts, catalog, OCR support and image encoder. A development client expects Metro.

## Android

Use a test phone with USB debugging enabled. Unlock it and approve the computer. Select the intended serial explicitly if several devices are connected. The local APK targets arm64-v8a.

```sh
adb devices -l
adb -s "$SERIAL" shell getprop ro.product.cpu.abilist
adb -s "$SERIAL" install -r dist/Pip-Android-arm64.apk
adb -s "$SERIAL" shell am start -W -n app.pip.fieldguide/.MainActivity
```

Set `SERIAL` to the chosen entry first. Installation with `-r` replaces a compatible build while retaining its app data. A different signing key causes an update failure. Preserve any diary before deciding whether to uninstall. The local release APK uses a development key. Keep it out of Play Console.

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

## iPhone

Use Xcode on a Mac with an installed iOS platform. Connect and trust the phone, enable Developer Mode if prompted and unlock the phone. Run `npm ci`, generate the workspace with `npx expo prebuild --platform ios` if missing and open `ios/Pip.xcworkspace`.

**Verify ownership before signing.** The maintainer’s intended publisher is an individual Apple Developer Program membership. The computer may also have organization credentials. Check the Apple Account email in Xcode settings and match the [team ID in Membership details](https://developer.apple.com/help/glossary/team-id/). A matching display name alone is insufficient. A free Personal Team can appear under a different account. Keep team IDs, local configuration and private signing material out of the repository.

For repeat builds, put `PIP_APPLE_TEAM_ID=YOURTEAMID` in the ignored `.env.local` at the repository root. Replace the placeholder with the verified ten-character ID. The dynamic Expo configuration passes it to [ios.appleTeamId](https://docs.expo.dev/versions/latest/config/app/#appleteamid) during prebuild. Run `npx expo config --type prebuild` locally to confirm. This setting does not authenticate the account or retroactively edit an existing workspace. For an existing workspace check both Debug and Release in Xcode. Without the variable, Expo uses the base project configuration. Keep the development team selection explicit on shared machines.

1. For a contributor’s own device use a separate development identifier you control. Only the authorized maintainer should register the production identifier. Check the target and all configurations before allowing Xcode to register devices, create identifiers or update profiles.
2. Under Pip → Signing & Capabilities, choose the verified individual team. Check that the identifier, development certificate and profile all belong to that team. Stop on any mismatch. Avoid automatic team selection on a Mac with multiple accounts.
3. Choose the connected phone as run destination. Set Run to Release in the scheme editor. Build and run. Review any requests for account changes before accepting. See [Apple’s device instructions](https://developer.apple.com/documentation/xcode/running-your-app-in-simulator-or-on-a-device).
4. Use `codesign -dv --verbose=4 /path/to/Pip.app` to check Identifier, Authority and TeamIdentifier on the built bundle. Check that the signed profile permits the intended device. Avoid sharing raw provisioning files or hardware identifiers.

When provided, `dist/Pip-iPhone-Development.ipa` is a private development build for devices included in its provisioning profile. Keep the archive local because the profile identifies registered devices. To reinstall on an authorized device using Apple Configurator, select the connected iPhone and add the IPA as an app. An expired or revoked development profile requires a new build. Development signing can use a wildcard provisioning profile even when the signed application identifier is exact. Check the explicit bundle registration in the intended publisher account before creating the App Store Connect record.

For a simulator without signing, extract `dist/Pip-iOS-Simulator-arm64.zip` into a fresh folder and drag Pip.app onto a booted Apple silicon simulator. That app cannot run on an iPhone. From source use `npm run ios` for development. Local dist files are intentionally ignored and must be built or supplied separately on another machine.

## Hardware acceptance

1. Stop Metro. Enable airplane mode before a fresh launch. Confirm Scan opens, initial controls respond during launch, photo import works with camera access denied and the settings link restores access. Background the app and reopen it. Verify the camera releases and recovers.
2. Photograph a tomato, a mixed plate, an unfamiliar food and a non-food object. Time shutter to suggestions on a cold and warm run. Correct a miss by name, crop a second item, save one and check that neither counts as eaten.
3. Mark tomato and white beans on hand. Open the toast, follow beans to the mash and plan lunch. Log twice quickly. Expect one entry, updated recommendations and no intake from tomorrow’s plan. Edit date and amount, undo, repeat and reopen. Check a substitution survives reopening the recipe.
4. Capture a real package’s ingredients and Nutrition Facts separately. Verify printed units, glare, a clipped line, possible cross-contact and an avoid-list match. Confirm, edit and revisit the label. Check an unknown portion and a name-only entry leave totals partial.
5. Try the largest text setting, Reduce Motion and VoiceOver or TalkBack. Check keyboard dismissal and navigation after rotation or interruptions. Delete only disposable test data. Relaunch and confirm local records are empty and original library photos remain.

Record model, OS version, commit, build configuration, timings, expected result, actual result and remaining failures. Redact personal details. Before distribution repeat on the signed store candidates, review actual privacy behavior and permissions, complete listings and verify publisher ownership. Store upload and public release are separate decisions.
