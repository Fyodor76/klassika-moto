/**
 * Astro Container entry: PageDocument → HTML string.
 * Pack собирает этот модуль в dist/ssr (без Vite в runtime).
 *
 * React islands монтируются на клиенте (`js/islands/*`), в Container
 * рендерер React не регистрируем — `astro:container` в бандле недоступен.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import PageDocument from '../components/PageDocument.astro'
import type { ThemePayload } from '../contract/types'

function withDoctype(html: string) {
  const body = String(html || '').trim()
  if (!body) return body
  if (/^<!doctype/i.test(body)) return body
  return `<!doctype html>\n${body}`
}

export async function renderPage(payload: ThemePayload = {}) {
  const container = await AstroContainer.create()
  const html = await container.renderToString(PageDocument, {
    props: { payload, previewScope: 'page' },
  })
  return withDoctype(html)
}

export async function renderBlockPreview(payload: ThemePayload = {}) {
  const container = await AstroContainer.create()
  const blockType = String(
    payload.block && typeof payload.block === 'object' ? payload.block.type : '',
  ).trim()
  const html = await container.renderToString(PageDocument, {
    props: { payload, previewScope: 'block', blockType },
  })
  return withDoctype(html)
}

export async function previewPage(payload: ThemePayload = {}) {
  return renderPage({
    ...payload,
    seo: {
      ...(payload.seo ?? {}),
      robots: String(payload.seo?.robots ?? '').trim() || 'noindex, nofollow',
    },
  })
}

export async function previewBlock(payload: ThemePayload = {}) {
  return renderBlockPreview({
    ...payload,
    seo: {
      ...(payload.seo ?? {}),
      robots: String(payload.seo?.robots ?? '').trim() || 'noindex, nofollow',
    },
  })
}
