import { asMeal, byId } from './catalog'
import type { State } from './journal'
import { foodRisk } from './labels'
import { recipes } from './recipes'
export function rank(state: State, day: string, anchor?: string) {
  const { prefs, pantry } = state
  const ate = state.entries.filter((e) => !e.planned && e.day === day)
  const used = new Set(ate.flatMap((e) => e.item.ingredients))
  const available = new Set([...pantry, ...(anchor ? [anchor] : [])])
  return recipes
    .filter(
      (r) =>
        (!anchor || r.items.some((i) => i.id === anchor)) &&
        !r.items.some((i) => foodRisk(i.id, prefs.avoid)),
    )
    .map((r) => {
      const ids = r.items.map((i) => i.id)
      const have = ids.filter((id) => available.has(id))
      const missing = ids.length - have.length
      const repeated = ids.filter((id) => used.has(id)).length
      const fiber = prefs.more.includes('Fiber') ? (asMeal(r.id, r.items).values.fiber ?? 0) : 0
      const lead = anchor === ids[0] ? 4 : 0
      // A taste of a dish is a weaker reason to skip it than a whole serving.
      const portions = ate
        .filter((e) => e.item.id === r.id)
        .reduce((sum, e) => sum + (e.amount ?? 1), 0)
      const score =
        lead +
        have.length * 3 -
        missing +
        Math.min(fiber, 15) * 0.6 -
        repeated * (prefs.more.includes('Variety') ? 5 : 2) -
        Math.min(2, portions) * 1.8
      const reason = have.length
        ? 'Uses ' +
          have
            .slice(0, 2)
            .map((id) => byId[id].name.toLowerCase())
            .join(' and ') +
          '.'
        : fiber
          ? 'Includes ' + Math.round(fiber) + ' g of fiber per serving.'
          : ate.length && !repeated
            ? 'Something different from your earlier meals.'
            : 'Ready in ' + r.minutes + ' minutes.'
      return { recipe: r, score, reason }
    })
    .sort((a, b) => b.score - a.score)
}
