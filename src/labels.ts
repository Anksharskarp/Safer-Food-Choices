import { type Label, type Values, byId, clean } from './catalog'

const patterns: Record<keyof Values, RegExp> = {
  kcal: /\bcalories\s*:?\s*(\d+(?:\.\d+)?)(?![\d.])(?=\s|$)/i,
  protein: /\bprotein\s*:?\s*(\d+(?:\.\d+)?)\s*g\b/i,
  fiber: /\bfiber\s*:?\s*(\d+(?:\.\d+)?)\s*g\b/i,
  sodium: /\bsodium\s*:?\s*(\d+(?:\.\d+)?)\s*mg\b/i,
}
export function parseLabel(text: string): Label {
  const values: Values = {}
  for (const k of Object.keys(patterns) as (keyof Values)[]) {
    const m = text.match(patterns[k])
    if (m && Number.isFinite(Number(m[1]))) values[k] = Number(m[1])
  }
  const sections = text.split(
    /\b(may\s+contain(?:s)?|contains?|ingredients?|nutrition facts)\b\s*:?\s*/i,
  )
  const result: Label = {
    ingredients: '',
    contains: '',
    may: '',
    serving: text.match(/serving size\s*:?\s*([^\n]+)/i)?.[1].trim() || '',
    values,
    complete: false,
  }
  for (let i = 1; i < sections.length; i += 2) {
    const key = sections[i].toLowerCase()
    if (key.startsWith('nutrition')) continue
    result[key.startsWith('may') ? 'may' : key.startsWith('ing') ? 'ingredients' : 'contains'] +=
      sections[i + 1].trim() + ' '
  }
  if (sections.length === 1 && !/nutrition|calories|serving size/i.test(text))
    result.ingredients = text
  return result
}
const groups: Record<string, string[]> = {
  milk: [
    'dairy',
    'whey',
    'casein',
    'butter',
    'feta',
    'cheese',
    'yogurt',
    'cheddar',
    'mozzarella',
    'parmesan',
    'cream',
  ],
  soy: ['soybean', 'tofu', 'edamame', 'soya'],
  peanut: ['groundnut'],
  wheat: ['spaghetti', 'couscous', 'bread'],
  'tree nut': [
    'almond',
    'pecan',
    'walnut',
    'cashew',
    'pistachio',
    'hazelnut',
    'macadamia',
    'brazil nut',
  ],
  fish: ['salmon', 'tuna', 'cod', 'anchovy'],
  shellfish: ['shrimp', 'prawn', 'crab', 'lobster', 'crustacean'],
  sesame: ['tahini'],
  egg: ['albumen'],
  gluten: ['barley', 'wheat', 'bread', 'spaghetti', 'couscous', 'rye'],
}
export function conflict(text: string, avoid: string[]) {
  const normalized = ' ' + clean(text) + ' '
  for (const raw of avoid) {
    const term = clean(raw).replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/s$/, '')
    if (!term) continue
    const key = term === 'dairy' ? 'milk' : term === 'nut' ? 'tree nut' : term
    const terms = [
      clean(raw),
      term,
      key,
      ...(groups[key] ?? []),
      ...(term === 'nut' ? ['peanut'] : []),
    ]
    for (const word of terms) {
      const hit = normalized.match(new RegExp(' (' + word + '(?:s|es)?) '))
      if (hit) {
        if (
          key === 'milk' &&
          word === 'butter' &&
          !/ butter /.test(normalized.replace(/ (peanut|almond|cocoa|cashew) butter /g, ' '))
        )
          continue
        return { word: hit[1], term: raw }
      }
    }
  }
}
export function labelConflict(label: Label, avoid: string[]) {
  for (const [source, text] of [
    ['Contains', label.contains],
    ['Ingredients', label.ingredients],
    ['May contain', label.may],
  ]) {
    const match = conflict(text, avoid)
    if (match) return { ...match, source, possible: source === 'May contain' }
  }
}
const possible: Record<string, string> = {
  hummus: 'sesame',
  pizza: 'wheat milk soy',
  soup: 'milk wheat',
  bread: 'soy milk egg sesame',
  chocolate: 'milk soy tree nuts',
  tortilla: 'wheat',
  pasta: 'egg',
  oats: 'gluten',
  oatmeal: 'gluten',
}
export function foodRisk(id: string, avoid: string[]) {
  const food = byId[id]
  if (!food) return
  const match = conflict([food.name, food.aliases].join(' '), avoid)
  if (match) return { ...match, possible: false }
  const maybe = conflict(possible[id] ?? '', avoid)
  if (maybe) return { ...maybe, possible: true }
}
export function labelIdea(label: Label, avoid: string[]) {
  const hit = labelConflict(label, avoid)
  if (hit)
    return (
      (hit.possible ? 'Possible match' : 'Label match') +
      ' for ' +
      hit.term +
      ' — “' +
      hit.word +
      '” in ' +
      hit.source +
      '. Check the package or ask the maker.'
    )
  if (!label.complete)
    return 'The ingredient list is incomplete. Check the full package before choosing.'
  const sodium = label.values.sodium
  if (sodium != null && sodium >= 460)
    return (
      'One serving has ' +
      Math.round(sodium / 23) +
      '% of the Daily Value for sodium.' +
      (conflict('rice', avoid)
        ? ' Compare serving sizes on the package.'
        : ' Try it with unsalted rice.')
    )
  return 'Compare the serving size with what you plan to eat.'
}
