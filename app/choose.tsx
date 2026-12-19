import { useLocalSearchParams } from 'expo-router'
import { Guide } from '../src/Browse'
import { Page } from '../src/ui'
import { edit, portion, useDiary } from '../src/store'
export default function Choose() {
  const { id, day, plan } = useLocalSearchParams<{ id?: string; day?: string; plan?: string }>()
  const old = useDiary().entries.find((e) => e.id === id)
  return (
    <Page title={old ? 'Replace plan' : plan ? 'Plan a meal' : 'Add a meal'}>
      <Guide
        choose={(item) =>
          old
            ? edit({ entry: { ...old, item, amount: null }, action: 'replace' })
            : portion(item, !!plan, null, day)
        }
      />
    </Page>
  )
}
