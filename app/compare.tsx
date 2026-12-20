import { useState } from 'react'
import { View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { foodFor, nutrients, showNum, type Food } from '../src/catalog'
import { FoodResults } from '../src/FoodResults'
import { foodRisk } from '../src/labels'
import { nutritionScore } from '../src/nutrition'
import { useDiary, detail } from '../src/store'
import { Field, LinkText, Page, T, styles as u, labels } from '../src/ui'

function read(food: Food, key: (typeof nutrients)[number]) {
  const value = food.values[key]
  return value == null ? '—' : showNum(value)
}

export default function Compare() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const first = foodFor(id)
  const [second, setSecond] = useState<Food>()
  const [query, search] = useState('')
  const { prefs } = useDiary()
  if (!first)
    return (
      <Page title="Compare foods">
        <T>Choose a food from Index.</T>
      </Page>
    )
  return (
    <Page key={second?.id ?? 'choose'} title="Compare per 100 g">
      {second ? (
        <>
          <View style={[u.row, { alignItems: 'flex-start' }]}>
            {[first, second].map((f) => {
              const risk = foodRisk(f.id, prefs.avoid)
              const { score } = nutritionScore(f.values)
              return (
                <View key={f.id} style={u.fill}>
                  <T kind="section">{f.name}</T>
                  {risk && (
                    <T tone="alert">
                      {risk.possible ? 'Possible match' : 'Match'} · {risk.word}. Check the package.
                    </T>
                  )}
                  <T tone="leaf">{score == null ? 'No score' : 'Pip score ' + score + '/3'}</T>
                </View>
              )
            })}
          </View>
          {nutrients.map((k) => (
            <View
              key={k}
              style={[u.between, u.rule, u.item]}
              accessible
              accessibilityLabel={
                labels[k] +
                ', ' +
                first.name +
                ' ' +
                (first.values[k] ?? 'unknown') +
                ', ' +
                second.name +
                ' ' +
                (second.values[k] ?? 'unknown')
              }
            >
              <T kind="label" style={u.fill}>
                {read(first, k)}
              </T>
              <T tone="muted" style={{ flex: 2, textAlign: 'center' }}>
                {labels[k]}
              </T>
              <T kind="label" style={[u.fill, { textAlign: 'right' }]}>
                {read(second, k)}
              </T>
            </View>
          ))}
          <T tone="muted">
            USDA estimates. A dash means unknown. Scores count fiber, sodium and saturated fat
            checks.
          </T>
          <LinkText title={'View ' + second.name} onPress={() => detail(second.id)} />
          <LinkText
            title="Compare another"
            onPress={() => {
              search('')
              setSecond(undefined)
            }}
          />
        </>
      ) : (
        <>
          <T kind="title">{first.name}</T>
          <Field
            accessibilityLabel="Second food"
            placeholder="Find another food"
            autoCorrect={false}
            autoCapitalize="none"
            spellCheck={false}
            onChangeText={search}
            maxLength={150}
            clearButtonMode="while-editing"
          />
          <FoodResults
            key={query}
            query={query}
            compareWith={first.id}
            select={(item) => setSecond(foodFor(item.id))}
          />
        </>
      )}
    </Page>
  )
}
