import { useState, useRef } from 'react'
import { View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { type Draft, put, home } from '../src/store'
import { shiftDay, type Meal } from '../src/journal'
import { Page, T, Button, Field, LinkText, styles as u, IconButton, Amounts } from '../src/ui'
import { totals } from '../src/journal'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
export default function Portion() {
  const { draft } = useLocalSearchParams<{ draft: string }>()
  const { entry, action } = JSON.parse(draft) as Draft
  const [meal, setMeal] = useState(entry.meal)
  const [day, setDay] = useState(entry.day)
  const [amount, setAmount] = useState(entry.amount?.toString() ?? '')
  const sent = useRef(false)
  const plan = entry.planned && action !== 'eat'
  const title =
    action === 'edit'
      ? 'Save portion'
      : action === 'replace'
        ? 'Replace plan'
        : plan
          ? 'Add to ' + meal.toLowerCase()
          : 'Log meal'
  const valid = /^\d*\.?\d+$/.test(amount) && Number(amount) > 0 && Number(amount) < 100000
  function save(n: number | null) {
    if (sent.current) return
    sent.current = true
    put({ ...entry, meal, day, amount: n }, action)
    home('Today', day)
  }
  return (
    <Page
      title={plan ? 'Plan a meal' : 'Meal diary'}
      footer={<Button title={title} disabled={!valid} onPress={() => save(Number(amount))} />}
    >
      <T kind="title">{entry.item.name}</T>
      {action === 'add' && (
        <>
          <View style={u.between}>
            <IconButton
              icon={ChevronLeft}
              label="Previous day"
              onPress={() => setDay(shiftDay(day, -1))}
            />
            <T kind="label">{day}</T>
            <IconButton
              icon={ChevronRight}
              label="Next day"
              onPress={() => setDay(shiftDay(day, 1))}
            />
          </View>
          <View style={u.wrap}>
            {(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as Meal[]).map((m) => (
              <LinkText key={m} title={m} active={meal === m} onPress={() => setMeal(m)} />
            ))}
          </View>
        </>
      )}
      <T kind="label">{entry.item.unit === 'g' ? 'Portion in grams' : 'Number of servings'}</T>
      {entry.item.label && <T>One serving · {entry.item.label.serving}</T>}
      <Field
        accessibilityLabel="Portion"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={(v) => setAmount(v.replace(',', '.'))}
        placeholder={entry.item.unit === 'g' ? 'Grams' : 'Servings'}
      />
      {valid && !plan && (
        <Amounts values={totals([{ ...entry, planned: false, amount: Number(amount) }]).values} />
      )}
      <LinkText
        title={
          plan
            ? 'Plan without an amount'
            : action === 'edit'
              ? 'Clear amount'
              : 'Log without an amount'
        }
        onPress={() => save(null)}
      />
      <T tone="muted">Without an amount, nutrient totals will be partial.</T>
    </Page>
  )
}
