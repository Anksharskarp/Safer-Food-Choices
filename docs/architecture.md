# Where to change Pip

The project uses [Expo SDK 58](https://docs.expo.dev/versions/latest/), React Native 0.88.2 and React 19.3.0. Keep React DOM aligned with React when changing Expo dependencies. Validate the lockfile in a clean installation. Start with the [contribution workflow](../CONTRIBUTING.md).

| Task | Entry points | Check |
| --- | --- | --- |
| App identity, permissions and plugins | [app.json](../app.json), [app.config.ts](../app.config.ts) | Inspect effective Expo config and [both Xcode configurations](signing.md). |
| Navigation and launch | [Root stack](../app/_layout.tsx), [tabs](../app/index.tsx), [launch animation](../src/launch.tsx) | Cold launch, resume, Reduce Motion, back navigation |
| Scan and suggestions | [Camera](../src/Scan.tsx), [photo cache](../src/photos.ts), [review](../src/Review.tsx), [ranking gates](../src/recognition.ts) | Permission denied, photo import, ambiguous input and correction |
| Native inference | [iOS](../modules/pip-vision/ios), [Android](../modules/pip-vision/android) | Offline Release on each platform, including Android minification |
| Labels and avoid terms | [Review form](../app/label.tsx), [rules](../src/labels.ts) | Separate panels, missing units, corrected serving and possible cross-contact |
| Food search | [Catalog](../src/catalog.ts), [results](../src/FoodResults.tsx), [food details](../app/food.tsx) | Alias, FDC ID, saved reference after restart and name-only fallback |
| Recipes and next meal | [Definitions](../src/recipes.ts), [ranking](../src/rank.ts), [recipe](../app/recipe.tsx) | Both lookup directions, swaps, exclusions and changed intake |
| Macros and score | [Score rules](../src/nutrition.ts), [panel](../src/NutritionPanel.tsx), [comparison](../app/compare.tsx), [totals](../app/nutrition.tsx) | Boundary values, unknowns, basis, swaps and meal filters |
| Diary and pantry | [Today and Index](../src/Browse.tsx), [portion](../app/portion.tsx), [state](../src/store.ts), [transactions](../src/journal.ts) | Double taps, date change, undo, reopen and deletion |
| Visual system | [Tokens](../src/tokens.ts), [controls](../src/ui.tsx) | [Design checks](design.md) at compact and enlarged sizes |

## From capture to confirmation

Expo Router keeps Scan, Today and Index mounted under one root. Scan mounts the camera only while focused, visible and active. A capture is orientation-normalized and reduced. The native encoder processes a square crop off the UI thread. Android uses ONNX Runtime Java and bundled ML Kit Latin OCR. iOS uses ONNX Runtime C++ and Vision. Put permanent platform edits in `modules/pip-vision` or Expo config plugins. The root ios and android projects are generated.

Confirmation writes a find. The user separately chooses whether to save it, mark it on hand, plan it or log it. Photo files stay in the app cache until return to the root. Startup sweeps app-owned capture directories. Import preserves the library original. Keep [image recognition](model.md) separate from [printed-label evidence](nutrition.md).

## Storage and upgrades

- **Shared catalog**. The app opens `foods-v3.db`, loads the 230 curated rows and keeps the database available for parameterized searches. Extended search begins at three normalized characters. A saved `fdc-…` ID can load directly on cold launch. Follow the [catalog migration steps](data.md#change-a-record) when shipping new records.
- **Personal diary**. Schema 1 of `pip.sqlite` stores one JSON document. A mutation rereads it inside `BEGIN IMMEDIATE` and writes the updated document. The journal rolls back a failed write. Revisit the full-document rewrite for large histories. Preserve prior entries and test an existing installation when changing the schema. Local deletion resets personal state and compacts SQLite. After the catalog opens, a one-time transaction backfills new USDA fields on older entries and finds. It uses the saved recipe IDs and swaps, skips unrecognized ingredient combinations, and preserves label data. The JSON catalogVersion marker is independent of the SQLite schema number.
- **Entries**. Store portion basis, nutrients and ingredient IDs. Log a plan in place only while planned. Replaying an add with the same ID has no effect. Undo restores the prior plan amount. Reopening a recipe restores matching swaps. Label corrections update entries for the same label ID, retaining the number of servings.

## How a suggestion changes

Ranking applies the selected substitute before checking each ingredient against exclusions. It considers the lead ingredient, pantry overlap, missing ingredients, optional fiber and protein priorities, recently eaten ingredients and repeated portions. Source order breaks ties. Only eaten entries contribute to intake. Local calendar keys avoid UTC date shifts. Today uses the selected date for plans. Repeat starts on the current day. Reproduce the [tomato and bean test](../CONTRIBUTING.md#evidence-expected-in-review) before changing the scoring rules.
