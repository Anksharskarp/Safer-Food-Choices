import React, { type ReactNode } from 'react'
import {
  Image,
  type ImageSourcePropType,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  type TextProps,
  type TextInputProps,
  type ViewStyle,
  type StyleProp,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { ArrowLeft, ChevronRight, Check, type LucideIcon } from 'lucide-react-native'
import { color as c, type as fonts, space as s, radius, size } from './tokens'
import { nutrients, showNum, type Values } from './catalog'

export const styles = StyleSheet.create({
  fill: { flex: 1 },
  paper: { flex: 1, backgroundColor: c.paper },
  row: { flexDirection: 'row', alignItems: 'center', gap: s.sm },
  wrap: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: s.md },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: s.sm,
  },
  body: { paddingHorizontal: s.lg, paddingVertical: s.md, gap: s.md },
  rule: { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth },
  item: { minHeight: size.field, paddingVertical: s.md },
  center: { alignItems: 'center', justifyContent: 'center' },
  primary: {
    backgroundColor: c.leaf,
    minHeight: size.field,
    borderRadius: radius.button,
    paddingHorizontal: s.md,
    paddingVertical: s.md,
  },
  field: {
    ...fonts.body,
    color: c.ink,
    padding: s.md,
    borderWidth: 1,
    borderColor: c.muted,
    borderRadius: radius.field,
    minHeight: size.field,
  },
  footer: { paddingHorizontal: s.lg, paddingTop: s.sm, paddingBottom: s.md },
  callout: { borderLeftColor: c.alert, borderLeftWidth: 3, paddingLeft: s.md, gap: s.sm },
})
export function T({
  kind = 'body',
  tone = 'ink',
  style,
  ...props
}: TextProps & { kind?: keyof typeof fonts; tone?: keyof typeof c }) {
  return <Text {...props} style={[fonts[kind], { color: c[tone] }, style]} />
}
export function Tap({
  children,
  onPress,
  label,
  style,
  disabled,
  selected,
}: {
  children: ReactNode
  onPress: () => void
  label?: string
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  selected?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: size.touch,
          minWidth: size.touch,
          justifyContent: 'center',
          opacity: disabled ? 0.65 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {children}
    </Pressable>
  )
}
export function Button({
  title,
  onPress,
  disabled,
  icon: Icon,
}: {
  title: string
  onPress: () => void
  disabled?: boolean
  icon?: LucideIcon
}) {
  return (
    <Tap disabled={disabled} onPress={onPress} style={[styles.primary, styles.row, styles.center]}>
      {Icon && <Icon size={22} color={c.white} />}
      <T kind="label" tone="white" style={{ flexShrink: 1, textAlign: 'center' }}>
        {title}
      </T>
    </Tap>
  )
}
export function LinkText({
  title,
  onPress,
  icon: Icon,
  active,
}: {
  title: string
  onPress: () => void
  icon?: LucideIcon
  active?: boolean
}) {
  return (
    <Tap selected={active} onPress={onPress} style={[styles.row, { justifyContent: 'flex-start' }]}>
      {active ? (
        <Check color={c.leaf} size={21} />
      ) : Icon ? (
        <Icon color={c.leaf} size={21} />
      ) : null}
      <T kind="label" tone="leaf" style={{ flexShrink: 1 }}>
        {title}
      </T>
    </Tap>
  )
}
export function IconButton({
  icon: Icon,
  label,
  disabled,
  onPress,
}: {
  disabled?: boolean
  icon: LucideIcon
  label: string
  onPress: () => void
}) {
  return (
    <Tap disabled={disabled} label={label} onPress={onPress} style={styles.center}>
      <Icon color={c.ink} size={size.icon} />
    </Tap>
  )
}
export function Row({
  title,
  detail,
  photo,
  onPress,
  active,
  icon: Icon,
}: {
  title: string
  photo?: ImageSourcePropType
  detail?: string
  onPress: () => void
  active?: boolean
  icon?: LucideIcon
}) {
  return (
    <Tap onPress={onPress} selected={active} style={[styles.row, styles.rule, styles.item]}>
      {photo && (
        <Image
          source={photo}
          style={{ width: size.thumbnail, height: size.thumbnail, borderRadius: radius.button }}
          accessible={false}
        />
      )}
      {Icon && <Icon color={c.leaf} />}
      <View style={styles.fill}>
        <T kind="label">{title}</T>
        {detail && <T tone="muted">{detail}</T>}
      </View>
      {active ? <Check color={c.leaf} /> : <ChevronRight color={c.muted} size={20} />}
    </Tap>
  )
}
export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={c.muted}
      selectionColor={c.leaf}
      {...props}
      style={[styles.field, props.style]}
    />
  )
}
export function Page({
  children,
  title,
  footer,
  top,
  onBack,
}: {
  children: ReactNode
  title: string
  onBack?: () => void
  footer?: ReactNode
  top?: ReactNode
}) {
  const inset = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.paper, { paddingTop: inset.top, paddingBottom: inset.bottom }]}
    >
      <View style={[styles.row, { paddingHorizontal: s.sm }]}>
        <IconButton
          icon={ArrowLeft}
          label="Go back"
          onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        />
        <T kind="label" style={styles.fill}>
          {title}
        </T>
      </View>
      <ScrollView
        style={styles.fill}
        automaticallyAdjustKeyboardInsets={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: s.xl }}
      >
        {top}
        <View style={styles.body}>{children}</View>
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </KeyboardAvoidingView>
  )
}
export function Section({ children }: { children: ReactNode }) {
  return (
    <T accessibilityRole="header" kind="section" style={{ marginTop: s.md }}>
      {children}
    </T>
  )
}
export const labels = {
  kcal: 'Calories',
  protein: 'Protein (g)',
  carbs: 'Carbs (g)',
  fat: 'Total fat (g)',
  saturated: 'Saturated fat (g)',
  sugars: 'Total sugars (g)',
  fiber: 'Fiber (g)',
  sodium: 'Sodium (mg)',
}
export function Amounts({
  values,
  partial,
  keys = nutrients,
}: {
  values: Values
  partial?: Set<keyof Values>
  keys?: readonly (keyof Values)[]
}) {
  return (
    <View>
      {keys.map((k) => (
        <View key={k} style={[styles.between, styles.rule, styles.item]}>
          <T style={styles.fill}>{labels[k]}</T>
          <T kind="label" style={{ flexShrink: 1, textAlign: 'right' }}>
            {values[k] == null
              ? 'Unknown'
              : showNum(values[k]) + (partial?.has(k) ? ' · partial' : '')}
          </T>
        </View>
      ))}
    </View>
  )
}
