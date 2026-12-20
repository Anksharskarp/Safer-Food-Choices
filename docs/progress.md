# Delivery status

Updated December 19, 2026 for Pip 1.0.0, local iOS build 3. Start a new change with the [quick start](../README.md#first-run) and [contribution guide](../CONTRIBUTING.md).

## Verified

- The v3 catalog contains 7,793 USDA records, 13,897 measures and 230 curated items. All 69 recipes link through ingredients and supported substitutions. [Photo suggestions](model.md) cover 210 categories. Manual correction remains available.
- All 18 automated test groups and [36 listing images](../store/README.md) passed. Build 3 adds portion macros, three transparent [nutrition checks](nutrition.md), food comparisons, meal filters and protein preferences. See [test evidence](testing.md).
- Release builds compiled for arm64 Android, iPhone Simulator and iPhone hardware. The kitchen flow passed on the Android emulator and two iPhone simulators. The iPhone 16 Pro installed and launched the development-signed app.
- The [approved Apple membership](signing.md) is William Zhang (Individual), team `3CWB876YY4`. Apple processed build 2 for **Pip - Food Identifier** (`app.pip.fieldguide`). The owner confirmed installation, planning and adding food through internal TestFlight. Build 3 is archived locally with verified distribution signing. Follow the [upload and external review guide](testflight.md) when ready.

The public repository has [private file checks](../SECURITY.md). The initial redacted Gitleaks scan reported no matches in 19 local commits. GitHub secret scanning and push protection were enabled at the time of review.

## Remaining before public release

1. Complete [hardware acceptance](devices.md#hardware-acceptance), including real camera, packaging, accessibility and Android handset checks.
2. Confirm the Play Console publisher and upload key before signing the Android App Bundle.
3. Review privacy disclosures, support URLs and listing assets using the [release checklist](release.md). External testing and public submission still require owner approval.

Keep this page short. After a milestone, replace outdated claims with the measured result and link to the relevant guide. Follow [workspace cleanup](workspace.md) before handoff.
