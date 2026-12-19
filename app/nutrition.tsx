import { useLocalSearchParams } from 'expo-router'
import { Page, Amounts, T } from '../src/ui'
import { useDiary } from '../src/store'
import { totals } from '../src/journal'
export default function Nutrition() {
  const { day } = useLocalSearchParams()
  const total = totals(useDiary().entries.filter((e) => e.day === day))
  return (
    <Page title="Logged portions">
      <T kind="title">{day}</T>
      <Amounts {...total} />
      <T>
        {total.partial.size
          ? 'Partial totals. Some amounts or nutrient values are missing.'
          : 'Only the meals you logged are included.'}
      </T>
      <T tone="muted">Estimates use USDA food records and the label values you confirmed.</T>
    </Page>
  )
}
