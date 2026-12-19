/**
 * Синхронизирует мок-PDP из js/data/modelPages.js:
 *   - fixtures/katalog-*.json
 *   - manifest/pages/katalog-*.json
 *   - src/pages/dev/katalog/*.astro
 *   - href в js/data/products.js
 *
 *   node scripts/sync-model-mocks.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { MODEL_PAGES, PRODUCT_HREFS } = await import(
  pathToFileURL(path.join(root, 'js/data/modelPages.js')).href
)

const fixturesDir = path.join(root, 'fixtures')
const pagesDir = path.join(root, 'manifest', 'pages')
const astroDir = path.join(root, 'src', 'pages', 'dev', 'katalog')
fs.mkdirSync(astroDir, { recursive: true })

let order = 16
for (const [slug, page] of Object.entries(MODEL_PAGES)) {
  const uri = `/katalog/${slug}`
  const fixtureName = `katalog-${slug}.json`
  const pageId = `katalog-${slug}`

  fs.writeFileSync(
    path.join(fixturesDir, fixtureName),
    `${JSON.stringify(
      {
        themeId: 'klassika-moto',
        site: { id: 'local', clientId: 'local-client', domain: 'localhost' },
        page: { id: pageId, uri },
        seo: page.seo,
        assetBaseUrl: '/',
        floors: [
          { id: 'nav', type: 'site_nav', props: {} },
          { id: 'model', type: 'model_page', props: page.props },
          { id: 'footer', type: 'site_footer', props: {} },
          { id: 'chrome', type: 'site_chrome', props: {} },
        ],
      },
      null,
      2,
    )}\n`,
  )

  fs.writeFileSync(
    path.join(pagesDir, `${pageId}.json`),
    `${JSON.stringify(
      {
        order,
        uri,
        title: String(page.props.brandLabel ? `${page.props.brandLabel} ${page.props.title}` : page.props.title),
        blocks: ['site_nav', 'model_page', 'site_footer', 'site_chrome'],
      },
      null,
      2,
    )}\n`,
  )
  order += 1

  const importPath = `../../../../fixtures/${fixtureName}`
  fs.writeFileSync(
    path.join(astroDir, `${slug}.astro`),
    `---
import PageDocument from '../../../components/PageDocument.astro'
import payloadJson from '${importPath}'
import type { ThemePayload } from '../../../contract/types'

const payload: ThemePayload = {
  ...(payloadJson as ThemePayload),
  seo: { ...(payloadJson as ThemePayload).seo, robots: 'noindex, nofollow' },
}
---

<PageDocument payload={payload} />
`,
  )

  console.log(`  ${uri}`)
}

const productsPath = path.join(root, 'js', 'data', 'products.js')
let productsSrc = fs.readFileSync(productsPath, 'utf8')
productsSrc = productsSrc.replace(
  /import \{ DEALER \} from '\.\/copy\.js'\r?\n\r?\n/,
  '',
)

for (const [id, href] of Object.entries(PRODUCT_HREFS)) {
  const re = new RegExp(
    `(id:\\s*"${id}"[\\s\\S]*?href:\\s*)(?:"[^"]*"|DEALER\\s*\\+\\s*"[^"]*")`,
    'm',
  )
  if (!re.test(productsSrc)) {
    throw new Error(`products.js: не нашёл href для ${id}`)
  }
  productsSrc = productsSrc.replace(re, `$1"${href}"`)
}

fs.writeFileSync(productsPath, productsSrc)
console.log(`sync-model-mocks: ${Object.keys(MODEL_PAGES).length} PDP, products href updated`)
