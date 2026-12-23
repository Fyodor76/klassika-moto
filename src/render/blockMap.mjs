export const KNOWN_BLOCK_TYPES = [
  'site_nav',
  'hero',
  'journey_showcase',
  'catalog_preview',
  'brands_marquee',
  'buyers',
  'news_offers',
  'consult_form',
  'salon_contacts',
  'site_footer',
  'site_chrome',
  'about_page',
  'contacts_page',
  'credit_page',
  'delivery_page',
  'brands_page',
  'not_found',
  'news_page',
  'news_article',
  'catalog_page',
  'model_page',
  'cookie_page',
  'personal_data_page',
  'personal_data_consent_page',
]

export function isKnownBlockType(type) {
  return KNOWN_BLOCK_TYPES.includes(type)
}

export function normalizeFloors(floors) {
  if (!Array.isArray(floors)) return []
  return floors.filter((floor) => floor && typeof floor.type === 'string' && floor.type.trim())
}
