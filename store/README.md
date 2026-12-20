# Store images · English (US)

These are native release captures of Pip 1.0.0. Use the numbered files inside each folder in order. The icon and feature graphic belong in their own Google Play fields. Keep this page out of the upload.

| Destination | Captures | Actual size |
| --- | ---: | --- |
| [App Store · iPhone Dynamic Island medium](app-store/en-US/iphone-medium) | 8 | 1206 × 2622 |
| [App Store · iPhone Dynamic Island large](app-store/en-US/iphone-large) | 8 | 1320 × 2868 |
| [Play · phone](google-play/en-US/phone) | 8 | 1080 × 1920 |
| [Play · smaller tablet layout](google-play/en-US/tablet7) | 5 | 1440 × 2560 |
| [Play · larger tablet layout](google-play/en-US/tablet10) | 5 | 1440 × 2560 |
| [Play · app icon](google-play/en-US/icon.png) | 1 | 512 × 512 |
| [Play · feature graphic](google-play/en-US/feature.png) | 1 | 1024 × 500 |

<img src="app-store/en-US/iphone-medium/01-review.png" alt="Reviewing three suggestions for market tomatoes" width="22%"> <img src="app-store/en-US/iphone-medium/03-index.png" alt="Browsing the offline food index" width="22%"> <img src="app-store/en-US/iphone-medium/04-toast.png" alt="Checking the missing bread for tomato and white bean toast" width="22%"> <img src="app-store/en-US/iphone-medium/05-diary.png" alt="Looking at lunch, planned dinner and the next recipe idea" width="22%">

## Submission check

Use the [release checklist](../docs/release.md). Build 3 refreshed food, recipe, diary, portion and tablet idea screens. The iPhone sets also include comparisons. Unchanged review, index and scan images remain from the earlier capture. Upload iPhone images only to the `app.pip.fieldguide` record for **William Zhang (Individual), team `3CWB876YY4`**. Check the provider before editing the listing. Avoid the company account and the free Personal Team. Verify the Google Play publisher separately with the owner.

Checked December 19, 2026. [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) require the medium Dynamic Island set. The large set is additional. The current iOS target is iPhone-only. Add the required 13-inch iPad images if iPad support is enabled. Recheck the iPhone Duo requirement for submissions beginning April 2027 with the iOS 27.1 SDK or later.

[Google Play preview asset guidance](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) calls for two to eight phone screenshots. These phone and optional tablet sets use 9:16 portrait captures. The feature graphic shows the tomato mark, Pip wordmark and market tomatoes. Use that description as alt text. Suggested screenshot descriptions follow.

| File subject | Suggested alt text |
| --- | --- |
| Review | Pip suggests tomato and two alternatives for a market photo. |
| Confirmed | A confirmed tomato leads to white bean toast and pantry controls. |
| Index | Browse illustrated ingredients and search local foods and recipes. |
| Toast | White beans and tomato are on hand. Whole wheat bread is missing. |
| Diary | Today lists logged food and a suggested next meal. |
| Penne or portion | A household measure is converted to grams before logging. |
| Compare | Tomato and white beans side by side per 100 g, including the three-check score. |
| Scan | Import a food photo, enable the camera or type a name. |
| Avocado or ideas | Find recipes using avocado. |

## Recapture

Use fresh, disposable devices and the [release build instructions](../docs/devices.md). Choose English (US), portrait and standard text. Avoid lock screens, keyboards, notification banners, developer overlays and private data. The [photographs and sources](../assets/foods/README.md) are included locally.

1. On iOS use iPhone 17 Pro and Pro Max simulators at native resolution on iOS 26.5. Add assets/foods/tomato.jpg to the library using `xcrun simctl addmedia "$UDID" assets/foods/tomato.jpg`. Capture as an XCTest attachment with XCUIScreen.main.screenshot() or use `xcrun simctl io "$UDID" screenshot screen.png`.
2. On Android use an isolated Android 17 arm64 emulator. These captures used the Pixel 10 Pro emulator with display overrides. The phone used 1080x1920 at density 350. The tablet layouts used 1440x2560 at densities 370 and 270. These are layout previews. Test actual tablets separately. Use `adb -s "$SERIAL" shell wm size 1080x1920` and `adb -s "$SERIAL" shell wm density 350` only on a disposable emulator. Capture with `adb -s "$SERIAL" exec-out screencap -p > screen.png`. Reset both overrides with `wm size reset` and `wm density reset` or close the read-only emulator.
3. Capture Scan before granting access. Import tomato, wait for suggestions, confirm, save and mark it on hand. Open the toast and check beans. Open beans, plan the mash, log it and view Today. Plan toast for dinner on iOS. Browse Index, choose a USDA measure for dry penne on iOS or avocado on Android. Open Compare foods from Tomato, search for white beans, then select the curated record. The tablet flow opens avocado and its recipe list.
4. Inspect every file. Preserve the rendered pixels and dimensions. Android captures can include an opaque alpha channel. Convert them with `ffmpeg -i screen.png -pix_fmt rgb24 upload.png`. Use non-interlaced 8-bit RGB PNG for screenshots and feature artwork. The Play icon uses RGBA. Run `npm run check:store` to check counts, order, dimensions, color modes, image data, file sizes and duplicates. Match the release to its captures before submitting.
5. Package only the two asset trees using `mkdir -p dist && (cd store && zip -q -r ../dist/Pip-Store-Images.zip app-store google-play -i '*.png')`. Use a fresh archive path if replacing a set that lost files.

This directory contains no publisher credentials. Confirm the intended account, ownership of the bundle ID, signed release builds, privacy disclosures and support URLs in the consoles before submission.
