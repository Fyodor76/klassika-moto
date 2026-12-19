/**
 * Заливает dist/theme-render.tgz в S3 и печатает публичный CDN URL.
 *
 * Групповые CI vars (как у nw / shop-enzo.client на GPUCloud):
 *   DEALERCMS_S3_HOST
 *   DEALERCMS_BUCKET_ACCESS_UNIVERSAL
 *   DEALERCMS_BUCKET_KEY_UNIVERSAL
 *   DEALERCMS_FRONTEND_PUBLIC_BASE (опционально)
 *
 * Локальные/override:
 *   THEME_S3_ENDPOINT / ACCESS_KEY / SECRET_KEY / BUCKET / PUBLIC_BASE / PREFIX
 *
 *   node scripts/pack-theme-render.mjs
 *   node scripts/upload-theme-artifact.mjs
 *   → пишет artifact_url в dist/theme.manifest.publish.json
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tarball = path.join(root, 'dist', 'theme-render.tgz')
const manifestPath = path.join(root, 'theme.manifest.json')

function env(...names) {
  for (const name of names) {
    const value = (process.env[name] || '').trim()
    if (value) return value
  }
  return ''
}

function loadMinio() {
  try {
    return require('minio')
  } catch {
    throw new Error(
      'Нужен пакет minio. В CI: npm install minio --no-save --registry https://registry.npmjs.org/',
    )
  }
}

if (!fs.existsSync(tarball)) {
  throw new Error(`Нет ${tarball}. Сначала: node scripts/pack-theme-render.mjs`)
}

const endPoint = env('THEME_S3_ENDPOINT', 'DEALERCMS_S3_HOST', 'BEGET_S3_HOST')
  .replace(/^https?:\/\//, '')
  .replace(/\/.*$/, '') || 's3c3.001.gpucloud.ru'
const accessKey = env(
  'THEME_S3_ACCESS_KEY',
  'DEALERCMS_BUCKET_ACCESS_UNIVERSAL',
  'BEGET_S3_ACCESS_KEY',
)
const secretKey = env(
  'THEME_S3_SECRET_KEY',
  'DEALERCMS_BUCKET_KEY_UNIVERSAL',
  'BEGET_S3_SECRET_KEY',
)
const bucket =
  env('THEME_S3_BUCKET', 'DEALERCMS_S3_BUCKET', 'BEGET_S3_BUCKET') || '6budyj7axi-cnj3'
const publicBase = (
  env('THEME_S3_PUBLIC_BASE', 'DEALERCMS_FRONTEND_PUBLIC_BASE') ||
  'https://80pyeo2vg2.a.trbcdn.net'
).replace(/\/$/, '')
const prefix = (env('THEME_S3_PREFIX') || 'themes').replace(/^\/|\/$/g, '')
const port = Number(env('THEME_S3_PORT') || '443') || 443
const useSSL = (env('THEME_S3_USE_SSL') || 'true') !== 'false'

if (!accessKey || !secretKey || !bucket) {
  throw new Error(
    'Нужны DEALERCMS_BUCKET_ACCESS_UNIVERSAL / DEALERCMS_BUCKET_KEY_UNIVERSAL / бакет (группа CI, как у nw)',
  )
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
const themeId = String(manifest.id || 'klassika-moto').trim()
const version = String(manifest.version || '0.0.0').trim()

const objectKeyVersioned = [prefix, themeId, version, 'render.tgz'].filter(Boolean).join('/')
const objectKeyLatest = [prefix, themeId, 'latest', 'render.tgz'].filter(Boolean).join('/')

const Minio = loadMinio()
const client = new Minio.Client({
  endPoint,
  port,
  useSSL,
  accessKey,
  secretKey,
})

const body = fs.readFileSync(tarball)
const meta = { 'Content-Type': 'application/gzip' }

const exists = await client.bucketExists(bucket).catch(() => false)
if (!exists) {
  throw new Error(
    `Bucket "${bucket}" не найден на ${endPoint}. Создай бакет в панели GPU Cloud / S3 и укажи THEME_S3_BUCKET.`,
  )
}

await client.putObject(bucket, objectKeyVersioned, body, body.length, meta)
await client.putObject(bucket, objectKeyLatest, body, body.length, meta)

const artifactUrl = `${publicBase}/${objectKeyVersioned}`
const latestUrl = `${publicBase}/${objectKeyLatest}`

// Браузерная статика: themes/{id}/{version}/ — целиком новый префикс на релиз.
// Так style.css и все относительные @import всегда из одного билда (не «latest» с дырявым кешем).
// latest/ всё ещё зеркалируем для отладки. Override: THEME_ASSET_PUBLIC_BASE.
const assetPublicBase = (
  env('THEME_ASSET_PUBLIC_BASE') ||
  `${publicBase}/${prefix}/${themeId}/${version}/`
).replace(/\/?$/, '/')

// Браузерная статика темы. images/ обязателен: hero, бренды, новости, PDP.
const staticRoots = ['css', 'images', 'js', 'fonts', 'assets', 'app.js']

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.css') return 'text/css; charset=utf-8'
  if (ext === '.js') return 'application/javascript; charset=utf-8'
  if (ext === '.mjs') return 'application/javascript; charset=utf-8'
  if (ext === '.woff2') return 'font/woff2'
  if (ext === '.woff') return 'font/woff'
  if (ext === '.svg') return 'image/svg+xml'
  if (ext === '.png') return 'image/png'
  if (ext === '.webp') return 'image/webp'
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.ico') return 'image/x-icon'
  if (ext === '.json') return 'application/json'
  return 'application/octet-stream'
}

function walkFiles(abs, relPrefix, acc) {
  const st = fs.statSync(abs)
  if (st.isFile()) {
    acc.push({ abs, rel: relPrefix.replace(/\\/g, '/') })
    return
  }
  if (!st.isDirectory()) return
  for (const name of fs.readdirSync(abs)) {
    if (name.startsWith('.')) continue
    walkFiles(path.join(abs, name), path.join(relPrefix, name), acc)
  }
}

// Один CSS без @import — меньше round-trip в браузере.
execFileSync(process.execPath, [path.join(root, 'scripts', 'bundle-theme-css.mjs'), '--write'], {
  cwd: root,
  stdio: 'inherit',
})
const flatCssPath = path.join(root, 'css', 'style.bundle.css')
const flatCss = fs.readFileSync(flatCssPath)

const staticFiles = []
for (const rel of staticRoots) {
  const abs = path.join(root, rel)
  if (!fs.existsSync(abs)) continue
  walkFiles(abs, rel, staticFiles)
}

// Не тащим модульные css/* и случайный js/islands/images — в браузер уходит плоский style.css.
const filteredStatic = staticFiles.filter((file) => {
  const key = file.rel.replace(/\\/g, '/')
  if (key === 'css/style.css') return false
  if (key.startsWith('css/') && key !== 'css/style.bundle.css') return false
  if (key.startsWith('js/islands/images/')) return false
  return true
})
staticFiles.length = 0
staticFiles.push(...filteredStatic)
staticFiles.push({ abs: flatCssPath, rel: 'css/style.css', body: flatCss })

/** versioned path — immutable; latest/ — короткий кеш для ручной отладки. */
function cacheControlFor(rel, { immutable }) {
  const key = String(rel || '').replace(/\\/g, '/')
  if (key.startsWith('fonts/') || key.startsWith('assets/') || key.startsWith('images/')) {
    return 'public, max-age=31536000, immutable'
  }
  if (immutable) {
    return 'public, max-age=31536000, immutable'
  }
  if (key === 'app.js' || key === 'css/style.css' || key.startsWith('css/')) {
    return 'public, max-age=60, must-revalidate'
  }
  return 'public, max-age=300, must-revalidate'
}

