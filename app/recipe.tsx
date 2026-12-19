import { scaleStep } from '../src/recipes'
import { useState } from 'react'
import { View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Plus, Minus, Bookmark, Check, ChevronRight, Circle } from 'lucide-react-native'
import { byId, byRecipe, asMeal, showNum } from '../src/catalog'
import {
  Page,
  T,
  Button,
  LinkText,
  IconButton,
  Section,
  styles as u,
  Tap,
  Amounts,
} from '../src/ui'
import { useDiary, flag, detail, portion, toggle } from '../src/store'
import { foodRisk } from '../src/labels'
import { color as c, space as s } from '../src/tokens'
export default function Recipe() {
  const {
    id,
    day,
    items: stored,
  } = useLocalSearchParams<{ id: string; day?: string; items?: string }>()
  const r = byRecipe[id]
  const [count, setCount] = useState(1)
  const [swaps, setSwaps] = useState<string[]>(() => {
    const ids = stored?.split(',')
    return (
      r?.items
        .filter((i, index) => i.alternative && ids?.[index] === i.alternative)
        .map((i) => i.id) ?? []
    )
  })
  const [nutrition, setNutrition] = useState(false)
  const { pantry, prefs, saved } = useDiary()
  if (!r)
    return (
      <Page title="Recipe">
        <T>Recipe unavailable.</T>
      </Page>
    )
  const items = r.items.map((i) =>
    i.alternative && swaps.includes(i.id) ? { ...i, id: i.alternative } : i,
  )
  const missing = items.filter((i) => !pantry.includes(i.id))
  const meal = asMeal(id, items)
  const conflicts = items.map((i) => foodRisk(i.id, prefs.avoid)).filter(Boolean)
  return (
    <Page
      title="Recipe"
      footer={<Button title="Plan a serving" onPress={() => portion(meal, true, 1, day)} />}
    >
      <T kind="title">{r.name}</T>
      <View style={u.between}>
        <T tone="muted">{r.minutes} min</T>
        <LinkText
          icon={Bookmark}
          active={saved.includes(id)}
          title={saved.includes(id) ? 'Saved' : 'Save'}
          onPress={() => flag('saved', id)}
        />
      </View>
      {!!conflicts.length && (
        <View style={u.callout}>
          {conflicts.map((hit, i) => (
            <T tone="alert" key={i}>
              {hit?.possible ? 'Typical ingredient may include' : 'Recipe lists'} “{hit?.word}” ·
              check for {hit?.term} on the package or ask the cook.
            </T>
          ))}
        </View>
      )}
      <View style={[u.between, u.rule]}>
        <T kind="section" style={u.fill}>
          {count} {count === 1 ? 'serving' : 'servings'}
        </T>
        <IconButton
          label="Fewer servings"
          disabled={count === 1}
          icon={Minus}
          onPress={() => setCount(Math.max(1, count - 1))}
        />
        <IconButton
          label="More servings"
          disabled={count === 24}
          icon={Plus}
          onPress={() => setCount(Math.min(24, count + 1))}
        />
      </View>
      <T kind="label" tone="leaf">
        {!missing.length
          ? 'Everything is on hand.'
          : missing.length === 1
            ? 'You’re missing one ingredient.'
            : 'You’re missing ' + missing.length + ' ingredients.'}
      </T>
      <T tone="muted">Check off what you have. Tap a name for more recipes.</T>
      <View>
        {items.map((i, index) => {
          const has = pantry.includes(i.id)
          const orig = r.items[index]
          const alt = orig.alternative
          const swapped = orig.id !== i.id
          return (
            <View key={orig.id} style={[u.rule, { paddingVertical: s.sm }]}>
              <View style={u.row}>
                <Tap
                  label={'On hand: ' + byId[i.id].name}
                  selected={has}
                  style={u.center}
                  onPress={() => flag('pantry', i.id)}
                >
                  {has ? <Check color={c.leaf} /> : <Circle color={c.muted} size={21} />}
                </Tap>
                <Tap onPress={() => detail(i.id)} style={[u.row, u.fill]}>
                  <View style={u.fill}>
                    <T kind="label">{byId[i.id].name}</T>
                    <T kind="small" tone="muted">
                      {has ? 'On hand' : 'Missing'} · {showNum(i.grams * count)} g
                    </T>
                  </View>
                  <ChevronRight color={c.muted} size={20} />
                </Tap>
              </View>
              {alt && (swapped || !foodRisk(alt, prefs.avoid)) && (
                <LinkText
                  title={
                    swapped
                      ? 'Undo swap for ' + byId[orig.id].name
                      : 'Swap for ' + byId[alt].name.toLowerCase()
                  }
                  onPress={() => setSwaps(toggle(swaps, orig.id))}
                />
              )}
            </View>
          )
        })}
      </View>
      <Section>Method</Section>
      {items.some((i) => /cooked|boiled|roasted|drained solids/i.test(byId[i.id].description)) && (
        <T tone="muted">
          Start with cooked or prepared{' '}
          {items
            .filter((i) => /cooked|boiled|roasted|drained solids/i.test(byId[i.id].description))
            .map((i) => byId[i.id].name.toLowerCase())
            .join(', ')}
          . Weigh after cooking.
        </T>
      )}
      {swaps.map((k) => (
        <T key={k} tone="leaf">
          Use {byId[r.items.find((i) => i.id === k)!.alternative!].name.toLowerCase()} in place of{' '}
          {byId[k].name.toLowerCase()} throughout.
        </T>
      ))}
      {r.steps.map((step, i) => (
        <View key={i} style={[u.row, { alignItems: 'flex-start' }]}>
          <T kind="label" tone="leaf">
            {i + 1}.
          </T>
          <T style={u.fill}>{scaleStep(step, count)}</T>
        </View>
      ))}
      <LinkText title="Nutrients per serving" onPress={() => setNutrition(!nutrition)} />
      {nutrition && (
        <>
          <Amounts values={meal.values} />
          <T>Estimated from USDA ingredient weights. Tap an ingredient for its source.</T>
        </>
      )}
      <LinkText title="Log a serving" onPress={() => portion(meal, false, 1, day)} />
    </Page>
  )
}
