// vitest bench: `bun run bench`
// Vitest 5: `bench` is a test-context fixture, not a module export.
// https://vitest.dev/guide/migration#benchmarking-api-rewrite
import { describe, test } from 'vitest'
import {
  formatInstant,
  formatIso,
  formatOrdinal,
  instantFromUnixMillis,
  instantToUnixMillis,
  instantToUtc,
  parseInstant,
} from '../src/index.js'

const N = 4096
const base = Date.UTC(2025, 5, 15, 12, 0, 0)
const msArr = Array.from({ length: N }, (_, i) => base + i * 137 + (i % 7) * 1000)
let k = 0
function cycle<T>(values: readonly T[]): () => T {
  return () => {
    const value = values[(k = (k + 1) & (N - 1))]
    if (value === undefined) throw new Error('unreachable: cycle index in range')
    return value
  }
}
const nextMs = cycle(msArr)
const instArr = msArr.map((ms) => instantFromUnixMillis(ms))
const nextInst = cycle(instArr)
const isoStrs = instArr.map((i) => formatIso(i))
const nextIso = cycle(isoStrs)
const PAT = 'YYYY-MM-DD HH:mm:ss.SSS'

describe('format', () => {
  test('formatInstant(instantFromUnixMillis(ms), PAT)', async ({ bench }) => {
    await bench('formatInstant(instantFromUnixMillis(ms), PAT)', () => {
      formatInstant(instantFromUnixMillis(nextMs()), PAT)
    }).run()
  })
  test('formatIso(inst)', async ({ bench }) => {
    await bench('formatIso(inst)', () => {
      formatIso(nextInst())
    }).run()
  })
  test('formatOrdinal(inst)', async ({ bench }) => {
    await bench('formatOrdinal(inst)', () => {
      formatOrdinal(nextInst())
    }).run()
  })
  test('native Date#toISOString', async ({ bench }) => {
    await bench('native Date#toISOString', () => {
      new Date(nextMs()).toISOString()
    }).run()
  })
})

describe('convert', () => {
  test('instantFromUnixMillis -> instantToUnixMillis', async ({ bench }) => {
    await bench('instantFromUnixMillis -> instantToUnixMillis', () => {
      instantToUnixMillis(instantFromUnixMillis(nextMs()))
    }).run()
  })
  test('instantToUtc(inst)', async ({ bench }) => {
    await bench('instantToUtc(inst)', () => {
      instantToUtc(nextInst())
    }).run()
  })
})

describe('parse', () => {
  test('parseInstant(iso)', async ({ bench }) => {
    await bench('parseInstant(iso)', () => {
      parseInstant(nextIso())
    }).run()
  })
  test('parseInstant(text, {format: PAT})', async ({ bench }) => {
    await bench('parseInstant(text, {format: PAT})', () => {
      parseInstant(nextIso(), { format: 'YYYY-MM-DD[T]HH:mm:ss.SSSZ' })
    }).run()
  })
  test('native Date.parse(iso)', async ({ bench }) => {
    await bench('native Date.parse(iso)', () => {
      Date.parse(nextIso())
    }).run()
  })
})
