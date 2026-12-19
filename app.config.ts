import type { ConfigContext } from 'expo/config'

export default function configure({ config }: ConfigContext) {
  // Keep the publisher choice local to the maintainer's checkout.
  const appleTeamId = process.env.PIP_APPLE_TEAM_ID?.trim()
  if (!appleTeamId) return config
  if (!/^[A-Z0-9]{10}$/.test(appleTeamId)) throw new Error('Invalid PIP_APPLE_TEAM_ID')
  return { ...config, ios: { ...config.ios, appleTeamId } }
}
