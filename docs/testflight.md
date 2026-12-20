# Build and upload Pip

**Pip - Food Identifier** already exists in App Store Connect. Use the maintainer’s personal Apple Account, William Zhang (Individual), team `3CWB876YY4`, bundle `app.pip.fieldguide`. Tester logins do not determine signing ownership. Keep all login and contact details private. See [signing](signing.md) before changing a local setup.

## Upload the prepared build from this Mac

1. Check Apps → Pip - Food Identifier → TestFlight → iOS → Build Uploads. Build 2 was delivered. Confirm 1.0.0 (3) is unused and that the local build matches the desired source. Skip the build steps below if using the prepared archive.
2. In Terminal, from the repository root, run `open dist/Pip-1.0.0-3.xcarchive`. In Organizer, confirm version 1.0.0 (3) and the individual team. Validate the archive.
3. Choose **Distribute App → App Store Connect → Upload**. Use standard distribution. A TestFlight Internal Only build cannot go to external testers. Review the final build number, bundle ID and distribution signing summary before clicking Upload. Only approve Keychain access for the expected individual identity.
4. Wait for [processing](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/). Check warnings and any export compliance questions against the actual build. Add the processed build to **Pip Internal** manually and [test on a phone](devices.md#testflight) before expanding access.

**Transporter alternative**. Run `python3 scripts/check-ipa.py dist/Pip-AppStore-1.0.0-3.ipa` on the matching checkout. If it passes, open Transporter with the personal provider, add that exact IPA and choose Deliver. Use only one upload method per build. `Pip-iPhone-Development.ipa` is for registered devices and will fail App Store validation. See [90161 troubleshooting](signing.md#if-signing-fails).

## Make the next build

Use Node 24, Xcode, CocoaPods and Python 3 on macOS. Check [local signing configuration](signing.md#configure-a-maintainer-checkout), git status and available build numbers. Set `expo.ios.buildNumber` in `app.json` to the next unused string. Keep the marketing version unchanged for another beta of the same version.

**Existing workspace**. In Xcode, open `ios/Pip.xcworkspace` and set the Pip target’s Build to the same number. Check `ios/Pip/Info.plist` → Bundle version as well. Expo can write a literal value there. Preserve any hand edits in the generated projects.

**Fresh checkout or native dependency change**. Run `npm ci`, configure the approved team, then `npx expo prebuild --platform ios --no-install` and `(cd ios && pod install)`. Prebuild can replace generated files. Back up native changes first. Recheck the team in both configurations and align the generated target’s build number if needed.

From the repository root, run the following after reviewing the source and the [release checklist](release.md).

```sh
npm run check:private
npm run verify
npm run check:store
bash scripts/archive-ios.sh
```

The [archive script](../scripts/archive-ios.sh) checks Expo and Xcode ownership, archives Release, verifies the signed bundle, and [fills missing crash symbols](release.md#crash-symbols). It prints the command to open the resulting archive. It never uploads or replaces an existing archive. Symbol downloads require internet. If the archive succeeded but downloads failed, run `bash scripts/ios-symbols.sh "path/to/Pip.xcarchive"` again. Follow the upload steps above using the new filename and version. Only create a separate IPA if needed, via Organizer’s App Store Connect export.

## External TestFlight review

Open TestFlight → Additional → [Test Information](https://developer.apple.com/help/app-store-connect/test-a-beta-version/provide-test-information/). Enter the description and a monitored feedback address. Testers can see that address. Complete the review contact fields privately in App Store Connect. Pip has no sign-in. Check any privacy and support links before including them. Use only reviewed, working public URLs.

Under [External Testing](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/), create a group, select the processed build, add What to Test, and submit for TestFlight App Review. Keep automatic invitations and public links off until the audience is approved. Check the review status, then invite the intended testers after approval. Public App Store review is separate.

### Beta App Description

This description also applies to build 2.

```text
Pip is an offline food guide and meal planner. Take a photo to get food suggestions, confirm or correct a match, or search for a food by name. Scan a package label and review the text against the original. Explore recipes, plan meals, and log portions to see nutrition estimates.

Your photos and food diary stay on your device. Suggestions and label readings can be wrong. Always check the package for ingredients and allergens.

During the beta, we’d love feedback on food matches, label accuracy, portion sizes, and anything that makes planning or logging a meal difficult.
```

### What to Test for build 3

```text
Compare tomatoes and white beans per 100 g. Open the Pip score to see the three checks. Try a recipe swap, plan lunch, then log it once and change the portion. Check daily and meal totals. Scan both panels of a package and correct any mistakes. Try these steps offline. Please report the food, steps, and expected result. Remove personal information from screenshots.
```

### Review notes for build 3

```text
No account, payment or special equipment is required. Camera permission is optional. To test without a camera, open Index, search for tomato and choose Tomato. Open the nutrition row for the scoring method. Choose Find recipes, open a recipe, plan a serving, then log it from Today. Tap Nutrients to see logged totals.

Recognition and label reading run on the device. Users confirm matches and label values. The optional three-point comparison uses fiber, sodium and saturated fat for the amount shown. It is a general reference and cannot determine allergy safety. Settings includes the sources and local data deletion.
```
