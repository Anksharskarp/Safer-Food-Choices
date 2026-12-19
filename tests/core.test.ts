import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import {
  loadCatalog,
  type RecordRow,
  foods,
  search,
  byId,
  asFood,
  namedItem,
  foodFor,
  references,
  portionAmount,
  asMeal,
  byRecipe,
} from '../src/catalog'
import { recipes, scaleStep } from '../src/recipes'
import { rank } from '../src/rank'
import { itemRisk, parseLabel, labelConflict, labelIdea, foodRisk } from '../src/labels'
import {
  recordFind,
  dayKey,
  shiftDay,
  initial,
  journal,
  totals,
  type Entry,
  type DB,
} from '../src/journal'
import { identify } from '../src/recognition'
import vectors from '../data/prototypes.json'

const guide = new DatabaseSync('data/foods-v2.db', { readOnly: true })
loadCatalog(
  guide.prepare("SELECT * FROM food WHERE kind!='reference'").all() as RecordRow[],
  (sql, ...params) => guide.prepare(sql).all(...params) as RecordRow[],
)
function open() {
  const conn = new DatabaseSync(':memory:')
  const db: DB = {
    execSync: (s) => conn.exec(s),
    runSync: (s, ...args) => conn.prepare(s).run(...args),
    getFirstSync: <T>(s: string) => conn.prepare(s).get() as T,
  }
  return { db, j: journal(db) }
}
const day = '2026-12-18'
const lunch: Entry = {
  id: '1',
  day,
  meal: 'Lunch',
  item: asMeal('smash', byRecipe.smash.items),
  amount: 1,
  planned: true,
}
test('versioned records, recipe paths and prompt references', () => {
  assert(foods.length >= 230 && recipes.length >= 69)
  const ids = [...foods, ...recipes].map((f) => f.id)
  assert.equal(ids.length, new Set(ids).size)
  assert.equal(new Set(foods.map((f) => f.fdc)).size, foods.length)
  for (const f of foods) {
    assert(f.name && f.description && f.date && f.fdc && f.values.kcal != null)
    assert(Object.values(f.values).every((v) => v >= 0 && Number.isFinite(v)))
    assert(f.kind === 'meal' || recipes.some((r) => r.items.some((i) => i.id === f.id)), f.id)
  }
  for (const [key, v] of Object.entries(vectors)) {
    assert.equal(v.length, 512)
    assert(key.startsWith('?') || byId[key])
  }
  for (const r of recipes) {
    assert(r.name && r.idea && r.minutes > 0 && r.steps.length >= 2)
    assert.equal(new Set(r.items.map((i) => i.id)).size, r.items.length)
    for (const i of r.items)
      assert(byId[i.id] && i.grams > 0 && (!i.alternative || byId[i.alternative]))
  }
  assert.equal(search('cannellini')[0].id, 'white-beans')
  assert.equal(search('eggplant')[0].id, 'eggplant')
  assert.deepEqual(identify([]), [])
  assert.deepEqual(identify(vectors['?0']), [])
  assert.equal(identify(vectors.tomato)[0], 'tomato')
})
test('correct a find, check pantry, follow reverse link, plan, log twice, edit, undo and erase', () => {
  const { db, j } = open()
  const state = j.update((s) => {
    s.finds.push({ source: 'photo', suggested: ['cherry'], item: asFood('tomato') })
    s.pantry = ['tomato', 'white-beans']
  })
  const toast = rank(state, day, state.finds[0].item.id)[0].recipe
  assert.equal(toast.id, 'toast')
  assert.deepEqual(
    toast.items.filter((i) => !state.pantry.includes(i.id)).map((i) => i.id),
    ['bread'],
  )
  const alt = rank(state, day, 'white-beans')[0].recipe
  assert.equal(alt.id, 'smash')
  const planned = j.put(lunch, 'add')
  assert.deepEqual(totals(planned.entries).values, {})
  const before = rank(planned, day)[0].recipe.id
  j.put(lunch, 'eat')
  const eaten = j.put(lunch, 'eat')
  assert.equal(eaten.entries.length, 1)
  const after = rank(eaten, day)[0].recipe.id
  assert.notEqual(after, before)
  assert.equal(rank(eaten, shiftDay(day, 1))[0].recipe.id, before)
  assert.equal(journal(db).read().entries[0].planned, false)
  assert.equal(
    totals(j.put({ ...lunch, amount: 0.5 }, 'edit').entries).values.kcal,
    lunch.item.values.kcal! * 0.5,
  )
  assert.notEqual(rank(j.read(), day)[0].recipe.id, after)
  assert.equal(rank(j.put(lunch, 'edit'), day)[0].recipe.id, after)
  assert.equal(rank(j.undo('1'), day)[0].recipe.id, before)
  const replaced = j.put({ ...lunch, item: asFood('banana') }, 'replace')
  assert.equal(replaced.entries[0].item.id, 'banana')
  j.put(lunch, 'eat')
  assert.equal(rank(j.read(), day)[0].recipe.id, before)
  j.clear()
  assert.deepEqual(journal(db).read(), initial())
})
test('avoid words, possible ingredients, preferences and substitution checks', () => {
  const state = initial()
  state.prefs.avoid = ['wheat', 'dairy', 'sesame']
  const list = rank(state, day)
  assert(
    !list.some((r) => ['toast', 'salad', 'greens-with-hummus', 'aubergine'].includes(r.recipe.id)),
  )
  assert(foodRisk('feta', state.prefs.avoid))
  assert(!foodRisk('eggplant', ['egg']))
  assert(foodRisk('bread', ['soy'])?.possible)
  state.prefs.more = ['Fiber']
  assert(rank(state, day)[0].reason.includes('fiber'))
})
test('OCR keeps sections separate, no guessed decimal/unit or safety claims', () => {
  const a = parseLabel(
    'Ingredients: oats, oil\nContains: soy\nMay contain: Milk\nNutrition Facts\nServing size 1 cup (30 g)\nCalories 90\nSodium 640mg 28%\nProtein 2 g',
  )
  assert.equal(a.values.sodium, 640)
  assert.equal(labelConflict(a, ['milk'])?.possible, true)
  assert.equal(labelConflict(a, ['soy'])?.possible, false)
  assert.match(labelIdea({ ...a, complete: true }, []), /28%/)
  assert.equal(parseLabel('Sodium 2O0 mg').values.sodium, undefined)
  assert.equal(parseLabel('Sodium 6 g').values.sodium, undefined)
  assert.match(labelIdea(parseLabel('Ingred…'), []), /incomplete/)
})
test('serving sizes, unknowns, local calendar and rollback', () => {
  const food = { ...lunch, planned: false, amount: 50, item: asFood('tomato') }
  assert.equal(totals([food]).values.kcal, food.item.values.kcal! / 2)
  const label = {
    ...food,
    amount: 2,
    item: { ...food.item, unit: 'serving' as const, values: { sodium: 20 } },
  }
  assert.equal(totals([label]).values.sodium, 40)
  assert(totals([label]).partial.has('fiber'))
  assert.equal(totals([{ ...food, amount: null }]).values.kcal, undefined)
  assert.equal(dayKey(new Date(2026, 0, 1, 0, 2)), '2026-01-01')
  assert.equal(shiftDay('2026-03-08', 1), '2026-03-09')
  assert.equal(shiftDay('2026-01-01', -1), '2025-12-31')
  const { j } = open()
  assert.throws(() => j.put({ ...lunch, amount: -1 }, 'add'))
  assert.deepEqual(j.read(), initial())
})

