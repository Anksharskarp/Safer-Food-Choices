import { useEffect, useState } from 'react'
import { AppState, View, ScrollView, Image } from 'react-native'
import { router } from 'expo-router'
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Settings2,
  Shuffle,
  Check,
  Plus,
} from 'lucide-react-native'
import { T, Row, Tap, LinkText, Field, Section, IconButton, styles as u } from './ui'
import { color as c, space as s } from './tokens'
import { byId, search, asFood, asMeal, matches, showNum, type Item } from './catalog'
import { recipes } from './recipes'
import { dayKey, shiftDay, type Entry } from './journal'
import { rank } from './rank'

import { useDiary, update, undo, detail, recipe, edit, portion } from './store'

function Title({ title }: { title: string }) {
  return (
    <View style={u.between}>
      <T kind="hero" style={{ flexShrink: 1 }} accessibilityRole="header">
        {title}
      </T>
      <IconButton label="Settings" icon={Settings2} onPress={() => router.push('/settings')} />
    </View>
  )
}
export function Guide({ choose }: { choose?: (item: Item) => void }) {
  const state = useDiary()
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('Foods')
  const foods = search(query).filter((f) =>
    mode === 'On hand'
      ? state.pantry.includes(f.id)
      : mode === 'Saved'
        ? state.saved.includes(f.id)
        : mode === 'Foods',
  )
  const list = recipes.filter(
    (r) =>
      matches(query, r.name, ...r.items.flatMap((i) => [byId[i.id].name, byId[i.id].aliases])) &&
      (mode === 'Recipes' || (mode === 'Saved' && state.saved.includes(r.id))),
  )
  const finds = state.finds.filter(
    (f) =>
      matches(query, f.item.name) &&
      (mode === 'Finds' ||
        (f.item.label &&
          (mode === 'Saved'
            ? state.saved.includes(f.item.id)
            : mode === 'On hand' && state.pantry.includes(f.item.id)))),
  )
  const body = (
    <>
      {!choose && <Title title="Index" />}
      <Field
        placeholder="Search foods and recipes"
        accessibilityLabel="Search index"
        value={query}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: s.lg }}
      >
        {['Foods', 'Recipes', 'On hand', 'Saved', 'Finds'].map((m) => (
          <Tap
            key={m}
            selected={mode === m}
            style={{ borderBottomWidth: 3, borderColor: m === mode ? c.tomato : 'transparent' }}
            onPress={() => setMode(m)}
          >
            <T kind="label" tone={m === mode ? 'ink' : 'muted'}>
              {m}
            </T>
          </Tap>
        ))}
      </ScrollView>
      <View>
        {finds.map(({ item }) => (
          <Row
            key={item.id}
            title={item.name}
            detail={item.label ? 'Package label' : 'Confirmed find'}
            onPress={() => (choose ? choose(item) : detail(item.id))}
          />
        ))}
        {list.map((r) => (
          <Row
            key={r.id}
            title={r.name}
            detail={r.minutes + ' min · ' + r.items.length + ' ingredients'}
            onPress={() => (choose ? choose(asMeal(r.id, r.items)) : recipe(r.id))}
          />
        ))}
        {foods.map((f) => (
          <Row
            key={f.id}
            title={f.name}
            detail={state.pantry.includes(f.id) ? 'On hand' : undefined}
            onPress={() => (choose ? choose(asFood(f.id)) : detail(f.id))}
          />
        ))}
        {!foods.length && !list.length && !finds.length && (
          <View style={u.body}>
            <T tone="muted">
              {query
                ? 'No matches here. Try another name or section.'
                : mode === 'On hand'
                  ? 'Mark a food “On hand” to see it here.'
                  : mode === 'Saved'
                    ? 'Save a food or recipe to return to it here.'
                    : 'Your confirmed finds will appear here.'}
            </T>
          </View>
        )}
      </View>
    </>
  )
  return choose ? (
    body
  ) : (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={u.body}>
      {body}
    </ScrollView>
  )
}

