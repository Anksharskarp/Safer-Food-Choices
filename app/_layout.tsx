import { Stack, SplashScreen } from 'expo-router'
import { useFonts } from 'expo-font'
import { useEffect } from 'react'
import { color } from '../src/tokens'
import { StatusBar } from 'expo-status-bar'
void SplashScreen.preventAutoHideAsync()
export default function Layout() {
  const [loaded, error] = useFonts({
    Regular: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
    Medium: require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'),
    Bold: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
  })
  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync()
  }, [loaded, error])
  if (!loaded && !error) return null
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.paper } }}
      />
    </>
  )
}
