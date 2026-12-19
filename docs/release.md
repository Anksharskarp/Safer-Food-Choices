# Prepare a Pip release

Start with [current status](progress.md), [signing and ownership](signing.md) and the [test record](testing.md). The last verified local installation was 1.0.0 (1). Check the consoles before choosing new build numbers. Local development builds and store submissions have different signing requirements.

## 1. Choose a candidate

- Record the Git commit and review the diff against the previous release. Use a clean checkout with Node 24 and the committed lockfile.
- Check the marketing version in [app.json](../app.json) and package metadata. Set `expo.ios.buildNumber` and `expo.android.versionCode` for the intended release. Review the final native version fields after prebuild. Preserve both platform identifiers.
- Run the commands below. The [CI job](../.github/workflows/verify.yml) checks code, tests and store images on Linux. Native compilation, signing, device testing and publication are separate.

```sh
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
2. In the individual membership’s Identifiers list, look up the explicit bundle ID `app.pip.fieldguide`. If absent and authorized by the owner, [register an explicit App ID](https://developer.apple.com/help/account/identifiers/register-an-app-id/) with only the required capabilities. A wildcard development profile does not verify registration.
3. Find the corresponding [App Store Connect record](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/). Check the provider and bundle ID before creating any missing record. Resolve ownership conflicts before continuing.
4. Open `ios/Pip.xcworkspace`, select Pip, the Release archive configuration and a generic iOS device destination. Archive in Xcode. Review version, build, identifier and distribution team in Organizer. Validate the archive. Use the approved individual membership for distribution signing, TestFlight and submission.

### Google Play

The Play publisher and upload key have yet to be verified. Obtain the intended account and key ownership from the maintainer through a private channel. Never infer them from the Apple membership. Confirm `app.pip.fieldguide` and the existing listing before creating a record or configuring signing.

Build a release Android App Bundle for the supported architectures with the approved [upload key and Play App Signing setup](https://developer.android.com/studio/publish/app-signing). Verify the upload certificate against Play Console. The arm64 testing APK uses a local development key. Its release build configuration alone does not establish distribution signing.

## 4. Handoff

| Local output | Intended use |
| --- | --- |
| `dist/Pip-iPhone-Development.ipa` | Private installation on provisioned phones. Keep the embedded device list private. |
| `dist/Pip-iOS-Simulator-arm64.zip` | Apple silicon simulator testing |
| `dist/Pip-Android-arm64.apk` | Local testing on compatible Android devices |
| `dist/Pip-Store-Images.zip` | Listing artwork grouped by platform and display size |
| `dist/SHA256SUMS` | Local integrity check with `(cd dist && shasum -a 256 -c SHA256SUMS)` |

These outputs are ignored by Git. On another machine, build from [device instructions](devices.md) and package images from the [store guide](../store/README.md). Refresh checksums when replacing artifacts. Keep signed archives and credentials out of pull requests.

Record the approved artifact, tested devices, outstanding issues and owner’s decision. Obtain explicit authorization for uploads, submissions and public rollout. After a test upload, verify the build distributed by the store before proceeding to review or release. Update [progress](progress.md) and [testing](testing.md) with what actually happened.
