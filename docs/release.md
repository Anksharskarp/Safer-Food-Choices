# Prepare a Pip release

For the exact local build, upload and external review steps, see [TestFlight](testflight.md). Start with [current status](progress.md), [signing and ownership](signing.md) and the [test record](testing.md). Check the consoles before choosing new build numbers. Local development builds and store submissions have different signing requirements.

## 1. Choose a candidate

- Record the Git commit and review the diff against the previous release. Use a clean checkout with Node 24 and the committed lockfile.
- Check the marketing version in [app.json](../app.json) and package metadata. Set `expo.ios.buildNumber` and `expo.android.versionCode` for the intended release. Review the final native version fields after prebuild. Preserve both platform identifiers.
- Run the commands below. The [CI job](../.github/workflows/verify.yml) checks code, tests and store images on Linux. Native compilation, signing, device testing and publication are separate.

```sh
npm run check:private
npm ci
npm run verify
npm run check:store
git status --short --branch
```

## 2. Exercise the release build

Run the [hardware checklist](devices.md#hardware-acceptance) on iPhone and Android. Check a fresh offline start and an upgrade over a test diary. Confirm the vision encoder, OCR, fonts and database work without Metro. Review any changes to permissions, local storage, backup behavior, SDK data practices, privacy disclosures, support URLs and image licenses. Retake [listing screenshots](../store/README.md) where the UI changed.

## 3. Prepare the correct store artifact

### Apple

1. Use **William Zhang (Individual), team `3CWB876YY4`** for every Apple operation. Run the [signing checks](signing.md) and verify the selected provider again in App Store Connect. Never use the company or free team.
2. Open the existing **Pip - Food Identifier** record. Check App Information for the exact bundle ID `app.pip.fieldguide`. The explicit App ID and store record already exist. Resolve any ownership mismatch before proceeding.
3. Check TestFlight → iOS Builds and Build Uploads. Build 2 of 1.0.0 has already been uploaded. Choose the next unused build number, update `expo.ios.buildNumber` in [app.json](../app.json) and ensure the generated iOS target’s build number matches. Confirm the final value in Organizer.

### TestFlight

1. In `ios/Pip.xcworkspace`, select Pip, Release for Archive and a generic iOS device. Choose **Product → Archive**. In Organizer, use Show in Finder to locate the new archive. Keep the distribution key in Keychain. No App Store Connect API key is required in the checkout.
2. Before distributing, [complete the archive’s crash symbols](#crash-symbols). Validate the archive in Organizer and choose **Distribute App → App Store Connect**. Check the provider, team `3CWB876YY4`, bundle ID, version and Apple Distribution signing summary. Obtain approval before uploading. The standard option supports an internal group first. A build marked **TestFlight Internal Only** cannot be used for external testing or an App Store release. See [Apple’s distribution guide](https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases/).
3. Choose one delivery method. Upload through Xcode, or export with App Store Connect distribution and [verify the IPA](signing.md#check-an-ipa-before-transporter) before using Transporter. Never send the device IPA. Wait for [processing](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/), review any warnings privately and resolve compliance prompts based on the actual build.
4. In TestFlight, open [Internal Testing](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/) → **Pip Internal**. Verify the tester list with the owner. Automatic distribution is off. In Builds, add the approved build and confirm **Testing**. Open the build, save What to Test, check invitation status and [install on the phone](devices.md#testflight). Get explicit approval to change the audience.
5. For friends or other testers outside App Store Connect, use an [external group](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/). Complete beta app information, feedback contact, review details and What to Test. Submit the first external build for TestFlight App Review. After approval, invite the intended testers by email. Keep public links off unless explicitly approved.

Suggested **What to Test** text for Pip

> Try scanning a tomato offline, correcting a suggestion and finding a recipe using white beans. Plan lunch, log it once and change the portion. Check a package’s ingredients and Nutrition Facts against the printed label. Report incorrect matches, missing values or controls you cannot reach. Use test data and leave personal details out of screenshots.

A [TestFlight build](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/) is available for up to 90 days. Upload a new build number for fixes. Public App Store submission is a separate decision.

### Crash symbols

Run this from the root on the Mac that built the archive. Substitute the new archive path. The command checks the app and framework arm64 UUIDs, fills missing framework dSYMs and leaves the signed app untouched.

```sh
bash scripts/ios-symbols.sh "dist/Pip-1.0.0-3.xcarchive"
```

The [script](../scripts/ios-symbols.sh) uses installed Expo and SDWebImage symbols and can fetch about 587 MiB of SHA-256-pinned release symbols from Maven Central for React Native 0.88.2 and Hermes 260318099.0.5. An optional second argument names an existing download directory for reuse. Default downloads are temporary. After upgrading dependencies, verify the new sources and hashes and recheck UUIDs. Never substitute a simulator slice. Retain the archive privately for crash analysis. Recovering missing symbols locally after upload does not update Apple’s copy.

### Google Play

The Play publisher and upload key have yet to be verified. Obtain the intended account and key ownership from the maintainer through a private channel. Never infer them from the Apple membership. Confirm `app.pip.fieldguide` and the existing listing before creating a record or configuring signing.

Build a release Android App Bundle for the supported architectures with the approved [upload key and Play App Signing setup](https://developer.android.com/studio/publish/app-signing). Verify the upload certificate against Play Console. The arm64 testing APK uses a local development key. Its release build configuration alone does not establish distribution signing.

## 4. Handoff

| Local output | Intended use |
| --- | --- |
| `dist/Pip-1.0.0-3.xcarchive` | Build 3 for Xcode Organizer, with verified symbols |
| `dist/Pip-AppStore-1.0.0-3.ipa` | Build 3 distribution export for Transporter if using that route |
| `dist/Pip-1.0.0-2.xcarchive` | Retained Release archive with matching dSYMs |
| `dist/Pip-AppStore-1.0.0-2.ipa` | Verified distribution export. Build 2 is already on TestFlight. |
| `dist/Pip-iPhone-Development.ipa` | Private installation on provisioned phones. Keep the embedded device list private. |
| `dist/Pip-iOS-Simulator-arm64.zip` | Apple silicon simulator testing |
| `dist/Pip-Android-arm64.apk` | Local testing on compatible Android devices |
| `dist/Pip-Store-Images.zip` | Listing artwork grouped by platform and display size |
| `dist/SHA256SUMS` | Local integrity check with `(cd dist && shasum -a 256 -c SHA256SUMS)` |

These outputs are ignored by Git. On another machine, build from [device instructions](devices.md) and package images from the [store guide](../store/README.md). Refresh checksums when replacing artifacts. Keep signed archives and credentials out of pull requests.

Record the approved artifact, tested devices, outstanding issues and owner’s decision. Obtain explicit authorization for uploads, submissions and public rollout. After a test upload, verify the build distributed by the store before proceeding to review or release. Update [progress](progress.md) and [testing](testing.md) with what actually happened.
