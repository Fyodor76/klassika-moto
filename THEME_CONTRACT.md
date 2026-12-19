# Theme render contract

## Главное правило

**`render.sites` не знает тему.** Не Astro, не Next, не смысл блоков.

1. `themeId` → каталог БД (`entrypoint`, `artifact_url`, `asset_base_url`)
2. скачать/распаковать artifact
3. `import(entrypoint).renderPage(payload)` → HTML

Payload opaque: `site`, `page`, `seo`, `floors[{ id, type, props }]`, `assetBaseUrl`.

Типы блоков смотрит **панель/CMS** (манифест), не рендер.

## Entrypoint

```ts
renderPage(payload): Promise<string> | string
previewPage / previewBlock — отдельный preview_entrypoint
```

## Klassika Moto (внутри пакета)

Publish = Astro Container SSR-бандл:

1. `src/render/containerEntry.ts` → `PageDocument` → `BlockList` → `blockRegistry`
2. `npm run build:ssr` / `pack:render` → один файл `render.js` (без Vite/fs в runtime)
3. artifact entrypoint / preview_entrypoint: `render.js`

Локально `src/render/renderPage.mjs` и `preview.mjs` грузят тот же `dist/ssr/render.js`.

Разметка блоков — в `src/components/blocks/*.astro`.  
`embed:theme` вшивает только `defaultProps` / `THEME_VERSION` из манифеста.

Браузерная статика (`css/`, `images/`, `app.js`) заливается на S3 рядом с артефактом; `asset_base_url = …/themes/klassika-moto/{version}/`.
