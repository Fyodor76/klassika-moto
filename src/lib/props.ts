import { themeAsset } from './assets'
import { mediaUrl } from '../render/mediaUrl.mjs'

/** Props блока поверх дефолтов компонента (пустые/битые значения → дефолт). */
export function mergeProps<T extends Record<string, unknown>>(
  defaults: T,
  incoming: Record<string, unknown> | undefined,
): T {
  const safe =
    incoming && typeof incoming === 'object' && !Array.isArray(incoming) ? incoming : {}
  const next: Record<string, unknown> = { ...defaults }
  for (const [key, value] of Object.entries(safe)) {
    if (value === undefined || value === null) continue
    next[key] = value
  }
  return next as T
}

/** Подпись из CMS без стрелки по краям — стрелку рисует `Arrow`. */
export function stripArrow(label: unknown): string {
  return String(label ?? '')
    .replace(/^\s*[←⟵]\s*/u, '')
    .replace(/\s*[→↗⟶↓]\s*$/u, '')
}

/** Массив из CMS либо дефолтный, если пришёл пустой / не массив. */
export function list<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : fallback
}

/** Pack строк из CMS (`{ text }` / `{ html }` / string) → string[]. */
export function textList(value: unknown, fallback: string[]): string[] {
  const raw = list<unknown>(value, fallback)
  return raw
    .map((item) => {
      if (typeof item === 'string') return item
      if (item && typeof item === 'object') {
        const row = item as Record<string, unknown>
        if (typeof row.text === 'string') return row.text
        if (typeof row.html === 'string') return row.html
        if (typeof row.value === 'string') return row.value
      }
      return ''
    })
    .filter((item) => item.trim().length > 0)
}

/**
 * Картинка из props: media id / CDN URL / объект медиатеки / относительный путь темы
 * (`images/...` → assetBaseUrl).
 */
export function resolveImage(value: unknown, assetBaseUrl?: string): string {
  const base = String(assetBaseUrl || '/')
  const viaMedia = mediaUrl(value, base)
  if (viaMedia) return viaMedia
  if (typeof value === 'string' && value.trim()) return themeAsset(base, value.trim())
  return ''
}
