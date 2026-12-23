/**
 * Быстрый smoke после pack / в CI:
 *   node scripts/smoke-render.mjs
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const base = 'https://cdn.example/theme/'

const { renderPage, renderBlockPreview } = await import(
  pathToFileURL(path.join(root, 'src/render/renderPage.mjs')).href
)

const home = JSON.parse(readFileSync(path.join(root, 'fixtures/home.json'), 'utf8'))

const pageHtml = await renderPage({ ...home, assetBaseUrl: base })
assert.ok(pageHtml.includes('<!doctype html>'), 'page: doctype')
assert.ok(/css\/style\.css(\?v=[^"']+)?/.test(pageHtml), 'page: css')
assert.ok(/app\.js(\?v=[^"']+)?/.test(pageHtml), 'page: app.js')
assert.ok(/type="module"[^>]*app\.js|app\.js[^>]*type="module"/.test(pageHtml), 'page: app.js is module')
assert.ok(pageHtml.includes('id="dcms-runtime"'), 'page: dcms-runtime')
assert.ok(pageHtml.includes('name="theme-color" content="#111315"'), 'page: theme-color')
assert.ok(pageHtml.includes('<main class="km"'), 'page: main.km shell')
assert.ok(pageHtml.includes('Классика Мото СПБ'), 'page: seo title')
assert.ok(pageHtml.includes(`${base}images/hero-01.webp`), 'page: hero image via assetBaseUrl')
assert.ok(!pageHtml.includes('swiper'), 'page: no swiper')

for (const id of [
  'navlinks',
  'hero-img',
  'showcase-number',
  'product-grid',
  'catalog-empty',
  'filters-form',
  'brand-track',
  'consult-form',
  'subscribe-form',
  'request-dialog',
  'promo-card',
]) {
  assert.ok(pageHtml.includes(`id="${id}"`), `page: #${id}`)
}
assert.ok(pageHtml.includes('Мотоциклы в Санкт-Петербурге'), 'page: hero default title')
assert.ok(!pageHtml.includes('theme-block--unknown'), 'page: no unknown blocks')

// product-grid отдаёт скелетон, карточки подставляет app.js. brand-track рендерится на сервере (две копии логотипов для бегущей строки).
assert.ok(pageHtml.includes('id="product-grid"'), 'page: product-grid')
assert.ok((pageHtml.match(/product--skel/g) || []).length === 3, 'page: product-grid skeleton')
assert.ok(!/id="product-grid"><\/div>/.test(pageHtml), 'page: product-grid not empty')
const brandTrack = pageHtml.match(/id="brand-track">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/)
assert.ok(brandTrack && (brandTrack[1].match(/brands-marquee__item/g) || []).length >= 2, 'page: brand-track server-rendered')

// Диалог заявки — вне main.
const mainEnd = pageHtml.indexOf('</main>')
assert.ok(mainEnd > 0 && pageHtml.indexOf('id="request-dialog"') > mainEnd, 'page: dialog outside main')
assert.ok(pageHtml.indexOf('data-cookie-banner') > mainEnd, 'page: cookie banner outside main')

const heroPreview = await renderBlockPreview({
  assetBaseUrl: base,
  block: { type: 'hero', props: { title: 'SMOKE TITLE' } },
  floors: home.floors,
})
assert.ok(heroPreview.includes('SMOKE TITLE'), 'block: hero props')
assert.ok(heroPreview.includes('km--block-preview'), 'block: preview shell')
assert.ok(!heroPreview.includes('id="product-grid"'), 'block: no page leak')

const manifest = JSON.parse(readFileSync(path.join(root, 'theme.manifest.json'), 'utf8'))
const homePage = manifest.pages.find((page) => page.uri === '/')
assert.ok(homePage, 'manifest: home page')
for (const type of ['site_nav', 'hero', 'catalog_preview', 'site_footer', 'site_chrome']) {
  assert.ok(homePage.blocks.includes(type), `manifest: ${type}`)
}

const contentPages = [
  { uri: '/o-kompanii', fixture: 'o-kompanii.json', marker: 'data-block="about_page"', type: 'about_page' },
  { uri: '/kontakty', fixture: 'kontakty.json', marker: 'data-block="contacts_page"', type: 'contacts_page' },
  { uri: '/kredit-i-lizing', fixture: 'kredit-i-lizing.json', marker: 'data-block="credit_page"', type: 'credit_page' },
  { uri: '/dostavka', fixture: 'dostavka.json', marker: 'data-block="delivery_page"', type: 'delivery_page' },
  { uri: '/brendy', fixture: 'brendy.json', marker: 'data-block="brands_page"', type: 'brands_page' },
  { uri: '/cookie', fixture: 'cookie.json', marker: 'data-block="cookie_page"', type: 'cookie_page' },
  { uri: '/personal-data', fixture: 'personal-data.json', marker: 'data-block="personal_data_page"', type: 'personal_data_page' },
  { uri: '/personal-data-consent', fixture: 'personal-data-consent.json', marker: 'data-block="personal_data_consent_page"', type: 'personal_data_consent_page' },
  { uri: '@404', fixture: '404.json', marker: 'data-block="not_found"', type: 'not_found' },
  { uri: '/novosti', fixture: 'novosti.json', marker: 'data-block="news_page"', type: 'news_page' },
  {
    uri: '/novosti/tavrida-novyj-brend-v-klassika-moto',
    fixture: 'novosti-tavrida.json',
    marker: 'data-block="news_article"',
    type: 'news_article',
  },
  { uri: '/katalog', fixture: 'katalog.json', marker: 'catalog-skel', type: 'catalog_page' },
  {
    uri: '/katalog/honda-nx200',
    fixture: 'katalog-honda-nx200.json',
    marker: 'data-block="model_page"',
    type: 'model_page',
  },
  {
    uri: '/katalog/qjmotor-srk-400',
    fixture: 'katalog-qjmotor-srk-400.json',
    marker: 'data-block="model_page"',
    type: 'model_page',
  },
  {
    uri: '/katalog/benelli-trk-702-x',
    fixture: 'katalog-benelli-trk-702-x.json',
    marker: 'data-block="model_page"',
    type: 'model_page',
  },
  {
    uri: '/katalog/hisun-tactic-550',
    fixture: 'katalog-hisun-tactic-550.json',
    marker: 'data-block="model_page"',
    type: 'model_page',
  },
  {
    uri: '/katalog/hisun-guardian-750',
    fixture: 'katalog-hisun-guardian-750.json',
    marker: 'data-block="model_page"',
    type: 'model_page',
  },
  {
    uri: '/katalog/rm-patrol-800-swt',
    fixture: 'katalog-rm-patrol-800-swt.json',
    marker: 'data-block="model_page"',
    type: 'model_page',
  },
]

for (const page of contentPages) {
  const seed = manifest.pages.find((item) => item.uri === page.uri)
  assert.ok(seed, `manifest: ${page.uri}`)
  assert.ok(seed.blocks.includes(page.type), `manifest: ${page.type}`)
  assert.ok(seed.blocks.includes('site_nav'), `manifest: ${page.uri} site_nav`)
  assert.ok(seed.blocks.includes('site_footer'), `manifest: ${page.uri} site_footer`)

  const fixture = JSON.parse(readFileSync(path.join(root, 'fixtures', page.fixture), 'utf8'))
  const html = await renderPage({ ...fixture, assetBaseUrl: base })
  assert.ok(html.includes(page.marker), `page ${page.uri}: content block`)
  assert.ok(html.includes('<main class="km"'), `page ${page.uri}: main.km`)
  assert.ok(!html.includes('theme-block--unknown'), `page ${page.uri}: no unknown blocks`)
}

console.log('smoke-render: ok')
