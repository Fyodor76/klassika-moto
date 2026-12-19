/**
 * One-shot: разрезает css/style.css на css/home/* + barrel.
 * Повторный запуск безопасен только если style.css ещё монолит (есть :root).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcPath = path.join(root, 'css', 'style.css')
const raw = fs.readFileSync(srcPath, 'utf8').replace(/^\uFEFF/, '')
const lines = raw.split(/\r?\n/)

if (!lines.some((line) => line.startsWith(':root'))) {
  console.log('split-home-css: style.css already split, skip')
  process.exit(0)
}

function slice(start1, end1) {
  return `${lines.slice(start1 - 1, end1).join('\n').replace(/\s+$/, '')}\n`
}

const homeDir = path.join(root, 'css', 'home')
fs.mkdirSync(homeDir, { recursive: true })

/** Inclusive 1-based line ranges from pre-split style.css */
const parts = {
  'base.css': [3, 194],
  'nav.css': [196, 259],
  'hero.css': [261, 413],
  'catalog-tabs.css': [415, 515],
  'forms.css': [517, 563],
  'catalog.css': [565, 1048],
  'brands.css': [1050, 1113],
  'journey.css': [1115, 1369],
  'buyers.css': [1371, 1491],
  'news.css': [1493, 1673],
  'consult.css': [1675, 1842],
  'salon.css': [1844, 1911],
  'footer.css': [1913, 2029],
  'dialog.css': [2031, 2212],
  'responsive.css': [2214, 2457],
}

for (const [name, [a, b]] of Object.entries(parts)) {
  const header = `/* home/${name} — extracted from style.css */\n`
  const body = slice(a, b)
  fs.writeFileSync(path.join(homeDir, name), header + body)
  console.log(`  ${name}: ${b - a + 1} lines`)
}

fs.writeFileSync(
  path.join(root, 'css', 'home.css'),
  `/* Home / chrome sections (nav → dialog + responsive) */
@import "./home/base.css";
@import "./home/nav.css";
@import "./home/hero.css";
@import "./home/catalog-tabs.css";
@import "./home/forms.css";
@import "./home/catalog.css";
@import "./home/brands.css";
@import "./home/journey.css";
@import "./home/buyers.css";
@import "./home/news.css";
@import "./home/consult.css";
@import "./home/salon.css";
@import "./home/footer.css";
@import "./home/dialog.css";
@import "./home/responsive.css";
`,
)

fs.writeFileSync(
  srcPath,
  `/* Theme entry: UI kit + pages + home sections */
@import "./ui.css";
@import "./pages.css";
@import "./home.css";
`,
)

console.log(`split-home-css: ok → css/home (${Object.keys(parts).length} files)`)
