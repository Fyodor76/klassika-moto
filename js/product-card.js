/* Карточка модели: одна разметка для витрины на главной и для /katalog. */

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[char]));
}

export function modelPageHref(href) {
  const raw = String(href || "");
  if (!raw.startsWith("/katalog")) return raw;
  if (typeof location !== "undefined" && location.pathname.startsWith("/dev")) {
    return `/dev${raw}`;
  }
  return raw;
}

const ARROWS = {
  right: ["0 0 16 12", "M1 6h13M9.5 1.5 14 6l-4.5 4.5"],
  left: ["0 0 16 12", "M15 6H2M6.5 1.5 2 6l4.5 4.5"],
};

/** SVG-стрелка как в `Arrow.astro`: символы ←/→ iOS рисует эмодзи. */
export function arrowSvg(dir = "right") {
  const [viewBox, d] = ARROWS[dir];
  const mod = dir === "right" ? "" : ` km-arrow--${dir}`;
  return `<svg class="km-arrow${mod}" viewBox="${viewBox}" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>`;
}

function money(value) {
  if (value == null) return "Цена по запросу";
  return `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
}

function priceHtml(item) {
  const current = item.priceLabel || money(item.price);
  const old = Number(item.priceOld);
  if (item.price == null || !(old > item.price)) {
    return `<p class="price">${esc(current)}</p>`;
  }
  return `<div class="price price--sale">
      <strong class="price-current" aria-label="Цена со скидкой ${esc(current)}">${esc(current)}</strong>
      <span class="price-discount">
        <del aria-label="Старая цена ${esc(money(old))}">${esc(money(old))}</del>
        <span class="price-saving">Выгода ${esc(money(old - item.price))}</span>
      </span>
    </div>`;
}

function colorsHtml(colors) {
  if (!Array.isArray(colors) || !colors.length) return "";
  const swatches = colors
    .map(
      (color) =>
        `<li class="color-swatch" style="background:${esc(color.hex)}" title="${esc(color.label)}" aria-label="${esc(color.label)}"></li>`,
    )
    .join("");
  return `<ul class="product-colors" aria-label="Доступные цвета">${swatches}</ul>`;
}

/**
 * @param {object} item — товар из PRODUCTS
 * @param {{ imageUrl?: (src: string) => string, titleTag?: string }} [options]
 */
export function productCardHtml(item, options = {}) {
  const imageUrl = options.imageUrl || ((src) => src);
  const titleTag = options.titleTag || "h3";
  const gallery = Array.isArray(item.gallery) && item.gallery.length ? item.gallery : [""];
  const mode = item.inStock ? "inspection" : "availability";
  const requestLabel = item.inStock ? "Договориться об осмотре" : "Уточнить наличие";
  const ctaClass = item.inStock ? "product-cta" : "product-cta product-cta--ghost";
  const total = String(gallery.length).padStart(2, "0");
  const fallback = item.fallback ? ` data-fallback="${esc(imageUrl(item.fallback))}"` : "";

  const images = gallery
    .map(
      (src, index) =>
        `<img src="${esc(imageUrl(src))}" alt="${esc(item.title)}, ракурс ${index + 1}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async" aria-hidden="${index === 0 ? "false" : "true"}"${fallback}${index === 0 ? ' class="is-active"' : ""}>`,
    )
    .join("");

  const galleryNav = gallery.length > 1
    ? `<div class="product-gallery-bar">
        <button class="product-gallery-nav" type="button" data-gallery-prev aria-label="Предыдущее фото">${arrowSvg("left")}</button>
        <span class="product-angle" aria-hidden="true">01 / ${total}</span>
        <button class="product-gallery-nav" type="button" data-gallery-next aria-label="Следующее фото">${arrowSvg()}</button>
      </div>`
    : `<span class="product-angle product-angle--solo" aria-hidden="true">01 / ${total}</span>`;

  return `<article class="product">
    <div class="product-media" data-gallery style="--photo-scale: ${Number(item.photoScale) || 1}" role="group" aria-label="Фото ${esc(item.title)}">
      ${images}
      <span class="stock ${item.inStock ? "in" : "wait"}">${item.inStock ? "В наличии" : "По запросу"}</span>
      ${galleryNav}
    </div>
    <div class="product-name-row">
      <${titleTag}><a href="${esc(modelPageHref(item.href))}" data-model-link>${esc(item.title)}</a></${titleTag}>
      ${colorsHtml(item.colors)}
    </div>
    <dl class="product-specs">
      <div><dt>Объём</dt><dd>${esc(item.displacement)}</dd></div>
      <div><dt>Мощность</dt><dd>${esc(item.power)}</dd></div>
    </dl>
    ${priceHtml(item)}
    <div class="product-actions">
      <button class="${ctaClass}" type="button" data-request="${esc(item.id)}" data-mode="${mode}">${requestLabel}${arrowSvg()}</button>
    </div>
  </article>`;
}

function bindProductLinks(root) {
  root.querySelectorAll(".product").forEach((card) => {
    if (card.dataset.linkBound) return;
    const link = card.querySelector("[data-model-link]");
    if (!link) return;
    card.dataset.linkBound = "1";
    card.classList.add("product--linked");
    card.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.target.closest("a, button, input, label, select, textarea")) return;
      if (window.getSelection()?.toString()) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey) {
        window.open(link.href, "_blank", "noopener");
        return;
      }
      link.click();
    });
  });
}

export function bindProductGalleries(root) {
  if (!root) return;
  bindProductLinks(root);
  root.querySelectorAll("[data-gallery]").forEach((media) => {
    if (media.dataset.galleryBound) return;
    const images = [...media.querySelectorAll("img")];
    if (images.length < 2) return;
    media.dataset.galleryBound = "1";
    const angle = media.querySelector(".product-angle");
    let current = 0;

    const show = (index) => {
      current = (index + images.length) % images.length;
      images.forEach((image, imageIndex) => {
        const active = imageIndex === current;
        image.classList.toggle("is-active", active);
        image.setAttribute("aria-hidden", String(!active));
      });
      if (angle) {
        angle.textContent = `${String(current + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`;
      }
    };

    media.querySelector("[data-gallery-prev]")?.addEventListener("click", (event) => {
      event.stopPropagation();
      show(current - 1);
    });
    media.querySelector("[data-gallery-next]")?.addEventListener("click", (event) => {
      event.stopPropagation();
      show(current + 1);
    });
  });
}
