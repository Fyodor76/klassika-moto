export const PRODUCTS = [
  {
    id: "nx200",
    type: "moto",
    brand: "Honda",
    name: "NX200",
    title: "Honda NX200",
    version: "NX200",
    price: 399900,
    priceLabel: "399 900 ₽",
    routes: ["city", "travel"],
    inStock: true,
    displacement: "184 см³",
    power: "17,2 л. с.",
    colors: [
      { hex: "#ba071d", label: "Красный" },
      { hex: "#1a1a1a", label: "Чёрный" },
      { hex: "#f2f2f0", label: "Белый" },
    ],
    gallery: [
      "images/models/nx200/01.jpg",
      "images/models/nx200/02.jpg",
      "images/models/nx200/03.jpg",
      "images/models/nx200/04.jpg",
      "images/models/nx200/05.jpg"
    ],
    photoScale: 0.86,
    href: "/katalog/honda-nx200"
  },
  {
    id: "srk400",
    type: "moto",
    brand: "QJMOTOR",
    name: "SRK 400",
    title: "QJMOTOR SRK 400",
    version: "SRK 400",
    price: 499000,
    priceLabel: "499 000 ₽",
    routes: ["city"],
    inStock: false,
    displacement: "400 см³",
    power: "41,4 л. с.",
    colors: [
      { hex: "#111315", label: "Чёрный" },
      { hex: "#c4122f", label: "Красный" },
      { hex: "#6b6f73", label: "Серый" },
    ],
    gallery: [
      "images/models/srk400/01.jpg",
      "images/models/srk400/02.jpg",
      "images/models/srk400/03.jpg",
      "images/models/srk400/04.jpg",
      "images/models/srk400/05.jpg"
    ],
    photoScale: 0.9,
    href: "/katalog/qjmotor-srk-400"
  },
  {
    id: "trk702x",
    type: "moto",
    brand: "Benelli",
    name: "TRK 702 X",
    title: "Benelli TRK 702 X",
    version: "TRK 702 X",
    price: 789000,
    priceLabel: "789 000 ₽",
    routes: ["travel", "offroad"],
    inStock: false,
    displacement: "698 см³",
    power: "76,8 л. с.",
    colors: [
      { hex: "#2f5d3a", label: "Зелёный" },
      { hex: "#1c1c1c", label: "Чёрный" },
      { hex: "#e8e6e1", label: "Белый" },
    ],
    gallery: [
      "images/models/trk702x/01.jpg",
      "images/models/trk702x/02.jpg",
      "images/models/trk702x/03.jpg",
      "images/models/trk702x/04.jpg",
      "images/models/trk702x/05.jpg"
    ],
    photoScale: 1.12,
    href: "/katalog/benelli-trk-702-x"
  },
  {
    id: "tactic550",
    type: "atv",
    brand: "HiSUN",
    name: "Tactic 550",
    title: "HiSUN Tactic 550",
    version: "Tactic 550",
    price: 760000,
    priceLabel: "760 000 ₽",
    routes: [],
    inStock: false,
    displacement: "546 см³",
    power: "38 л. с.",
    colors: [
      { hex: "#3d4635", label: "Хаки" },
      { hex: "#111315", label: "Чёрный" },
      { hex: "#8a8d86", label: "Серый" },
    ],
    gallery: [
      "images/models/tactic550/01.jpg",
      "images/models/tactic550/02.jpg",
      "images/models/tactic550/03.jpg",
      "images/models/tactic550/04.jpg"
    ],
    photoScale: 0.94,
    href: "/katalog/hisun-tactic-550"
  },
  {
    id: "guardian750",
    type: "atv",
    brand: "HiSUN",
    name: "Guardian 750",
    title: "HiSUN Guardian 750",
    version: "Guardian 750",
    price: 839000,
    priceLabel: "839 000 ₽",
    routes: [],
    inStock: false,
    displacement: "735 см³",
    power: "44 л. с.",
    colors: [
      { hex: "#1f4d2e", label: "Зелёный" },
      { hex: "#171717", label: "Чёрный" },
    ],
    gallery: [
      "images/models/guardian750/01.jpg",
      "images/models/guardian750/02.jpg",
      "images/models/guardian750/03.jpg"
    ],
    photoScale: 0.94,
    href: "/katalog/hisun-guardian-750"
  },
  {
    id: "patrol800",
    type: "snow",
    brand: "РМ",
    name: "Патруль 800 SWT",
    title: "РМ Патруль 800 SWT",
    version: "Патруль 800 SWT",
    price: 990000,
    priceLabel: "990 000 ₽",
    priceOld: 1100000,
    routes: [],
    inStock: false,
    displacement: "794 см³",
    power: "82 л. с.",
    colors: [
      { hex: "#111315", label: "Чёрный" },
      { hex: "#d4a017", label: "Жёлтый" },
      { hex: "#ba071d", label: "Красный" },
    ],
    gallery: [
      "images/models/patrol800/01.jpg",
      "images/models/patrol800/02.jpg",
      "images/models/patrol800/03.jpg",
      "images/models/patrol800/04.jpg",
      "images/models/patrol800/05.jpg"
    ],
    photoScale: 0.92,
    fallback: "images/snow-fallback.webp",
    href: "/katalog/rm-patrol-800-swt"
  }
];
