/**
 * Единый bump версии темы во всех местах репозитория.
 *
 * Usage:
 *   node scripts/bump-version.mjs           # patch 0.3.16 → 0.3.17
 *   node scripts/bump-version.mjs patch
 *   node scripts/bump-version.mjs minor
 *   node scripts/bump-version.mjs major
 *   node scripts/bump-version.mjs 0.4.0     # явная версия
 *   npm run version:bump
 *   npm run version:bump -- minor
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/

function readJson(rel) {
  const abs = path.join(root, rel)
  return { abs, rel, data: JSON.parse(fs.readFileSync(abs, 'utf8')) }
}

function writeJson(abs, data) {
  fs.writeFileSync(abs, `${JSON.stringify(data, null, 2)}\n`)
}

function parseSemver(value) {
  const m = String(value || '').trim().match(SEMVER)
  if (!m) throw new Error(`Не semver: ${value}`)
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]) }
}

function formatSemver({ major, minor, patch }) {
  return `${major}.${minor}.${patch}`
}

function bump(current, kind) {
  const v = parseSemver(current)
  if (kind === 'major') return formatSemver({ major: v.major + 1, minor: 0, patch: 0 })
  if (kind === 'minor') return formatSemver({ major: v.major, minor: v.minor + 1, patch: 0 })
  if (kind === 'patch') return formatSemver({ major: v.major, minor: v.minor, patch: v.patch + 1 })
  if (SEMVER.test(kind)) return formatSemver(parseSemver(kind))
  throw new Error(`Аргумент: patch | minor | major | x.y.z (получено: ${kind})`)
}

function rewriteAssetBaseUrl(url, themeId, version) {
  const raw = String(url || '').trim()
  if (!raw) {
    return `https://80pyeo2vg2.a.trbcdn.net/themes/${themeId}/${version}/`
  }
  // …/themes/{id}/{anything}/ → …/themes/{id}/{version}/
  const next = raw.replace(
    new RegExp(`(/themes/${themeId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/)[^/]+(/?)`),
    `$1${version}$2`,
  )
  return next.endsWith('/') ? next : `${next}/`
}

const kind = String(process.argv[2] || 'patch').trim().toLowerCase()
const themeMeta = readJson('manifest/theme.json')
const themeId = String(themeMeta.data.id || 'klassika-moto').trim()
const prev = String(themeMeta.data.version || '0.0.0').trim()
const next = bump(prev, kind)

themeMeta.data.version = next
themeMeta.data.asset_base_url = rewriteAssetBaseUrl(
  themeMeta.data.asset_base_url,
  themeId,
  next,
)
writeJson(themeMeta.abs, themeMeta.data)
console.log(`manifest/theme.json  ${prev} → ${next}`)
console.log(`  asset_base_url = ${themeMeta.data.asset_base_url}`)

const pkg = readJson('package.json')
pkg.data.version = next
writeJson(pkg.abs, pkg.data)
console.log(`package.json         ${prev} → ${next}`)

const themeSnap = path.join(root, 'theme', 'manifest.json')
if (fs.existsSync(themeSnap)) {
  const snap = readJson('theme/manifest.json')
  const snapPrev = String(snap.data.version || '').trim()
  snap.data.version = next
  writeJson(snap.abs, snap.data)
  console.log(`theme/manifest.json  ${snapPrev || '—'} → ${next}`)
}

const lockPath = path.join(root, 'package-lock.json')
if (fs.existsSync(lockPath)) {
  const lock = readJson('package-lock.json')
  lock.data.version = next
  if (lock.data.packages && lock.data.packages[''] && typeof lock.data.packages[''] === 'object') {
    lock.data.packages[''].version = next
  }
  writeJson(lock.abs, lock.data)
  console.log(`package-lock.json    → ${next} (root only)`)
}

// Синхронизируем THEME_VERSION / defaults в embeddedThemeData.
execFileSync(process.execPath, [path.join(root, 'scripts', 'embed-theme-data.mjs')], {
  cwd: root,
  stdio: 'inherit',
})

console.log(`\nok: ${themeId}@${next}`)
