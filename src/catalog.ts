import { recipes, type Ingredient } from './recipes'

export const nutrients = ['kcal', 'protein', 'fiber', 'sodium'] as const
export type Values = Partial<Record<(typeof nutrients)[number], number>>
export interface Label {
  ingredients: string
  contains: string
  may: string
  serving: string
  complete: boolean
  values: Values
}
export type Item = {
  id: string
  name: string
  values: Values
  unit: 'g' | 'serving'
  ingredients: string[]
  label?: Label
}
export type Measure = { name: string; grams: number }
export type Food = {
  kind: 'ingredient' | 'meal' | 'reference'
  portions: Measure[]
  id: string
  name: string
  fdc: number
  description: string
  date: string
  aliases: string
  values: Values
}
export type RecordRow = Omit<Food, 'values' | 'portions'> & { portions: string } & Record<
    keyof Values,
    number | null
  >
export const foods: Food[] = []
export const byId: Record<string, Food> = Object.create(null)
type Query = (sql: string, ...params: string[]) => RecordRow[]
let read: Query | undefined
export function loadCatalog(rows: RecordRow[], query?: Query) {
  read = query
  if (foods.length) return
  if (!rows.length) throw Error('Empty field guide')
  for (const row of rows) foods.push(register(row))
}
function register(row: RecordRow) {
  if (byId[row.id]) return byId[row.id]
  const { id, name, fdc, description, date, aliases } = row
  const values: Values = {}
  for (const key of nutrients) if (row[key] != null) values[key] = row[key]
  const record: Food = {
    id,
    name,
    fdc,
    description,
    date,
    aliases,
    values,
    kind: row.kind,
    portions: JSON.parse(row.portions),
  }
  return (byId[id] = record)
}
export const byRecipe = Object.assign(
  Object.create(null) as Record<string, (typeof recipes)[number]>,
  Object.fromEntries(recipes.map((r) => [r.id, r])),
)
// Extended records are loaded on demand, including on a cold start with saved items.
export function foodFor(id: string): Food | undefined {
  if (byId[id]) return byId[id]
  if (!id?.startsWith('fdc-')) return
  const row = read?.('SELECT * FROM food WHERE id=?', id)[0]
  return row && register(row)
}
export function references(q: string, limit = 20) {
  const query = clean(q)
  if (query.length < 3 || !read) return []
  const parts = query.split(' ').slice(0, 10)
  const where = parts.map(() => '(name LIKE ? OR CAST(fdc AS TEXT)=?)').join(' AND ')
  return read(
    "SELECT * FROM food WHERE kind='reference' AND " +
      where +
      ' ORDER BY length(name),fdc LIMIT ' +
      Math.max(1, Math.floor(limit)),
    ...parts.flatMap((w) => ['%' + w + '%', w]),
  ).map(register)
}
export function namedItem(id: string, name: string): Item {
  return { id, name: name.trim(), unit: 'serving', ingredients: [], values: {} }
}
export function portionAmount(input: string, grams = 1) {
  const value = input.trim().replace(',', '.')
  const amount = Number(value) * grams
  return /^\d*\.?\d+$/.test(value) && Number.isFinite(amount) && amount > 0 && amount < 100000
    ? Number(amount.toFixed(6)) || null
    : null
}
export function asFood(id: string): Item {
  const { name, values } = foodFor(id)!
  return { name, id, values, unit: 'g', ingredients: [id] }
}
export function asMeal(id: string, items: Ingredient[]): Item {
  const values: Values = {}
  for (const key of nutrients) {
    if (items.every((i) => byId[i.id].values[key] != null)) {
      values[key] = items.reduce(
        (sum, i) => sum + ((byId[i.id].values[key] ?? 0) * i.grams) / 100,
        0,
      )
    }
  }
  return {
    id,
    name: byRecipe[id].name,
    values,
    unit: 'serving',
    ingredients: items.map((i) => i.id),
  }
}
export const clean = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export function matches(q: string, ...text: string[]) {
  const haystack = clean(text.join(' '))
  if (q.trim() && !clean(q)) return false
  return clean(q)
    .split(' ')
    .every(
      (word) =>
        haystack.includes(word) ||
        (word.length > 3 &&
          haystack.includes(word.replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/s$/, ''))),
    )
}
export function search(q: string) {
  return foods
    .filter((f) => matches(q, f.name, f.aliases, f.id, String(f.fdc)))
    .sort(
      (a, b) =>
        Number(clean(b.name) === clean(q)) - Number(clean(a.name) === clean(q)) ||
        a.name.localeCompare(b.name),
    )
}
export const showNum = (n: number) => Number(n.toFixed(2)).toString()
