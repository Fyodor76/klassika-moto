/** Join theme asset path with assetBaseUrl from payload. */
export function themeAsset(assetBaseUrl: string | undefined, rel: string) {
  const base = String(assetBaseUrl || '/').trim() || '/'
  const root = base.endsWith('/') ? base : `${base}/`
  const pathRel = String(rel || '').replace(/^\//, '')
  return `${root}${pathRel}`
}
