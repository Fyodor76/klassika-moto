# klassika-moto

Тема «Классика Мото» для DealerCMS (`themeId`: `klassika-moto`). Лендинг мотосалона, рендер — Astro Container SSR.

## Структура

| Путь | Зачем |
| --- | --- |
| `manifest/` | **Источник правды**: мета темы, страницы, блоки |
| `theme.manifest.json` | Сборка из `manifest/` (для каталога/CI) — не править руками |
| `src/render/containerEntry.ts` | Astro Container → HTML (`PageDocument`) |
| `src/components/blocks/` | Разметка блоков (`.astro`) |
| `src/blocks/registry.ts` | type → компонент |
| `css/` | `style.css` → `ui.css` + `pages/*` + `home/*` |
| `images/`, `js/`, `app.js` | Браузерная статика (S3 при publish); `app.js` → `js/site.js` |
| `src/islands/` | React islands (каталог); сборка → `js/islands/*.js` |
| `fixtures/*.json` | Страницы для `astro dev` и smoke |

### Манифест

```
manifest/
  theme.json           # id, version, package, panelSettings, …
  pages/
    home.json          # uri, title, blocks[], order
    katalog.json
    …
  blocks/
    hero.json          # type, title, fields, defaultProps
    model_page.json
    …
```

Сборка: `npm run build:manifest` → корневой `theme.manifest.json`.  
`embed` / `build:ssr` / bump версии вызывают сборку сами.

Новая страница: файл в `manifest/pages/`, блоки при необходимости в `manifest/blocks/` + компонент в `src/components/blocks/`.

## Локально

Дефолтный npm registry — приватный, публичные пакеты ставим с явным `--registry`:

```bash
npm install --registry https://registry.npmjs.org/
npm run build:manifest
npm run dev           # http://127.0.0.1:4322/
npm run build:islands # React → js/islands/catalog.js
npm run smoke:render  # islands + SSR + проверка рендера
npm test
```

## Публикация

Push в default branch / tag → CI: `validate` → `pack:render` → upload S3 (`render.tgz` + `css/` + `images/` + `js/` + `app.js`) → publish манифеста.

Перед релизом: `npm run version:patch`.

Нужны group CI vars: `DEALERCMS_S3_*` / `DEALERCMS_FRONTEND_PUBLIC_BASE`, project: `THEME_PUBLISH_TOKEN`.
