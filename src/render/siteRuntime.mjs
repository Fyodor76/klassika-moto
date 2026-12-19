/**
 * Контекст сайта/страницы из payload → props для Astro / JSON для app.js.
 * Заявки: same-origin `/api/requests/` (thin.client), как Golf — не прямой request.storage.
 */
export function buildSiteRuntime(payload = {}) {
  const site = payload.site && typeof payload.site === 'object' ? payload.site : {}
  const page = payload.page && typeof payload.page === 'object' ? payload.page : {}
  const siteId = String(site.id ?? site.siteId ?? '').trim()
  const clientId = String(site.clientId ?? site.client_id ?? '').trim()
  const pageId = String(page.id ?? page.pageId ?? '').trim()
  const pageUri = String(page.uri ?? '/').trim() || '/'
  const domain = String(site.domain ?? '').trim()
  const themeId = String(payload.themeId ?? '').trim()
  const assetBaseUrl = String(payload.assetBaseUrl ?? '/').trim() || '/'
  const requestsUrl = String(site.requestsUrl ?? payload.requestsUrl ?? '/api/requests/')
    .trim() || '/api/requests/'

  return {
    themeId: themeId || undefined,
    siteId: siteId || undefined,
    clientId: clientId || undefined,
    pageId: pageId || undefined,
    pageUri,
    domain: domain || undefined,
    assetBaseUrl,
    requestsUrl,
  }
}

/** JSON в <script> — без HTML-escape кавычек (иначе JSON.parse ломается). */
export function runtimeScriptTag(runtime) {
  const json = JSON.stringify(runtime ?? {}).replace(/</g, '\\u003c')
  return `<script type="application/json" id="dcms-runtime">${json}</script>`
}
