import SiteNav from '../components/blocks/SiteNav.astro'
import Hero from '../components/blocks/Hero.astro'
import JourneyShowcase from '../components/blocks/JourneyShowcase.astro'
import CatalogPreview from '../components/blocks/CatalogPreview.astro'
import BrandsMarquee from '../components/blocks/BrandsMarquee.astro'
import Buyers from '../components/blocks/Buyers.astro'
import NewsOffers from '../components/blocks/NewsOffers.astro'
import ConsultForm from '../components/blocks/ConsultForm.astro'
import SalonContacts from '../components/blocks/SalonContacts.astro'
import SiteFooter from '../components/blocks/SiteFooter.astro'
import SiteChrome from '../components/blocks/SiteChrome.astro'
import AboutPage from '../components/blocks/AboutPage.astro'
import ContactsPage from '../components/blocks/ContactsPage.astro'
import CreditPage from '../components/blocks/CreditPage.astro'
import DeliveryPage from '../components/blocks/DeliveryPage.astro'
import BrandsPage from '../components/blocks/BrandsPage.astro'
import NotFound from '../components/blocks/NotFound.astro'
import NewsPage from '../components/blocks/NewsPage.astro'
import NewsArticle from '../components/blocks/NewsArticle.astro'
import CatalogPage from '../components/blocks/CatalogPage.astro'
import ModelPage from '../components/blocks/ModelPage.astro'
import CookiePage from '../components/blocks/CookiePage.astro'
import PersonalDataPage from '../components/blocks/PersonalDataPage.astro'
import PersonalDataConsentPage from '../components/blocks/PersonalDataConsentPage.astro'
import UnknownBlock from '../components/blocks/UnknownBlock.astro'

/** type → Astro component (single registry for BlockList / Container). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const blockRegistry: Record<string, any> = {
  site_nav: SiteNav,
  hero: Hero,
  journey_showcase: JourneyShowcase,
  catalog_preview: CatalogPreview,
  brands_marquee: BrandsMarquee,
  buyers: Buyers,
  news_offers: NewsOffers,
  consult_form: ConsultForm,
  salon_contacts: SalonContacts,
  site_footer: SiteFooter,
  site_chrome: SiteChrome,
  about_page: AboutPage,
  contacts_page: ContactsPage,
  credit_page: CreditPage,
  delivery_page: DeliveryPage,
  brands_page: BrandsPage,
  not_found: NotFound,
  news_page: NewsPage,
  news_article: NewsArticle,
  catalog_page: CatalogPage,
  model_page: ModelPage,
  cookie_page: CookiePage,
  personal_data_page: PersonalDataPage,
  personal_data_consent_page: PersonalDataConsentPage,
}

export function resolveBlock(type: string) {
  const key = String(type || '').trim()
  return blockRegistry[key] ?? UnknownBlock
}
