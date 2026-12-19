import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

// assets.ts — чистая функция без типов-зависимостей: проверяем через strip-types-свободный импорт исходника.
const source = readFileSync(path.join(root, 'src/lib/assets.ts'), 'utf8')
const jsSource = source
  .replace(/rel: string/g, 'rel')
  .replace(/assetBaseUrl: string \| undefined/g, 'assetBaseUrl')
const { themeAsset } = await import(
  `data:text/javascript;base64,${Buffer.from(jsSource).toString('base64')}`
)

describe('themeAsset', () => {
  it('joins base with trailing slash', () => {
    assert.equal(themeAsset('https://cdn.example/theme/', 'images/hero-01.webp'), 'https://cdn.example/theme/images/hero-01.webp')
  })

  it('adds slash to base without one', () => {
    assert.equal(themeAsset('https://cdn.example/theme', 'css/style.css'), 'https://cdn.example/theme/css/style.css')
  })

  it('strips leading slash from rel', () => {
    assert.equal(themeAsset('/', '/images/logo-moto.svg'), '/images/logo-moto.svg')
  })

  it('falls back to root for empty base', () => {
    assert.equal(themeAsset(undefined, 'app.js'), '/app.js')
    assert.equal(themeAsset('  ', 'app.js'), '/app.js')
  })
})
