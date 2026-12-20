# Contributing to Pip

Start with the [setup](README.md), [architecture](docs/architecture.md) and [device checks](docs/testing.md). Pick one user-visible problem or reproducible engineering failure. Describe the starting state, the action, the observed result and the expected result. Search for an existing implementation and test before adding a new abstraction.

## Choose your environment

Use an emulator or simulator for everyday changes. CI and a fresh contributor checkout need no Apple team variable. For physical iOS builds, read [signing and ownership](docs/signing.md). Pip’s authorized publisher is **William Zhang (Individual), team `3CWB876YY4`**. Keep the company membership and free Personal Team out of Pip. Registration, account changes and publishing belong to the authorized maintainer.

| Change | Rebuild or restart |
| --- | --- |
| Screen, TypeScript or tokens | Save with Metro running. Reopen the flow and repeat the failing steps. |
| Native module, app config, dependency or permission | Check the lockfile and [workspace instructions](docs/workspace.md), regenerate the affected project as needed, then rebuild the development client. Verify signing again. |
| Bundled catalog or recognition prompts | Follow [data](docs/data.md) and [model](docs/model.md), regenerate affected assets and test a populated upgrade and a fresh release. |
| Listing or release | Follow the [release checklist](docs/release.md) and [store guide](store/README.md). |

## Work in small changes

1. Check `git status --short --branch`. Preserve local work and use a topic branch. Reproduce the problem on the base revision.
2. Add a regression case near the behavior. For a diary change, cover the stored record after reopening and at least one failure or undo path. For a UI fix, capture the failing state with test data.
3. Keep Expo Router screens thin. Put pure rules in src, shared controls in src/ui.tsx and visual constants in src/tokens.ts. Keep native integrations in modules, outside generated projects. Make changes small enough to explain line by line.
4. Install from the lockfile on a fresh checkout or when dependencies change. Run the checks below. Read the entire staged diff, including generated data, lockfile changes and new files. Split unrelated changes into separate commits.
5. Document behavior, limitations and reproduction steps where someone maintaining that feature will look. Use the [cleanup guide](docs/workspace.md) before handoff.

```sh
npm ci
npm run format
npm run verify
npm run check:store
git diff --check
npm run check:private
git diff --cached --check
git diff --cached --stat
```

Verification runs strict TypeScript, lint, formatting checks and Node tests against the shipped database. The store check validates the committed listing images. Both checks run in [CI](.github/workflows/verify.yml). Native smoke tests remain separate. Record which configurations actually ran, including any failures and untested devices.

Run `npm run check:private` again after the last staging change, before committing. See [private file checks and incident response](SECURITY.md) for what it catches and how to handle a leak. Never attach a real key or a raw scanner report as evidence.

## Evidence expected in review

| Change | Evidence |
| --- | --- |
| UI or navigation | Before and after from the app, back navigation, compact width, enlarged text, keyboard and a screen-reader pass. Include both platforms for shared UI when available. |
| Recognition or OCR | Photo provenance, expected subject, raw candidates, accepted results, misses, an ambiguous example and a non-food control. Keep evaluation photos separate from tuning and store art. Check both native engines. |
| Catalog or recipe | Source identifier, preparation, units, importer changes, stable IDs, links in both directions, substitutions and one hand-checked portion. Follow [data rules](docs/data.md). |
| Journal or recommendations | Verify that only eaten food contributes, duplicate taps are harmless, changes persist and undo restores the suggestion. Test migration from existing data. |
| Nutrition or scoring | Test actual amounts, units, missing values, portion changes and a recipe swap. Show how a user can trace each point. Check an upgrade with a populated diary and a label. Follow [nutrition rules](docs/nutrition.md). |
| Native code or dependencies | Explain the need, license, binary-size effect and offline implications. Build a release on each affected target. Review permissions and disclosure changes. |

For a kitchen smoke test, import a tomato, confirm it, open the toast, mark white beans available, follow beans to the mash and log a planned lunch. Verify a single entry after a double tap. Edit and undo lunch. Confirm that a different date remains unchanged.

## Quality bar for assisted work

Keep [TestFlight](docs/testflight.md) notes specific to the build testers will receive. Separate on-device results from simulator evidence. Leave tester addresses, private contact details, review correspondence and invite links out of Git.

The submitter owns every line, source, test result and asset. The same standard applies to work produced with a code assistant. Disclose substantial generated changes and the independent checks you performed. Reject any output you cannot explain or reproduce.

- Remove placeholders, fake predictions, unused fallbacks, generic comments, speculative wrappers, unrelated formatting and copied boilerplate. Explain only a decision or constraint that the code cannot convey.
- Verify citations at the primary source. Never invent ingredients, nutrition values, measurements, licenses or device results. A screenshot must come from the running app. Include a concrete failure case for every claimed fix.
- Keep personal data, private photos, login emails, private account identifiers, signing files, tokens and logs with device identifiers out of issues, prompts, commits and screenshots. Use fictional fixtures. Explain permission changes before asking anyone to test.
- Keep the review focused. A concise report of a missed case helps reviewers more than a broad assurance that everything works. Say exactly what remains unverified.
