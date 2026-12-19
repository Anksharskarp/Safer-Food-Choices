import { useEffect, useState } from 'react'
import {
  Animated,
  AccessibilityInfo,
  StyleSheet,
  View,
  Image,
  useWindowDimensions,
} from 'react-native'
import { motion, color as c, size } from './tokens'
import { styles as u } from './ui'

let started = false
export function Launch({ target }: { target: number }) {
  const { height } = useWindowDimensions()
  const [t] = useState(() => new Animated.Value(0))
  const [shown, set] = useState(!started)
  useEffect(() => {
    if (!shown) return
    started = true
    let live = true
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!live) return
      if (reduce) {
        set(false)
        return
      }
      Animated.timing(t, { toValue: 1, duration: motion.launch, useNativeDriver: true }).start(() =>
        set(false),
      )
    })
    return () => {
      live = false
    }
  }, [t, shown])
  if (!shown) return null
  const v = (...outputRange: number[]) =>
    t.interpolate({ inputRange: [0, 0.32, 0.76, 0.88, 1], outputRange })
  const travel = target - height / 2
  return (
    <View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFill, u.center]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: c.paper, opacity: v(1, 0.95, 0, 0, 0) },
        ]}
      />
      <Animated.View
        style={{ opacity: v(1, 0.45, 0, 0, 0), transform: [{ scale: v(1, 0.75, 0.5, 0.4, 0.4) }] }}
      >
        <Image
          source={require('../assets/mark.png')}
          style={{ width: size.mark, height: size.mark }}
        />
      </Animated.View>
      {[-1, 0, 1].map((i, index) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: 9,
            height: 14,
            backgroundColor: c.tomato,
            borderRadius: 8,
            opacity: v(0, 1, 1, 1, 0),
            transform: [
              { translateX: v([-13, -20, 15][index], i * 54 + 16, i * 13, i * 9, i * 7) },
              { translateY: v([-15, 2, 12][index], i * 18 + 10, travel + 5, travel - 4, travel) },
              { rotate: i * 30 + 'deg' },
            ],
          }}
        />
      ))}
    </View>
  )
}
