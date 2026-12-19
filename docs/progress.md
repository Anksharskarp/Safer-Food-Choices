# Delivery status

Updated December 19, 2026 for Pip 1.0.0, iOS build 2. Start a new change with the [quick start](../README.md#first-run) and [contribution guide](../CONTRIBUTING.md).

## Verified

- The v2 catalog contains 7,793 USDA records, 13,897 measures and 230 curated items. All 69 recipes link through ingredients and supported substitutions. [Photo suggestions](model.md) cover 210 categories. Manual correction remains available.
- A clean npm installation, the 14 automated test groups and all [34 listing images](../store/README.md) passed verification. Both final simulator runs reproduced all 14 iPhone captures pixel for pixel. See [test evidence](testing.md).
- Release builds compiled for arm64 Android, iPhone Simulator and iPhone hardware. The kitchen flow passed on the Android emulator and two iPhone simulators. The iPhone 16 Pro installed and launched the development-signed app.
- The [approved Apple membership](signing.md) is William Zhang (Individual), team `3CWB876YY4`. Apple processed build 2 for **Pip - Food Identifier** (`app.pip.fieldguide`). [TestFlight](release.md#testflight) shows **Testing** in the owner-only Pip Internal group. Automatic distribution is off. What to Test is saved.

The public repository has [private file checks](../SECURITY.md). The initial redacted Gitleaks scan reported no matches in 19 local commits. GitHub secret scanning and push protection were enabled at the time of review.

## Remaining before public release

1. Complete [hardware acceptance](devices.md#hardware-acceptance), including real camera, packaging, accessibility and Android handset checks.
2. Confirm the Play Console publisher and upload key before signing the Android App Bundle.
3. Review privacy disclosures, support URLs and listing assets using the [release checklist](release.md). External testing and public submission still require owner approval.

Keep this page short. After a milestone, replace outdated claims with the measured result and link to the relevant guide. Follow [workspace cleanup](workspace.md) before handoff.
