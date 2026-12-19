/**
 * Собирает theme.manifest.json из manifest/:
 *   manifest/theme.json     — мета темы (без pages/blocks)
 *   manifest/pages/*.json   — страницы (order, uri, title, blocks)
 *   manifest/blocks/*.json  — блоки (type, title, fields, defaultProps, …)
 *
 *   node scripts/build-manifest.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifestDir = path.join(root, 'manifest')
const themePath = path.join(manifestDir, 'theme.json')
const pagesDir = path.join(manifestDir, 'pages')
const blocksDir = path.join(manifestDir, 'blocks')
const outPath = path.join(root, 'theme.manifest.json')

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function listJsonFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json') && !name.startsWith('_'))
    .map((name) => path.join(dir, name))
    .sort((a, b) => a.localeCompare(b, 'en'))
}

function byOrderThen(key) {
  return (a, b) => {
    const ao = Number.isFinite(Number(a.order)) ? Number(a.order) : 100
    const bo = Number.isFinite(Number(b.order)) ? Number(b.order) : 100
    if (ao !== bo) return ao - bo
    return String(a[key] || '').localeCompare(String(b[key] || ''), 'en')
  }
}

if (!fs.existsSync(themePath)) {
  throw new Error(`missing ${path.relative(root, themePath)}`)
}

const theme = readJson(themePath)
const { pages: _ignoredPages, blocks: _ignoredBlocks, ...meta } = theme

const pages = listJsonFiles(pagesDir)
  .map((file) => {
    const page = readJson(file)
    if (!page?.uri || !page?.title) {
      throw new Error(`page ${path.basename(file)}: нужны uri и title`)
    }
    if (!Array.isArray(page.blocks)) {
      throw new Error(`page ${path.basename(file)}: нужен массив blocks`)
    }
    const { order: _order, ...rest } = page
    return { order: page.order, ...rest }
  })
  .sort(byOrderThen('uri'))
  .map(({ order: _order, ...page }) => page)

const blocks = listJsonFiles(blocksDir)
  .map((file) => {
    const block = readJson(file)
    if (!block?.type || !block?.title) {
      throw new Error(`block ${path.basename(file)}: нужны type и title`)
    }
    const { order: _order, ...rest } = block
    return { order: block.order, ...rest }
  })
  .sort(byOrderThen('type'))
  .map(({ order: _order, ...block }) => block)

const manifest = {
  ...meta,
  pages,
  blocks,
}

fs.writeFileSync(outPath, `${JSON.stringify(manifest, null, 2)}\n`)
console.log(
  `build-manifest: ${manifest.id}@${manifest.version} → ${path.relative(root, outPath)} (pages=${pages.length}, blocks=${blocks.length})`,
)
