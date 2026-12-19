import records from '../data/foods.v1.json'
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
export type Food = (typeof records)[number]
export const foods: Food[] = records
export const byId: Record<string, Food> = Object.fromEntries(foods.map((f) => [f.id, f]))
export const byRecipe = Object.fromEntries(recipes.map((r) => [r.id, r]))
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
export function preparation(f: Food) {
  const note = f.description.split(' (Includes')[0]
  return note.replace(/,? without (added )?salt/i, '').replace(/,? year round average/, '')
}
export const showNum = (n: number) => Number(n.toFixed(2)).toString()
