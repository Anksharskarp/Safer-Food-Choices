# Verification record

December 19, 2026. Apple silicon, Node 24.19, Xcode 27.3, JDK 17. The [real-device instructions](devices.md) include installation, signing checks and the remaining hardware tests.

## Repeat a check

| Goal | Command from the repository root |
| --- | --- |
| Reproduce CI | `npm run check:private`, `npm ci`, then `npm run verify` and `npm run check:store` |
| Iterate on food or diary logic | `npm test` or `node --import tsx --test tests/core.test.ts` |
| Check tracked and staged files | `npm run check:private` before committing. Follow [SECURITY.md](../SECURITY.md). |
| Verify cleanup on a temporary fixture | `node --import tsx --test tests/cleanup.test.ts` |
| Check one aspect of the code | `npm run check` for types or `npm run lint` for lint |
| Review an offline release | Use [device builds](devices.md) and the [hardware checklist](devices.md#hardware-acceptance). |

The npm checks do not register devices or sign apps. For a signed hardware build, verify [Pip’s individual membership](signing.md) first. The native runs below describe prior evidence. The XCTest recording harness and local image fixtures were temporary. Use [the capture steps](../store/README.md#recapture) to repeat the scenario manually.

## Automated checks

Run `npm run verify` and `npm run check:store` from the root. The 18 groups cover score boundaries, macro coverage, upgrades, protein preferences, the shipped SQLite asset, recipe and substitution links, prompt dimensions, local search, label corrections, avoid terms, nullable amounts, household measures, scaling, duplicate logs, edited dates, local midnight and daylight saving time, initial schema migration, reopen, rollback, deletion and cleanup safeguards. In the tomato and bean pantry case, a half serving and a whole serving produce different next suggestions. Undo restores the earlier one. The store check validates the 36 listing images and rejects incorrect sizes or formats. Review the actual images too.

## Build 3 checks

- The owner confirmed installing build 2 through TestFlight, planning a meal and adding food on an iPhone. Build 3 is a local Release candidate from `b034a72`. The Apple Distribution export passed the IPA check and the archive contained matching symbols for Pip and 12 frameworks. No build 3 upload or external review was performed.
- A v2 to v3 comparison found no changes to the existing columns across 7,793 records. After installing over the prior iOS simulator and Android emulator builds, a 150 g tomato remained logged at 27 calories, with the new carbohydrate and fat fields populated. The final Android build displayed 5.84 g carbohydrate and 0.3 g fat.
- iOS 26.5 XCTest on iPhone 17 Pro and Pro Max verified search, confirmation, saving, pantry, recipe links, planning, logging, dinner plans, penne measurement and comparison. The first fast input check lost a character on the older build. Updated tomato search passed. The Pro Max numeric search initially missed the result and passed after waiting for keyboard readiness. On Pro, manually entering all eight label values gave 3/3 for one serving and 2/3 for two servings. A separate run exercised the chickpea swap.
- Android 17 arm64 emulator, networking off. The bundled model selected tomato first from the imported market photo. Confirming it and comparing white beans returned 2/3 and 3/3 respectively. Tested a minified Release with a logged recipe, 150 g avocado measure, tablet display previews, and the 360 × 640 dp layout at 145% font size. Test on hardware before expanding access, especially camera lighting, real labels, screen readers and physical tablet layouts.

## Earlier native checks

- iOS 1.0.0 (2), with source and version recorded in `c116281`, reached **Testing** in the internal TestFlight group after the App Store Connect upload. The [IPA check](signing.md#check-an-ipa-before-transporter) accepted the distribution export and rejected the build 1 device IPA. The export’s signing certificate matched the explicit store profile. Xcode reported missing symbols for ExpoImageManipulator, React, ReactNativeDependencies, SDWebImage and hermesvm. After upload, the [symbol helper](release.md#crash-symbols) restored all five locally and verified the archive again against Pip and 12 framework binaries. Apple’s original upload still lacks those five symbol files.
- iPhone 17 Pro and Pro Max simulators on iOS 26.5. Release XCTest passed on both sizes. Starting from an empty diary, import the market tomato through Photos, confirm and save it, mark it available, open toast, check beans, follow the ingredient to warm mash, plan and log lunch. Plan toast for dinner using an explicit serving. Browse Index and avocado measures. Search for “pasta dry”, open the unenriched USDA record, select one cup penne and confirm 95 g before logging. Open nutrient totals. The earlier release reproduced the original 14 iPhone images pixel for pixel.
- The first dinner script attempted to press Add with an empty portion. It stayed disabled as designed. Entering one serving completed the flow. In a separate label run, the picker initially returned the tomato. OCR correctly requested a clearer panel. Selecting the printed test fixture read one cup (30 g), 90 calories, 640 mg sodium, 5 g fiber and 2 g protein. Confirming the label showed 28% DV for sodium. Reopening the editor preserved the values. Earlier Apple Vision and Android ML Kit runs separated Contains soy from May contain milk. Blurry text prompted a retake on iOS.
- Android 17 arm64 Pixel 10 Pro emulator. Tested with Wi-Fi and mobile data disabled. The minified release imported and confirmed tomato, checked beans, opened the mash and logged the planned lunch. Reinstalled over existing data, selected one cup of avocado cubes and logged 150 g. The final compact rerun at 360 × 640 dp and 145% text size confirmed tomato and followed hummus back to two recipes. The tablet listing previews used display overrides. Previous tests covered a denied camera, cannellini lookup and the settings link. Release minification once broke ONNX JNI lookups. Keep the consumer rules and test the minified binary.
- The development-key Android APK measured about 141 MiB and passed apksigner and zipalign. The simulator ZIP measured about 90 MiB. The arm64 iPhone build compiled and the development-signed Release build installed over USB on an iPhone 16 Pro. Verified the signed application identifier, team and device profile before installing. The phone reported 1.0.0 (1), a successful launch and a running Pip process. Interactive camera and on-device accessibility checks remain outstanding. These sizes describe local artifacts. Store downloads vary.
- Earlier development runs compiled Debug on both platforms, inspected an 8 fps launch recording and checked the iPhone 17e simulator. Final captures and the kitchen flow used Release.

## Photo regression set

These host checks use photographs separate from the shipped gallery and store pictures. To request an image, append the identifier to `https://images.unsplash.com/photo-`. See [recognition](model.md) for the evaluation command. Two pizza images, avocado, banana, laptop and car were requested at width 600. The remaining pictures came from the larger photo review. The raw top three can include rejection prompts. Pip displays only plausible food candidates after gating.

| Subject | Unsplash identifier | Raw top three |
| --- | --- | --- |
| Avocado | 1523049673857-eb18f1d7b578 | avocado, lime, cucumber |
| Banana | 1571771894821-ce9b6c11b08e | banana, plantain, lemon |
| Pizza | 1565299624946-b28f40a0ae38 | pizza, lasagna, soup |
| Pizza | 1513104890138-7c749659a591 | pizza, naan, quesadilla |
| Laptop | 1496181133206-80ce9b88a853 | laptop, keyboard, apple |
| Car | 1492144534655-ae79c964c9d7 | car, empty room, kale |
| Coffee cups | 1509042239860-f550ce710b93 | coffee, drink, tahini |
| Bread loaves | 1509440159596-0249088772ff | rye, bread, oats |
| Books | 1517673132405-a56a62b18caf | book, keyboard, phone |
| Houseplant | 1501004318641-b39e6451bec6 | houseplant, leafy plant, arugula |
| Produce aisle | 1542838132-92c53300491e | tomato, object, sprouts |

The non-food inputs and mixed aisle were rejected. The bread type was too specific to verify. During tuning, the market tomato nearly tied with salsa. The current salsa prompt restored tomato to first place. In the bundled banana photo, plantain ranks ahead of banana. Three pale vine tomatoes nearly tied with cherries and went to manual review. An additional dog and mixed salad were rejected. These are regression examples, with no population accuracy claim. The warmed host vision call took about 7 ms in one run, excluding initialization, decode, ranking and UI. Measure end-to-end latency on the phone.

Before release, run the physical checks on real packages, reflective surfaces, mixed dishes and unfamiliar food. Record failures, capture-to-suggestion times, camera resume behavior and assistive technology results separately from simulator observations.
