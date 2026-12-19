import { File, Paths, Directory } from 'expo-file-system'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { requireNativeModule } from 'expo-modules-core'
import * as Picker from 'expo-image-picker'
import { router } from 'expo-router'
import { identify } from './recognition'
export type Shot = { uri: string; width: number; height: number }
const temp = new Set<string>()
const shots = new Map<string, Shot>()
// Recover cache files left behind by an interrupted review. Only visit app-owned image directories.
export function pruneImages() {
  for (const name of ['ImageManipulator', 'ImagePicker', 'Camera']) {
    try {
      const dir = new Directory(Paths.cache, name)
      if (dir.exists)
        for (const f of dir.list())
          if (f instanceof File && /\.(jpe?g|png|heic|webp)$/i.test(f.name)) discard(f.uri)
    } catch {
      /* The platform may already have purged the cache. */
    }
  }
}
export function sessionShot(uri?: string) {
  return uri ? shots.get(uri) : undefined
}

export function discard(uri: string) {
  if (!uri.startsWith(Paths.cache.uri)) return
  try {
    const f = new File(uri)
    if (f.exists) f.delete()
    temp.delete(uri)
  } catch {
    /* Retry on returning to Scan. */
  }
}
export function cleanup() {
  shots.clear()
  temp.forEach(discard)
}
export async function choosePhoto() {
  const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 })
  return result.assets?.[0]
}
export async function prepare(shot: Shot) {
  temp.add(shot.uri)
  const ctx = ImageManipulator.manipulate(shot.uri)
  if (Math.max(shot.width, shot.height) > 2000)
    ctx.resize(shot.width > shot.height ? { width: 2000 } : { height: 2000 })
  const image = await ctx.renderAsync()
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.96 })
  temp.add(saved.uri)
  shots.set(saved.uri, saved)
  discard(shot.uri)
  return saved
}
export function review(shot: Shot, label: boolean) {
  router.push({ pathname: label ? '/label' : '/review', params: { shot: shot.uri } })
}
export function readText(uri: string): Promise<string> {
  return requireNativeModule('PipVision').read(uri)
}
export async function recognize(shot: Shot) {
  const { width, height, uri } = shot
  const side = Math.min(width, height)
  const ctx = ImageManipulator.manipulate(uri)
    .crop({
      originX: Math.floor((width - side) / 2),
      originY: Math.floor((height - side) / 2),
      width: side,
      height: side,
    })
    .resize({ width: 224, height: 224 })
  const small = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.PNG })
  temp.add(small.uri)
  try {
    return identify(await requireNativeModule('PipVision').embed(small.uri))
  } finally {
    discard(small.uri)
  }
}
export async function crop(shot: Shot, zoom: number, x: number, y: number) {
  const width = Math.round(shot.width / zoom),
    height = Math.round(shot.height / zoom)
  const ctx = ImageManipulator.manipulate(shot.uri).crop({
    width,
    height,
    originX: Math.round((shot.width - width) * x),
    originY: Math.round((shot.height - height) * y),
  })
  return prepare(
    await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 1 }),
  )
}
