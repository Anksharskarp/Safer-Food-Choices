import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  existsSync,
  symlinkSync,
  rmSync,
} from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

test('workspace cleanup defaults to preview and refuses linked or versioned outputs', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'pip-clean-'))
  t.after(() => rmSync(cwd, { recursive: true }))
  const run = (name: string, ...args: string[]) =>
    execFileSync(name, args, { cwd, encoding: 'utf8', stdio: 'pipe' })
  const path = (p: string) => join(cwd, p)
  const clean = (...args: string[]) => run(process.execPath, 'scripts/clean.mjs', ...args)
  run('git', 'init', '-q')
  for (const dir of ['scripts', 'modules/pip-vision/android/build', 'android/app', 'dist', 'ios'])
    mkdirSync(path(dir), { recursive: true })
  cpSync('scripts/clean.mjs', path('scripts/clean.mjs'))
  writeFileSync(path('package-lock.json'), '{"packages":{}}')
  const build = 'modules/pip-vision/android/build'
  const release = 'dist/Pip.apk'
  writeFileSync(path(release), 'keep')
  assert.match(clean(), /Would remove/)
  assert(existsSync(path(build)))
  assert.throws(() => clean('--yes'))
  symlinkSync(path('dist'), path('ios/build'), 'dir')
  assert.throws(() => clean('--apply'), /Unexpected path/)
  assert(existsSync(path(build)))
  rmSync(path('ios/build'))
  clean('--apply')
  assert(!existsSync(path(build)))
  assert(existsSync(path(release)))
  assert.match(clean('--apply'), /No matching/)
  mkdirSync(path(build))
  writeFileSync(path(build + '/keep.txt'), 'keep')
  run('git', 'add', '--force', build)
  assert.throws(() => clean('--apply'), /versioned files/)
  assert(existsSync(path(build + '/keep.txt')))
})
