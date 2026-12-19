import fs from 'node:fs'

const path = process.argv[2] || 'theme.manifest.json'
const raw = fs.readFileSync(path, 'utf8')
const manifest = JSON.parse(raw)

const required = ['id', 'title', 'kind', 'renderer', 'editor']
for (const key of required) {
  if (typeof manifest[key] !== 'string' || !manifest[key].trim()) {
    throw new Error(`theme.manifest.json: поле ${key} обязательно`)
  }
}

if (!/^[a-z0-9][a-z0-9._-]{0,127}$/.test(manifest.id)) {
  throw new Error(`theme.manifest.json: id ${manifest.id} не подходит для каталога`)
}

const expectedId = process.env.THEME_ID
if (expectedId && manifest.id !== expectedId) {
  throw new Error(`theme.manifest.json: id ${manifest.id} не совпадает с THEME_ID ${expectedId}`)
}

if (manifest.renderer !== 'astro') {
  throw new Error('theme.manifest.json: renderer должен быть astro')
}

if (manifest.framework?.name !== 'astro') {
  throw new Error('theme.manifest.json: framework.name должен быть astro')
}

if (!Array.isArray(manifest.pages) || manifest.pages.length === 0) {
  throw new Error('theme.manifest.json: нужен список pages')
}

if (!Array.isArray(manifest.blocks) || manifest.blocks.length === 0) {
  throw new Error('theme.manifest.json: нужен список blocks')
}

const blockTypes = new Set()
for (const block of manifest.blocks) {
  if (!block?.type || !block?.title) {
    throw new Error('theme.manifest.json: у блока должны быть type и title')
  }
  if (blockTypes.has(block.type)) {
    throw new Error(`theme.manifest.json: повтор блока ${block.type}`)
  }
  blockTypes.add(block.type)
}

for (const page of manifest.pages) {
  if (!page?.uri || !page?.title) {
    throw new Error('theme.manifest.json: у страницы должны быть uri и title')
  }
  for (const type of page.blocks || []) {
    if (!blockTypes.has(type)) {
      throw new Error(`theme.manifest.json: страница ${page.uri} ссылается на неизвестный блок ${type}`)
    }
  }
}

console.log(
  `manifest ok: ${manifest.id} renderer=${manifest.renderer} editor=${manifest.editor} pages=${manifest.pages.length} blocks=${manifest.blocks.length}`,
)
