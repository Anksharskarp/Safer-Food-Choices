"""Compile the release catalog from the pinned SR Legacy CSV archive."""
import csv
import hashlib
import io
import json
import math
from pathlib import Path
import sqlite3
import sys
import zipfile

archive = Path(sys.argv[1])
expected = 'b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0'
if hashlib.sha256(archive.read_bytes()).hexdigest() != expected:
    raise ValueError('Expected the USDA SR Legacy 2018-04 CSV release')
z = zipfile.ZipFile(archive)


def rows(table):
    path = next(p for p in z.namelist() if p.endswith('/'+table+'.csv'))
    return csv.DictReader(io.TextIOWrapper(z.open(path), encoding='utf8'))


foods = {r['fdc_id']: r for r in rows('food')}
catalog = {}
meals = {'pizza', 'hummus', 'soup', 'oatmeal'}


def add(key, slug, name, aliases, kind):
    r = foods[key]
    if key in catalog or not all((slug, name, r['description'], r['publication_date'])):
        raise ValueError(f'Invalid or repeated record {key}')
    catalog[key] = dict(id=slug, name=name, fdc=int(key), description=r['description'].strip(),
                        date=r['publication_date'], aliases=','.join(aliases), kind=kind,
                        portions=[], values={})


for line in Path('scripts/foods.txt').read_text().splitlines():
    slug, name, prefix, *aliases = line.split('|')
    matches = [k for k, r in foods.items() if r['description'].lower().startswith(prefix)]
    matches = [k for k in matches if foods[k]['description'].lower() == prefix] or matches
    if len(matches) != 1:
        raise ValueError(f'Expected one record for {slug}, got {matches}')
    add(matches[0], slug, name, aliases, 'meal' if slug in meals else 'ingredient')

kind = 'ingredient'
for line in Path('scripts/additions.txt').read_text().splitlines():
    if line.startswith('# Meals'):
        kind = 'meal'
        continue
    key, slug, name, *aliases = line.split('|')
    add(key, slug, name, aliases, kind)

for key, r in foods.items():
    if key not in catalog:
        add(key, 'fdc-'+key, r['description'].strip(), [], 'reference')

for r in rows('food_portion'):
    unit = r['modifier'].strip()
    amount, grams = float(r['amount'] or 0), float(r['gram_weight'] or 0)
    if not unit or amount <= 0 or grams <= 0 or 'NLEA' in unit or len(unit) > 48:
        continue
    portion = {'name': f'{amount:g} {unit}', 'grams': grams}
    choices = catalog[r['fdc_id']]['portions']
    if portion not in choices:
        choices.append(portion)

keys = {'1008': 'kcal', '1003': 'protein', '1079': 'fiber', '1093': 'sodium',
        '1005': 'carbs', '1004': 'fat', '1258': 'saturated', '2000': 'sugars'}
for r in rows('food_nutrient'):
    if r['nutrient_id'] in keys and r['amount']:
        value = float(r['amount'])
        field = keys[r['nutrient_id']]
        values = catalog[r['fdc_id']]['values']
        if not math.isfinite(value) or value < 0 or field in values:
            raise ValueError(r)
        values[field] = value

db = sqlite3.connect(':memory:')
db.executescript("""
PRAGMA user_version = 3;
CREATE TABLE food (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, fdc INTEGER UNIQUE NOT NULL,
  description TEXT NOT NULL, date TEXT NOT NULL, aliases TEXT NOT NULL,
  kind TEXT NOT NULL, portions TEXT NOT NULL,
  kcal REAL, protein REAL, fiber REAL, sodium REAL,
  carbs REAL, fat REAL, saturated REAL, sugars REAL
);
""")
for food in catalog.values():
    amounts = food.pop('values')
    food['portions'] = json.dumps(food['portions'], separators=(',', ':'))
    db.execute('INSERT INTO food VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
               (*food.values(), *(amounts.get(k) for k in keys.values())))
db.execute('CREATE INDEX kind ON food(kind)')
db.commit()
print(db.execute('SELECT kind,count(*) FROM food GROUP BY kind').fetchall())
Path('data/foods-v3.db').write_bytes(db.serialize())
