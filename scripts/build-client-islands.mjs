/**
 * Клиентские React-islands → js/islands/*.js (ESM, без хешей — удобно для S3 asset_base).
 *   node scripts/build-client-islands.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as vite from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'js', 'islands')

fs.mkdirSync(outDir, { recursive: true })

await vite.build({
  configFile: false,
  root,
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: false,
    sourcemap: false,
    minify: true,
    assetsInlineLimit: 0,
    lib: {
      entry: path.join(root, 'src/islands/catalog/mount.tsx'),
      name: 'KlassikaCatalogIsland',
      formats: ['es'],
      fileName: () => 'catalog.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  esbuild: {
    jsx: 'automatic',
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
})

// Картинки темы живут в /images — не копируем их в js/islands.
const strayImages = path.join(outDir, 'images')
if (fs.existsSync(strayImages)) {
  fs.rmSync(strayImages, { recursive: true, force: true })
  console.log('build-client-islands: removed stray js/islands/images')
}

console.log(`build-client-islands: ${path.relative(root, path.join(outDir, 'catalog.js'))}`)
