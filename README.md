# Pip

Pip is an offline food field guide for iPhone and Android. Confirm a photo, review a package label, cook from what’s on hand, and plan or log meals. Search 7,793 USDA records and 69 original recipes. Photo suggestions cover 210 categories. Check ingredients and preparation yourself.

## Run locally

Use Node 24 and npm. For iOS install Xcode with a simulator runtime and CocoaPods on macOS. For Android install JDK 17, Android Studio, SDK 37 and an emulator. Set `ANDROID_HOME` and add its platform-tools to PATH.

```sh
npm ci
npm run verify
npm run ios       # simulator
npm run android   # start an emulator first
```

Run one platform at a time. Later use `npm start` with the installed development client. Pip needs its native vision module. Installation and first compilation need internet. The release app runs without Metro or a network connection.

[Physical devices and signing](docs/devices.md) · [Store screenshots](store/README.md) · [Contributing](CONTRIBUTING.md) · [Workspace cleanup](docs/workspace.md)

[Architecture](docs/architecture.md) · [Data and licenses](docs/data.md) · [Recognition](docs/model.md) · [Nutrition](docs/nutrition.md) · [Design](docs/design.md) · [Testing](docs/testing.md) · [Progress](docs/progress.md)
