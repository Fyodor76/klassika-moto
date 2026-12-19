/**
 * Render-пакет для render.sites: Astro Container SSR-бандл.
 *   node scripts/pack-theme-render.mjs → dist/theme-render.tgz
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'dist', 'theme-render')
const tarball = path.join(root, 'dist', 'theme-render.tgz')
const ssrFile = path.join(root, 'dist', 'ssr', 'render.js')

execFileSync(process.execPath, [path.join(root, 'scripts', 'build-client-islands.mjs')], {
  cwd: root,
  stdio: 'inherit',
})
execFileSync(process.execPath, [path.join(root, 'scripts', 'embed-theme-data.mjs')], {
  cwd: root,
  stdio: 'inherit',
})
execFileSync(process.execPath, [path.join(root, 'scripts', 'build-ssr-bundle.mjs')], {
  cwd: root,
  stdio: 'inherit',
})

if (!fs.existsSync(ssrFile)) {
  throw new Error(`pack-theme-render: missing SSR bundle ${ssrFile}`)
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

fs.copyFileSync(ssrFile, path.join(outDir, 'render.js'))
fs.copyFileSync(path.join(root, 'theme.manifest.json'), path.join(outDir, 'theme.manifest.json'))
const contract = path.join(root, 'THEME_CONTRACT.md')
if (fs.existsSync(contract)) {
  fs.copyFileSync(contract, path.join(outDir, 'THEME_CONTRACT.md'))
}

fs.writeFileSync(
  path.join(outDir, 'THEME_RENDER_PACKAGE.json'),
  JSON.stringify(
    {
      id: 'klassika-moto',
      packedAt: new Date().toISOString(),
      entrypoint: 'render.js',
      previewEntrypoint: 'render.js',
      renderer: 'astro-container-ssr',
    },
    null,
    2,
  ),
)

fs.mkdirSync(path.dirname(tarball), { recursive: true })
fs.rmSync(tarball, { force: true })
execFileSync('tar', ['-czf', tarball, '-C', outDir, '.'], { stdio: 'inherit' })
console.log(`packed ${tarball} (${Math.round(fs.statSync(tarball).size / 1024)} KB)`)
