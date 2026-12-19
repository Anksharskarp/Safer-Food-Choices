import { useState } from 'react'
import { View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CalendarDays, ScanLine, BookOpen } from 'lucide-react-native'
import { styles as u, T, Tap } from '../src/ui'
import { color as c, size } from '../src/tokens'
import { Scan } from '../src/Scan'
import { Today, Guide } from '../src/Browse'
import { Launch } from '../src/launch'
const tabs = [
  ['Today', CalendarDays],
  ['Scan', ScanLine],
  ['Index', BookOpen],
] as const
export default function Main() {
  const inset = useSafeAreaInsets()
  const { tab, day, nonce } = useLocalSearchParams<{ tab?: string; day?: string; nonce?: string }>()
  const [selection, set] = useState({ key: tab ?? 'Scan', nonce })
  const active = selection.nonce === nonce ? selection.key : (tab ?? 'Scan')
  const [navY, setNavY] = useState(0)

  return (
    <View style={[u.paper, { paddingTop: inset.top, paddingBottom: inset.bottom }]}>
      <View style={{ flex: 1, display: active === 'Scan' ? 'flex' : 'none' }}>
        <Scan visible={active === 'Scan'} />
      </View>
      <View style={{ flex: 1, display: active === 'Today' ? 'flex' : 'none' }}>
        <Today requested={day} nonce={nonce} />
      </View>
      <View style={{ flex: 1, display: active === 'Index' ? 'flex' : 'none' }}>
        <Guide />
      </View>
      <View
        onLayout={(e) => setNavY(e.nativeEvent.layout.y)}
        style={[u.row, { borderTopWidth: 1, borderColor: c.line, minHeight: size.nav }]}
      >
        {tabs.map(([key, Icon]) => (
          <Tap
            key={key}
            onPress={() => set({ key, nonce })}
            selected={key === active}
            style={[u.center, u.fill, { paddingVertical: 6, gap: 3 }]}
          >
            <Icon
              color={active === key ? c.leaf : c.muted}
              strokeWidth={active === key ? 2.7 : 1.7}
              size={24}
            />
            <T
              kind="small"
              tone={active === key ? 'leaf' : 'muted'}
              style={active === key ? { fontFamily: 'Bold' } : {}}
            >
              {key}
            </T>
          </Tap>
        ))}
      </View>
      {navY > 0 && <Launch target={navY - 64} />}
    </View>
  )
}
