import { useSyncExternalStore } from 'react'
import { openDatabaseSync } from 'expo-sqlite'
import { router } from 'expo-router'
import {
  recordFind,
  type Meal,
  dayKey,
  journal,
  type State,
  type Entry,
  type Observation,
} from './journal'
import type { Item } from './catalog'

const db = journal(openDatabaseSync('pip.sqlite'))
let state = db.read()
const subs = new Set<() => void>()
function subscribe(fn: () => void) {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}
export function useDiary() {
  return useSyncExternalStore(subscribe, () => state)
}
function sync(next: State) {
  state = next
  subs.forEach((f) => f())
}
export const upgradeCatalog = () => sync(db.upgradeCatalog())
export const update = (fn: (s: State) => void) => sync(db.update(fn))
export const put = (...args: Parameters<typeof db.put>) => sync(db.put(...args))
export const undo = (id: string) => sync(db.undo(id))
export function clear() {
  drafts.clear()
  sync(db.clear())
}
export const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((s) => s !== id) : [...list, id]
export function flag(key: 'saved' | 'pantry', id: string) {
  update((s) => {
    s[key] = toggle(s[key], id)
  })
}
export function remember(o: Observation) {
  update((s) => recordFind(s, o))
}
export function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
}
export function detail(id: string) {
  router.push({ pathname: '/food', params: { id } })
}
export function recipe(id: string, day = dayKey(), ingredients?: string[]) {
  router.push({ pathname: '/recipe', params: { id, day, items: ingredients?.join(',') ?? '' } })
}
export type Draft = { action: 'add' | 'edit' | 'replace' | 'eat'; entry: Entry }
export function portion(
  item: Item,
  plan = false,
  amount: number | null = null,
  day = dayKey(),
  meal: Meal = 'Lunch',
) {
  const entry: Entry = { id: uid(), item, day, planned: plan, meal, amount }
  edit({ entry, action: 'add' })
}
const drafts = new Map<string, Draft>()
export function getDraft(id: string) {
  return drafts.get(id)
}
export function edit(draft: Draft) {
  const key = uid()
  drafts.clear()
  drafts.set(key, draft)
  router.push({ pathname: '/portion', params: { draft: key } })
}
export function home(tab = 'Scan', day = dayKey()) {
  drafts.clear()
  router.dismissTo({ pathname: '/', params: { tab, day, nonce: uid() } })
}
