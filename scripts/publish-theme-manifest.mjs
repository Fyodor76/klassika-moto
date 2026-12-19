import fs from 'node:fs'

const manifestPath = process.argv[2] || 'theme.manifest.json'
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

if (process.env.CI_PROJECT_PATH && !manifest.source) {
  manifest.source = process.env.CI_PROJECT_PATH
}

const token = (process.env.THEME_PUBLISH_TOKEN || '').trim()
if (!token) {
  throw new Error('THEME_PUBLISH_TOKEN не задан: CI не может опубликовать манифест в каталог тем')
}

const base = (process.env.THEME_CATALOG_URL || 'https://api.dealercms.ru/api/v1/proxy/sites.context/api/v1/themes').replace(/\/$/, '')
const url = `${base}/${encodeURIComponent(manifest.id)}`

const response = await fetch(url, {
  method: 'PUT',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(manifest),
})

const text = await response.text()
if (!response.ok) {
  throw new Error(`publish failed: HTTP ${response.status} ${text.slice(0, 400)}`)
}

let publishedId = manifest.id
try {
  const body = JSON.parse(text)
  publishedId = body?.data?.id || publishedId
} catch {
  // Ответ каталога может быть пустым только при ошибке, успешный JSON уже проверен статусом.
}

console.log(`published ${publishedId} version=${manifest.version || ''} renderer=${manifest.renderer}`)
