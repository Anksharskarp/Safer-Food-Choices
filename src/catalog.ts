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
export type Food = {
  id: string
  name: string
  fdc: number
  description: string
  date: string
  aliases: string
  values: Values
}
export type RecordRow = Omit<Food, 'values'> & Record<keyof Values, number | null>
export const foods: Food[] = []
export const byId: Record<string, Food> = Object.create(null)
export function loadCatalog(rows: RecordRow[]) {
  if (foods.length) return
  if (!rows.length) throw Error('Empty field guide')
  for (const row of rows) {
    const { id, name, fdc, description, date, aliases } = row
    const values: Values = {}
    for (const key of nutrients) if (row[key] != null) values[key] = row[key]
    const record = { id, name, fdc, description, date, aliases, values }
    foods.push(record)
    byId[id] = record
  }
}
export const byRecipe = Object.assign(
  Object.create(null) as Record<string, (typeof recipes)[number]>,
  Object.fromEntries(recipes.map((r) => [r.id, r])),
)
export const mealFoods = ['pizza', 'soup', 'oatmeal', 'hummus']
export function asFood(id: string): Item {
  const { name, values } = byId[id]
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
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export function matches(q: string, ...text: string[]) {
  const haystack = clean(text.join(' '))
  return clean(q)
    .split(' ')
    .every((word) => haystack.includes(word))
}
export function search(q: string) {
  return foods
    .filter((f) => matches(q, f.name, f.aliases, f.id))
    .sort(
      (a, b) =>
        Number(clean(b.name) === clean(q)) - Number(clean(a.name) === clean(q)) ||
        a.name.localeCompare(b.name),
    )
}
export const showNum = (n: number) => Number(n.toFixed(2)).toString()