function Line({ entry: e }: { entry: Entry }) {
  const [open, setOpen] = useState(false)
  return (
    <View style={[u.rule, { paddingVertical: s.sm }]}>
      <Tap onPress={() => setOpen(!open)}>
        <T tone="muted" kind="small">
          {e.meal} ·{' '}
          {e.amount == null
            ? 'No amount'
            : showNum(e.amount) +
              (e.item.unit === 'g' ? ' g' : e.amount === 1 ? ' serving' : ' servings')}
        </T>
        <View style={u.between}>
          <T kind="label" style={u.fill}>
            {e.item.name}
          </T>
          <ChevronRight
            color={c.muted}
            style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}
          />
        </View>
      </Tap>
      {e.planned && (
        <LinkText title="Log meal" icon={Check} onPress={() => edit({ entry: e, action: 'eat' })} />
      )}
      {open && (
        <View style={u.wrap}>
          <LinkText title="Edit portion" onPress={() => edit({ entry: e, action: 'edit' })} />
          {e.planned ? (
            <>
              <LinkText
                title="Replace"
                onPress={() => router.push({ pathname: '/choose', params: { id: e.id } })}
              />
              <LinkText
                title="Remove plan"
                onPress={() =>
                  update((s) => {
                    s.entries = s.entries.filter((x) => x.id !== e.id)
                  })
                }
              />
            </>
          ) : (
            <>
              <LinkText title="Repeat" onPress={() => portion(e.item, false, e.amount)} />
              <LinkText title="Undo log" onPress={() => undo(e.id)} />
            </>
          )}
        </View>
      )}
    </View>
  )
}
export function Today({ requested, nonce }: { requested?: string; nonce?: string }) {
  const state = useDiary()
  const [choice, set] = useState({ day: requested ?? dayKey(), nonce })
  const [today, setToday] = useState(dayKey())
  const day = choice.nonce === nonce ? choice.day : (requested ?? today)
  function setDay(day: string) {
    set({ day, nonce })
    setSwap(0)
  }
  const [swap, setSwap] = useState(0)

  useEffect(() => {
    const refresh = () => {
      const now = dayKey()
      if (now !== today && day === today) set({ day: now, nonce })
      setToday(now)
    }
    const timer = setInterval(refresh, 30000)
    const sub = AppState.addEventListener('change', refresh)
    return () => {
      clearInterval(timer)
      sub.remove()
    }
  }, [today, day, nonce])
  const entries = state.entries.filter((e) => e.day === day)
  const eaten = entries.filter((e) => !e.planned)
  const plans = entries.filter((e) => e.planned)
  const ideas = rank(state, day)
  const idea = ideas[swap % ideas.length]
  return (
    <ScrollView contentContainerStyle={u.body}>
      <Title title={day === today ? 'Today' : 'Diary'} />
      <View style={[u.between, u.rule]}>
        <IconButton
          label="Previous day"
          icon={ChevronLeft}
          onPress={() => {
            setDay(shiftDay(day, -1))
          }}
        />
        <Tap style={u.fill} label="Return to today" onPress={() => setDay(today)}>
          <T kind="label" style={{ textAlign: 'center' }}>
            {new Date(day + 'T12:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </T>
        </Tap>
        <IconButton
          label="Next day"
          icon={ChevronRight}
          onPress={() => {
            setDay(shiftDay(day, 1))
          }}
        />
      </View>
      <Section>What I ate</Section>
      {!eaten.length && <T tone="muted">No meals logged yet.</T>}
      {eaten.map((e) => (
        <Line key={e.id} entry={e} />
      ))}
      <View style={u.wrap}>
        <LinkText
          title="Add meal"
          icon={Plus}
          onPress={() => router.push({ pathname: '/choose', params: { day } })}
        />
        {!!eaten.length && (
          <LinkText
            title="Nutrients"
            icon={ArrowUpRight}
            onPress={() => router.push({ pathname: '/nutrition', params: { day } })}
          />
        )}
      </View>
      <Section>Planned</Section>
      {plans.length ? (
        plans.map((e) => <Line key={e.id} entry={e} />)
      ) : (
        <T tone="muted">Plan a serving from any recipe.</T>
      )}
      <View style={[u.rule, { marginVertical: s.sm }]} />
      <View style={u.between}>
        <T tone="leaf" kind="caption">
          NEXT MEAL
        </T>
        <Image source={require('../assets/mark.png')} style={{ width: 32, height: 32 }} />
      </View>
      {idea ? (
        <>
          <Tap onPress={() => recipe(idea.recipe.id)}>
            <View style={u.between}>
              <T style={u.fill} kind="section">
                {idea.recipe.name}
              </T>
              <ArrowUpRight color={c.leaf} />
            </View>
            <T tone="muted">{idea.reason}</T>
          </Tap>
          {ideas.length > 1 && (
            <LinkText title="Try another" icon={Shuffle} onPress={() => setSwap(swap + 1)} />
          )}
        </>
      ) : (
        <T>No recipes match your current preferences.</T>
      )}
    </ScrollView>
  )
}
