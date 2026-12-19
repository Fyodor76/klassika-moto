import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import serveStatic from './scripts/vite-serve-theme-static.mjs'

const root = path.dirname(fileURLToPath(import.meta.url))

// React islands собираются отдельно (`npm run build:islands` → js/islands/*.js).
// @astrojs/react в integrations не подключаем: vite-react-refresh ломает Astro client в dev.
export default defineConfig({
  srcDir: 'src',
  publicDir: 'public',
  outDir: 'dist/site',
  server: {
    host: '127.0.0.1',
    port: 4322,
  },
  build: {
    format: 'directory',
  },
  vite: {
    plugins: [serveStatic(root)],
    server: {
      host: '127.0.0.1',
      port: 4322,
      strictPort: true,
      fs: {
        allow: ['.'],
      },
    },
  },
  devToolbar: {
    enabled: false,
  },
})
