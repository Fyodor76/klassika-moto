import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const fixtureName = process.argv[2] || 'home'
const root = path.resolve(import.meta.dirname, '..')
const fixturePath = path.join(root, 'fixtures', `${fixtureName}.json`)
const payload = JSON.parse(readFileSync(fixturePath, 'utf8'))

const { renderPage } = await import(pathToFileURL(path.join(root, 'src/render/renderPage.mjs')).href)
const html = await renderPage(payload)
process.stdout.write(html)
process.stderr.write(`\n[render:fixture] ${fixtureName}: ${html.length} bytes\n`)
