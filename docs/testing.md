# Test notes

December 18, 2026. Apple silicon host, Node 24.19, Xcode 27.3 and Java 17. Android APKs use the local development signing key. These are engineering builds.

## Native runs

- iPhone 17e simulator, iOS 26.5, 390 × 844 points. Both Debug and Release compiled. The Release simulator app occupied about 162 MiB. Inspected a cold startup recording at 8 fps. XCTest selected an imported market photo, confirmed Tomato, marked tomato and beans on hand, opened toast, followed white beans to the mash, planned lunch and logged it. Screenshots showed bread missing, one eaten entry and a new suggestion. A second run started with local data deletion.
- Pixel 10 Pro emulator, Android 17 arm64, resized to 360 × 640 dp, font scale 1.45. Debug and minified Release APKs built. Release was about 137 MiB. Disabled Wi-Fi and mobile data, cold launched, declined camera access and imported the same tomato via the system picker. A crash in the first minified build exposed a renamed ONNX TensorInfo class. The module now preserves ONNX classes for JNI. Retest returned Tomato and reached the confirmed result. With the camera still denied, the system settings shortcut opened app permissions and typing cannellini returned White beans.
- Both OCR engines separated Contains soy and May contain milk on an imported printed fixture. Apple Vision also read 1 cup (30 g), 90 calories, 640 mg sodium, 5 g fiber and 2 g protein. Blurring the fixture led to a clearer-photo prompt on iOS. These checks exercise synthetic text, not curved, reflective packaging.
- npm test runs the domain logic against Node SQLite, including a duplicate plan conversion, corrections, scaling, label unit errors, unknown values, daylight-saving boundaries, re-opening, rollback and deletion. A full mash serving and a half serving produce different recommendations in the two-item pantry test. Undo returns to the earlier choice.

## Held-out photo check

Nine separate photographs, resized to width 600 via Unsplash. Compare the raw host cosine ranking below with the rejection logic in [model notes](model.md). Each identifier can be appended to `https://images.unsplash.com/photo-` followed by `?w=600`. The two layout tomatoes are excluded.

| Subject | Photo identifier | Raw top three |
| --- | --- | --- |
| Apples | 1560806887-1e4cd0b6cbd6 | apple, cherries, plum |
| Avocado | 1523049673857-eb18f1d7b578 | avocado, cucumber, salad |
| Banana | 1571771894821-ce9b6c11b08e | banana, object, sunflower kernels |
| Broccoli | 1459411621453-7b03977f4bfc | broccoli, kale, cauliflower |
| Pizza | 1565299624946-b28f40a0ae38 | pizza, eggplant, pineapple |
| Pizza | 1513104890138-7c749659a591 | pizza, mixed meal, Parmesan |
| Tomatoes | 1561136594-7f68413baa99 | tomato, tomato soup, red bell pepper |
| Laptop | 1496181133206-80ce9b88a853 | laptop, keyboard, apple |
| Car | 1492144534655-ae79c964c9d7 | car, empty room, kale |

All seven food categories appeared first. Neither non-food input produced an accepted food. Two additional controls, a mixed salad and the PyTorch hub dog, matched rejection prompts. The sample is too small for an accuracy claim. One host run measured 7–10 ms per warmed vision call excluding decode, initialization, ranking and UI. Times increased under parallel compiler load. No handset latency was measured.

## Repeat on hardware

1. Install a Release build using `npx expo run:ios --configuration Release --device` or `npx expo run:android --variant release --device`. Enable airplane mode before first launch. Check Reduce Motion, largest text and VoiceOver or TalkBack. Deny camera, type an alias and import a photo. Restore access in Settings and check resume.
2. Take a tomato photo. Time shutter to suggestions. Confirm or correct it, mark it on hand and open the toast. Check off beans, follow their name and plan the bread-free mash. Log it twice quickly, check one entry, edit and undo. Verify the date and next idea after reopening.
3. Photograph a real ingredient list and Nutrition Facts separately. Try glare, a clipped line and an unfamiliar dish. Compare each field to the package before confirming. Exercise a possible allergen and a missing portion. Test local deletion and restart.

The physical camera, real package variability, screen-reader navigation and handset performance still need this pass. The simulator and emulator cannot establish them.
