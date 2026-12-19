const MEDIA_CDN = 'https://cdn.dealercms.ru/media/image'

/** Локальные пути логотипа после upload → media CDN (файла на theme CDN нет). */
const LOGO_CDN = `${MEDIA_CDN}/6b1e0c2095ea957f1fe4ccef`
const LOCAL_LOGO_RE = /(?:^|\/)assets\/(?:logo\.png|Логотип\s*2\.png)$/i

function resolveLocalAsset(raw, assetBaseUrl = '') {
  const path = String(raw || '').trim()
  if (!path) return ''
  if (LOCAL_LOGO_RE.test(path.replace(/^\.\//, '/'))) return LOGO_CDN

  const base = assetBaseUrl.endsWith('/') ? assetBaseUrl : `${assetBaseUrl}/`
  if (path.startsWith('./')) {
    const rel = path.slice(2)
    return `${base}${rel.split('/').map(encodeURIComponent).join('/')}`
  }
  if (path.startsWith('/')) {
    const rel = path.replace(/^\//, '')
    return `${base.replace(/\/$/, '')}/${rel.split('/').map(encodeURIComponent).join('/')}`
  }
  return ''
}

/**
 * Картинка из props админки:
 * - golf image: `{ id, alt, title }` или `{ url }`
 * - готовый URL / media id / локальный `/assets/...`
 */
export function mediaUrl(value, assetBaseUrl = '') {
  if (typeof value === 'string') {
    const raw = value.trim()
    if (!raw) return ''
    if (/^https?:\/\//i.test(raw) || raw.startsWith('data:')) {
      if (raw.includes('/assets/') && LOCAL_LOGO_RE.test(raw.replace(/^https?:\/\/[^/]+/i, ''))) {
        return LOGO_CDN
      }
      return raw
    }
    if (/^[a-f0-9]{24}$/i.test(raw)) return `${MEDIA_CDN}/${raw}`
    if (raw.startsWith('./') || raw.startsWith('/')) {
      return resolveLocalAsset(raw, assetBaseUrl)
    }
    return ''
  }

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (typeof value.url === 'string' && value.url.trim()) {
      return mediaUrl(value.url.trim(), assetBaseUrl)
    }
    // id раньше src: src часто остаётся локальным путём после аплоада в media
    if (typeof value.id === 'string' && value.id.trim()) {
      const fromId = mediaUrl(value.id.trim(), assetBaseUrl)
      if (fromId) return fromId
    }
    if (typeof value.src === 'string' && value.src.trim()) {
      return mediaUrl(value.src.trim(), assetBaseUrl)
    }
  }

  return ''
}
