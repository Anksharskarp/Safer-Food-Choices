import { useMemo, useState } from 'react'
import { View } from 'react-native'
import {
  asFood,
  foodFor,
  matches,
  namedItem,
  references,
  search,
  type Food,
  type Item,
} from './catalog'
import { uid, useDiary } from './store'
import { photographs } from './photographs'
import { LinkText, Row, Section, T } from './ui'

const pageSize = 20
export function FoodResults({
  query,
  ids,
  select,
  compareWith,
}: {
  compareWith?: string
  query: string
  ids?: string[]
  select: (item: Item) => void
}) {
  const { pantry } = useDiary()
  const [limit, setLimit] = useState(pageSize)
  const list = useMemo(() => {
    if (ids)
      return ids.map(foodFor).filter((f): f is Food => !!f && matches(query, f.name, f.aliases))
    const result = search(query).filter((f) => f.id !== compareWith)
    if (!query.trim())
      result.sort((a, b) => Number(!!photographs[b.id]) - Number(!!photographs[a.id]))
    return result
  }, [ids, query, compareWith])
  const other = useMemo(
    () => (ids ? [] : references(query, limit + 2).filter((f) => f.id !== compareWith)),
    [query, ids, limit, compareWith],
  )
  function row(f: Food) {
    return (
      <Row
        key={f.id}
        title={f.name}
        photo={photographs[f.id]}
        detail={
          pantry.includes(f.id)
            ? 'On hand'
            : f.kind === 'reference'
              ? undefined
              : f.kind === 'meal'
                ? 'Prepared food'
                : 'Ingredient'
        }
        onPress={() => select(asFood(f.id))}
      />
    )
  }
  const name = query.trim()
  return (
    <View>
      {list.slice(0, limit).map(row)}
      {!!other.length && (
        <>
          <Section>More from USDA</Section>
          {other.slice(0, limit).map(row)}
        </>
      )}
      {Math.max(list.length, other.length) > limit && (
        <LinkText title="Show more results" onPress={() => setLimit(limit + pageSize)} />
      )}
      {!ids && !!name && (
        <>
          {!list.length && !other.length && <T tone="muted">No matching food.</T>}
          {!compareWith && (
            <LinkText
              title={'Use name only · “' + name + '”'}
              onPress={() => select(namedItem('custom-' + uid(), name))}
            />
          )}
        </>
      )}
    </View>
  )
}