test('scaling preserves preparation times and weights', () => {
  assert.equal(scaleStep('Add 150 ml and cook 10 minutes.', 3), 'Add 450 ml and cook 10 minutes.')
  const toast = asMeal('toast', byRecipe.toast.items)
  assert.equal(
    toast.values.kcal,
    byId.tomato.values.kcal! * 1.2 +
      byId['white-beans'].values.kcal! +
      byId.bread.values.kcal! * 0.6,
  )
  assert(!foodRisk('pb', ['milk']))
  assert(foodRisk('tomato', ['tomatoes']))
  assert(foodRisk('tuna', ['fish']))
})

test('extended USDA search, local weights, plural and accent lookup', () => {
  assert.equal((guide.prepare('SELECT count(*) n FROM food').get() as { n: number }).n, 7793)
  assert(search('jalapeno').some((x) => x.id === 'jalapeno'))
  assert(search('apples').some((x) => x.id === 'apple'))
  assert(search('jalapeño').some((x) => x.id === 'jalapeno'))
  assert.equal(foodFor('fdc-168927')?.fdc, 168927)
  assert(references('pasta dry').some((x) => x.fdc === 168927))
  assert.deepEqual(references("x' OR 1=1 --"), references('x or 1 1'))
  assert.equal(byId.tomato.portions.find((p) => p.name.startsWith('1 medium whole'))?.grams, 123)
  for (const food of foods) for (const p of food.portions) assert(p.name && p.grams > 0)
  assert.equal(portionAmount('1,5', 123), 184.5)
  for (const s of ['', '-1', '0', '1e3', '1/2', 'abc']) assert.equal(portionAmount(s), null)
})

