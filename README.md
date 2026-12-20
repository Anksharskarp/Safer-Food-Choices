# Pip

Pip is an offline food field guide for iPhone and Android. Confirm a photo, review a label, find recipes and plan or log meals. Search covers 7,793 USDA records and 69 original recipes. Compare foods per 100 g, check macros for a portion and see how [three nutrition checks](docs/nutrition.md) add up. Photo suggestions cover 210 categories and need human confirmation.

## First run

Use Node 24, npm and Git. Run commands from the repository root. Choose one native platform.

| Target | Install first | Start |
| --- | --- | --- |
| iOS Simulator | macOS, Xcode with an iPhone runtime, CocoaPods | `npm run ios` |
| Android emulator | JDK 17, Android Studio, SDK 37, a running emulator, `ANDROID_HOME` and platform-tools on PATH | `npm run android` |
| Checks only | Node 24, npm and Git, plus Bash for postinstall | `npm run verify` |

```sh
npm ci
npm run verify
npm run check:store
```

Then run the start command for your platform. Expect Scan to open. Tap Index and search for `cannellini` to find White beans without granting camera access. Later, `npm start` runs Metro for the installed development client. Rebuild after native changes. Expo Go lacks Pip’s vision module. Install and first compilation need internet. Release builds work offline.

## Signing

**Sign Pip with William Zhang (Individual), team `3CWB876YY4`.** Use the maintainer’s personal Apple Account for `app.pip.fieldguide`. Never use the company or free Personal Team. Simulator and emulator contributors can skip signing. Read [signing and ownership](docs/signing.md) before using a physical iPhone or changing identifiers.

## Developer guide

| Task | Start here |
| --- | --- |
| Make and review a change | [Contributing](CONTRIBUTING.md) · [Protect secrets](SECURITY.md) · [Code map](docs/architecture.md) · [Design](docs/design.md) |
| Change foods, recipes or scanning | [Data and licenses](docs/data.md) · [Recognition](docs/model.md) · [Nutrition](docs/nutrition.md) |
| Install and test a build | [Device instructions](docs/devices.md) · [Test evidence](docs/testing.md) |
| TestFlight | [Install the beta](docs/devices.md#testflight) · [Build, upload and submit for external testing](docs/testflight.md) · [Check an IPA](docs/signing.md#check-an-ipa-before-transporter) |
| Prepare a release | [Current status](docs/progress.md) · [Release checklist](docs/release.md) · [Store images](store/README.md) |
| Rebuild or reclaim disk space | [Workspace cleanup](docs/workspace.md) |
