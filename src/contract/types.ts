/**
 * Shared theme ↔ render.sites contract (framework-agnostic).
 * Keep in sync with render.sites SeoSchema / FloorSchema / RenderRequestSchema.
 */

export type ThemeOpenGraph = {
  title?: string
  description?: string
  type?: string
  url?: string
  imageUrl?: string
  imageId?: string
  locale?: string
  siteName?: string
}

export type ThemeSeo = {
  title?: string
  description?: string
  keywords?: string
  canonicalUrl?: string
  h1?: string
  robots?: string
  openGraph?: ThemeOpenGraph
  schemaJson?: unknown
}

export type ThemeSite = {
  id?: string
  clientId?: string
  domain?: string
}

export type ThemePage = {
  id?: string
  uri?: string
}

export type ThemeFloor = {
  id: string
  type: string
  props: Record<string, unknown>
}

/** Runtime for browser app.js (forms) — derived from payload, not hardcoded. */
export type ThemeRuntime = {
  themeId?: string
  siteId?: string
  clientId?: string
  pageId?: string
  pageUri?: string
  domain?: string
  assetBaseUrl?: string
  requestsUrl?: string
}

export type ThemePayload = {
  themeId?: string
  themeVersion?: string
  site?: ThemeSite
  page?: ThemePage
  seo?: ThemeSeo
  floors?: ThemeFloor[]
  assetBaseUrl?: string
  /** Preview-only extras */
  block?: { type?: string; props?: Record<string, unknown> }
}

/** Required theme package export for render.sites (module mode). */
export type ThemeRenderPage = (payload: ThemePayload) => Promise<string> | string
