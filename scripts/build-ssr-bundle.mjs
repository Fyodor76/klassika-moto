/**
 * SSR-бандл темы: Container + .astro → dist/ssr/render.js (без Vite в runtime).
 *   node scripts/build-ssr-bundle.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import * as vite from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'dist', 'ssr')
const entry = path.join(root, 'src', 'render', 'containerEntry.ts')

const nm = path.join(root, 'node_modules', 'astro', 'dist')
const { resolveConfig } = await import(pathToFileURL(path.join(nm, 'core/config/config.js')).href)
const { createSettings } = await import(pathToFileURL(path.join(nm, 'core/config/settings.js')).href)
const { createVite } = await import(pathToFileURL(path.join(nm, 'core/create-vite.js')).href)
const { Logger } = await import(pathToFileURL(path.join(nm, 'core/logger/core.js')).href)
const { nodeLogDestination } = await import(pathToFileURL(path.join(nm, 'core/logger/node.js')).href)

const { astroConfig } = await resolveConfig({ cwd: root, cmd: 'build' })
const settings = await createSettings(astroConfig, root)
const logger = new Logger({ level: 'warn', dest: nodeLogDestination })

const astroVite = await createVite(
  {},
  {
    settings,
    logger,
    mode: 'production',
    command: 'build',
    sync: false,
  },
)

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

const nodeExternals = [
  /^node:/,
  'fs',
  'path',
  'url',
  'os',
  'crypto',
  'stream',
  'util',
  'events',
  'buffer',
  'module',
  'assert',
  'http',
  'https',
  'zlib',
  'tty',
  'net',
  'child_process',
  'worker_threads',
  'perf_hooks',
  'async_hooks',
  'fsevents',
]

await vite.build({
  ...astroVite,
  configFile: false,
  // Полный бандл: render.sites импортирует один render.js без node_modules темы.
  ssr: {
    ...(astroVite.ssr || {}),
    noExternal: true,
    external: nodeExternals,
  },
  build: {
    ...astroVite.build,
    ssr: true,
    ssrEmitAssets: false,
    minify: false,
    sourcemap: false,
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: entry,
      output: {
        entryFileNames: 'render.js',
        format: 'es',
        exports: 'named',
      },
      external: nodeExternals,
    },
  },
  logLevel: 'warn',
})

const outFile = path.join(outDir, 'render.js')
if (!fs.existsSync(outFile)) {
  throw new Error(`build-ssr-bundle: missing ${outFile}`)
}
console.log(`ssr bundle: ${outFile} (${Math.round(fs.statSync(outFile).size / 1024)} KB)`)
