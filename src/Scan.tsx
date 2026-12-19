import { useCallback, useRef, useState, useEffect } from 'react'
import {
  StyleSheet,
  View,
  Image,
  Alert,
  AppState,
  Linking,
  ScrollView,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { router, useIsFocused, useFocusEffect } from 'expo-router'
import { Camera, Images, Search, Settings2, ScanLine } from 'lucide-react-native'
import { T, Tap, IconButton, styles as u } from './ui'
import { color as c, size, space as s, radius } from './tokens'
import { choosePhoto, prepare, review, cleanup } from './photos'

export function Scan({ visible }: { visible: boolean }) {
  const [permission, ask, refresh] = useCameraPermissions()
  const [label, setLabel] = useState(false)
  const [active, setActive] = useState(AppState.currentState === 'active')
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [focus, showFocus] = useState<{ x: number; y: number }>()
  const camera = useRef<CameraView>(null)
  const focused = useIsFocused()
  const { fontScale, height } = useWindowDimensions()
  const granted = permission?.granted
  const live = granted && active && focused && visible && !failed
  useFocusEffect(
    useCallback(() => {
      cleanup()
    }, []),
  )
  useEffect(() => {
    const sub = AppState.addEventListener('change', (v) => {
      setActive(v === 'active')
      if (v === 'active') void refresh()
    })
    return () => sub.remove()
  }, [refresh])
  useEffect(() => () => setReady(false), [live])
  useEffect(() => {
    if (focus) {
      const t = setTimeout(() => showFocus(undefined), 700)
      return () => clearTimeout(t)
    }
  }, [focus])
  async function take(importing = false) {
    if (busy) return
    if (!importing && !granted) {
      if (permission?.status === 'denied') await Linking.openSettings()
      else await ask()
      return
    }
    if (!importing && failed) {
      setFailed(false)
      return
    }
    setBusy(true)
    try {
      const shot = importing
        ? await choosePhoto()
        : await camera.current?.takePictureAsync({ quality: 0.95 })
      if (shot) review(await prepare(shot), label)
    } catch {
      Alert.alert('Couldn’t open this photo', 'Try another photo or type a food name.')
    } finally {
      setBusy(false)
    }
  }
  const denied = permission?.status === 'denied'
  const shutter = failed
    ? 'Try camera again'
    : granted
      ? 'Take photo'
      : denied
        ? 'Camera settings'
        : 'Enable camera'
  return (
    <View style={u.paper}>
      <View style={[u.between, st.header]}>
        <View style={u.row}>
          <Image source={require('../assets/mark.png')} style={st.logo} />
          <T kind="section">Pip</T>
        </View>
        <IconButton icon={Settings2} label="Settings" onPress={() => router.push('/settings')} />
      </View>
      <View style={[u.fill, { backgroundColor: c.dark }]}>
        {live ? (
          <CameraView
            ref={camera}
            style={StyleSheet.absoluteFill}
            facing="back"
            mode="picture"
            onCameraReady={() => setReady(true)}
            onMountError={() => setFailed(true)}
          />
        ) : !granted || failed ? (
          <Image source={require('../assets/vine.jpg')} style={st.cover} />
        ) : null}
        {live && !ready && (
          <View style={[StyleSheet.absoluteFill, u.center]}>
            <ActivityIndicator color={c.paper} />
          </View>
        )}
        {live && ready && (
          <View
            accessible={false}
            style={StyleSheet.absoluteFill}
            onTouchEnd={(e) =>
              showFocus({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY })
            }
          >
            {focus && <View style={[st.focus, { left: focus.x - 28, top: focus.y - 28 }]} />}
          </View>
        )}
        {(!granted || failed) && (
          <View style={st.access}>
            <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
              <Tap onPress={() => take()} style={[u.row, u.center, st.open]}>
                <Camera color={c.white} size={21} />
                <T kind="label" tone="white" style={{ flexShrink: 1 }}>
                  {shutter}
                </T>
              </Tap>
              {(denied || failed) && (
                <T tone="muted" style={{ textAlign: 'center' }}>
                  Import a photo or type a name below.
                </T>
              )}
            </ScrollView>
          </View>
        )}
      </View>
      <View style={[u.row, u.center, { gap: s.xl }]}>
        {['Food', 'Label'].map((m, i) => (
          <Tap key={m} selected={label === !!i} onPress={() => setLabel(!!i)} style={u.center}>
            <T kind="label" tone={label === !!i ? 'ink' : 'muted'}>
              {m}
            </T>
            <View
              style={[st.indicator, { backgroundColor: label === !!i ? c.tomato : 'transparent' }]}
            />
          </Tap>
        ))}
      </View>
      <View style={[u.between, { paddingHorizontal: s.lg, paddingTop: s.sm, paddingBottom: s.lg }]}>
        <Tap onPress={() => take(true)} disabled={busy} style={[u.center, u.fill]}>
          <Images color={c.ink} size={26} />
          <T kind="small">Import</T>
        </Tap>
        <Tap
          label={shutter}
          onPress={() => take()}
          disabled={busy || (!!live && !ready)}
          style={[u.center, st.ring]}
        >
          <View style={[u.center, st.shutter]}>
            {busy ? (
              <ActivityIndicator color={c.white} />
            ) : label ? (
              <ScanLine color={c.white} size={32} />
            ) : (
              <Image source={require('../assets/mark.png')} style={{ width: 56, height: 56 }} />
            )}
          </View>
        </Tap>
        <Tap
          onPress={() => router.push(label ? '/label' : '/review')}
          style={[u.center, u.fill]}
          label={label ? 'Type label' : 'Type food name'}
        >
          <Search color={c.ink} size={26} />
          <T kind="small">
            {fontScale > 1.25 || height < 680 ? 'Type' : label ? 'Type label' : 'Type name'}
          </T>
        </Tap>
      </View>
    </View>
  )
}
const st = StyleSheet.create({
  header: { paddingHorizontal: s.lg, paddingVertical: s.xs },
  logo: { width: 32, height: 32 },
  cover: { width: '100%', height: '100%', resizeMode: 'cover' },
  access: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 0,
    maxHeight: '66%',
    backgroundColor: c.paper,
    borderTopLeftRadius: radius.button,
    borderTopRightRadius: radius.button,
    padding: s.sm,
  },
  open: {
    backgroundColor: c.leaf,
    paddingHorizontal: s.lg,
    borderRadius: radius.field,
    paddingVertical: s.sm,
  },
  indicator: { height: 3, width: 20, position: 'absolute', bottom: 2, borderRadius: 2 },
  ring: {
    width: size.shutter,
    height: size.shutter,
    borderRadius: radius.round,
    borderWidth: 3,
    borderColor: c.tomato,
  },
  shutter: { width: 70, height: 70, borderRadius: radius.round, backgroundColor: c.tomato },
  focus: {
    position: 'absolute',
    width: size.focus,
    height: size.focus,
    borderRadius: radius.round,
    borderColor: c.paper,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
})
