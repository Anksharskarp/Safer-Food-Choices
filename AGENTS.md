# Working on Pip

- Read [README](README.md), [contribution guidelines](CONTRIBUTING.md) and [current status](docs/progress.md). If the owner’s local `Pip-build-prompt.md` is present, read it before changing the app. Keep the original brief private.
- Check Git status and preserve unrelated work. Keep changes focused, update affected guides and record evidence. Make small local commits. Ask before pushing, uploading or publishing.
- For normal development use a simulator or emulator. Before any Apple signing, device registration, identifier change or distribution, read [signing](docs/signing.md). Pip uses **William Zhang (Individual), team `3CWB876YY4`**, bundle `app.pip.fieldguide`. Never use the company account, the free Personal Team or a certificate chosen by display name alone. Stop if ownership differs.
- Keep credentials, login emails, device IDs and local artifacts out of Git. The Google Play publisher and upload key require independent owner confirmation. Follow the [release checklist](docs/release.md).
- Keep inference and diary data local. Preserve stable record IDs, source attribution and missing values. Avoid claims that a food is allergy-safe.
- Follow [SECURITY.md](SECURITY.md). After staging, run `npm run check:private` and review the staged changes locally. Report only the affected paths if sensitive material is detected.
- Run `npm run verify` and `npm run check:store`. Check affected native flows and report any untested hardware. Preview [cleanup](docs/workspace.md) with `npm run clean`. Preserve local settings, signing materials and test artifacts.
