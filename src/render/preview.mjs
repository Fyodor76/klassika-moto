/**
 * Preview entrypoint → тот же Astro SSR-бандл, что и renderPage.
 */
import { access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ssrPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist/ssr/render.js')

let cached

async function loadSsr() {
  if (cached) return cached
  try {
    await access(ssrPath)
  } catch {
    throw new Error(
      `SSR bundle missing at ${ssrPath}. Run: node scripts/embed-theme-data.mjs && node scripts/build-ssr-bundle.mjs`,
    )
  }
  cached = await import(pathToFileURL(ssrPath).href)
  return cached
}

export async function previewPage(payload = {}) {
  const mod = await loadSsr()
  return mod.previewPage(payload)
}

export async function previewBlock(payload = {}) {
  const mod = await loadSsr()
  return mod.previewBlock(payload)
}

export async function renderPage(payload = {}) {
  const mod = await loadSsr()
  return mod.renderPage(payload)
}

export async function renderBlockPreview(payload = {}) {
  const mod = await loadSsr()
  return mod.renderBlockPreview(payload)
}
