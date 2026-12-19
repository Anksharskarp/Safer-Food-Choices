"""Build the versioned offline catalog from the original USDA archive."""
import sqlite3, csv, hashlib, io, json, sys, zipfile
from pathlib import Path

archive = Path(sys.argv[1])
assert hashlib.sha256(archive.read_bytes()).hexdigest() == 'b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0'
z = zipfile.ZipFile(archive)
def rows(table):
    path = next(p for p in z.namelist() if p.endswith('/'+table+'.csv'))
    return csv.DictReader(io.TextIOWrapper(z.open(path),encoding='utf8'))

foods = list(rows('food'))
catalog = {}
for line in Path('scripts/foods.txt').read_text().splitlines():
    slug, name, prefix, *aliases = line.split('|')
    matches = [r for r in foods if r['description'].lower().startswith(prefix)]
    matches = [r for r in matches if r["description"].lower()==prefix] or matches
    if len(matches)!=1:
        print(slug, len(matches), [r['description'] for r in matches[:3]])
        continue
    r = matches[0]
    key = r['fdc_id']
    assert key not in catalog
    catalog[key] = dict(id=slug,name=name,fdc=int(key),description=r['description'],
                        date=r['publication_date'],aliases=','.join(aliases),values={})
keys = {'1008':'kcal','1003':'protein','1079':'fiber','1093':'sodium'}
for r in rows('food_nutrient'):
    if r['fdc_id'] in catalog and r['nutrient_id'] in keys:
        catalog[r['fdc_id']]['values'][keys[r['nutrient_id']]] = float(r['amount'])
assert len(catalog) == len(Path('scripts/foods.txt').read_text().splitlines())
db = sqlite3.connect(':memory:')
db.executescript("""
PRAGMA user_version = 1;
CREATE TABLE food (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, fdc INTEGER UNIQUE NOT NULL,
  description TEXT NOT NULL, date TEXT NOT NULL, aliases TEXT NOT NULL,
  kcal REAL, protein REAL, fiber REAL, sodium REAL
);
""")
for food in catalog.values():
    amounts = food.pop('values')
    db.execute('INSERT INTO food VALUES (?,?,?,?,?,?,?,?,?,?)',
               (*food.values(), *(amounts.get(k) for k in keys.values())))
db.commit()
Path('data/foods-v1.db').write_bytes(db.serialize())
