import { readFileSync, existsSync, lstatSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

// Only disposable build products. Preserve native projects, dependencies, signing files and dist.
const targets = [
  '.expo/web/cache',
  'android/.gradle',
  'android/.kotlin',
  'android/build',
  'android/app/.cxx',
  'android/app/build',
  'ios/build/Build',
  'ios/build/Logs',
  'ios/build/ModuleCache.noindex',
  'modules/pip-vision/android/.gradle',
  'modules/pip-vision/android/build',
  'modules/pip-vision/android/.cxx',
]
const root = fileURLToPath(new URL('../', import.meta.url))
const args = process.argv.slice(2)
if (args.length > 1 || (args.length && args[0] !== '--apply')) {
  throw Error(
    'Use npm run clean for a preview or npm run clean -- --apply to delete build products.',
  )
}
const apply = args[0] === '--apply'
const installed = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8')).packages
for (const pkg of Object.keys(installed)) {
  if (!/^node_modules\/(?:@expo\/[a-z0-9-]+|expo|react-native)(?:-[a-z0-9-]+)?$/.test(pkg)) continue
  for (const output of ['build', '.cxx']) targets.push(pkg + '/android/' + output)
}
const present = targets.filter((dir) => {
  let current = root
  for (const component of dir.split('/')) {
    current = join(current, component)
    if (!existsSync(current)) return false
    const stat = lstatSync(current)
    if (stat.isSymbolicLink() || !stat.isDirectory())
      throw Error('Unexpected path, stopping before cleanup: ' + current)
  }
  return true
})
if (present.length) {
  const tracked = execFileSync('git', ['ls-files', '--', ...present], {
    cwd: root,
    encoding: 'utf8',
  })
  if (tracked) throw Error('Refusing to remove versioned files: ' + tracked)
}
for (const dir of present) {
  console.log(apply ? 'Removing' : 'Would remove', dir)
  if (apply) rmSync(join(root, dir), { recursive: true })
}
if (!present.length) console.log('No matching build products.')
else if (!apply)
  console.log(
    'Stop Metro and builds, then run npm run clean -- --apply to remove these directories.',
  )
