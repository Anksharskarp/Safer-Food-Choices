## User impact

What failed, how can a reviewer reproduce it, and what happens after this change?

## Evidence

- Which checks ran, on which platforms and build configurations? Include one failure case and anything still untested.
- For visual changes, attach real before and after captures with private data removed.
- For data, assets, dependencies or generated work, link sources and describe the independent checks you performed.

## Signing and release changes

If applicable, did you verify the [approved individual team](../docs/signing.md), bundle ID and build configuration? Describe any remaining publisher checks. Omit credentials, device IDs and raw signing logs.

## Privacy check

Did you run `npm run check:private` after staging and inspect new images and binaries for personal data? Report any suspected leak privately using [SECURITY.md](../SECURITY.md).

## Handoff

What changed for existing diaries, permissions or offline behavior? Link updated docs and confirm the staged diff contains only intended files.
