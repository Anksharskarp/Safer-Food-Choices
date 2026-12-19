# Delivery status

Updated December 19, 2026 for Pip 1.0.0 (1). Start a new change with the [quick start](../README.md#first-run) and [contribution guide](../CONTRIBUTING.md).

## Verified

- The v2 catalog contains 7,793 USDA records, 13,897 measures and 230 curated items. All 69 recipes link through ingredients and supported substitutions. [Photo suggestions](model.md) cover 210 categories. Manual correction remains available.
- A clean npm installation, the 14 automated test groups and all [34 listing images](../store/README.md) passed verification. Both final simulator runs reproduced all 14 iPhone captures pixel for pixel. See [test evidence](testing.md).
- Release builds compiled for arm64 Android, iPhone Simulator and iPhone hardware. The kitchen flow passed on the Android emulator and two iPhone simulators. The iPhone 16 Pro installed and launched the development-signed app.
- The [approved Apple membership](signing.md) is William Zhang (Individual), team `3CWB876YY4`. Local Expo config, Debug, Release, the archived development IPA and its embedded profile matched this team. The profile was a wildcard development profile.

The public repository has [private file checks](../SECURITY.md). The initial redacted Gitleaks scan reported no matches in 19 local commits. GitHub secret scanning and push protection were enabled at the time of review.

## Remaining before distribution

1. Complete [hardware acceptance](devices.md#hardware-acceptance), including real camera, packaging, accessibility and Android handset checks.
2. Verify the explicit Apple App ID and App Store Connect record under the individual membership. Confirm the Play Console publisher and upload key separately.
3. Prepare distribution-signed candidates and review privacy disclosures and listing assets using the [release checklist](release.md). No submission or public rollout has been performed.

Keep this page short. After a milestone, replace outdated claims with the measured result and link to the relevant guide. Follow [workspace cleanup](workspace.md) before handoff.
