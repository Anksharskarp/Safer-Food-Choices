import { useState, useEffect } from 'react'
import { View, Image, ActivityIndicator, useWindowDimensions } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Crop,
} from 'lucide-react-native'
import { sessionShot, type Shot, crop, recognize } from './photos'
import { Page, T, Button, Tap, Field, LinkText, IconButton, Row, styles as u } from './ui'
import { color as c, size } from './tokens'
import { asFood, byId, search } from './catalog'
import { home, remember } from './store'

export function CropPhoto({ shot, onSave }: { shot: Shot; onSave: (shot: Shot) => void }) {
  const { width } = useWindowDimensions()
  const [zoom, setZoom] = useState(1)
  const [x, setX] = useState(0.5)
  const [y, setY] = useState(0.5)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState(false)
  const clamp = (n: number) => Math.max(0, Math.min(1, n))
  async function save() {
    setWorking(true)
    try {
      onSave(await crop(shot, zoom, x, y))
      setZoom(1)
      setError(false)
    } catch {
      setError(true)
    } finally {
      setWorking(false)
    }
  }
  return (
    <View>
      <View
        style={{
          maxWidth: '100%',
          height: Math.min(size.hero, ((width - 44) * shot.height) / shot.width),
          aspectRatio: shot.width / shot.height,
          alignSelf: 'center',
          overflow: 'hidden',
        }}
      >
        <Image
          source={{ uri: shot.uri }}
          style={{
            position: 'absolute',
            width: (zoom * 100 + '%') as `${number}%`,
            height: (zoom * 100 + '%') as `${number}%`,
            left: (-x * (zoom - 1) * 100 + '%') as `${number}%`,
            top: (-y * (zoom - 1) * 100 + '%') as `${number}%`,
          }}
        />
      </View>
      <View style={u.wrap}>
        <IconButton
          icon={ZoomIn}
          label="Zoom in"
          onPress={() => setZoom(Math.min(5, zoom + 0.5))}
        />
        {zoom > 1 ? (
          <>
            <IconButton icon={ZoomOut} label="Zoom out" onPress={() => setZoom(zoom - 0.5)} />
            <IconButton icon={ArrowLeft} label="Crop left" onPress={() => setX(clamp(x - 0.25))} />
            <IconButton
              icon={ArrowRight}
              label="Crop right"
              onPress={() => setX(clamp(x + 0.25))}
            />
            <IconButton icon={ArrowUp} label="Crop up" onPress={() => setY(clamp(y - 0.25))} />
            <IconButton icon={ArrowDown} label="Crop down" onPress={() => setY(clamp(y + 0.25))} />
            <LinkText
              icon={Crop}
              title={working ? 'Cropping…' : 'Use crop'}
              onPress={() => {
                if (!working) void save()
              }}
            />
          </>
        ) : (
          <LinkText icon={Crop} title="Crop" onPress={() => setZoom(1.5)} />
        )}
      </View>
      {error && <T>Couldn’t crop this photo. Try another.</T>}
    </View>
  )
}
export function Review() {
  const params = useLocalSearchParams<{ shot?: string; photo?: string }>()
  const [shot, setShot] = useState<Shot | undefined>(() => sessionShot(params.shot))
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState<string[]>([])
  const [busy, setBusy] = useState(!!shot)
  const [error, setError] = useState(false)
  const [chosen, setChosen] = useState('')
  const uri = shot?.uri || sessionShot(params.photo)?.uri
  useEffect(() => {
    if (!shot) return
    let live = true

    recognize(shot)
      .then((ids) => {
        if (live) {
          setMatches(ids)
          setChosen(ids[0] ?? '')
        }
      })
      .catch(() => {
        if (live) setError(true)
      })
      .finally(() => {
        if (live) setBusy(false)
      })
    return () => {
      live = false
    }
  }, [shot])
  function confirm(id: string) {
    remember({ item: asFood(id), suggested: matches, source: shot ? 'photo' : 'typed' })
    router.replace({ pathname: '/food', params: { id, confirmed: 'yes', photo: uri ?? '' } })
  }
  return (
    <Page
      title={shot ? 'Review photo' : 'Identify food'}
      footer={
        chosen && !query.trim() ? (
          <Button title={'Confirm ' + byId[chosen].name} onPress={() => confirm(chosen)} />
        ) : null
      }
    >
      {shot ? (
        <CropPhoto
          shot={shot}
          onSave={(v) => {
            setBusy(true)
            setError(false)
            setMatches([])
            setChosen('')
            setShot(v)
          }}
        />
      ) : uri ? (
        <Image source={{ uri }} style={{ height: 180, width: '100%' }} />
      ) : null}
      {busy ? (
        <View style={u.row}>
          <ActivityIndicator color={c.leaf} />
          <T>Looking at your photo…</T>
        </View>
      ) : matches.length ? (
        <>
          <T kind="caption" tone="leaf">
            PHOTO SUGGESTIONS
          </T>
          {matches.map((id, i) => (
            <Tap
              key={id}
              selected={id === chosen}
              onPress={() => setChosen(id)}
              style={[u.rule, u.between]}
            >
              <T kind={i === 0 ? 'title' : 'section'} style={u.fill}>
                {byId[id].name}
              </T>
              {chosen === id && (
                <T tone="leaf" kind="label">
                  Selected
                </T>
              )}
            </Tap>
          ))}
        </>
      ) : (
        <T kind="title">What’s on the plate?</T>
      )}
      {error && <T>Photo recognition is unavailable. Type a name below.</T>}
      <Field
        value={query}
        autoFocus={!uri}
        accessibilityLabel="Type a food name"
        placeholder="Type a food name"
        onChangeText={setQuery}
      />
      {(!shot || query.trim()) && (
        <View>
          {search(query).map((f) => (
            <Row key={f.id} title={f.name} onPress={() => confirm(f.id)} />
          ))}
          {!search(query).length && <T>No match. Try a shorter name.</T>}
        </View>
      )}
      {uri && <LinkText title="Try another photo" onPress={() => home()} />}
    </Page>
  )
}
