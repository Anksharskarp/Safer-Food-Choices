"""Rebuild CLIP prototypes. Pass optional paths to evaluate local images."""
import sqlite3, json, sys, time
from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from tokenizers import Tokenizer

folder = Path(sys.argv[1])
db = sqlite3.connect('file:data/foods-v1.db?mode=ro', uri=True)
db.row_factory = sqlite3.Row
foods = db.execute('SELECT id, name FROM food ORDER BY rowid')
skip = 'white-rice lemon lime oil flour vinegar black-pepper paprika cumin honey maple cocoa cinnamon butter milk'.split()
labels = {f['id']:f['name'].lower() for f in foods if f['id'] not in skip}
labels.update({'tomato':'fresh tomatoes','rice':'rice','pepper':'a red bell pepper','pizza':'a pizza',
               'egg':'a boiled egg','banana':'a banana','apple':'an apple','pasta':'spaghetti',
               'soup':'tomato soup','oats':'dry oat flakes','bread':'bread'})
for i,n in enumerate(['a dog','a cat','a person','an empty room','a laptop computer','a keyboard',
                      'a phone','an empty plate','a non-food object','a blurry picture','a landscape',
                      'a book','a car','an unidentifiable dish','a mixed meal','a package','a drink',
                      'a burger','a salad','sushi','a shoe','a flower','a kitchen counter','a chair']):
    labels['?'+str(i)] = n
tokenizer = Tokenizer.from_file(str(folder/'tokenizer.json'))
tokenizer.enable_padding()
text = ort.InferenceSession(str(folder/'text_model_quantized.onnx'))
def norm(x):
    return x/np.linalg.norm(x,axis=-1,keepdims=True)
vectors = []
for start in range(0,len(labels),16):
    tokens = tokenizer.encode_batch(['a photo of '+n for n in list(labels.values())[start:start+16]])
    vectors.extend(norm(text.run(None,{'input_ids':np.array([r.ids for r in tokens],dtype=np.int64)})[0]))
vectors = np.round(np.array(vectors,dtype=float),6)
Path('data/prototypes.json').write_text(json.dumps(dict(zip(labels,vectors.tolist())),separators=(',',':'))+'\n')
print('Food prompts',len(labels)-24)
vision = ort.InferenceSession('modules/pip-vision/model/vision.onnx')
for path in sys.argv[2:]:
    im = np.array(ImageOps.fit(Image.open(path).convert('RGB'),(224,224),method=Image.Resampling.BICUBIC))
    x = ((im/255-[.48145466,.4578275,.40821073])/[.26862954,.26130258,.27577711]).transpose(2,0,1).astype('float32')
    start = time.perf_counter()
    y = norm(vision.run(None,{'pixel_values':x[None]})[0])[0]
    ranking = sorted(zip((y@vectors.T).tolist(),labels),reverse=True)
    print(Path(path).name,round((time.perf_counter()-start)*1000),[(k,round(v,3)) for v,k in ranking[:4]])
