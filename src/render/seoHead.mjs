import { escapeHtml } from './escape.mjs'

const MEDIA_CDN = 'https://cdn.dealercms.ru/media/image'

function ogImageUrl(raw = {}) {
  const direct = String(raw.imageUrl ?? '').trim()
  if (direct) return direct
  const id = String(raw.imageId ?? '').trim()
  return id ? `${MEDIA_CDN}/${id}` : ''
}

function og(seo = {}) {
  const raw = seo.openGraph && typeof seo.openGraph === 'object' ? seo.openGraph : {}
  return {
    title: String(raw.title ?? seo.title ?? '').trim(),
    description: String(raw.description ?? seo.description ?? '').trim(),
    type: String(raw.type ?? 'website').trim() || 'website',
    url: String(raw.url ?? seo.canonicalUrl ?? '').trim(),
    imageUrl: ogImageUrl(raw),
    locale: String(raw.locale ?? 'ru_RU').trim() || 'ru_RU',
    siteName: String(raw.siteName ?? '').trim(),
  }
}

/**
 * Meta + OG + optional JSON-LD из payload.seo (общий для Astro и module render).
 */
export function renderSeoHeadTags(seo = {}) {
  const title = escapeHtml(seo.title?.trim() || 'Чанган Центр Лидер — модельный ряд 2026')
  const description = seo.description?.trim()
  const keywords = seo.keywords?.trim()
  const robots = seo.robots?.trim() || 'noindex, nofollow'
  const canonical = seo.canonicalUrl?.trim()
  const graph = og(seo)

  const parts = [
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
    description
      ? `<meta name="description" content="${escapeHtml(description)}" />`
      : '',
    keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}" />` : '',
    canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}" />` : '',
    `<title>${title}</title>`,
  ]

  if (graph.title) {
    parts.push(`<meta property="og:title" content="${escapeHtml(graph.title)}" />`)
  }
  if (graph.description) {
    parts.push(
      `<meta property="og:description" content="${escapeHtml(graph.description)}" />`,
    )
  }
  parts.push(`<meta property="og:type" content="${escapeHtml(graph.type)}" />`)
  parts.push(`<meta property="og:locale" content="${escapeHtml(graph.locale)}" />`)
  if (graph.url) {
    parts.push(`<meta property="og:url" content="${escapeHtml(graph.url)}" />`)
  }
  if (graph.siteName) {
    parts.push(`<meta property="og:site_name" content="${escapeHtml(graph.siteName)}" />`)
  }
  if (graph.imageUrl) {
    parts.push(`<meta property="og:image" content="${escapeHtml(graph.imageUrl)}" />`)
  }

  if (seo.schemaJson != null) {
    try {
      const raw =
        typeof seo.schemaJson === 'string'
          ? seo.schemaJson
          : JSON.stringify(seo.schemaJson)
      const safe = escapeHtml(raw).replace(/</g, '\\u003c')
      parts.push(`<script type="application/ld+json">${safe}</script>`)
    } catch {
      // ignore invalid schema
    }
  }

  return parts.filter(Boolean).join('\n    ')
}