test('all shipped rows have provenance, valid measures and nullable nutrient data', () => {
  assert.equal(guide.prepare('PRAGMA integrity_check').get()?.integrity_check, 'ok')
  assert.equal(guide.prepare('PRAGMA user_version').get()?.user_version, 2)
  let weights = 0
  for (const f of guide.prepare('SELECT * FROM food').iterate() as Iterable<RecordRow>) {
    assert(f.name && f.description && f.date && f.fdc)
    for (const p of JSON.parse(f.portions)) {
      assert(p.name && p.grams > 0 && Number.isFinite(p.grams))
      weights++
    }
    for (const key of ['protein', 'sodium', 'kcal', 'fiber'] as const) {
      const v = f[key]
      assert(v == null || (Number.isFinite(v) && v >= 0))
    }
  }
  assert(weights > 10000)
  for (const f of foods.filter((f) => f.kind === 'ingredient'))
    assert(rank(initial(), day, f.id).length, f.id)
})

test('a named meal stays partial through a date and meal change', () => {
  const { j, db } = open()
  const entry = { ...lunch, planned: false, item: namedItem('custom-test', '  A family stew ') }
  j.put(entry, 'add')
  const tomorrow = shiftDay(day, 1)
  j.put({ ...entry, meal: 'Dinner', day: tomorrow, amount: 2 }, 'edit')
  const { entries } = journal(db).read()
  assert.deepEqual(entries, [{ ...entry, meal: 'Dinner', day: tomorrow, amount: 2 }])
  assert.equal(entries[0].item.name, 'A family stew')
  assert.equal(totals(entries).partial.size, 4)
  assert.deepEqual(totals(entries).values, {})
})

test('small ingredients and precautionary statements stay in separate fields', () => {
  const label = parseLabel(
    'Ingredients: Rice, contains less than 2% of salt. Contains: soy. May contain: wheat. Nutrition Facts',
  )
  assert.match(label.ingredients, /salt/)
  assert.equal(label.contains, 'soy.')
  assert.equal(label.may, 'wheat.')
  assert.equal(labelConflict(label, ['salt'])?.source, 'Ingredients')
  assert.equal(labelConflict(label, ['wheat'])?.possible, true)
  assert(foodRisk('tempeh', ['soy']))
  assert(foodRisk('kimchi', ['fish'])?.possible)
})

test('label corrections update linked plans, portions and avoid warnings after reopening', () => {
  const { db, j } = open()
  const item = namedItem('label-1', 'Sesame crackers')
  const draft = { ...item, label: parseLabel('Ingredients: wheat.') }
  j.put({ ...lunch, planned: false, item: draft }, 'add')
  j.put({ ...lunch, id: '2', item: draft }, 'add')
  j.update((s) => recordFind(s, { item: draft, source: 'label', suggested: [] }))
  const label = parseLabel(
    'Ingredients: wheat. May contain: sesame. Nutrition Facts\nSodium 350 mg',
  )
  j.update((s) =>
    recordFind(s, {
      item: { ...item, label, values: label.values },
      source: 'label',
      suggested: [],
    }),
  )
  const state = journal(db).read()
  assert.equal(state.finds.length, 1)
  assert.equal(totals(state.entries).values.sodium, 350)
  assert.equal(itemRisk(state.entries[0].item, ['sesame'])?.possible, true)
  assert.equal(itemRisk(item, ['sesame'])?.possible, false)
})

test('prepared foods and every supported substitution can lead back to the recipe', () => {
  for (const recipe of recipes) {
    for (const ingredient of recipe.items) {
      for (const id of [ingredient.id, ingredient.alternative]) {
        if (!id) continue
        const candidate = rank(initial(), day, id).find((x) => x.recipe.id === recipe.id)
        assert(candidate, recipe.name + ' / ' + id)
        assert(candidate.recipe.items.some((i) => i.id === id))
      }
    }
  }
  const state = initial()
  state.prefs.avoid = ['sesame']
  assert(!rank(state, day, 'sesame').some((x) => x.recipe.id === 'pb-toast'))
  assert(foodRisk('kung-pao', ['peanut'])?.possible)
  assert(foodRisk('lo-mein', ['soy'])?.possible)
})
