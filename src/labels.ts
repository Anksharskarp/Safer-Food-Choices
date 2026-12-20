import { type Label, type Item, type Values, foodFor, clean } from './catalog'

const patterns: Record<keyof Values, RegExp> = {
  kcal: /\bcalories\s*:?\s*(\d+(?:\.\d+)?)(?![\d.])(?=\s|$)/i,
  carbs: /\btotal\s+carb(?:ohydrates?|s)?\.?\s*:?\s*(\d+(?:\.\d+)?)\s*g\b/i,
  fat: /\btotal\s+fat\s*:?\s*(\d+(?:\.\d+)?)\s*g\b/i,
  saturated: /\bsat(?:urated|\.)?\s+fat\s*:?\s*(\d+(?:\.\d+)?)\s*g\b/i,
  sugars: /\btotal\s+sugars?\s*:?\s*(\d+(?:\.\d+)?)\s*g\b/i,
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
    /\b(may\s+contain(?:s)?|contains?(?!\s+(?:less|under|\d))|ingredients?|nutrition facts)\b\s*:?\s*/i,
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
    const field = key.startsWith('may') ? 'may' : key.startsWith('ing') ? 'ingredients' : 'contains'
    result[field] = [result[field], sections[i + 1].trim()].filter(Boolean).join(' ')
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
    'ricotta',
    'caseinate',
    'buttermilk',
    'ghee',
  ],
  soy: ['soybean', 'tofu', 'edamame', 'soya', 'miso', 'tempeh', 'tamari'],
  peanut: ['groundnut'],
  wheat: ['bread', 'spaghetti', 'couscous', 'bulgur', 'pita', 'naan', 'bagel'],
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
  fish: ['salmon', 'tuna', 'cod', 'anchovy', 'trout', 'sardine', 'lox'],
  shellfish: ['shrimp', 'prawn', 'crab', 'lobster', 'crustacean'],
  sesame: ['tahini', 'benne'],
  egg: ['albumen'],
  gluten: [
    'barley',
    'bulgur',
    'pita',
    'naan',
    'bagel',
    'wheat',
    'bread',
    'spaghetti',
    'couscous',
    'rye',
  ],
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
  hummus: 'sesame chickpeas garlic',
  rye: 'wheat soy milk sesame egg',
  bagel: 'wheat egg milk soy sesame',
  pita: 'sesame milk',
  naan: 'wheat milk egg',
  soba: 'wheat',
  kimchi: 'shellfish fish shrimp',
  mayo: 'egg soy',
  miso: 'barley',
  tamari: 'wheat',
  'baked-beans': 'pork mustard',
  scrambled: 'milk butter',
  burger: 'wheat sesame dairy soy',
  cheeseburger: 'wheat sesame milk soy',
  pancake: 'milk wheat egg',
  waffle: 'wheat egg milk',
  omelet: 'milk',
  croissant: 'wheat egg milk',
  muffin: 'wheat egg milk soy',
  cake: 'wheat egg milk soy',
  donut: 'wheat milk egg soy',
  pie: 'wheat egg milk',
  brownie: 'wheat milk egg soy tree nuts',
  cookie: 'wheat milk egg soy tree nuts',
  cheesecake: 'milk egg wheat',
  pretzel: 'wheat sesame',
  burrito: 'wheat milk',
  lasagna: 'wheat egg milk',
  mashed: 'milk butter',
  wing: 'wheat egg',
  'ice-cream': 'milk egg',
  taco: 'milk wheat',
  empanada: 'wheat egg',
  pupusa: 'milk',
  'egg-roll': 'wheat egg soy sesame',
  'fried-rice': 'soy wheat egg sesame',
  'general-tso': 'wheat egg soy sesame',
  'kung-pao': 'peanut soy wheat sesame',
  'lo-mein': 'wheat soy egg sesame',
  'orange-chicken': 'soy wheat egg',
  'chicken-parm': 'wheat milk egg',
  'rice-pudding': 'milk egg',
  'chow-mein': 'wheat soy sesame',
  coleslaw: 'egg soy',
  'onion-rings': 'wheat milk egg',
  meatballs: 'wheat milk egg',
  quesadilla: 'wheat milk',
  ravioli: 'wheat milk egg',
  mac: 'wheat milk',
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
  const food = foodFor(id)
  if (!food) return
  const match = conflict([food.name, food.aliases].join(' '), avoid)
  if (match) return { ...match, possible: false }
  const maybe = conflict(possible[id] ?? '', avoid)
  if (maybe) return { ...maybe, possible: true }
}
export function itemRisk(item: Item, avoid: string[]) {
  if (item.label) return labelConflict(item.label, avoid)
  if (!item.ingredients.length) {
    const hit = conflict(item.name, avoid)
    return hit && { ...hit, source: 'the name you entered', possible: false }
  }
  return item.ingredients.map((id) => foodRisk(id, avoid)).find(Boolean)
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
  if (!label.complete) return 'Ingredients incomplete. Check the package.'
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
  return 'Per serving · ' + label.serving
}
