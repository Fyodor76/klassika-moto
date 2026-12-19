import { readBlockDefaults } from './embeddedThemeData.mjs'

/** Merge CMS props over manifest defaults (arrays merge by index). */
export function mergeBlockProps(current, type) {
  const defaults = readBlockDefaults(type)
  const safe =
    current && typeof current === 'object' && !Array.isArray(current) ? current : {}
  const next = { ...defaults, ...safe }
  for (const key of Object.keys(defaults)) {
    const def = defaults[key]
    const cur = safe[key]
    if (!Array.isArray(def) || def.length === 0) continue
    if (!Array.isArray(cur) || cur.length === 0) {
      next[key] = def
      continue
    }
    next[key] = cur.map((item, index) => {
      const base =
        def[index] && typeof def[index] === 'object' && !Array.isArray(def[index])
          ? def[index]
          : null
      if (!base || !item || typeof item !== 'object' || Array.isArray(item)) return item
      const merged = { ...base, ...item }
      for (const field of Object.keys(base)) {
        const curVal = item[field]
        if (curVal === undefined || curVal === null || curVal === '') {
          merged[field] = base[field]
        }
      }
      return merged
    })
  }
  return next
}

/** @deprecated no-op; defaults are embedded */
export function clearBlockDefaultsCache() {}
