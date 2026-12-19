export const color = {
  paper: '#F8F6EF',
  ink: '#17231D',
  leaf: '#236347',
  tomato: '#D6402D',
  muted: '#526058',
  line: '#D8DAD1',
  tint: '#E7EEE4',
  white: '#FFFFFF',
  alert: '#804016',
  dark: '#101B15',
} as const
export const space = { xs: 4, sm: 8, md: 14, lg: 22, xl: 32, xxl: 48 } as const
export const size = {
  touch: 48,
  thumbnail: 58,
  icon: 24,
  shutter: 84,
  focus: 56,
  mark: 88,
  nav: 68,
  hero: 260,
  field: 56,
} as const
export const motion = { launch: 620, press: 120 } as const
export const radius = { button: 12, field: 10, round: 100 } as const
export const type = {
  body: { fontFamily: 'Regular', fontSize: 17, lineHeight: 25 },
  small: { fontFamily: 'Medium', fontSize: 15, lineHeight: 21 },
  label: { fontFamily: 'Bold', fontSize: 17, lineHeight: 23 },
  section: { fontFamily: 'Bold', fontSize: 23, lineHeight: 29, letterSpacing: -0.6 },
  title: { fontFamily: 'Bold', fontSize: 37, lineHeight: 42, letterSpacing: -1.4 },
  hero: { fontFamily: 'Bold', fontSize: 46, lineHeight: 50, letterSpacing: -1.9 },
  caption: { fontFamily: 'Bold', fontSize: 13, lineHeight: 19, letterSpacing: 1.4 },
} as const