for (const file of staticFiles) {
  const buf = file.body || fs.readFileSync(file.abs)
  const versionedKey = [prefix, themeId, version, file.rel].filter(Boolean).join('/')
  const latestKey = [prefix, themeId, 'latest', file.rel].filter(Boolean).join('/')
  const contentType = mimeFor(file.rel.endsWith('.css') ? 'x.css' : file.abs)
  await client.putObject(bucket, versionedKey, buf, buf.length, {
    'Content-Type': contentType,
    'Cache-Control': cacheControlFor(file.rel, { immutable: true }),
  })
  await client.putObject(bucket, latestKey, buf, buf.length, {
    'Content-Type': contentType,
    'Cache-Control': cacheControlFor(file.rel, { immutable: false }),
  })
}

manifest.asset_base_url = assetPublicBase
manifest.package = {
  ...(manifest.package && typeof manifest.package === 'object' ? manifest.package : {}),
  artifact_url: artifactUrl,
  entrypoint: manifest.package?.entrypoint || 'render.js',
  preview_entrypoint: manifest.package?.preview_entrypoint || 'render.js',
  render_mode: manifest.package?.render_mode || 'module',
}

const publishManifest = path.join(root, 'dist', 'theme.manifest.publish.json')
fs.mkdirSync(path.dirname(publishManifest), { recursive: true })
fs.writeFileSync(publishManifest, JSON.stringify(manifest, null, 2) + '\n')

console.log(`uploaded s3://${bucket}/${objectKeyVersioned}`)
console.log(`uploaded s3://${bucket}/${objectKeyLatest}`)
console.log(`uploaded static files=${staticFiles.length}`)
console.log(`artifact_url=${artifactUrl}`)
console.log(`latest_url=${latestUrl}`)
console.log(`asset_base_url=${assetPublicBase}`)
console.log(`publish_manifest=${publishManifest}`)
