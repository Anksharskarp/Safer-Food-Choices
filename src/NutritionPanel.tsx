import { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { Check, ChevronDown, ChevronUp, Minus } from 'lucide-react-native'
import { showNum, type Values } from './catalog'
import { nutritionScore } from './nutrition'
import { color, space } from './tokens'
import { Amounts, T, Tap, styles as u } from './ui'

const macros = { kcal: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat' } as const

export function MacroStrip({ values, partial }: { values: Values; partial?: Set<keyof Values> }) {
  const { width, fontScale } = useWindowDimensions()
  const narrow = width / fontScale < 350
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space.sm }}>
      {(Object.keys(macros) as (keyof typeof macros)[]).map((k) => {
        const n = values[k]
        const amount =
          n == null ? '—' : showNum(n) + (k === 'kcal' ? '' : ' g') + (partial?.has(k) ? '*' : '')
        return (
          <View
            key={k}
            accessible
            accessibilityLabel={
              macros[k] +
              ', ' +
              (n == null ? 'Unknown' : amount) +
              (partial?.has(k) ? ', partial' : '')
            }
            style={{ width: narrow ? '50%' : '25%' }}
          >
            <T tone="muted" kind="small">
              {macros[k]}
            </T>
            <T kind="label">{amount}</T>
          </View>
        )
      })}
    </View>
  )
}

export function NutritionPanel({ values, basis }: { values: Values; basis: string }) {
  const [open, setOpen] = useState(false)
  const { rows, missing, score } = nutritionScore(values)
  const Chevron = open ? ChevronUp : ChevronDown
  return (
    <View style={{ gap: space.sm }}>
      <Tap
        label={
          basis +
          ', ' +
          (score == null ? 'Score unavailable' : 'Pip score ' + score + ' of 3') +
          ', ' +
          (open ? 'Hide nutrition details' : 'Show nutrition details')
        }
        onPress={() => setOpen(!open)}
        style={[u.between, u.rule, { paddingVertical: space.sm }]}
      >
        <View style={u.fill}>
          <T kind="label">Nutrition · {basis}</T>
          <T tone="leaf">
            {score == null ? 'Score unavailable' : 'Pip score · ' + score + '/3 checks'}
          </T>
        </View>
        <Chevron color={color.leaf} />
      </Tap>
      <MacroStrip values={values} />
      {open && (
        <>
          <T tone="muted">One point per check. Other nutrients and allergies aren’t scored.</T>
          {missing.length > 0 && <T>Missing {missing.join(', ')}. All three values are needed.</T>}
          {rows.map(({ key, name, met, unit, minimum, threshold, percent }) => {
            const Icon = met ? Check : Minus
            return (
              <View key={key} accessible style={[u.row, u.rule, { paddingVertical: space.sm }]}>
                <Icon size={20} color={met ? color.leaf : color.muted} />
                <View style={u.fill}>
                  <T kind="label">
                    {name} · {met == null ? 'Unknown' : met ? '1 point' : '0 points'}
                  </T>
                  <T>
                    {percent == null
                      ? '—'
                      : showNum(values[key]!) + ' ' + unit + ' (' + showNum(percent) + '% DV)'}
                  </T>
                  <T tone="muted">
                    {minimum ? 'At least ' : 'At most '}
                    {threshold} {unit}
                  </T>
                </View>
              </View>
            )
          })}
          <T tone="muted">
            Pip uses FDA Daily Values (DV) for ages 4+. Fiber ≥20%, sodium and saturated fat ≤5%
            each. Compare similar portions.
          </T>
          <Amounts values={values} keys={['sugars']} />
        </>
      )}
    </View>
  )
}
