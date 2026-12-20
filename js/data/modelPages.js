/**
 * Мок-контент PDP для /katalog/<slug>.
 * Используется fixtures + синхронизация href в PRODUCTS.
 */

function gallery(folder, count, title) {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, '0')
    return { src: `images/models/${folder}/${n}.jpg`, alt: `${title} — ракурс ${i + 1}` }
  })
}

function similar(...items) {
  return items
}

/** @type {Record<string, { productId: string, seo: { title: string, description: string }, props: Record<string, unknown> }>} */
export const MODEL_PAGES = {
  'honda-nx200': {
    productId: 'nx200',
    seo: {
      title: 'Honda NX200 — Классика Мото',
      description:
        'Honda NX200 в салоне «Классика Мото»: цена, характеристики, наличие. Город и лёгкие поездки.',
    },
    props: {
      crumbHome: 'Главная',
      crumbHomeHref: '/',
      crumbCatalog: 'Каталог',
      crumbCatalogHref: '/katalog',
      crumbBrand: 'Honda',
      crumbBrandHref: '/katalog?brands=Honda',
      crumbCurrent: 'NX200',
      categoryLabel: 'Мотоциклы',
      brandLabel: 'Honda',
      title: 'NX200',
      stockLabel: 'В салоне',
      inStock: true,
      priceLabel: '399 900 ₽',
      lead: 'Лёгкий и понятный мотоцикл для города: спокойная посадка, экономичный мотор и запас хода для ежедневных поездок.',
      requestLabel: 'Договориться об осмотре',
      requestId: 'nx200',
      callLabel: 'Позвонить',
      phoneHref: 'tel:+78123369888',
      aboutTitle: 'О модели',
      aboutParagraphs: [
        {
          text: 'NX200 ориентирован на городской ритм: узкий руль, предсказуемая реакция на газ и умеренный вес помогают уверенно чувствовать себя в потоке.',
        },
        {
          text: 'В салоне можно оценить посадку и комплектацию вживую. Перед покупкой уточним наличие цвета и сроки подготовки к выдаче.',
        },
      ],
      specsTitle: 'Характеристики',
      similarTitle: 'Похожие модели',
      moreLabel: 'Другие мотоциклы',
      moreHref: '/katalog?category=moto',
      gallery: gallery('nx200', 5, 'Honda NX200'),
      quickSpecs: [
        { label: 'Объём', value: '184', unit: 'см³' },
        { label: 'Мощность', value: '17,2', unit: 'л. с.' },
        { label: 'Привод', value: 'Цепь' },
        { label: 'Места', value: '2' },
      ],
      specGroups: [
        {
          title: 'Двигатель',
          rows: [
            { label: 'Тип', value: '4-тактный, 1 цилиндр' },
            { label: 'Рабочий объём', value: '184 см³' },
            { label: 'Мощность', value: '17,2 л. с.' },
            { label: 'Охлаждение', value: 'Воздушное' },
            { label: 'Подача топлива', value: 'Инжектор' },
          ],
        },
        {
          title: 'Ходовая',
          rows: [
            { label: 'Коробка', value: '6 передач' },
            { label: 'Привод', value: 'Цепной' },
            { label: 'Тормоза', value: 'Дисковые' },
            { label: 'Подвеска', value: 'Телескоп / маятник' },
          ],
        },
        {
          title: 'Оснащение',
          rows: [
            { label: 'Запуск', value: 'Электростартер' },
            { label: 'ABS', value: 'Есть' },
            { label: 'Приборка', value: 'Цифровая' },
            { label: 'Посадочные места', value: '2' },
          ],
        },
      ],
      similar: similar(
        {
          href: '/katalog/qjmotor-srk-400',
          title: 'QJMOTOR SRK 400',
          meta: '400 см³ · 41,4 л. с.',
          priceLabel: '499 000 ₽',
          image: 'images/models/srk400/01.jpg',
          alt: 'QJMOTOR SRK 400',
        },
        {
          href: '/katalog/benelli-trk-702-x',
          title: 'Benelli TRK 702 X',
          meta: '698 см³ · 76,8 л. с.',
          priceLabel: '789 000 ₽',
          image: 'images/models/trk702x/01.jpg',
          alt: 'Benelli TRK 702 X',
        },
      ),
    },
  },

  'qjmotor-srk-400': {
    productId: 'srk400',
    seo: {
      title: 'QJMOTOR SRK 400 — Классика Мото',
      description: 'QJMOTOR SRK 400 в «Классика Мото»: спорт-нейкед для города и загородных выездов.',
    },
    props: {
      crumbHome: 'Главная',
      crumbHomeHref: '/',
      crumbCatalog: 'Каталог',
      crumbCatalogHref: '/katalog',
      crumbBrand: 'QJMOTOR',
      crumbBrandHref: '/katalog?brands=QJMOTOR',
      crumbCurrent: 'SRK 400',
      categoryLabel: 'Мотоциклы',
      brandLabel: 'QJMOTOR',
      title: 'SRK 400',
      stockLabel: 'По запросу',
      inStock: false,
      priceLabel: '499 000 ₽',
      lead: 'Нейкед с живым откликом и посадкой ближе к спортивной — для тех, кто хочет динамики без лишнего пластика.',
      requestLabel: 'Уточнить наличие',
      requestId: 'srk400',
      callLabel: 'Позвонить',
      phoneHref: 'tel:+78123369888',
      aboutTitle: 'О модели',
      aboutParagraphs: [
        {
          text: 'SRK 400 сочетает компактную геометрию и мотор объёмом 400 см³: удобно в городе, при этом хватает запаса для трассы.',
        },
        {
          text: 'Перед визитом уточним комплектацию и сроки поставки. Можно оставить заявку — менеджер перезвонит с актуальным статусом.',
        },
      ],
      specsTitle: 'Характеристики',
      similarTitle: 'Похожие модели',
      moreLabel: 'Другие мотоциклы',
      moreHref: '/katalog?category=moto',
      gallery: gallery('srk400', 5, 'QJMOTOR SRK 400'),
      quickSpecs: [
        { label: 'Объём', value: '400', unit: 'см³' },
        { label: 'Мощность', value: '41,4', unit: 'л. с.' },
        { label: 'Привод', value: 'Цепь' },
        { label: 'Места', value: '2' },
      ],
      specGroups: [
        {
          title: 'Двигатель',
          rows: [
            { label: 'Тип', value: '4-тактный, 2 цилиндра' },
            { label: 'Рабочий объём', value: '400 см³' },
            { label: 'Мощность', value: '41,4 л. с.' },
            { label: 'Охлаждение', value: 'Жидкостное' },
            { label: 'Подача топлива', value: 'Инжектор' },
          ],
        },
        {
          title: 'Ходовая',
          rows: [
            { label: 'Коробка', value: '6 передач' },
            { label: 'Привод', value: 'Цепной' },
            { label: 'Тормоза', value: 'Дисковые, ABS' },
            { label: 'Подвеска', value: 'Перевёрнутая вилка' },
          ],
        },
        {
          title: 'Оснащение',
          rows: [
            { label: 'Запуск', value: 'Электростартер' },
            { label: 'ABS', value: 'Есть' },
            { label: 'Приборка', value: 'Цифровая' },
            { label: 'Посадочные места', value: '2' },
          ],
        },
      ],
      similar: similar(
        {
          href: '/katalog/honda-nx200',
          title: 'Honda NX200',
          meta: '184 см³ · 17,2 л. с.',
          priceLabel: '399 900 ₽',
          image: 'images/models/nx200/01.jpg',
          alt: 'Honda NX200',
        },
        {
          href: '/katalog/benelli-trk-702-x',
          title: 'Benelli TRK 702 X',
          meta: '698 см³ · 76,8 л. с.',
          priceLabel: '789 000 ₽',
          image: 'images/models/trk702x/01.jpg',
          alt: 'Benelli TRK 702 X',
        },
      ),
    },
  },

  'benelli-trk-702-x': {
    productId: 'trk702x',
    seo: {
      title: 'Benelli TRK 702 X — Классика Мото',
      description: 'Benelli TRK 702 X в «Классика Мото»: туристический эндуро для дальних маршрутов.',
    },
    props: {
      crumbHome: 'Главная',
      crumbHomeHref: '/',
      crumbCatalog: 'Каталог',
      crumbCatalogHref: '/katalog',
      crumbBrand: 'Benelli',
      crumbBrandHref: '/katalog?brands=Benelli',
      crumbCurrent: 'TRK 702 X',
      categoryLabel: 'Мотоциклы',
      brandLabel: 'Benelli',
      title: 'TRK 702 X',
      stockLabel: 'По запросу',
      inStock: false,
      priceLabel: '789 000 ₽',
      lead: 'Туристический эндуро с ветрозащитой и запасом мощности — для асфальта, гравийки и дальних выездов на выходные.',
      requestLabel: 'Уточнить наличие',
      requestId: 'trk702x',
      callLabel: 'Позвонить',
      phoneHref: 'tel:+78123369888',
      aboutTitle: 'О модели',
      aboutParagraphs: [
        {
          text: 'TRK 702 X рассчитан на длинные маршруты: удобная посадка, защита от ветра и ход подвески, достаточный для смешанных покрытий.',
        },
        {
          text: 'В салоне сравним с другими мотоциклами линейки и подскажем по опциям. Наличие конкретной комплектации подтвердим по телефону.',
        },
      ],
      specsTitle: 'Характеристики',
      similarTitle: 'Похожие модели',
      moreLabel: 'Другие мотоциклы',
      moreHref: '/katalog?category=moto',
      gallery: gallery('trk702x', 5, 'Benelli TRK 702 X'),
      quickSpecs: [
        { label: 'Объём', value: '698', unit: 'см³' },
        { label: 'Мощность', value: '76,8', unit: 'л. с.' },
        { label: 'Привод', value: 'Цепь' },
        { label: 'Места', value: '2' },
      ],
      specGroups: [
        {
          title: 'Двигатель',
          rows: [
            { label: 'Тип', value: '4-тактный, 2 цилиндра' },
            { label: 'Рабочий объём', value: '698 см³' },
            { label: 'Мощность', value: '76,8 л. с.' },
            { label: 'Охлаждение', value: 'Жидкостное' },
            { label: 'Подача топлива', value: 'Инжектор' },
          ],
        },
        {
          title: 'Ходовая',
          rows: [
            { label: 'Коробка', value: '6 передач' },
            { label: 'Привод', value: 'Цепной' },
            { label: 'Тормоза', value: 'Дисковые, ABS' },
            { label: 'Подвеска', value: 'Длинноходная' },
          ],
        },
        {
          title: 'Оснащение',
          rows: [
            { label: 'Запуск', value: 'Электростартер' },
            { label: 'ABS', value: 'Есть' },
            { label: 'Ветровое стекло', value: 'Регулируемое' },
            { label: 'Посадочные места', value: '2' },
          ],
        },
      ],
      similar: similar(
        {
          href: '/katalog/qjmotor-srk-400',
          title: 'QJMOTOR SRK 400',
          meta: '400 см³ · 41,4 л. с.',
          priceLabel: '499 000 ₽',
          image: 'images/models/srk400/01.jpg',
          alt: 'QJMOTOR SRK 400',
        },
        {
          href: '/katalog/honda-nx200',
          title: 'Honda NX200',
          meta: '184 см³ · 17,2 л. с.',
          priceLabel: '399 900 ₽',
          image: 'images/models/nx200/01.jpg',
          alt: 'Honda NX200',
        },
      ),
    },
  },

  'hisun-tactic-550': {
    productId: 'tactic550',
    seo: {
      title: 'HiSUN Tactic 550 — Классика Мото',
      description: 'Квадроцикл HiSUN Tactic 550 в салоне «Классика Мото»: цена, характеристики, наличие.',
    },
    props: {
      crumbHome: 'Главная',
      crumbHomeHref: '/',
      crumbCatalog: 'Каталог',
      crumbCatalogHref: '/katalog',
      crumbBrand: 'HiSUN',
      crumbBrandHref: '/katalog?brands=HiSUN',
      crumbCurrent: 'Tactic 550',
      categoryLabel: 'Квадроциклы',
      brandLabel: 'HiSUN',
      title: 'Tactic 550',
      stockLabel: 'По запросу',
      inStock: false,
      priceLabel: '760 000 ₽',
      lead: 'Двухместный квадроцикл для поездок по лесным дорогам и работы за городом.',
      requestLabel: 'Уточнить наличие',
      requestId: 'tactic550',
      callLabel: 'Позвонить',
      phoneHref: 'tel:+78123369888',
      aboutTitle: 'О модели',
      aboutParagraphs: [
        {
          text: 'На укатанной грунтовке достаточно заднего привода. Для сложных участков предусмотрены подключаемый полный привод и блокировка переднего дифференциала.',
        },
        {
          text: 'Для пассажира предусмотрена спинка. На переднем и заднем багажниках удобно закрепить инструменты и снаряжение, оставив сиденье свободным для двоих.',
        },
      ],
      specsTitle: 'Характеристики',
      similarTitle: 'Похожие модели',
      moreLabel: 'Другие квадроциклы',
      moreHref: '/katalog?category=atv',
      gallery: gallery('tactic550', 4, 'Tactic 550'),
      quickSpecs: [
        { label: 'Объём', value: '546', unit: 'см³' },
        { label: 'Мощность', value: '38', unit: 'л. с.' },
        { label: 'Привод', value: '4×4' },
        { label: 'Места', value: '2' },
      ],
      specGroups: [
        {
          title: 'Двигатель',
          rows: [
            { label: 'Тип', value: '4-тактный, 1 цилиндр' },
            { label: 'Рабочий объём', value: '546 см³' },
            { label: 'Мощность', value: '38 л. с.' },
            { label: 'Охлаждение', value: 'Жидкостное' },
            { label: 'Впрыск топлива', value: 'EFI' },
          ],
        },
        {
          title: 'Ходовая',
          rows: [
            { label: 'Трансмиссия', value: 'Вариатор' },
            { label: 'Привод', value: '2WD / 4WD / Lock' },
            { label: 'Подвеска', value: 'Независимая' },
            { label: 'Колёса', value: '26″' },
          ],
        },
        {
          title: 'Оснащение',
          rows: [
            { label: 'Запуск', value: 'Электростартер' },
            { label: 'Лебёдка', value: 'Есть' },
            { label: 'Багажники', value: 'Передний и задний' },
            { label: 'Посадочные места', value: '2, со спинкой' },
          ],
        },
      ],
      similar: similar(
        {
          href: '/katalog/hisun-guardian-750',
          title: 'HiSUN Guardian 750',
          meta: '735 см³ · 4×4',
          priceLabel: '839 000 ₽',
          image: 'images/models/guardian750/01.jpg',
          alt: 'HiSUN Guardian 750',
        },
        {
          href: '/katalog/rm-patrol-800-swt',
          title: 'РМ Патруль 800 SWT',
          meta: '794 см³ · 82 л. с.',
          priceLabel: '990 000 ₽',
          priceOldLabel: '1 100 000 ₽',
          image: 'images/models/patrol800/01.jpg',
          alt: 'РМ Патруль 800 SWT',
        },
      ),
    },
  },

  'hisun-guardian-750': {
    productId: 'guardian750',
    seo: {
      title: 'HiSUN Guardian 750 — Классика Мото',
      description: 'HiSUN Guardian 750 в «Классика Мото»: утилитарный квадроцикл с запасом тяги.',
    },
    props: {
      crumbHome: 'Главная',
      crumbHomeHref: '/',
      crumbCatalog: 'Каталог',
      crumbCatalogHref: '/katalog',
      crumbBrand: 'HiSUN',
      crumbBrandHref: '/katalog?brands=HiSUN',
      crumbCurrent: 'Guardian 750',
      categoryLabel: 'Квадроциклы',
      brandLabel: 'HiSUN',
      title: 'Guardian 750',
      stockLabel: 'По запросу',
      inStock: false,
      priceLabel: '839 000 ₽',
      lead: 'Более объёмный утилитарный квадроцикл для перевозки грузов, лесных дорог и работы на участке.',
      requestLabel: 'Уточнить наличие',
      requestId: 'guardian750',
      callLabel: 'Позвонить',
      phoneHref: 'tel:+78123369888',
      aboutTitle: 'О модели',
      aboutParagraphs: [
        {
          text: 'Guardian 750 рассчитан на нагрузку: полный привод, тяговитый мотор и багажные площадки помогают возить инструмент и снаряжение.',
        },
        {
          text: 'Сравните с Tactic 550 в салоне — подскажем, какая модель лучше подойдёт под ваши маршруты и задачи.',
        },
      ],
      specsTitle: 'Характеристики',
      similarTitle: 'Похожие модели',
      moreLabel: 'Другие квадроциклы',
      moreHref: '/katalog?category=atv',
      gallery: gallery('guardian750', 3, 'HiSUN Guardian 750'),
      quickSpecs: [
        { label: 'Объём', value: '735', unit: 'см³' },
        { label: 'Мощность', value: '44', unit: 'л. с.' },
        { label: 'Привод', value: '4×4' },
        { label: 'Места', value: '2' },
      ],
      specGroups: [
        {
          title: 'Двигатель',
          rows: [
            { label: 'Тип', value: '4-тактный, 1 цилиндр' },
            { label: 'Рабочий объём', value: '735 см³' },
            { label: 'Мощность', value: '44 л. с.' },
            { label: 'Охлаждение', value: 'Жидкостное' },
            { label: 'Впрыск топлива', value: 'EFI' },
          ],
        },
        {
          title: 'Ходовая',
          rows: [
            { label: 'Трансмиссия', value: 'Вариатор' },
            { label: 'Привод', value: '2WD / 4WD / Lock' },
            { label: 'Подвеска', value: 'Независимая' },
            { label: 'Колёса', value: '26″' },
          ],
        },
        {
          title: 'Оснащение',
          rows: [
            { label: 'Запуск', value: 'Электростартер' },
            { label: 'Лебёдка', value: 'Есть' },
            { label: 'Багажники', value: 'Передний и задний' },
            { label: 'Посадочные места', value: '2' },
          ],
        },
      ],
      similar: similar(
        {
          href: '/katalog/hisun-tactic-550',
          title: 'HiSUN Tactic 550',
          meta: '546 см³ · 4×4',
          priceLabel: '760 000 ₽',
          image: 'images/models/tactic550/01.jpg',
          alt: 'HiSUN Tactic 550',
        },
        {
          href: '/katalog/rm-patrol-800-swt',
          title: 'РМ Патруль 800 SWT',
          meta: '794 см³ · 82 л. с.',
          priceLabel: '990 000 ₽',
          priceOldLabel: '1 100 000 ₽',
          image: 'images/models/patrol800/01.jpg',
          alt: 'РМ Патруль 800 SWT',
        },
      ),
    },
  },

  'rm-patrol-800-swt': {
    productId: 'patrol800',
    seo: {
      title: 'РМ Патруль 800 SWT — Классика Мото',
      description: 'Снегоход РМ Патруль 800 SWT в «Классика Мото»: утилитарная техника для зимы.',
    },
    props: {
      crumbHome: 'Главная',
      crumbHomeHref: '/',
      crumbCatalog: 'Каталог',
      crumbCatalogHref: '/katalog',
      crumbBrand: 'Русская Механика',
      crumbBrandHref: '/katalog?brands=%D0%A0%D0%9C',
      crumbCurrent: 'Патруль 800 SWT',
      categoryLabel: 'Снегоходы',
      brandLabel: 'РМ',
      title: 'Патруль 800 SWT',
      stockLabel: 'По запросу',
      inStock: false,
      priceLabel: '990 000 ₽',
      priceOldLabel: '1 100 000 ₽',
      lead: 'Утилитарный снегоход для лесных дорог, перевозки грузов и работы зимой — с акцентом на тягу и проходимость.',
      requestLabel: 'Уточнить наличие',
      requestId: 'patrol800',
      callLabel: 'Позвонить',
      phoneHref: 'tel:+78123369888',
      aboutTitle: 'О модели',
      aboutParagraphs: [
        {
          text: 'Патруль 800 SWT создан для практической езды: широкий гусеничный ход, запас мощности и платформа под снаряжение.',
        },
        {
          text: 'Перед сезоном уточним наличие и комплектацию. Можно записаться на осмотр в салоне на Руставели.',
        },
      ],
      specsTitle: 'Характеристики',
      similarTitle: 'Похожие модели',
      moreLabel: 'Другие снегоходы',
      moreHref: '/katalog?category=snow',
      gallery: gallery('patrol800', 5, 'РМ Патруль 800 SWT'),
      quickSpecs: [
        { label: 'Объём', value: '794', unit: 'см³' },
        { label: 'Мощность', value: '82', unit: 'л. с.' },
        { label: 'Привод', value: 'Гусеница' },
        { label: 'Места', value: '2' },
      ],
      specGroups: [
        {
          title: 'Двигатель',
          rows: [
            { label: 'Тип', value: '4-тактный' },
            { label: 'Рабочий объём', value: '794 см³' },
            { label: 'Мощность', value: '82 л. с.' },
            { label: 'Охлаждение', value: 'Жидкостное' },
            { label: 'Запуск', value: 'Электростартер' },
          ],
        },
        {
          title: 'Ходовая',
          rows: [
            { label: 'Трансмиссия', value: 'Вариатор' },
            { label: 'Гусеница', value: 'Утилитарная, широкая' },
            { label: 'Подвеска', value: 'С балансиром' },
            { label: 'Тормоза', value: 'Гидравлические' },
          ],
        },
        {
          title: 'Оснащение',
          rows: [
            { label: 'Подогрев рукояток', value: 'Есть' },
            { label: 'Багажник', value: 'Задний' },
            { label: 'Фара', value: 'LED' },
            { label: 'Посадочные места', value: '2' },
          ],
        },
      ],
      similar: similar(
        {
          href: '/katalog/hisun-tactic-550',
          title: 'HiSUN Tactic 550',
          meta: '546 см³ · 4×4',
          priceLabel: '760 000 ₽',
          image: 'images/models/tactic550/01.jpg',
          alt: 'HiSUN Tactic 550',
        },
        {
          href: '/katalog/hisun-guardian-750',
          title: 'HiSUN Guardian 750',
          meta: '735 см³ · 4×4',
          priceLabel: '839 000 ₽',
          image: 'images/models/guardian750/01.jpg',
          alt: 'HiSUN Guardian 750',
        },
      ),
    },
  },
}

export const PRODUCT_HREFS = Object.fromEntries(
  Object.entries(MODEL_PAGES).map(([slug, page]) => [page.productId, `/katalog/${slug}`]),
)
