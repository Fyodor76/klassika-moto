export type CatalogColor = {
  hex: string
  label: string
}

export type CatalogProduct = {
  id: string
  type: 'moto' | 'atv' | 'snow' | string
  brand: string
  name: string
  title: string
  price: number | null
  priceLabel?: string
  inStock: boolean
  displacement: string
  power: string
  colors?: CatalogColor[]
  gallery?: string[]
  fallback?: string
  href: string
  photoScale?: number
}

export type CatalogTab = { category: string; label: string }

export type CatalogLabels = {
  eyebrow: string
  title: string
  lead: string
  tabsLabel: string
  tabs: CatalogTab[]
  filtersLabel: string
  filtersTitle: string
  closeFiltersLabel: string
  brandLegend: string
  priceLegend: string
  priceFromPlaceholder: string
  priceToPlaceholder: string
  stockLabel: string
  resetLabel: string
  applyLabel: string
  sortLabel: string
  sortDefault: string
  sortAsc: string
  sortDesc: string
  loadMoreLabel: string
  emptyTitle: string
  emptyText: string
  emptyResetLabel: string
}

export type CatalogMountProps = {
  assetBaseUrl: string
  labels: CatalogLabels
  products: CatalogProduct[]
}
