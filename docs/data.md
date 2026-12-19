# Catalog and redistribution

The 106 food records come from the [USDA FoodData Central SR Legacy download](https://fdc.nal.usda.gov/download-datasets/), April 2018 edition. The source rows carry FDC publication dates. [USDA data](https://fdc.nal.usda.gov/data-documentation.html) is public domain. Each source panel shows the original description, preparation, FDC ID and date. The 36 recipes and the mark were created for Pip.

Rebuild from the repository root with Python 3.12 and SQLite enabled.

```sh
curl -fL https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip -o /tmp/pip-sr.zip
python3 scripts/import.py /tmp/pip-sr.zip
npm test
```

The importer checks the archive hash, requires one source match for each line of scripts/foods.txt and rejects duplicate FDC IDs. It selects energy 1008, protein 1003, fiber 1079 and sodium 1093. Missing amounts are null. Formulas use edible grams. Nutrition labels retain a separate serving basis.

## Third-party materials

- [OpenAI CLIP](https://github.com/openai/CLIP) and [Xenova ONNX conversion](https://huggingface.co/Xenova/clip-vit-base-patch32) use MIT licensing. The model license and Microsoft runtime license are in modules/pip-vision. iOS installation extracts the checksum-pinned framework from the official Microsoft.ML.OnnxRuntime 1.22.0 NuGet package. The CocoaPods archive host failed certificate validation during development.
- [Google ML Kit text recognition](https://developers.google.com/ml-kit/vision/text-recognition/v2/android) uses the bundled Latin artifact under [ML Kit terms](https://developers.google.com/ml-kit/terms). Apple Vision ships with iOS.
- [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) uses SIL OFL 1.1. [Lucide](https://lucide.dev/license) uses ISC and MIT terms. Package notices ship in node_modules. The initial permission screen uses this [tomato photograph](https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=1200&q=90) under the [Unsplash license](https://unsplash.com/license). It is never used to generate a prediction.
