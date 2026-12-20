import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

const root = new URL('../store/', import.meta.url)
const seen = new Set()
function inspect(file, width, height, alpha = false, limit = 8000000) {
  const data = readFileSync(new URL(file, root))
  assert(data.length <= limit, file + ' file size')
  assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
  assert.equal(data.toString('ascii', 12, 16), 'IHDR', file)
  assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [width, height], file)
  assert.equal(data[24], 8, file + ' bit depth')
  assert.equal(data[25], alpha ? 6 : 2, file + ' color type')
  assert.equal(data[28], 0, file + ' interlacing')
  const compressed = []
  let done = false
  for (let i = 8; i + 12 <= data.length;) {
    const n = data.readUInt32BE(i)
    const kind = data.toString('ascii', i + 4, i + 8)
    assert(i + 12 + n <= data.length, file + ' truncated chunk')
    assert(kind !== 'tRNS', file + ' transparency')
    if (kind === 'IDAT') compressed.push(data.subarray(i + 8, i + 8 + n))
    i += 12 + n
    if (kind === 'IEND') {
      done = i === data.length
      break
    }
  }
  assert(done, file + ' missing end')
  const length = (width * (alpha ? 4 : 3) + 1) * height
  const rows = inflateSync(Buffer.concat(compressed), { maxOutputLength: length })
  assert.equal(rows.length, length, file + ' incomplete image')
  const hash = createHash('sha256').update(rows).digest('hex')
  assert(!seen.has(hash), file + ' duplicate image')
  seen.add(hash)
}
for (const [folder, w, h, count] of [
  ['app-store/en-US/iphone-medium', 1206, 2622, 8],
  ['app-store/en-US/iphone-large', 1320, 2868, 8],
  ['google-play/en-US/phone', 1080, 1920, 8],
  ['google-play/en-US/tablet7', 1440, 2560, 5],
  ['google-play/en-US/tablet10', 1440, 2560, 5],
]) {
  const files = readdirSync(new URL(folder, root))
    .filter((f) => f.endsWith('.png'))
    .sort()
  assert.equal(files.length, count, folder)
  files.forEach((file, i) => {
    assert(file.startsWith(String(i + 1).padStart(2, '0') + '-'), file)
    inspect(folder + '/' + file, w, h)
  })
  console.log(folder, count, w + ' × ' + h)
}
inspect('google-play/en-US/icon.png', 512, 512, true, 1024 * 1024)
inspect('google-play/en-US/feature.png', 1024, 500)
console.log('Verified', seen.size, 'listing images')
