import { expect, test } from 'vitest'

import ja from '../__fixtures__/ja.json' with { type: 'json' }
import { Trans } from './Trans.js'

test('Trans', () => {
  const trans = new Trans<'en' | 'ja'>()
  trans.addLocale('ja', ja)
  const t = trans.get('ja')

  expect(t`Hello World`).toBe('こんにちは')
  expect(t`Awesome Astro`).toBe('Awesome Astro')
})
