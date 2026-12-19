/**
 * Собирает css/style.css (@import-дерево) в один файл без @import.
 *   node scripts/bundle-theme-css.mjs            → stdout path
 *   node scripts/bundle-theme-css.mjs --write    → css/style.bundle.css
 *   node scripts/bundle-theme-css.mjs --out path
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const entry = path.join(root, 'css', 'style.css')

const args = process.argv.slice(2)
const writeFlag = args.includes('--write')
const outIdx = args.indexOf('--out')
const outPath =
  outIdx >= 0
    ? path.resolve(args[outIdx + 1])
    : writeFlag
      ? path.join(root, 'css', 'style.bundle.css')
      : null

const importRe = /@import\s+(?:url\()?["']([^"']+)["']\)?\s*;/g

function resolveImport(fromFile, spec) {
  const abs = path.resolve(path.dirname(fromFile), spec)
  if (!abs.startsWith(path.join(root, 'css'))) {
    throw new Error(`bundle-theme-css: import outside css/: ${spec}`)
  }
  if (!fs.existsSync(abs)) {
    throw new Error(`bundle-theme-css: missing ${path.relative(root, abs)}`)
  }
  return abs
}

function bundleFile(file, stack = []) {
  const real = path.resolve(file)
  if (stack.includes(real)) {
    throw new Error(`bundle-theme-css: circular import ${path.relative(root, real)}`)
  }
  const nextStack = [...stack, real]
  const source = fs.readFileSync(real, 'utf8')
  let out = ''
  let last = 0
  for (const match of source.matchAll(importRe)) {
    out += source.slice(last, match.index)
    const imported = resolveImport(real, match[1])
    out += `/* >>> ${path.relative(root, imported).replace(/\\/g, '/')} */\n`
    out += bundleFile(imported, nextStack)
    out += `\n/* <<< ${path.relative(root, imported).replace(/\\/g, '/')} */\n`
    last = match.index + match[0].length
  }
  out += source.slice(last)
  return out
}

const css =
  `/* klassika-moto CSS bundle — generated, do not edit */\n` + bundleFile(entry)

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, css)
  console.log(
    `bundle-theme-css: ${path.relative(root, outPath)} (${Math.round(Buffer.byteLength(css) / 1024)} KB)`,
  )
} else {
  process.stdout.write(css)
}
