import { useState, useEffect } from 'react'
import { View, Alert, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { Camera, Images } from 'lucide-react-native'
import * as Picker from 'expo-image-picker'
import { CropPhoto } from '../src/Review'
import { Page, T, Field, LinkText, Button, Section, labels, styles as u } from '../src/ui'
import { sessionShot, type Shot, readText, prepare, choosePhoto } from '../src/photos'
import { nutrients, type Label, type Values } from '../src/catalog'
import { uid, remember, useDiary } from '../src/store'
import { parseLabel, labelConflict } from '../src/labels'

type Panel = 'Ingredients' | 'Nutrition Facts'
export default function LabelReview() {
  const params = useLocalSearchParams<{ shot?: string; id?: string }>()
  const state = useDiary()
  const saved = state.finds.find((f) => f.item.id === params.id)?.item
  const [shot, setShot] = useState<Shot | undefined>(() => sessionShot(params.shot))
  const [photos, setPhotos] = useState<Partial<Record<Panel, Shot>>>({})
  const [panel, setPanel] = useState<Panel>('Ingredients')
  const [busy, setBusy] = useState(!!shot)
  const [name, setName] = useState(saved?.name ?? '')
  const [label, setLabel] = useState<Label>(() => saved?.label ?? parseLabel(''))
  const [amounts, setAmounts] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(saved?.values ?? {}).map(([k, v]) => [k, String(v)])),
  )
  const [failure, setFailure] = useState(false)
  const [verified, verify] = useState(false)
  const hit = labelConflict(label, state.prefs.avoid)
  const current = photos[panel]
  const valid = Object.values(amounts).every(
    (v) => !v || (/^\d*\.?\d+$/.test(v) && Number.isFinite(Number(v))),
  )
  const [factsSeen, seeFacts] = useState(!!saved?.label)
  const hasValues = Object.values(amounts).some(Boolean)
  const mustReview = hasValues && !factsSeen && panel !== 'Nutrition Facts'
  const ready = name.trim() && label.serving.trim() && valid && verified && !busy && !mustReview
  useEffect(() => {
    if (!shot) return
    let live = true

    readText(shot.uri)
      .then((text) => {
        if (!live) return
        const parsed = parseLabel(text)
        const hasFacts = !!(parsed.serving || Object.keys(parsed.values).length)
        const hasList = !!(parsed.ingredients.trim() || parsed.contains || parsed.may)
        setFailure(text.length < 12 || (!hasList && !hasFacts))
        const next = hasFacts && !hasList ? 'Nutrition Facts' : 'Ingredients'
        setPanel(next)
        setPhotos((prev) => ({
          ...prev,
          [next]: shot,
          ...(hasFacts ? { 'Nutrition Facts': shot } : {}),
        }))
        setLabel((prev) => ({
          ...prev,
          ...(hasList
            ? {
                ingredients: parsed.ingredients,
                contains: parsed.contains,
                may: parsed.may,
                complete: false,
              }
            : {}),
          ...(hasFacts ? { serving: parsed.serving } : {}),
        }))
        if (hasFacts)
          setAmounts(
            Object.fromEntries(Object.entries(parsed.values).map(([k, v]) => [k, String(v)])),
          )
      })
      .catch(() => {
        if (live) {
          setFailure(true)
          setPhotos((prev) => ({ ...prev, Ingredients: shot }))
        }
      })
      .finally(() => {
        if (live) setBusy(false)
      })
    return () => {
      live = false
    }
  }, [shot])
  function submitPhoto(p: Shot) {
    setBusy(true)
    verify(false)
    seeFacts(false)
    setShot(p)
  }
  async function add(camera: boolean) {
    if (busy) return
    try {
      if (camera && !(await Picker.requestCameraPermissionsAsync()).granted) {
        Alert.alert(
          'Camera access is off',
          'Import a panel instead, or enable camera access in Settings.',
        )
        return
      }
      const photo = camera
        ? (await Picker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })).assets?.[0]
        : await choosePhoto()
      if (photo) submitPhoto(await prepare(photo))
    } catch {
      Alert.alert('Try another photo', 'The panel could not be opened.')
    }
  }
  function change(k: keyof Label, v: string | boolean) {
    verify(false)
    setLabel({ ...label, [k]: v })
  }
  function confirm() {
    if (!ready) return
    const id = saved?.id ?? 'label-' + uid()
    const values: Values = {}
    for (const k of nutrients) if (amounts[k]) values[k] = Number(amounts[k])
    const item = {
      name: name.trim(),
      id,
      values,
      label: { ...label, values },
      unit: 'serving' as const,
      ingredients: [],
    }
    remember({ item, source: 'label', suggested: [] })
    if (saved) {
      router.back()
      return
    }
    router.replace({
      pathname: '/food',
      params: {
        id,
        confirmed: 'yes',
        photo: photos.Ingredients?.uri ?? photos['Nutrition Facts']?.uri ?? '',
      },
    })
  }
  return (
    <Page
      title="Review label"
      footer={<Button title="Confirm label" disabled={!ready} onPress={confirm} />}
    >
      {saved && (
        <T tone="muted">Edits update past entries. Recheck portions if the serving changed.</T>
      )}
      <Field
        value={name}
        placeholder="Product name"
        accessibilityLabel="Product name"
        onChangeText={(v) => {
          verify(false)
          setName(v)
        }}
      />
      <View style={u.wrap}>
        {(['Ingredients', 'Nutrition Facts'] as const).map((p) => (
          <LinkText title={p} key={p} active={p === panel} onPress={() => setPanel(p)} />
        ))}
      </View>
      {busy && <ActivityIndicator />}
      {current && <CropPhoto shot={current} onSave={submitPhoto} />}
      {failure && <T tone="alert">Unclear text. Retake the full panel.</T>}
      {panel === 'Ingredients' ? (
        <>
          {(['ingredients', 'contains', 'may'] as const).map((k, i) => (
            <View key={k}>
              <T kind="label">{['Ingredients', 'Contains', 'May contain'][i]}</T>
              <Field
                accessibilityLabel={k}
                multiline
                value={label[k]}
                onChangeText={(v) => {
                  change(k, v)
                  setLabel((p) => ({ ...p, complete: false }))
                }}
              />
            </View>
          ))}
          {!!label.ingredients.trim() && (
            <LinkText
              active={label.complete}
              title="Full list checked"
              onPress={() => change('complete', !label.complete)}
            />
          )}
        </>
      ) : (
        <>
          <T>Use printed units. Leave unknowns blank.</T>
          {nutrients.map((k) => (
            <View key={k} style={u.row}>
              <T style={u.fill}>{labels[k]}</T>
              <Field
                accessibilityLabel={labels[k]}
                style={u.fill}
                keyboardType="decimal-pad"
                value={amounts[k] ?? ''}
                onChangeText={(v) => {
                  verify(false)
                  setAmounts({ ...amounts, [k]: v.replace(',', '.').trim() })
                }}
              />
            </View>
          ))}
          {!valid && <T tone="alert">Use numbers only, in the units shown.</T>}
        </>
      )}
      {hit && (
        <T tone="alert">
          {hit.possible ? 'Possible match' : 'Match'} · “{hit.word}” in {hit.source}. Check the
          package for {hit.term}.
        </T>
      )}
      {!label.complete && <T tone="alert">Incomplete ingredients. Check the package.</T>}
      <View style={u.wrap}>
        <LinkText icon={Camera} title="Take photo" onPress={() => add(true)} />
        <LinkText icon={Images} title="Import" onPress={() => add(false)} />
      </View>
      <Section>Serving size</Section>
      <Field
        value={label.serving}
        accessibilityLabel="Serving size and units"
        placeholder="As printed, e.g. 1 cup (240 ml)"
        onChangeText={(v) => change('serving', v)}
      />
      {panel === 'Ingredients' && (
        <LinkText
          title={
            Object.values(amounts).some(Boolean) ? 'Review nutrition facts' : 'Add nutrition facts'
          }
          onPress={() => setPanel('Nutrition Facts')}
        />
      )}
      {!mustReview && (
        <LinkText
          active={verified}
          title="Serving and values checked"
          onPress={() => {
            verify(!verified)
            if (panel === 'Nutrition Facts') seeFacts(true)
          }}
        />
      )}
      {(!name.trim() || !label.serving.trim()) && (
        <T tone="muted">Name and serving size required.</T>
      )}
    </Page>
  )
}
