import { useLocalSearchParams } from 'expo-router'
import { Page, Amounts, T, LinkText, styles as u } from '../src/ui'
import { useDiary } from '../src/store'
import { totals, type Meal } from '../src/journal'
import { useState } from 'react'
import { View } from 'react-native'
export default function Nutrition() {
  const { day } = useLocalSearchParams<{ day: string }>()
  const [meal, choose] = useState<Meal | 'All'>('All')
  const entries = useDiary().entries.filter((e) => e.day === day && !e.planned)
  const options = ['All', ...new Set(entries.map((e) => e.meal))] as const
  const selected = entries.filter((e) => meal === 'All' || e.meal === meal)
  const total = totals(selected)
  return (
    <Page title="Logged portions">
      <T kind="title">
        {new Date(day + 'T12:00:00').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </T>
      <View style={u.wrap}>
        {options.map((m) => (
          <LinkText key={m} title={m} active={m === meal} onPress={() => choose(m)} />
        ))}
      </View>
      <T tone="muted">{selected.map((e) => e.item.name).join(' · ') || 'No logged portions.'}</T>
      {total.partial.size > 0 && <T tone="alert">Partial totals · missing portions or values.</T>}
      <Amounts {...total} />
      <T tone="muted">USDA estimates and reviewed labels. Plans excluded.</T>
    </Page>
  )
}
