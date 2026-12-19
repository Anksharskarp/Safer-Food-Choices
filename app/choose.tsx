import { useLocalSearchParams } from 'expo-router'
import { Guide } from '../src/Browse'
import { Page } from '../src/ui'
import { edit, portion, useDiary } from '../src/store'
export default function Choose() {
  const { id, day } = useLocalSearchParams<{ id?: string; day?: string }>()
  const old = useDiary().entries.find((e) => e.id === id)
  return (
    <Page title={old ? 'Replace plan' : 'Add a meal'}>
      <Guide
        choose={(item) =>
          old
            ? edit({ entry: { ...old, item, amount: null }, action: 'replace' })
            : portion(item, false, null, day)
        }
      />
    </Page>
  )
}
