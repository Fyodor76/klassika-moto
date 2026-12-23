/**
 * В `astro dev` контентные страницы лежат под /dev/*,
 * на проде (render.sites) — по URI из манифеста.
 * В props/манифесте всегда храним продакшен-пути.
 */
const DEV_PAGE_MAP: Record<string, string> = {
  '/o-kompanii': '/dev/o-kompanii',
  '/kontakty': '/dev/kontakty',
  '/kredit-i-lizing': '/dev/kredit-i-lizing',
  '/dostavka': '/dev/dostavka',
  '/brendy': '/dev/brendy',
  '/novosti': '/dev/novosti',
  '/katalog': '/dev/katalog',
  '/cookie': '/dev/cookie',
  '/personal-data': '/dev/personal-data',
  '/personal-data-consent': '/dev/personal-data-consent',
}

export function sitePath(href: string): string {
  const raw = String(href || '').trim()
  if (!raw || !import.meta.env.DEV) return raw

  const hashIndex = raw.indexOf('#')
  const hash = hashIndex >= 0 ? raw.slice(hashIndex) : ''
  const withoutHash = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw
  const queryIndex = withoutHash.indexOf('?')
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : ''
  const pathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash

  const mapped = DEV_PAGE_MAP[pathname]
  if (mapped) return `${mapped}${query}${hash}`

  // Деталки новостей / каталога: /novosti|katalog/<slug> → /dev/...
  if (pathname.startsWith('/novosti/') || pathname.startsWith('/katalog/')) {
    return `/dev${pathname}${query}${hash}`
  }

  return raw
}
