import { createRoot } from 'react-dom/client'
import { CatalogApp } from './CatalogApp'
import type { CatalogMountProps } from './types'
import { PRODUCTS } from '../../../js/data/products.js'

export function mountCatalog(root: HTMLElement, props?: Partial<CatalogMountProps>) {
  const labelsNode = document.getElementById('catalog-react-props')
  let fromDom: Partial<CatalogMountProps> = {}
  if (labelsNode?.textContent) {
    try {
      fromDom = JSON.parse(labelsNode.textContent) as Partial<CatalogMountProps>
    } catch {
      fromDom = {}
    }
  }

  const merged: CatalogMountProps = {
    assetBaseUrl: String(props?.assetBaseUrl || fromDom.assetBaseUrl || '/'),
    labels: (props?.labels || fromDom.labels) as CatalogMountProps['labels'],
    products: (props?.products || fromDom.products || PRODUCTS) as CatalogMountProps['products'],
  }

  if (!merged.labels) {
    throw new Error('catalog island: missing labels')
  }

  createRoot(root).render(<CatalogApp {...merged} />)
}

export default mountCatalog
