import { spawnSync } from 'node:child_process'

// Read the index so an unstaged edit cannot hide a staged key. Never print matched lines.
function paths(args, allowNoMatch = false) {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  if (result.status !== 0 && !(allowNoMatch && result.status === 1)) {
    throw Error('Cannot inspect the Git index. Run this check from the repository root.')
  }
  return result.stdout.split('\0').filter(Boolean)
}

// Use only project rules. Personal Git excludes differ between contributors and CI.
const ignored = paths(['ls-files', '--cached', '--ignored', '--exclude-from=.gitignore', '-z'])
const keys = paths(
  [
    'grep',
    '--cached',
    '-I',
    '-l',
    '-z',
    '-E',
    '-e',
    '-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY( BLOCK)?-----',
    '-e',
    'github_pat_[a-zA-Z0-9_]{80,}|gh[pousr]_[a-zA-Z0-9]{36}|npm_[a-zA-Z0-9]{36}',
    '--',
    '.',
  ],
  true,
)

for (const file of ignored) console.error('Ignored path in Git index:', JSON.stringify(file))
for (const file of keys) console.error('Possible key or token in Git index:', JSON.stringify(file))
if (ignored.length || keys.length) {
  console.error(
    'Stop before committing. See SECURITY.md. Do not paste the file contents into a report.',
  )
  process.exitCode = 1
} else {
  console.log('No ignored paths or supported key and token patterns in the Git index.')
}
