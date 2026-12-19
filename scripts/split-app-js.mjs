/**
 * Режет app.js.monolith.bak (или app.js) на:
 *   js/data/*  — константы
 *   js/site.js — остальная логика (одним модулем)
 *   app.js     — entry `import './js/site.js'`
 *
 * Повторный запуск: если app.js уже entry и есть js/site.js — skip.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const entryPath = path.join(root, 'app.js')
const bakPath = path.join(root, 'app.js.monolith.bak')
const sitePath = path.join(root, 'js', 'site.js')

if (
  fs.existsSync(sitePath) &&
  fs.readFileSync(entryPath, 'utf8').includes("import './js/site.js'")
) {
  console.log('split-app-js: already modular, skip')
  process.exit(0)
}

const sourcePath = fs.existsSync(bakPath) ? bakPath : entryPath
const raw = fs.readFileSync(sourcePath, 'utf8').replace(/^\uFEFF/, '')
const lines = raw.split(/\r?\n/)

function findLine(re, from = 0) {
  const idx = lines.findIndex((line, i) => i >= from && re.test(line))
  if (idx < 0) throw new Error(`marker not found: ${re}`)
  return idx + 1
}

function slice(a, b) {
  return `${lines.slice(a - 1, b).join('\n').replace(/\s+$/, '')}\n`
}

const lineProducts = findLine(/^const PRODUCTS =/)
const lineMarquee = findLine(/^const MARQUEE_BRANDS =/)
const lineSlides = findLine(/^const SLIDES =/)
const lineState = findLine(/^const state =/)

const jsDir = path.join(root, 'js')
const dataDir = path.join(jsDir, 'data')
fs.mkdirSync(dataDir, { recursive: true })

const copyBlock = slice(1, lineProducts - 1).replace(/^const /gm, 'export const ')
const productsBlock = slice(lineProducts, lineMarquee - 1).replace(
  /^const PRODUCTS/,
  'export const PRODUCTS',
)
const marqueeBlock = slice(lineMarquee, lineSlides - 1).replace(
  /^const MARQUEE_BRANDS/,
  'export const MARQUEE_BRANDS',
)
const slidesBlock = slice(lineSlides, lineState - 1).replace(/^const SLIDES/, 'export const SLIDES')

fs.writeFileSync(path.join(dataDir, 'copy.js'), copyBlock)
fs.writeFileSync(
  path.join(dataDir, 'products.js'),
  `import { DEALER } from './copy.js'\n\n${productsBlock}`,
)
fs.writeFileSync(path.join(dataDir, 'brands.js'), marqueeBlock)
fs.writeFileSync(path.join(dataDir, 'slides.js'), slidesBlock)
fs.writeFileSync(
  path.join(dataDir, 'index.js'),
  `export { DEALER, PROMO_ACTIVE, STATE_KEY, COPY } from './copy.js'
export { PRODUCTS } from './products.js'
export { MARQUEE_BRANDS } from './brands.js'
export { SLIDES } from './slides.js'
`,
)

const logic = slice(lineState, lines.length)
fs.writeFileSync(
  sitePath,
  `import {
  DEALER,
  PROMO_ACTIVE,
  STATE_KEY,
  COPY,
  PRODUCTS,
  MARQUEE_BRANDS,
  SLIDES,
} from './data/index.js'

${logic}`,
)

fs.writeFileSync(
  entryPath,
  `/** Browser entry (ES module). Implementation: js/site.js */
import './js/site.js'
`,
)

if (!fs.existsSync(bakPath)) {
  fs.writeFileSync(bakPath, raw)
}

console.log(
  `split-app-js: data + js/site.js (${lines.length - lineState + 1} logic lines) from ${path.basename(sourcePath)}`,
)
