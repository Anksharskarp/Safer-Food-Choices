import { NutritionPanel } from '../src/NutritionPanel'
import { useState } from 'react'
import { View, Image, useWindowDimensions } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { Bookmark, CheckCircle2, ChevronDown, Plus } from 'lucide-react-native'
import { Page, T, Button, LinkText, Row, styles as u } from '../src/ui'
import { byId, asFood, foodFor } from '../src/catalog'
import { flag, portion, recipe, useDiary, home } from '../src/store'
import { dayKey } from '../src/journal'
import { itemRisk, labelIdea } from '../src/labels'
import { rank } from '../src/rank'
import { sessionShot } from '../src/photos'
import { photographs } from '../src/photographs'
import { size } from '../src/tokens'

export default function Food() {
  const { id, photo, confirmed } = useLocalSearchParams<{
    id: string
    photo?: string
    confirmed?: string
  }>()
  const { height, fontScale } = useWindowDimensions()
  const heroHeight = Math.min(size.hero, height * (fontScale > 1.25 ? 0.27 : 0.32))
  const state = useDiary()
  const [source, setSource] = useState(false)
  const [expanded, expand] = useState(false)
  const find = state.finds.find((f) => f.item.id === id)
  const food = foodFor(id)
  const item = food ? asFood(id) : find?.item
  if (!item)
    return (
      <Page title="Food">
        <T>Find unavailable.</T>
      </Page>
    )
  const meal = food?.kind !== 'ingredient'
  const saved = state.saved.includes(id)
  const have = state.pantry.includes(id)
  const risk = itemRisk(item, state.prefs.avoid)
  const ideas = food ? rank(state, dayKey(), id) : []
  const advice = item.label
    ? labelIdea(item.label, state.prefs.avoid)
    : risk
      ? (risk.possible
          ? 'A typical version may include '
          : food
            ? 'The food record matches '
            : 'The name matches ') +
        '“' +
        risk.word +
        '” on your avoid list. Check the package or ask the cook.'
      : meal
        ? !food
          ? 'Name only · no nutrition data.'
          : food.kind === 'reference'
            ? 'USDA estimate · check preparation.'
            : 'Typical recipe · actual values vary.'
        : ((ideas[0] &&
            (ideas[0].recipe.items[0].id === id && ideas[0].recipe.items[0].alternative !== id
              ? ideas[0].recipe.idea
              : 'Try it in ' + ideas[0].recipe.name.toLowerCase() + '.')) ??
          'No matching recipes with your current preferences.')
  const label = item.label
  const hero = sessionShot(photo) ? { uri: photo } : food ? photographs[id] : undefined
  return (
    <Page
      key={expanded ? 'list' : 'summary'}
      onBack={expanded ? () => expand(false) : undefined}
      title={expanded ? 'Recipes' : confirmed ? 'Confirmed' : 'Field guide'}
      top={
        !expanded && hero ? (
          <Image source={hero} style={{ width: '100%', height: heroHeight }} />
        ) : undefined
      }
      footer={
        expanded ? (
          <Button title="Back to food" onPress={() => expand(false)} />
        ) : meal ? (
          <Button title="Log meal" onPress={() => portion(item)} />
        ) : ideas.length > 0 ? (
          <Button title="Find recipes" onPress={() => expand(true)} />
        ) : undefined
      }
    >
      <T kind="hero">{item.name}</T>
      <T kind="section" tone={risk ? 'alert' : 'ink'}>
        {advice}
      </T>
      {label && !label.complete && !advice.includes('incomplete') && (
        <T tone="alert">Incomplete ingredients. Check the package.</T>
      )}
      {expanded && (
        <View>
          {ideas.map(({ recipe: r, reason }) => (
            <Row
              title={r.name}
              key={r.id}
              detail={r.minutes + ' min · ' + reason}
              onPress={() =>
                recipe(
                  r.id,
                  dayKey(),
                  r.items.map((i) => i.id),
                )
              }
            />
          ))}
        </View>
      )}
      {!expanded && (
        <>
          {(food || label) && (
            <NutritionPanel values={item.values} basis={food ? '100 g' : '1 serving'} />
          )}
          {label && !advice.startsWith('Per serving') && (
            <T tone="muted">Serving · {label.serving}</T>
          )}
          <View style={u.wrap}>
            <LinkText
              icon={Bookmark}
              title={saved ? 'Saved' : 'Save'}
              active={saved}
              onPress={() => flag('saved', id)}
            />
            <LinkText
              icon={CheckCircle2}
              title="On hand"
              active={have}
              onPress={() => flag('pantry', id)}
            />
          </View>
          <View style={u.wrap}>
            {!meal && <LinkText title="Log portion" onPress={() => portion(item)} />}
            <LinkText title="Plan" onPress={() => portion(item, true)} />
          </View>
          {meal && ideas.length > 0 && (
            <LinkText title="Find recipes" onPress={() => expand(true)} />
          )}
          {!meal && !ideas.length && (
            <LinkText title="Review food preferences" onPress={() => router.push('/settings')} />
          )}
          {food && (
            <LinkText
              title="Compare foods"
              onPress={() => router.push({ pathname: '/compare', params: { id } })}
            />
          )}
          {!food && (
            <LinkText
              title={label ? 'Edit label' : 'Add package label'}
              onPress={() => router.push({ pathname: '/label', params: { id } })}
            />
          )}
          {confirmed && (
            <View style={u.wrap}>
              <LinkText icon={Plus} title="Scan another" onPress={() => home()} />
              {!label && (
                <LinkText
                  title="Add item"
                  onPress={() =>
                    router.push({ pathname: '/review', params: { shot: photo ?? '' } })
                  }
                />
              )}
            </View>
          )}
          <LinkText
            title="Source"
            icon={ChevronDown}
            active={source}
            onPress={() => setSource(!source)}
          />
          {source && (
            <>
              {find && (
                <T>
                  {find.source === 'photo'
                    ? 'Photo suggested ' +
                      (find.suggested.map((k) => byId[k].name).join(', ') || 'no clear match') +
                      '. '
                    : find.source === 'typed'
                      ? 'Entered by name. '
                      : 'Reviewed from a package. '}
                  You confirmed {item.name}.
                </T>
              )}
              {food ? (
                <>
                  <T>
                    USDA FoodData Central · {food.fdc} · {food.date}
                  </T>
                  <T>{food.description}</T>
                  <T>Typical values per 100 g. A photo cannot verify ingredients or preparation.</T>
                </>
              ) : (
                label && (
                  <>
                    <T>Ingredients · {label.ingredients || 'Unknown'}</T>
                    <T>Contains · {label.contains || 'Not recorded'}</T>
                    <T>May contain · {label.may || 'Not recorded'}</T>
                    <T>Per serving · {label.serving}</T>
                  </>
                )
              )}
            </>
          )}
          {confirmed && <LinkText title="Done" onPress={() => home()} />}
        </>
      )}
    </Page>
  )
}
