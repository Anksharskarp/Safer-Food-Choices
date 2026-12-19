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
      <T kind="title">Make Pip yours</T>
      <T>Both choices are optional and stay on this device.</T>
      <Row
        title="Foods to avoid"
        detail={prefs.avoid.join(', ') || 'Add ingredients or allergens'}
        onPress={() => set('avoid')}
      />
      {editing === 'avoid' && (
        <>
          <T>
            Separate names with commas. Pip checks common names and some related terms. Always check
            the package or ask the cook.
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
              title="Save choices"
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
              title="Skip"
              onPress={() => {
                type(prefs.avoid.join(', '))
                set('')
              }}
            />
          </View>
        </>
      )}
      <Row
        title="What I want more of"
        detail={prefs.more.join(', ') || 'Choose a focus for recipes'}
        onPress={() => set('more')}
      />
      {editing === 'more' && (
        <View style={u.wrap}>
          {['Fiber', 'Variety'].map((m) => (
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
      <Section>On this device</Section>
      <T>
        Photos are temporary. Your confirmed finds, reviewed label data, pantry and diary stay here.
        Pip never uploads them.
      </T>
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
