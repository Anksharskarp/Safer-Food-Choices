import { NutritionPanel } from '../src/NutritionPanel'
import { useState, useRef } from 'react'
import { View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { getDraft, type Draft, put, home, useDiary } from '../src/store'
import { shiftDay, type Meal } from '../src/journal'
import { Page, T, Button, Field, LinkText, styles as u, IconButton } from '../src/ui'
import { itemRisk } from '../src/labels'
import { foodFor, portionAmount, showNum, type Measure } from '../src/catalog'
import { totals } from '../src/journal'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
export default function Portion() {
  const { draft } = useLocalSearchParams<{ draft: string }>()
  const current = getDraft(draft)
  return current ? (
    <PortionForm {...current} />
  ) : (
    <Page title="Meal diary">
      <T>Open a meal to choose your portion.</T>
    </Page>
  )
}
function PortionForm({ entry, action }: Draft) {
  const { avoid } = useDiary().prefs
  const risk = itemRisk(entry.item, avoid)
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
  const record = foodFor(entry.item.id)
  const [measure, setMeasure] = useState<Measure>()
  const [selecting, select] = useState(false)
  const grams = entry.item.unit === 'g'
  const value = portionAmount(amount, measure?.grams)
  function chooseUnit(unit?: Measure) {
    setMeasure(unit)
    setAmount(unit ? '1' : '')
    select(false)
  }
  function save(n: number | null) {
    if (sent.current) return
    sent.current = true
    put({ ...entry, meal, day, amount: n }, action)
    home('Today', day)
  }
  return (
    <Page
      title={plan ? 'Plan a meal' : 'Meal diary'}
      footer={<Button title={title} disabled={value == null} onPress={() => save(value)} />}
    >
      <T kind="title">{entry.item.name}</T>
      {risk && (
        <T tone="alert">
          {risk.possible ? 'Possible match' : 'Match'} for {risk.term} · “{risk.word}” in{' '}
          {'source' in risk ? String(risk.source) : 'the food record'}. Check the package or ask the
          cook.
        </T>
      )}
      {entry.item.label && !entry.item.label.complete && (
        <T tone="alert">The ingredient list is incomplete.</T>
      )}
      {record && record.name !== record.description && <T tone="muted">{record.description}</T>}
      {action === 'add' || action === 'edit' ? (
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
      ) : (
        <T>
          {entry.day} · {entry.meal}
        </T>
      )}
      {!!record?.portions.length && (
        <LinkText
          title={selecting ? 'Close measures' : measure ? 'Change measure' : 'Household measures'}
          onPress={() => select(!selecting)}
        />
      )}
      {selecting && (
        <View>
          <LinkText title="Grams" active={!measure} onPress={() => chooseUnit()} />
          {record?.portions.map((p, i) => (
            <LinkText
              key={i}
              title={p.name + ' · ' + p.grams + ' g'}
              active={measure === p}
              onPress={() => chooseUnit(p)}
            />
          ))}
        </View>
      )}
      <T kind="label">
        {measure ? 'Portions · ' + measure.name : grams ? 'Portion in grams' : 'Servings'}
      </T>
      {entry.item.label && <T>One serving · {entry.item.label.serving}</T>}
      <Field
        accessibilityLabel="Portion"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={(v) => setAmount(v.replace(',', '.'))}
        placeholder={measure ? 'Portions' : grams ? 'Grams' : 'Servings'}
      />
      {!!amount && value === null && (
        <T tone="alert">Enter a positive decimal below 100,000 {grams ? 'grams' : 'servings'}.</T>
      )}

      {value !== null && Object.keys(entry.item.values).length > 0 && (
        <NutritionPanel
          basis={showNum(value) + (grams ? ' g' : value === 1 ? ' serving' : ' servings')}
          values={totals([{ ...entry, planned: false, amount: value }]).values}
        />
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
      {value == null && <T tone="muted">No amount means partial totals.</T>}
    </Page>
  )
}
