import { useState } from 'react'
import { Alert, View } from 'react-native'
import { Page, T, Field, LinkText, Row, Section, styles as u } from '../src/ui'
import { clear, toggle, update, useDiary, home } from '../src/store'
import { cleanup } from '../src/photos'
export default function Settings() {
  const { prefs } = useDiary()
  const [editing, set] = useState('')
  const [words, type] = useState(prefs.avoid.join(', '))
  return (
    <Page title="Settings">
      <T kind="title">Preferences</T>
      <Row
        title="Foods to avoid"
        detail={prefs.avoid.join(', ') || 'Add ingredients or allergens'}
        onPress={() => set('avoid')}
      />
      {editing === 'avoid' && (
        <>
          <T>
            Separate with commas. Matches can miss ingredients. Check the package or ask the cook.
          </T>
          <Field
            accessibilityLabel="Foods to avoid"
            value={words}
            onChangeText={type}
            placeholder="Milk, peanuts, sesame"
            multiline
          />
          <View style={u.wrap}>
            <LinkText
              title="Save"
              onPress={() => {
                update((s) => {
                  s.prefs.avoid = words
                    .split(',')
                    .map((v) => v.trim())
                    .filter(Boolean)
                })
                set('')
              }}
            />
            <LinkText
              title="Cancel"
              onPress={() => {
                type(prefs.avoid.join(', '))
                set('')
              }}
            />
          </View>
        </>
      )}
      <Row
        title="Recipe priorities"
        detail={prefs.more.join(', ') || 'No preference'}
        onPress={() => set('more')}
      />
      {editing === 'more' && (
        <View style={u.wrap}>
          {['Fiber', 'Protein', 'Variety'].map((m) => (
            <LinkText
              key={m}
              active={prefs.more.includes(m)}
              title={m}
              onPress={() =>
                update((s) => {
                  s.prefs.more = toggle(s.prefs.more, m)
                })
              }
            />
          ))}
          <LinkText title="Done" onPress={() => set('')} />
        </View>
      )}
      <Row
        title="Nutrition & sources"
        onPress={() => set(editing === 'sources' ? '' : 'sources')}
      />
      {editing === 'sources' && (
        <>
          <T>
            Food values come from USDA FoodData Central (SR Legacy). Recipes use ingredient weights.
            Labels use the serving you confirmed.
          </T>
          <T>
            Pip scores three checks for the amount shown. One point each for fiber at 20% Daily
            Value or more, sodium at 5% or less and saturated fat at 5% or less.
          </T>
          <T>
            FDA Daily Values are general references. This score leaves out sugars, other nutrients
            and individual needs. Check ingredients separately.
          </T>
        </>
      )}
      <Section>On this device</Section>
      <T>Photos are temporary. Pip keeps your diary and preferences on this device.</T>
      <LinkText
        title="Delete local data"
        onPress={() =>
          Alert.alert(
            'Delete all personal data?',
            'Your diary, saved finds and preferences will be erased. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                  clear()
                  cleanup()
                  home()
                },
              },
            ],
          )
        }
      />
    </Page>
  )
}
