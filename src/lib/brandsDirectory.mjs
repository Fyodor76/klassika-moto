/** Справочник брендов для страницы /brendy (SSR). Каталог и остатки — отдельно. */
export const BRANDS_DIRECTORY = [
  {
    name: 'HiSUN',
    categories: ['atv'],
    categoryLabel: 'Квадроциклы · Багги',
    logo: 'images/brands/marquee/hisun.png',
    logoScale: 1.25,
    logoContrast: true,
    desc: 'Производитель мототехники с многолетней историей. Выпускает ATV и UTV под брендом HiSUN с 2003 года.',
    catalogHref: '/katalog?brands=HiSUN',
  },
  {
    name: 'Таврида',
    categories: ['atv'],
    categoryLabel: 'Квадроциклы',
    logo: 'images/brands/marquee/tavrida.png',
    logoScale: 1.65,
    desc: 'Российский бренд техники, рассчитанной на сложные условия эксплуатации и бездорожье.',
    catalogHref: '/katalog?brands=%D0%A2%D0%B0%D0%B2%D1%80%D0%B8%D0%B4%D0%B0',
  },
  {
    name: 'Loncin',
    categories: ['atv'],
    categoryLabel: 'Квадроциклы',
    logo: null,
    fallbackLabel: 'LONCIN',
    desc: 'Производитель силовой и мототехники с более чем 30-летним опытом.',
    catalogHref: '/katalog?brands=Loncin',
  },
  {
    name: 'Русская Механика',
    categories: ['atv', 'snow'],
    categoryLabel: 'Квадроциклы · Снегоходы',
    logo: 'images/brands/marquee/russkaya-mekhanika.png',
    logoScale: 1.25,
    fallbackLabel: 'РМ',
    desc: 'Производитель снегоходов и мотовездеходов из Рыбинска.',
    catalogHref: '/katalog?brands=%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B0%D1%8F%20%D0%9C%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D0%BA%D0%B0',
  },
  {
    name: 'HND',
    categories: ['atv'],
    categoryLabel: 'Квадроциклы',
    logo: 'images/brands/marquee/hnd.png',
    logoScale: 1.2,
    desc: 'Бренд, созданный командой российского дистрибьютора мототехники Honda.',
    catalogHref: '/katalog?brands=HND',
  },
  {
    name: 'Honda',
    categories: ['moto'],
    categoryLabel: 'Мотоциклы',
    logo: 'images/brands/marquee/honda.png',
    logoScale: 1.55,
    desc: 'Японский производитель мототехники с историей с 1948 года.',
    catalogHref: '/katalog?brands=Honda',
  },
  {
    name: 'Progasi',
    categories: ['moto'],
    categoryLabel: 'Мотоциклы · Эндуро',
    logo: 'images/brands/marquee/progasi.png',
    logoScale: 1.4,
    logoContrast: true,
    desc: 'Бренд эндуро-мотоциклов и питбайков, основанный в Испании.',
    catalogHref: '/katalog?brands=Progasi',
  },
  {
    name: 'QJMOTOR',
    categories: ['moto'],
    categoryLabel: 'Мотоциклы',
    logo: 'images/brands/marquee/qjmotor.png',
    logoScale: 1.12,
    desc: 'Производитель мотоциклов и двигателей, основанный в 1985 году. Входит в Geely Technology Group.',
    catalogHref: '/katalog?brands=QJMOTOR',
  },
  {
    name: 'Benelli',
    categories: ['moto'],
    categoryLabel: 'Мотоциклы',
    logo: 'images/brands/marquee/benelli.png',
    logoScale: 1.45,
    logoContrast: true,
    desc: 'Итальянская мотоциклетная марка, история которой начинается в 1911 году.',
    catalogHref: '/katalog?brands=Benelli',
  },
]

export function brandsCountLabel(n) {
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 14) return `${n} марок`
  if (n % 10 === 1) return `${n} марка`
  if (n % 10 >= 2 && n % 10 <= 4) return `${n} марки`
  return `${n} марок`
}
