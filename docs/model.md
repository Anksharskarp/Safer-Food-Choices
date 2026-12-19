# What the camera recognizes

Pip pairs a general-purpose CLIP ViT-B/32 image encoder with a fixed local food vocabulary. It is a zero-shot food classifier. It has 210 food prompts, including ingredients and prepared dishes, plus 26 rejection prompts. The full 7,793-record catalog is searchable. Treat the distinction seriously when reporting coverage. A pizza prediction names a category. The USDA entry describes a typical cheese pizza and cannot establish what the photographed dish contains.

The quantized ONNX vision graph occupies 89,117,001 bytes. Its SHA-256 is `583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299`. See [model files and license](https://huggingface.co/Xenova/clip-vit-base-patch32/tree/6b7c523703ae26e39be4b03774966f8571c7f523) and [CLIP preprocessing](https://huggingface.co/Xenova/clip-vit-base-patch32/blob/6b7c523703ae26e39be4b03774966f8571c7f523/preprocessor_config.json).

Images are orientation-normalized and center-cropped to a square before resizing to 224 × 224. Both native bridges use planar RGB, divide by 255, subtract the CLIP channel means and divide by channel standard deviations. Compare the 512-dimensional output with precomputed normalized text vectors by cosine similarity. Reject scores below 0.265, a lead over rejection below 0.009 or a lead over the runner-up below 0.003. Keep up to three nearby foods. These heuristic gates do not estimate probabilities.

A pale photo of three vine tomatoes nearly tied with cherries and triggers manual review with the host pipeline. Multiple foods, odd crops, unfamiliar dishes and non-foods may yield plausible-looking errors. Center one item, crop or type a name. Confirm only what you recognize. Results vary with resize filters and hardware.

## Rebuild text vectors or run a photo check

Use Python 3.12 in a virtual environment. The repository already contains the vision graph and vectors. Only the host comparison and vector rebuild need the text-model downloads.

```sh
work=$(mktemp -d)
python3.12 -m venv "$work/venv"
"$work/venv/bin/python" -m pip install numpy==2.5.5 pillow==13.0.0 tokenizers==0.21.4 onnxruntime==1.32.0
model=https://huggingface.co/Xenova/clip-vit-base-patch32/resolve/6b7c523703ae26e39be4b03774966f8571c7f523
curl -fL "$model/tokenizer.json" -o "$work/tokenizer.json"
curl -fL "$model/onnx/text_model_quantized.onnx" -o "$work/text_model_quantized.onnx"
# Check the saved vectors against a local test photo without overwriting them.
"$work/venv/bin/python" scripts/recognition.py "$work" /path/to/photo.jpg
npm test
```

Replace the photo path with an image you have permission to test. For an intentional vocabulary change, edit [the prompt definitions](../scripts/recognition.py) and run the following **before** the photo check. Omitting all photo paths overwrites `data/prototypes.json`.

```sh
"$work/venv/bin/python" scripts/recognition.py "$work"
```

The script prints raw candidates, including rejection prompts marked with a question mark. The app applies the gates in src/recognition.ts. No network inference or filename-based prediction is used. Compare results with the [photo regression set](testing.md#photo-regression-set), test both native bridges and [remove the scratch directory](workspace.md#files-to-retain) after review.
