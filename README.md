# Pip

An offline food field guide for iOS and Android. Photograph food, check package text, find recipes in either direction and keep a local meal diary.

Use Node 24, npm and a [native Expo build](https://docs.expo.dev/workflow/customizing/). For iOS use a Mac with Xcode 26.4 or newer and CocoaPods. For Android use JDK 17 and Android Studio with SDK 37, an emulator or a USB device, and `ANDROID_HOME` set.

```sh
npm ci
npm run ios          # iOS simulator
npm run android      # Android emulator or attached device
```

Run each platform separately. Later, use `npm start` with the installed development client. Expo Go lacks the local vision module. Dependency installation needs internet access. Release builds include the JS bundle, database, fonts, model and OCR support.

Run `npm run check`, `npm run lint` and `npm test`. Use `npm run format` before committing.

[Architecture](docs/architecture.md) · [Data and licenses](docs/data.md) · [Recognition](docs/model.md) · [Nutrition](docs/nutrition.md) · [Design](docs/design.md) · [Device checks](docs/testing.md) · [Progress](docs/progress.md)
