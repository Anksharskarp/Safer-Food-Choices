import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

test('private file check uses staged data and reports paths without secret contents', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'pip-private-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const git = (...args: string[]) => execFileSync('git', args, { cwd, stdio: 'pipe' })
  const check = () =>
    spawnSync(process.execPath, [resolve('scripts/check-private.mjs')], { cwd, encoding: 'utf8' })
  git('init', '-q')
  copyFileSync('.gitignore', join(cwd, '.gitignore'))
  writeFileSync(join(cwd, '.env.example'), 'PIP_APPLE_TEAM_ID=\n')
  git('add', '--force', '.gitignore', '.env.example')
  assert.equal(check().status, 0)
  const names = [
    'AuthKey_example.p8',
    '.env.production',
    'keystore.properties',
    'Pip.ipa',
    'Pip-build-prompt.md',
    'DistributionSummary.plist',
    'Pip.app.dSYM.zip',
    'service-account.json',
  ]
  git('check-ignore', 'Pip.xcdistributionlogs/IDEDistribution.standard.logarchive')
  git('check-ignore', 'Pip.itmsp/metadata.xml')
  for (const name of names) {
    writeFileSync(join(cwd, name), 'fixture')
    git('check-ignore', name)
  }
  git('add', '--force', ...names)
  const files = check()
  assert.equal(files.status, 1)
  for (const name of names) assert(files.stderr.includes(name))
  git('rm', '--cached', '--force', ...names)
  const fake = ['-----BEGIN', 'PRIVATE KEY-----'].join(' ')
  const token = 'ghp_' + 'x'.repeat(36)
  const sample = join(cwd, 'notes with spaces.txt')
  writeFileSync(sample, fake)
  writeFileSync(join(cwd, 'second.txt'), token)
  git('add', 'notes with spaces.txt', 'second.txt')
  writeFileSync(sample, 'redacted working tree')
  const staged = check()
  assert.equal(staged.status, 1)
  assert.match(staged.stderr, /notes with spaces\.txt/)
  assert.match(staged.stderr, /second\.txt/)
  for (const content of [fake, token]) assert(!(staged.stdout + staged.stderr).includes(content))
})
