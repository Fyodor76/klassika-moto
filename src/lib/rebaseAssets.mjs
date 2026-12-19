/** Root theme static paths → absolute CDN (preview iframe otherwise 404). */
const THEME_STATIC_PREFIX = /^\/(?:assets|css|fonts|js|app\.js)(?:\/|$)/i

export function rebaseRootAssets(html, assetBaseUrl = '/') {
  const base = String(assetBaseUrl || '')
    .trim()
    .replace(/\/$/, '')
  if (!base) return html

  return String(html)
    .replace(/(src|href|poster)=["'](\/[^"']+)["']/gi, (match, attr, path) => {
      if (path.startsWith('//') || !THEME_STATIC_PREFIX.test(path)) return match
      return `${attr}="${base}${path}"`
    })
    .replace(/srcset=["']([^"']+)["']/gi, (match, value) => {
      const next = value.replace(/(^|,\s*)(\/[^,\s]+)/g, (part, sep, path) => {
        if (path.startsWith('//') || !THEME_STATIC_PREFIX.test(path)) return part
        return `${sep}${base}${path}`
      })
      return `srcset="${next}"`
    })
}
