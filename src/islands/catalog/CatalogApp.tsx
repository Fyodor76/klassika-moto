import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'
import type { CatalogLabels, CatalogMountProps, CatalogProduct } from './types'
import { bindProductGalleries, productCardHtml } from '../../../js/product-card.js'

type SortMode = 'default' | 'price_asc' | 'price_desc'

const TAB_ICONS: Record<string, string> = {
  moto: 'images/icons/icon-moto.png',
  atv: 'images/icons/icon-atv.png',
  snow: 'images/icons/icon-snow.png',
}

function assetUrl(base: string, rel: string) {
  if (!rel) return ''
  if (/^https?:\/\//i.test(rel)) return rel
  const root = base.endsWith('/') ? base : `${base}/`
  return `${root}${rel.replace(/^\//, '')}`
}

function money(value: number | null | undefined) {
  if (value == null) return 'Цена по запросу'
  return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`
}

function parsePrice(raw: string) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (!digits) return null
  const value = Number(digits)
  return Number.isFinite(value) ? value : null
}

function formatPriceInput(raw: string) {
  const digits = String(raw || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  if (!digits) return ''
  return new Intl.NumberFormat('ru-RU').format(Number(digits))
}

function formatBound(value: number) {
  return new Intl.NumberFormat('ru-RU').format(value)
}

function modelsWord(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'модель'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'модели'
  return 'моделей'
}

function readQuery() {
  const params = new URLSearchParams(location.search)
  const categoryParam = params.get('category')
  const category =
    categoryParam && ['moto', 'atv', 'snow'].includes(categoryParam) ? categoryParam : 'moto'
  const brandsParam = params.get('brands')
  const brands = brandsParam
    ? brandsParam
        .split(',')
        .map((item) => decodeURIComponent(item.trim()))
        .filter(Boolean)
    : []
  return { category, brands }
}

export function CatalogApp({ assetBaseUrl, labels, products }: CatalogMountProps) {
  const initial = readQuery()
  const [category, setCategory] = useState(initial.category)
  const [brands, setBrands] = useState<string[]>(initial.brands)
  const [priceFrom, setPriceFrom] = useState<number | null>(null)
  const [priceTo, setPriceTo] = useState<number | null>(null)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sort, setSort] = useState<SortMode>('default')
  const [visibleLimit, setVisibleLimit] = useState(6)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [draftBrands, setDraftBrands] = useState<string[]>(initial.brands)
  const [draftFrom, setDraftFrom] = useState('')
  const [draftTo, setDraftTo] = useState('')
  const [draftStock, setDraftStock] = useState(false)

  const tabs = labels.tabs?.length
    ? labels.tabs
    : [
        { category: 'moto', label: 'Мотоциклы' },
        { category: 'atv', label: 'Квадроциклы' },
        { category: 'snow', label: 'Снегоходы' },
      ]

  const inCategory = useMemo(
    () => products.filter((item) => item.type === category),
    [products, category],
  )

  const brandOptions = useMemo(
    () => [...new Set(inCategory.map((item) => item.brand))].sort((a, b) => a.localeCompare(b, 'ru')),
    [inCategory],
  )

  const priceBounds = useMemo(() => {
    const prices = inCategory.map((item) => item.price).filter((price): price is number => price != null)
    if (!prices.length) return null
    return { min: Math.min(...prices), max: Math.max(...prices) }
  }, [inCategory])

  const draftCount = useMemo(() => {
    const from = parsePrice(draftFrom)
    const to = parsePrice(draftTo)
    return inCategory.filter((item) => {
      if (draftBrands.length && !draftBrands.includes(item.brand)) return false
      if (from != null && (item.price == null || item.price < from)) return false
      if (to != null && (item.price == null || item.price > to)) return false
      if (draftStock && !item.inStock) return false
      return true
    }).length
  }, [inCategory, draftBrands, draftFrom, draftTo, draftStock])

  const filtered = useMemo(() => {
    return inCategory.filter((item) => {
      if (brands.length && !brands.includes(item.brand)) return false
      if (priceFrom != null && (item.price == null || item.price < priceFrom)) return false
      if (priceTo != null && (item.price == null || item.price > priceTo)) return false
      if (inStockOnly && !item.inStock) return false
      return true
    })
  }, [inCategory, brands, priceFrom, priceTo, inStockOnly])

  const sorted = useMemo(() => {
    const list = filtered.slice()
    if (sort === 'default') return list
    list.sort((a, b) => {
      if (a.price == null) return 1
      if (b.price == null) return -1
      return sort === 'price_asc' ? a.price - b.price : b.price - a.price
    })
    return list
  }, [filtered, sort])

  const visible = sorted.slice(0, visibleLimit)

  const drawerRef = useRef<HTMLElement>(null)
  const drawerBodyRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startY: number; active: boolean } | null>(null)
  const [dragY, setDragY] = useState(0)

  const onDrawerTouchStart = (event: TouchEvent) => {
    if (!window.matchMedia('(max-width: 767px)').matches) return
    const body = drawerBodyRef.current
    const fromBody = body?.contains(event.target as Node)
    if (fromBody && body && body.scrollTop > 0) return
    dragRef.current = { startY: event.touches[0].clientY, active: false }
  }

  const onDrawerTouchMove = (event: TouchEvent) => {
    const drag = dragRef.current
    if (!drag) return
    const dy = event.touches[0].clientY - drag.startY
    if (dy <= 0) {
      if (drag.active) setDragY(0)
      return
    }
    drag.active = true
    setDragY(dy)
  }

  const onDrawerTouchEnd = () => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.active) return
    const height = drawerRef.current?.offsetHeight || 600
    if (dragY > Math.min(120, height * 0.2)) setDrawerOpen(false)
    setDragY(0)
  }

  const tabsRef = useRef<HTMLDivElement>(null)
  const [tabsFade, setTabsFade] = useState({ start: false, end: false })

  const syncTabsScroll = () => {
    const el = tabsRef.current
    if (!el) return
    const start = el.scrollLeft > 4
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    setTabsFade((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
  }

  useEffect(() => {
    const list = tabsRef.current
    if (!list) return
    syncTabsScroll()
    const observer = new ResizeObserver(syncTabsScroll)
    observer.observe(list)
    Array.from(list.children).forEach((tab) => observer.observe(tab))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const list = tabsRef.current
    const tab = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!list || !tab) return
    const fade = 36
    const listRect = list.getBoundingClientRect()
    const tabRect = tab.getBoundingClientRect()
    const left = tabRect.left - listRect.left + list.scrollLeft
    const right = tabRect.right - listRect.left + list.scrollLeft
    let target = list.scrollLeft
    if (left - fade < list.scrollLeft) target = left - fade
    else if (right + fade > list.scrollLeft + list.clientWidth) target = right + fade - list.clientWidth
    target = Math.max(0, Math.min(target, list.scrollWidth - list.clientWidth))
    if (Math.abs(target - list.scrollLeft) < 1) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' })
  }, [category])

  const onTabsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    let index = tabs.findIndex((tab) => tab.category === category)
    index =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? tabs.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    const next = tabs[index].category
    selectCategory(next)
    tabsRef.current?.querySelector<HTMLElement>(`[data-category="${next}"]`)?.focus({ preventScroll: true })
  }

  useEffect(() => {
    document.body.classList.toggle('catalog-page-locked', drawerOpen)
    return () => document.body.classList.remove('catalog-page-locked')
  }, [drawerOpen])

  const selectCategory = (next: string) => {
    setCategory(next)
    setBrands([])
    setVisibleLimit(6)
  }

  const openDrawer = () => {
    setDraftBrands(brands)
    setDraftFrom(priceFrom == null ? '' : formatPriceInput(String(priceFrom)))
    setDraftTo(priceTo == null ? '' : formatPriceInput(String(priceTo)))
    setDraftStock(inStockOnly)
    setDrawerOpen(true)
  }

  const applyDraft = () => {
    setBrands(draftBrands)
    setPriceFrom(parsePrice(draftFrom))
    setPriceTo(parsePrice(draftTo))
    setInStockOnly(draftStock)
    setVisibleLimit(6)
    setDrawerOpen(false)
  }

  const resetAll = () => {
    setBrands([])
    setPriceFrom(null)
    setPriceTo(null)
    setInStockOnly(false)
    setDraftBrands([])
    setDraftFrom('')
    setDraftTo('')
    setDraftStock(false)
    setVisibleLimit(6)
  }

  const chips: Array<{ key: string; label: string; clear: () => void }> = []
  brands.forEach((brand) =>
    chips.push({
      key: `brand:${brand}`,
      label: brand,
      clear: () => setBrands((prev) => prev.filter((item) => item !== brand)),
    }),
  )
  if (priceFrom != null) {
    chips.push({ key: 'from', label: `От ${money(priceFrom)}`, clear: () => setPriceFrom(null) })
  }
  if (priceTo != null) {
    chips.push({ key: 'to', label: `До ${money(priceTo)}`, clear: () => setPriceTo(null) })
  }
  if (inStockOnly) {
    chips.push({ key: 'stock', label: 'В наличии', clear: () => setInStockOnly(false) })
  }

  return (
    <div data-block="catalog_page" id="catalog-page" data-catalog-react>
      <section className="km-section km-section--flush km-section--cream catalog-page" aria-labelledby="catalog-page-title">
        <div className="km-container catalog-page__shell">
          <header className="catalog-page__intro">
            <span className="km-eyebrow km-eyebrow--muted" aria-hidden="true"></span>
            <h1 className="km-title catalog-page__title" id="catalog-page-title">
              {labels.title}
            </h1>
            <p className="km-lead catalog-page__lead">{labels.lead}</p>
          </header>

          <div
            className="catalog-page__tabs-wrap"
            data-fade-start={tabsFade.start || undefined}
            data-fade-end={tabsFade.end || undefined}
          >
          <div
            className="catalog-page__tabs"
            role="tablist"
            aria-label={labels.tabsLabel}
            ref={tabsRef}
            onScroll={syncTabsScroll}
            onKeyDown={onTabsKeyDown}
          >
            {tabs.map((tab, index) => {
              const selected = tab.category === category
              return (
                <button
                  key={tab.category}
                  type="button"
                  className="catalog-page__tab"
                  role="tab"
                  id={`catalog-tab-${tab.category}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  aria-controls="catalog-products"
                  data-category={tab.category}
                  onClick={() => selectCategory(tab.category)}
                >
                  <img
                    className="catalog-page__tab-icon"
                    src={assetUrl(assetBaseUrl, TAB_ICONS[tab.category] || TAB_ICONS.moto)}
                    alt=""
                    width={36}
                    height={22}
                  />
                  {tab.label}
                </button>
              )
            })}
          </div>
          </div>

          <div className="catalog-page__toolbar">
            <div className="catalog-page__toolbar-left">
              <button
                type="button"
                className="catalog-page__filter-open"
                aria-haspopup="dialog"
                aria-controls="catalog-filter-drawer"
                onClick={openDrawer}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16"></path>
                  <circle cx="9" cy="6" r="2"></circle>
                  <circle cx="15" cy="12" r="2"></circle>
                  <circle cx="8" cy="18" r="2"></circle>
                </svg>
                {labels.filtersLabel}
              </button>
              <span className="catalog-page__count" aria-live="polite">
                Найдено: {sorted.length}
              </span>
            </div>
            <label className="catalog-page__sort">
              <span>{labels.sortLabel}</span>
              <select
                aria-label="Сортировка по цене"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortMode)}
              >
                <option value="default">{labels.sortDefault}</option>
                <option value="price_asc">{labels.sortAsc}</option>
                <option value="price_desc">{labels.sortDesc}</option>
              </select>
            </label>
          </div>

          <div className="catalog-page__chips" hidden={chips.length === 0}>
            {chips.map((chip) => (
              <span key={chip.key} className="catalog-page__chip">
                {chip.label}{' '}
                <button type="button" aria-label={`Удалить фильтр ${chip.label}`} onClick={chip.clear}>
                  ×
                </button>
              </span>
            ))}
          </div>

          <div
            className="catalog-page__grid"
            id="catalog-products"
            role="tabpanel"
            aria-labelledby={`catalog-tab-${category}`}
            aria-live="polite"
          >
            {visible.length === 0 ? (
              <div className="catalog-page__empty">
                <h2>{labels.emptyTitle}</h2>
                <p>{labels.emptyText}</p>
                <button type="button" onClick={resetAll}>
                  {labels.emptyResetLabel}
                </button>
              </div>
            ) : (
              visible.map((item) => (
                <ProductCard key={item.id} item={item} assetBaseUrl={assetBaseUrl} />
              ))
            )}
          </div>

          <div className="catalog-page__load" hidden={sorted.length <= visibleLimit}>
            <button
              type="button"
              className="catalog-page__load-btn"
              hidden={sorted.length <= visibleLimit}
              onClick={() => setVisibleLimit((n) => n + 6)}
            >
              {labels.loadMoreLabel}{' '}
              <svg className="km-arrow km-arrow--down" viewBox="0 0 12 16" aria-hidden="true" focusable="false">
                <path d="M6 1v13M1.5 9.5 6 14l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
              </svg>
            </button>
            <span className="catalog-page__loaded">
              {sorted.length
                ? `Показано ${Math.min(sorted.length, visibleLimit)} из ${sorted.length}`
                : ''}
            </span>
          </div>
        </div>
      </section>

      <div
        className={`catalog-page__overlay${drawerOpen ? ' is-open' : ''}`}
        aria-hidden={drawerOpen ? 'false' : 'true'}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        ref={drawerRef}
        className={`catalog-page__drawer${drawerOpen ? ' is-open' : ''}${dragY ? ' is-dragging' : ''}`}
        id="catalog-filter-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-filter-title"
        aria-hidden={drawerOpen ? 'false' : 'true'}
        style={dragY ? { transform: `translateY(${dragY}px)` } : undefined}
        onTouchStart={onDrawerTouchStart}
        onTouchMove={onDrawerTouchMove}
        onTouchEnd={onDrawerTouchEnd}
        onTouchCancel={onDrawerTouchEnd}
      >
        <div className="catalog-page__drawer-head">
          <h2 id="catalog-filter-title">{labels.filtersTitle}</h2>
          <button
            type="button"
            className="catalog-page__drawer-close"
            aria-label={labels.closeFiltersLabel}
            onClick={() => setDrawerOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="catalog-page__drawer-body" ref={drawerBodyRef}>
          <fieldset>
            <legend>{labels.brandLegend}</legend>
            <div className="catalog-page__brand-list">
              {brandOptions.map((brand) => {
                const id = `catalog-brand-${brand}`
                const checked = draftBrands.includes(brand)
                return (
                  <label key={brand} className="catalog-page__brand-check" htmlFor={id}>
                    <input
                      id={id}
                      type="checkbox"
                      value={brand}
                      checked={checked}
                      onChange={() =>
                        setDraftBrands((prev) =>
                          checked ? prev.filter((item) => item !== brand) : [...prev, brand],
                        )
                      }
                    />
                    {brand}
                  </label>
                )
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend>{labels.priceLegend}</legend>
            <div className="catalog-page__range">
              <label>
                От
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={priceBounds ? formatBound(priceBounds.min) : labels.priceFromPlaceholder}
                  value={draftFrom}
                  onChange={(event) => setDraftFrom(formatPriceInput(event.target.value))}
                />
              </label>
              <label>
                До
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={priceBounds ? formatBound(priceBounds.max) : labels.priceToPlaceholder}
                  value={draftTo}
                  onChange={(event) => setDraftTo(formatPriceInput(event.target.value))}
                />
              </label>
            </div>
          </fieldset>
          <fieldset>
            <label className="catalog-page__stock-row">
              {labels.stockLabel}
              <span className="catalog-page__switch">
                <input
                  type="checkbox"
                  checked={draftStock}
                  onChange={(event) => setDraftStock(event.target.checked)}
                />
                <i aria-hidden="true"></i>
              </span>
            </label>
          </fieldset>
        </div>
        <div className="catalog-page__drawer-foot">
          <button
            type="button"
            className="catalog-page__reset"
            onClick={() => {
              setDraftBrands([])
              setDraftFrom('')
              setDraftTo('')
              setDraftStock(false)
            }}
          >
            {labels.resetLabel}
          </button>
          <button type="button" className="catalog-page__apply" onClick={applyDraft}>
            Показать {draftCount} {modelsWord(draftCount)}
          </button>
        </div>
      </aside>
    </div>
  )
}

function ProductCard({ item, assetBaseUrl }: { item: CatalogProduct; assetBaseUrl: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const html = useMemo(
    () =>
      productCardHtml(item, {
        imageUrl: (src: string) => assetUrl(assetBaseUrl, src),
        titleTag: 'h2',
      }),
    [item, assetBaseUrl],
  )
  useEffect(() => {
    bindProductGalleries(ref.current)
  }, [html])
  return <div ref={ref} className="product-slot" dangerouslySetInnerHTML={{ __html: html }} />
}
