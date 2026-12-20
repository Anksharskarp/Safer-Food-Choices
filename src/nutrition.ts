import { asMeal, byRecipe, foodFor, type Item, type Values } from './catalog'

// Per amount shown. Compare unrounded amounts so a rounded 5% cannot earn a point.
const checks = [
  { key: 'fiber', name: 'Fiber', unit: 'g', daily: 28, target: 20 },
  { key: 'sodium', name: 'Sodium', unit: 'mg', daily: 2300, target: 5 },
  { key: 'saturated', name: 'Saturated fat', unit: 'g', daily: 20, target: 5 },
] as const

export function nutritionScore(values: Values) {
  const rows = checks.map((rule) => {
    const amount = values[rule.key]
    const threshold = (rule.daily * rule.target) / 100
    const minimum = rule.key === 'fiber'
    const known = amount != null && Number.isFinite(amount) && amount >= 0
    return {
      ...rule,
      threshold,
      minimum,
      percent: known ? (amount * 100) / rule.daily : null,
      met: known ? (minimum ? amount >= threshold : amount <= threshold) : null,
    }
  })
  const missing = rows.filter((r) => r.met === null).map((r) => r.name.toLowerCase())
  return { rows, missing, score: missing.length ? null : rows.filter((r) => r.met).length }
}

// Upgrade only the new fields. Old recipes stored the actual ingredient IDs in order.
export function addMacros(item: Item) {
  if (item.label) return
  let source = foodFor(item.id)?.values
  const recipe = byRecipe[item.id]
  if (
    recipe &&
    item.ingredients.length === recipe.items.length &&
    recipe.items.every(
      (i, n) => item.ingredients[n] === i.id || item.ingredients[n] === i.alternative,
    )
  ) {
    source = asMeal(
      item.id,
      recipe.items.map((i, n) => ({ ...i, id: item.ingredients[n] })),
    ).values
  }
  if (!source) return
  for (const key of ['carbs', 'fat', 'saturated', 'sugars'] as const) {
    if (source[key] != null) item.values[key] ??= source[key]
  }
}
