/**
 * Обязательные файлы/папки темы (вместо длинного списка test -f в CI).
 *   node scripts/validate-theme-structure.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** @type {{ path: string, kind: 'file' | 'dir' }[]} */
const required = [
  { path: 'index.html', kind: 'file' },
  { path: 'app.js', kind: 'file' },
  { path: 'js/site.js', kind: 'file' },
  { path: 'js/data/index.js', kind: 'file' },
  { path: 'js/islands/catalog.js', kind: 'file' },
  { path: 'src/islands/catalog/CatalogApp.tsx', kind: 'file' },
  { path: 'css/style.css', kind: 'file' },
  { path: 'css/pages.css', kind: 'file' },
  { path: 'css/ui.css', kind: 'file' },
  { path: 'css/home.css', kind: 'file' },
  { path: 'images', kind: 'dir' },
  { path: 'fonts', kind: 'dir' },
  { path: 'css/fonts.css', kind: 'file' },
  { path: 'manifest/theme.json', kind: 'file' },
  { path: 'manifest/pages', kind: 'dir' },
  { path: 'manifest/blocks', kind: 'dir' },
  { path: 'theme.manifest.json', kind: 'file' },
  { path: 'src/render/containerEntry.ts', kind: 'file' },
  { path: 'src/render/renderPage.mjs', kind: 'file' },
  { path: 'src/blocks/registry.ts', kind: 'file' },
  { path: 'src/components/PageDocument.astro', kind: 'file' },
  { path: 'fixtures/home.json', kind: 'file' },
]

const missing = []
for (const item of required) {
  const abs = path.join(root, item.path)
  const ok = item.kind === 'dir' ? fs.existsSync(abs) && fs.statSync(abs).isDirectory() : fs.existsSync(abs) && fs.statSync(abs).isFile()
  if (!ok) missing.push(`${item.kind} ${item.path}`)
}

if (missing.length) {
  console.error(`validate-theme-structure: missing:\n  - ${missing.join('\n  - ')}`)
  process.exit(1)
}

const pages = fs.readdirSync(path.join(root, 'manifest/pages')).filter((n) => n.endsWith('.json'))
const blocks = fs.readdirSync(path.join(root, 'manifest/blocks')).filter((n) => n.endsWith('.json'))
if (pages.length === 0) {
  console.error('validate-theme-structure: manifest/pages пуст')
  process.exit(1)
}
if (blocks.length === 0) {
  console.error('validate-theme-structure: manifest/blocks пуст')
  process.exit(1)
}

console.log(
  `structure ok: pages=${pages.length} blocks=${blocks.length} required=${required.length}`,
)
