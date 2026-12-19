import prototypes from '../data/prototypes.json'

export function identify(vector: number[]) {
  if (vector.length !== 512 || vector.some((v) => !Number.isFinite(v))) return []
  const norm = Math.hypot(...vector)
  if (!norm) return []
  const scores = Object.entries(prototypes)
    .map(([id, p]) => ({
      id,
      score: p.reduce((s, x, i) => s + x * vector[i], 0) / norm,
    }))
    .sort((a, b) => b.score - a.score)
  const best = scores[0]
  const reject = scores.find((s) => s.id.startsWith('?'))!
  if (
    best.score < 0.265 ||
    best.score - reject.score < 0.009 ||
    best.score - scores[1].score < 0.003
  )
    return []
  return scores
    .filter((s) => !s.id.startsWith('?') && s.score >= Math.max(0.25, best.score - 0.035))
    .slice(0, 3)
    .map((s) => s.id)
}
