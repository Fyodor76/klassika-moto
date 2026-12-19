import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Отдаёт css/images/assets/fonts/app.js из корня темы в `astro dev`
 * без копирования в public/ (исходники остаются на месте).
 */
export default function serveThemeStatic(rootDir) {
  const folders = ['css', 'images', 'js', 'assets', 'fonts']
  const files = [
    'app.js',
    'privacy-policy.html',
    'personal-data-consent.html',
    'personal-data-policy.html',
    'cookie.html',
    'requisites.html',
  ]

  return {
    name: 'serve-theme-static',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] || ''
        const clean = decodeURIComponent(url)

        for (const folder of folders) {
          if (clean === `/${folder}` || clean.startsWith(`/${folder}/`)) {
            const filePath = path.join(rootDir, clean.slice(1))
            if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
              next()
              return
            }
            res.statusCode = 200
            const ext = path.extname(filePath).toLowerCase()
            const types = {
              '.css': 'text/css; charset=utf-8',
              '.js': 'text/javascript; charset=utf-8',
              '.svg': 'image/svg+xml',
              '.woff2': 'font/woff2',
              '.woff': 'font/woff',
              '.webp': 'image/webp',
              '.png': 'image/png',
              '.jpg': 'image/jpeg',
              '.jpeg': 'image/jpeg',
              '.ico': 'image/x-icon',
              '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            }
            res.setHeader('Content-Type', types[ext] || 'application/octet-stream')
            fs.createReadStream(filePath).pipe(res)
            return
          }
        }

        for (const file of files) {
          if (clean === `/${file}`) {
            const filePath = path.join(rootDir, file)
            if (!fs.existsSync(filePath)) {
              next()
              return
            }
            res.statusCode = 200
            res.setHeader(
              'Content-Type',
              file.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8',
            )
            fs.createReadStream(filePath).pipe(res)
            return
          }
        }

        next()
      })
    },
  }
}
