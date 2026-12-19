# Pip delivery

1. Verify toolchains, prove local recognition and compare layouts.
2. Bundle and validate the catalog. Implement journal and ranking with tests.
3. Connect Scan, Today, Index and review flows.
4. Build both platforms, inspect motion and small screens, fix issues and record limits.

## Baseline

Read the build brief. Empty app repository. Expo reference lists SDK 58, React Native 0.88 and React 19.3. Found Xcode 27.3, iOS simulators, JDK 17 and Android 37. Native dependency checks and photo trials next.

## Feasibility

CLIP B/32 quantized vision encoder and text prototypes on host ranked tomato first for a vine photo and dog for a dog, in an eight-prompt trial. Verified tomato lookup 170457 and white beans 175203 in USDA SR Legacy. Compared light/dark layouts in Chrome. Full mapping and native runs still needed.

## Catalog and native integration

Generated 106 foods from the pinned USDA archive. Mapped CLIP to 91 food and 24 rejection prompts. Checked real food and non-food photos on the host. The pale vine shot is ambiguous with cherries. Dark and market tomatoes rank first. CocoaPods installed after switching from the failing runtime CDN to Microsoft's checksum-checked NuGet distribution. Native compilation in progress. Recipes, journal and screens next.

## Kitchen logic

36 recipes link back to every food. Real SQLite tests cover pantry, planning, duplicate log protection, partial values, correction, undo and deletion. Fixed two recipe IDs caught by validation. Five test groups pass. iOS Release linked the native library and copied vision.onnx into the app. Android compilation and screen integration remain.

## App flows

Built Scan, photo and label review, linked results and recipes, portions, Today, Index and settings. Android arm64 Debug compiled. iOS Simulator Release installed and launched. Inspected a cold launch recording at eight frames per second. TypeScript and ESLint pass. Next verify interactive flows, adjust layout and retest release builds.

## Release checks and refinements

XCTest exercised the tomato photo through confirmation, pantry, toast, beans, a bread-free lunch, planning and logging in iOS Release. Apple Vision read the printed test label with separate soy and milk statements. Android Release opened offline at 360 × 640 dp and 145% font scale. Denial left import available. Import exposed an R8 rename of TensorInfo. Added a consumer keep rule and started retesting. Separated the generated SQLite catalog from the diary, aligned secondary actions, protected temporary images and added portion-sensitive ranking and scaling tests.

## Verified builds

The R8 fix passed an offline Android release retest. Both native debug and release configurations compiled. The final iOS release repeated the kitchen flow after local deletion. Blurred label review asked for a clearer photo. Android OCR, manual cannellini lookup and the system settings route worked with camera access denied. Adjusted image height to keep secondary actions visible on a short screen with enlarged text. All six automated test groups, lint, strict types and formatting passed. See [device checks](testing.md) for the remaining physical-device pass.

## Completion pass

Audit found dead ends for foods outside the starter list, substitution-only ingredients and planned recipes. Expand the searchable USDA catalog, photo coverage and cooking paths, then retest release flows, capture real store screens, add contribution and cleanup instructions and remove generated build waste.

The v2 catalog contains 7,793 USDA records, including 172 linked ingredients and 58 prepared foods. Tests walk all 69 recipes and validate household weights and search. The 210 food prompts were tried on food, mixed and non-food photos. Banana and plantain still need human review.

Search and photo correction now reach all USDA records, with a name-only fallback. The diary restores substitutions, accepts household measures and lets users change the day and meal. Both iPhone test runs logged 95 g from one cup of dry penne. The Android release reached the logged lunch offline. All 11 automated groups passed. Refresh store captures after the layout adjustments.

The cleanup command previews disposable directories and preserves release artifacts, source and dependencies. A temporary Git fixture verifies preview, repeat cleanup and refusal on tracked or linked paths.

All recipe rows, including prepared foods and swaps, now lead back to the dish. Reverse lookup carries the selected substitute into the recipe. Tested every edge and reran the release builds.

The store package has 14 iPhone and 18 Android captures plus Play listing graphics. The format check passed for 34 images. The archive matched every tracked PNG. Both final simulator runs reproduced their original screenshots.
