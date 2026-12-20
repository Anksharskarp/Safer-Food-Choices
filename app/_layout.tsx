import { upgradeCatalog } from '../src/store'
import { Stack, SplashScreen } from 'expo-router'
import { useFonts } from 'expo-font'
import { useEffect, useState } from 'react'
import { openDatabaseAsync, importDatabaseFromAssetAsync } from 'expo-sqlite'
import { type RecordRow, loadCatalog } from '../src/catalog'
import { pruneImages } from '../src/photos'
import { View } from 'react-native'
import { styles, T, Button } from '../src/ui'
import { color } from '../src/tokens'
import { StatusBar } from 'expo-status-bar'
void SplashScreen.preventAutoHideAsync()
pruneImages()
async function openGuide() {
  const name = 'foods-v3.db'
  await importDatabaseFromAssetAsync(name, { assetId: require('../data/foods-v3.db') })
  const db = await openDatabaseAsync(name)
  const rows = await db.getAllAsync<RecordRow>("SELECT * FROM food WHERE kind!='reference'")
  loadCatalog(rows, (sql, ...params) => db.getAllSync<RecordRow>(sql, ...params))
  upgradeCatalog()
}
export default function Layout() {
  const [guide, setGuide] = useState('loading')
  function start() {
    void openGuide()
      .then(() => setGuide('ready'))
      .catch(() => setGuide('failed'))
  }
  useEffect(start, [])
  const [loaded, error] = useFonts({
    Regular: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
    Medium: require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'),
    Bold: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
  })
  useEffect(() => {
    if (guide !== 'loading' && (loaded || error)) void SplashScreen.hideAsync()
  }, [loaded, error, guide])
  if ((!loaded && !error) || guide === 'loading') return null
  if (guide === 'failed')
    return (
      <View style={[styles.paper, styles.body, { justifyContent: 'center' }]}>
        <T>Couldn’t open the local field guide.</T>
        <Button title="Try again" onPress={start} />
      </View>
    )
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.paper } }}
      />
    </>
  )
}
