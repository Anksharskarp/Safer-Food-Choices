import { addMacros } from './nutrition'
import { nutrients, type Item, type Values } from './catalog'

export function dayKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function shiftDay(day: string, n: number) {
  const d = new Date(day + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return dayKey(d)
}
export type Meal = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
export type Entry = {
  id: string
  day: string
  meal: Meal
  item: Item
  amount: number | null
  planned: boolean
  wasPlan?: boolean
  previous?: number | null
}
export type Prefs = { avoid: string[]; more: string[] }
export type Observation = { item: Item; suggested: string[]; source: 'photo' | 'typed' | 'label' }
export type State = {
  catalogVersion?: number
  entries: Entry[]
  saved: string[]
  pantry: string[]
  prefs: Prefs
  finds: Observation[]
}
export const initial = (): State => ({
  entries: [],
  saved: [],
  pantry: [],
  prefs: { avoid: [], more: [] },
  finds: [],
})
export function totals(entries: Entry[]) {
  const values: Values = {}
  const partial = new Set<keyof Values>()
  for (const e of entries.filter((e) => !e.planned)) {
    for (const k of nutrients) {
      const n = e.item.values[k]
      if (e.amount === null || n == null) partial.add(k)
      else values[k] = (values[k] ?? 0) + (n * e.amount) / (e.item.unit === 'g' ? 100 : 1)
    }
  }
  return { values, partial }
}
export function recordFind(state: State, observation: Observation) {
  const { item } = observation
  if (item.label) {
    for (const entry of state.entries) {
      if (entry.item.id === item.id) entry.item = item
    }
  }
  state.finds = [observation, ...state.finds.filter((f) => f.item.id !== item.id)]
}
export interface DB {
  execSync(s: string): void
  runSync(s: string, ...params: (string | number)[]): unknown
  getFirstSync<T>(s: string): T | null
}
export function journal(db: DB) {
  db.execSync('PRAGMA secure_delete=ON')
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')!.user_version
  if (version === 0)
    db.execSync(
      "BEGIN; CREATE TABLE diary(id INTEGER PRIMARY KEY CHECK(id=1),body TEXT NOT NULL); INSERT INTO diary VALUES(1,'{}'); PRAGMA user_version=1; COMMIT;",
    )
  if (version > 1) throw Error('This diary needs a newer version of Pip.')
  function read(): State {
    return {
      ...initial(),
      ...JSON.parse(db.getFirstSync<{ body: string }>('SELECT body FROM diary WHERE id=1')!.body),
    }
  }
  function update(change: (s: State) => void) {
    db.execSync('BEGIN IMMEDIATE')
    try {
      const s = read()
      change(s)
      db.runSync('UPDATE diary SET body=? WHERE id=1', JSON.stringify(s))
      db.execSync('COMMIT')
      return s
    } catch (e) {
      db.execSync('ROLLBACK')
      throw e
    }
  }
  function put(entry: Entry, action: 'add' | 'edit' | 'eat' | 'replace') {
    return update((s) => {
      if (entry.amount !== null && (!Number.isFinite(entry.amount) || entry.amount <= 0))
        throw Error('Invalid amount')
      const i = s.entries.findIndex((e) => e.id === entry.id)
      const old = s.entries[i]
      if (action === 'add') {
        if (!old) s.entries.unshift(entry)
        return
      }
      if (!old || (action !== 'edit' && !old.planned)) return
      if (action === 'eat')
        s.entries[i] = {
          ...old,
          planned: false,
          amount: entry.amount,
          wasPlan: true,
          previous: old.amount,
        }
      else
        s.entries[i] =
          action === 'replace'
            ? { ...old, item: entry.item, amount: entry.amount }
            : { ...old, amount: entry.amount, day: entry.day, meal: entry.meal }
    })
  }
  function undo(id: string) {
    return update((s) => {
      const entry = s.entries.find((e) => e.id === id)
      if (!entry || entry.planned) return
      if (entry.wasPlan) {
        entry.planned = true
        entry.amount = entry.previous ?? null
        entry.wasPlan = false
      } else s.entries = s.entries.filter((e) => e.id !== id)
    })
  }
  function upgradeCatalog() {
    const state = read()
    if ((state.catalogVersion ?? 0) >= 3) return state
    return update((s) => {
      for (const { item } of s.entries) addMacros(item)
      for (const { item } of s.finds) addMacros(item)
      s.catalogVersion = 3
    })
  }
  function clear() {
    const state = update((s) => Object.assign(s, initial()))
    db.execSync('VACUUM; PRAGMA wal_checkpoint(TRUNCATE);')
    return state
  }
  return { read, put, undo, update, clear, upgradeCatalog }
}
