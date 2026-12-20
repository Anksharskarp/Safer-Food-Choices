# Signing and publisher ownership

**Use William Zhang (Individual), Apple Developer team `3CWB876YY4`, for Pip.** This applies to signing Pip for a device, registering its identifier, provisioning, TestFlight, App Store Connect and distribution. Use the maintainer’s personal Apple Account. Never select the company membership, its certificates or the free entry labeled “Personal Team”. The same name can appear on more than one certificate.

| Check | Expected for Pip |
| --- | --- |
| Apple Developer membership | William Zhang · Individual · `3CWB876YY4` |
| iOS bundle ID | `app.pip.fieldguide` |
| Signed application identifier | `3CWB876YY4.app.pip.fieldguide` |
| Workspace, scheme and target | `ios/Pip.xcworkspace`, `Pip`, `Pip` |
| Local iPhone test | Apple Development certificate issued to the approved team, with the phone covered by the development profile |
| TestFlight and App Store | **Pip - Food Identifier** in App Store Connect, with Apple Distribution signing for the individual team |
| Android application ID | `app.pip.fieldguide` |
| Google Play | Publisher account and upload key are unconfirmed. Verify both with the owner before any Play upload. |

## Choose a development path

- **Simulator, emulator or CI**. Leave `PIP_APPLE_TEAM_ID` unset in a new contributor checkout. Follow the [quick start](../README.md). No publisher access is needed.
- **Contributor’s iPhone**. Prefer a simulator. For an independent device build, use a unique identifier you own in a separate local checkout and your own team. Keep that change out of commits. Never register Pip’s identifier, change its capabilities or create credentials for the maintainer.
- **Maintainer’s iPhone**. Follow the checks below and then [install on the device](devices.md#iphone). Signing and provisioning can modify the developer account. Use only the approved individual membership.
- **Publisher**. Follow the [release checklist](release.md). A request to run the app locally gives no permission to upload or publish it.

## Configure a maintainer checkout

1. Open Xcode → Settings → Accounts. Select the personal Apple Account. On the maintainer’s configured Mac, the comment in the ignored `.env.local` identifies the approved login email. On a fresh checkout, verify the email privately with the owner. Check [Membership details](https://developer.apple.com/help/glossary/team-id/) for `3CWB876YY4`. If the individual team is missing, sign in with the personal account. Leave all company accounts and credentials intact.
2. Add or update the single line below in the repository root’s ignored `.env.local`. Preserve existing entries. Never paste a password, token, private key or provisioning profile into this file.
3. After `npm ci`, check the effective Expo setting. Generate the iOS project only if missing. For an existing project, check Xcode separately.

```dotenv
PIP_APPLE_TEAM_ID=3CWB876YY4
```

```sh
git check-ignore .env.local
npx expo config --type prebuild --json | node -e '
  const config = JSON.parse(require("node:fs").readFileSync(0, "utf8"))
  console.log(config.ios.appleTeamId, config.ios.bundleIdentifier)
'
```

Expect `3CWB876YY4 app.pip.fieldguide`. [app.config.ts](../app.config.ts) passes the local value to [Expo ios.appleTeamId](https://docs.expo.dev/versions/latest/config/app/#appleteamid). The code checks the ten-character format only. It cannot confirm ownership or authenticate an account. A shell export can override the local file. If the result differs, inspect `printenv PIP_APPLE_TEAM_ID`, unset a stale export and rerun the check.

```sh
test -d ios/Pip.xcworkspace || npx expo prebuild --platform ios
for configuration in Debug Release
do
  echo "$configuration"
  xcodebuild -workspace ios/Pip.xcworkspace -scheme Pip \
    -configuration "$configuration" -destination 'generic/platform=iOS' \
    -showBuildSettings | grep -E '^[[:space:]]*(DEVELOPMENT_TEAM|PRODUCT_BUNDLE_IDENTIFIER) ='
done
```

Expect the approved team and bundle ID in **both** configurations. If either differs, stop before building. Open `ios/Pip.xcworkspace`, select the Pip target and correct Signing & Capabilities for Debug and Release. A change to `.env.local` alone cannot rewrite a previously generated project. Repeat these checks after [regenerating the workspace](workspace.md).

## Verify the signed app

Use Xcode’s Products group → Pip.app → Show in Finder to locate the actual device build. Set `APP` to that path. Inspect it locally before installation or handoff.

```sh
codesign --verify --deep --strict "$APP"
codesign -dv --verbose=4 "$APP" 2>&1 | grep -E '^(Identifier|Authority|TeamIdentifier)='
codesign -d --entitlements - "$APP"
security cms -D -i "$APP/embedded.mobileprovision" | \
  plutil -extract TeamIdentifier.0 raw -o - -
```

Check the app identifier, team and certificate type against the table. The certificate name’s parenthesized suffix can be a certificate-specific identifier. Use `TeamIdentifier` and the signed entitlements to determine ownership. In Xcode, confirm profile validity and device inclusion. Keep full output private.

The 1.0.0 (1) device build used a wildcard development profile. The App Store export of 1.0.0 (2) used the individual team’s explicit store profile. Both have the same signed application identifier.

## Check an IPA before Transporter

Use a trusted local **App Store Connect** export. From the matching checkout on macOS with Xcode and Python 3 installed, run the following command with the new file path.

```sh
python3 scripts/check-ipa.py dist/Pip-AppStore-1.0.0-3.ipa
```

The [check](../scripts/check-ipa.py) verifies the signed app and nested code, distribution identity, team, app ID, TestFlight entitlements, profile expiration and exact signing certificate inclusion. It checks the version and build against `app.json`. It extracts into a temporary directory and makes no changes to signing settings. A pass still requires checking build availability in App Store Connect. Skip Transporter if Xcode already uploaded the build.

## If signing fails

| Symptom | Next check |
| --- | --- |
| Transporter 90161, missing code-signing certificate | Stop and check the exact IPA. Re-export the Release archive using App Store Connect under the individual team. For manual signing, the [store provisioning profile](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/) must include the selected Apple Distribution certificate. Verify the fresh export. Never upload the development IPA. |
| `errSecInternalComponent` during export | Confirm the personal distribution identity has a private key in the unlocked login keychain. Retry with the Mac awake. Allow the codesign prompt locally only for the verified key. Never share a password or grant all apps access. |
| Only company or free teams are available | Confirm the personal email and membership in Xcode. Stop until the individual membership appears. |
| Two certificates display the same person’s name | Select the individual team and inspect the certificate’s organizational unit. It must match the approved team ID. Leave the other certificate untouched. |
| Missing signing identity or profile | Under the individual team, check for a valid Apple Development certificate with its private key and a profile covering the target phone. Coordinate changes with the owner. |
| Identifier unavailable | Check the approved account’s Identifiers list and existing app records. Do not switch organizations or rename the shipping identifier to bypass a conflict. |
| Device absent or locked | Unlock, trust the computer, enable Developer Mode and connect via USB. Check Xcode’s Devices and Simulators list. |
