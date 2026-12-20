# Catalog and redistribution

All 7,793 food records come from the [USDA FoodData Central SR Legacy download](https://fdc.nal.usda.gov/download-datasets/), April 2018 edition. The source rows carry FDC publication dates. [USDA data](https://fdc.nal.usda.gov/data-documentation.html) is public domain. Each source panel shows the original description, preparation, FDC ID and date. The 69 recipes and the mark were created for Pip.

## Rebuild the catalog

Everyday development uses [the committed database](../data/foods-v3.db). Rebuild only when reviewing or changing the source data. From the repository root, use Python 3.12 with SQLite enabled. The importer overwrites the current catalog. Check for local edits first.

```sh
work=$(mktemp -d)
curl -fL https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip -o "$work/pip-sr.zip"
python3.12 scripts/import.py "$work/pip-sr.zip"
npm test
```

[The importer](../scripts/import.py) checks the archive hash, requires one source match for each original line in scripts/foods.txt and rejects duplicate FDC IDs. scripts/additions.txt uses exact FDC IDs. The 230 curated foods comprise 172 ingredients and 58 prepared foods. The remaining 7,563 records keep USDA descriptions as their names. Each extended record uses a stable fdc- prefix plus the source identifier.

## Change a record

1. Find the exact preparation and FDC ID in the pinned archive. Review the full description and edible state before choosing a short display name. Add new curated IDs to scripts/additions.txt using `FDC ID|slug|display name|aliases`. Put ingredients above the meals divider. Preserve published slugs and archived records. If promoting a reference, preserve its old ID or migrate saved references, finds, pantry entries and journal snapshots.
2. Add an original, usable recipe for each new ingredient. Use gram weights for one serving, an explicit preparation state, short steps and a realistic time. Verify both directions, including substitutions. Check recipe yields and dietary assumptions manually.
3. Update scripts/recognition.py for foods that cannot be identified visually. Follow the [vector rebuild](model.md) after changing a prompt or its ordering.
4. Bump the versioned filename and user_version for any new shipped catalog. Update the loader, importer, recognition script and tests together. The asset copy is cached by filename. Test upgrading a populated installation and confirm existing IDs still resolve.

Before committing, compare changes to the [tests](../tests/core.test.ts), inspect sample FDC rows in the new database and check [portion calculations](nutrition.md). If you change the displayed coverage, update the [README](../README.md) and [status](progress.md). Follow the [cleanup guide](workspace.md) for the download directory.

## Measures and nutrients

The importer stores 13,897 household measures across 7,383 records. It uses the source amount, modifier and gram weight, excluding missing or nonpositive weights, NLEA descriptions and modifiers longer than 48 characters. A measure can describe more than one item. The listed weight applies to the entire printed amount. The nutrient mapping selects energy 1008, protein 1003, carbohydrate by difference 1005, total fat 1004, fiber 1079, saturated fatty acids 1258, total sugars 2000 and sodium 1093. The v3 database has carbohydrate and fat for all rows, saturated fat for 7,450 and total sugars for 6,007. The three [score checks](nutrition.md#what-the-pip-score-measures) can run on 7,055 records. Missing amounts are null. Formulas use edible grams. Nutrition labels retain a separate serving basis.

## Third-party materials

- [OpenAI CLIP](https://github.com/openai/CLIP) and [Xenova ONNX conversion](https://huggingface.co/Xenova/clip-vit-base-patch32) use MIT licensing. The model license and Microsoft runtime license are in modules/pip-vision. iOS installation extracts the checksum-pinned framework from the official Microsoft.ML.OnnxRuntime 1.22.0 NuGet package. See [the installer](../scripts/ios-runtime.sh) for the archive and checksum.
- [Google ML Kit text recognition](https://developers.google.com/ml-kit/vision/text-recognition/v2/android) uses the bundled Latin artifact under [ML Kit terms](https://developers.google.com/ml-kit/terms). Apple Vision ships with iOS.
- [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) uses SIL OFL 1.1. [Lucide](https://lucide.dev/license) uses ISC and MIT terms. Package notices ship in node_modules. The initial permission screen uses this [tomato photograph](https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=1200&q=90) under the [Unsplash license](https://unsplash.com/license). It is never used to generate a prediction. The [index photo credits](../assets/foods/README.md) cover the additional illustrations and the market tomato used in the store listing.
