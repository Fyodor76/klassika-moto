import {
  PROMO_ACTIVE,
  STATE_KEY,
  COPY,
  PRODUCTS,
  MARQUEE_BRANDS,
  SLIDES,
} from './data/index.js'
import './page-progress.js'
import { bindProductGalleries, productCardHtml } from './product-card.js'

/* Только старые экспорты из соседних модулей: их URL без версии, и браузер может держать старую копию (кэш 30 дней). */
const lightboxArrow = (d) =>
  `<svg class="km-arrow" viewBox="0 0 16 12" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>`

const state = {
  category: "moto",
  brands: [],
  priceFrom: null,
  priceTo: null,
  inStockOnly: false
};
let returnFocus = null;
let requestProduct = null;

const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[char]));
}

function productById(id) {
  return PRODUCTS.find((item) => item.id === id);
}

function phoneDigits(value) {
  return String(value).replace(/\D/g, "");
}

/** Национальные 10 цифр после +7 (8/7 в начале отбрасываются). */
function phoneNational(value) {
  let d = phoneDigits(value);
  if (d.startsWith("8") || d.startsWith("7")) d = d.slice(1);
  return d.slice(0, 10);
}

function formatPhoneMask(value) {
  const d = phoneNational(value);
  if (!d) return "";
  let out = "+7 (" + d.slice(0, 3);
  if (d.length >= 3) out += ") " + d.slice(3, 6);
  if (d.length >= 6) out += "-" + d.slice(6, 8);
  if (d.length >= 8) out += "-" + d.slice(8, 10);
  return out;
}

function bindPhoneMask(input) {
  if (!input || input.dataset.phoneMask === "1") return;
  input.dataset.phoneMask = "1";
  input.setAttribute("inputmode", "tel");
  input.setAttribute("autocomplete", "tel");
  if (!input.placeholder || /номер|телефон/i.test(input.placeholder)) {
    input.placeholder = "+7 (___) ___-__-__";
  }
  input.maxLength = 18;

  const apply = () => {
    const next = formatPhoneMask(input.value);
    if (input.value !== next) input.value = next;
  };

  input.addEventListener("focus", () => {
    if (!input.value) input.value = "+7 (";
  });
  input.addEventListener("blur", () => {
    if (phoneNational(input.value).length === 0) input.value = "";
  });
  input.addEventListener("input", apply);
  input.addEventListener("paste", () => requestAnimationFrame(apply));
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Backspace") return;
    const pos = input.selectionStart ?? input.value.length;
    if (pos <= 4 && input.selectionEnd === pos) {
      event.preventDefault();
      input.value = "";
    }
  });
}

function bindEmailField(input) {
  if (!input || input.dataset.emailMask === "1") return;
  input.dataset.emailMask = "1";
  input.setAttribute("inputmode", "email");
  input.setAttribute("autocomplete", "email");
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("spellcheck", "false");
  input.addEventListener("input", () => {
    const next = input.value.replace(/\s+/g, "").toLowerCase();
    if (input.value !== next) input.value = next;
  });
}

function categoryProducts() {
  return PRODUCTS.filter((item) => item.type === state.category);
}

function brandsInCategory() {
  return [...new Set(categoryProducts().map((item) => item.brand))].sort((a, b) => a.localeCompare(b, "ru"));
}

function parsePrice(value) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function activeFilterCount() {
  let count = 0;
  if (state.brands.length > 0) count += 1;
  if (state.priceFrom != null || state.priceTo != null) count += 1;
  if (state.inStockOnly) count += 1;
  return count;
}

function filtered() {
  return categoryProducts().filter((item) => {
    if (state.brands.length > 0 && !state.brands.includes(item.brand)) return false;
    if (state.priceFrom != null && item.price < state.priceFrom) return false;
    if (state.priceTo != null && item.price > state.priceTo) return false;
    if (state.inStockOnly && !item.inStock) return false;
    return true;
  });
}

function clearPriceError() {
  const error = $("filter-price-error");
  if (!error) return;
  error.hidden = true;
  error.textContent = "";
  ["filter-price-from", "filter-price-to"].forEach((id) => $(id)?.removeAttribute("aria-invalid"));
}

function setFiltersOpen(open, options) {
  const toggle = $("filters-toggle");
  const panel = $("filters-panel");
  if (!toggle || !panel) return;
  const wasOpen = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(open));
  panel.hidden = !open;
  if (open) syncFilterForm();
  if (!open && wasOpen && options && options.restoreFocus) {
    toggle.focus();
  }
}

function resetFilterState() {
  state.brands = [];
  state.priceFrom = null;
  state.priceTo = null;
  state.inStockOnly = false;
  clearPriceError();
}

function selectedBrandsFromForm() {
  return [...document.querySelectorAll('#filter-brands input[name="brand"]:checked')]
    .map((input) => input.value)
    .filter((value) => value !== "all");
}

function syncFilterForm() {
  const brandsWrap = $("filter-brands");
  const priceFrom = $("filter-price-from");
  const priceTo = $("filter-price-to");
  const stock = $("filter-stock");
  if (!brandsWrap || !priceFrom || !priceTo || !stock) return;

  const brands = brandsInCategory();
  const selected = state.brands.filter((name) => brands.includes(name));
  const allSelected = selected.length === 0;
  const options = [{ value: "all", label: "Все" }, ...brands.map((name) => ({ value: name, label: name }))];
  brandsWrap.innerHTML = options.map((option, index) => {
    const id = `filter-brand-${index}`;
    const checked = option.value === "all"
      ? allSelected
      : selected.includes(option.value);
    return `<label class="filters-brand-tile" for="${id}">
      <input id="${id}" type="checkbox" name="brand" value="${esc(option.value)}"${checked ? " checked" : ""}>
      <span>${esc(option.label)}</span>
    </label>`;
  }).join("");

  priceFrom.value = state.priceFrom == null ? "" : String(state.priceFrom);
  priceTo.value = state.priceTo == null ? "" : String(state.priceTo);
  stock.checked = state.inStockOnly;
}

function syncFilterToggle() {
  const wrap = $("catalog-filters");
  const toggle = $("filters-toggle");
  const countEl = $("filters-toggle-count");
  if (!wrap || !toggle || !countEl) return;

  const available = categoryProducts().length >= 2;
  wrap.hidden = !available;
  if (!available) setFiltersOpen(false);

  const count = activeFilterCount();
  countEl.hidden = count === 0;
  countEl.textContent = count ? `(${count})` : "";
  toggle.classList.toggle("is-active", count > 0);
}

function applyFiltersFromForm() {
  const priceFrom = parsePrice($("filter-price-from").value);
  const priceTo = parsePrice($("filter-price-to").value);
  clearPriceError();

  if (priceFrom != null && priceTo != null && priceFrom > priceTo) {
    const error = $("filter-price-error");
    error.hidden = false;
    error.textContent = "Цена «от» не может быть выше цены «до».";
    ["filter-price-from", "filter-price-to"].forEach((id) => $(id)?.setAttribute("aria-invalid", "true"));
    setFiltersOpen(true);
    $("filter-price-from").focus();
    return false;
  }

  state.brands = selectedBrandsFromForm();
  state.priceFrom = priceFrom;
  state.priceTo = priceTo;
  state.inStockOnly = $("filter-stock").checked;
  setFiltersOpen(false, { restoreFocus: true });
  return true;
}

function syncCopy() {
  const copy = COPY[state.category];
  $("catalog-title").textContent = copy.title;
  document.querySelectorAll(".type-tab").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === state.category));
  });
}

function paintCatalog() {
  syncCopy();
  syncFilterForm();
  syncFilterToggle();

  const items = filtered();
  const grid = $("product-grid");
  const empty = $("catalog-empty");
  const emptyTitle = $("catalog-empty-title");
  const emptyText = $("catalog-empty-text");
  const emptyReset = $("empty-reset");
  const filtersActive = activeFilterCount() > 0;

  grid.innerHTML = items.map((item) => productCardHtml(item)).join("");
  grid.removeAttribute("aria-busy");
  grid.removeAttribute("aria-label");
  grid.hidden = items.length === 0;
  empty.hidden = items.length > 0;

  if (items.length === 0) {
    if (filtersActive) {
      emptyTitle.textContent = "По этим параметрам ничего не найдено";
      emptyText.textContent = "Измените фильтры или сбросьте их, чтобы снова увидеть модели выбранной категории.";
      emptyReset.textContent = "Сбросить фильтры";
    } else {
      emptyTitle.textContent = "Модели не найдены";
      emptyText.textContent = "В этой подборке пока нет моделей. Выберите другой тип техники.";
      emptyReset.textContent = "Показать все";
    }
  }

  bindProductGalleries(grid);
}

function render(options) {
  const animate = options && options.animate;
  const grid = $("product-grid");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!animate || reduced || !grid || grid.hidden) {
    paintCatalog();
    return;
  }

  grid.classList.remove("is-entering");
  grid.classList.add("is-leaving");
  window.setTimeout(() => {
    paintCatalog();
    grid.classList.remove("is-leaving");
    grid.classList.add("is-entering");
    window.setTimeout(() => grid.classList.remove("is-entering"), 360);
  }, 170);
}

function showCategory(category, options) {
  state.category = category;
  if (!options || !options.keepBrand) resetFilterState();
  setFiltersOpen(false);
  render({ animate: true });
}

function saveState() {
  sessionStorage.setItem(STATE_KEY, JSON.stringify({
    state,
    scrollY: window.scrollY
  }));
}

function restoreState() {
  const raw = sessionStorage.getItem(STATE_KEY);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    state.category = saved.state.category || "moto";
    render();    requestAnimationFrame(() => window.scrollTo(0, saved.scrollY || 0));
  } catch (error) {
    sessionStorage.removeItem(STATE_KEY);
  }
}

function brokenImage(image) {
  const fallback = image.dataset.fallback;
  if (fallback && image.src.indexOf(fallback) === -1) {
    image.src = fallback;
    return;
  }
  image.style.opacity = "0";
}

function bindShowcase() {
  const section = $("journey");
  if (!section) return;
  const slides = [...section.querySelectorAll(".showcase-slide")];
  const number = $("showcase-number");
  const progressBar = $("showcase-progress");
  if (!slides.length || !number || !progressBar) return;
  const dots = [...section.querySelectorAll(".showcase-dots span")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastY = window.scrollY;
  let current = -1;
  let raf = 0;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function display(index) {
    if (current === index) return;
    current = index;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === index;
      slide.classList.toggle("is-visible", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.querySelectorAll("a").forEach((link) => {
        link.tabIndex = active ? 0 : -1;
      });
    });
    number.textContent = String(index + 1).padStart(2, "0");
    progressBar.style.width = ((index + 1) / slides.length * 100) + "%";
    dots.forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === index));
  }

  display(0);
  if (reducedMotion) return;

  function update() {
    raf = 0;
    const y = window.scrollY;
    section.classList.toggle("scroll-up", y < lastY - 1);
    lastY = y;
    const start = section.getBoundingClientRect().top + y;
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    const fraction = clamp((y - start) / travel, 0, 1);
    display(Math.min(slides.length - 1, Math.floor(fraction * slides.length)));
  }

  window.addEventListener("scroll", () => {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener("resize", () => {
    if (!raf) raf = requestAnimationFrame(update);
  });
  update();
}

function renderBrandMarquee() {
  const track = $("brand-track");
  if (!track || track.children.length) return;

  const copies = [0, 1].map((copy) =>
    MARQUEE_BRANDS.map((brand) => `
      <div class="brands-marquee__item"${copy === 1 ? ' aria-hidden="true"' : ""}>
        <img
          class="brands-marquee__logo"
          src="${esc(brand.src)}"
          alt="${copy === 0 ? esc(brand.name) : ""}"
          width="280"
          height="88"
          decoding="async"
          draggable="false"
        >
      </div>
    `).join("")
  );

  track.innerHTML = copies.join("");
}

function bindBrandMarquee() {
  const viewport = document.querySelector("[data-brands-marquee]");
  const track = $("brand-track");
  if (!viewport || !track) return;

  const SPEED = 40;
  const RESUME_DELAY = 1800;
  let pos = viewport.scrollLeft;
  let last = 0;
  let frame = 0;
  let visible = false;
  let holding = false;
  let resumeTimer = 0;

  const half = () => track.scrollWidth / 2;
  const wrap = () => {
    const h = half();
    if (h <= viewport.clientWidth) return;
    if (pos >= h) pos -= h;
    else if (pos < 0) pos += h;
  };

  const tick = (now) => {
    frame = 0;
    if (!running()) return;
    const dt = last ? Math.min(now - last, 64) : 0;
    last = now;
    pos += (SPEED * dt) / 1000;
    wrap();
    viewport.scrollLeft = pos;
    frame = requestAnimationFrame(tick);
  };

  const running = () => visible && !holding && !document.hidden;
  const start = () => {
    if (frame || !running()) return;
    last = 0;
    pos = viewport.scrollLeft;
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };

  const hold = () => {
    holding = true;
    clearTimeout(resumeTimer);
    stop();
  };
  const release = () => {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      holding = false;
      start();
    }, RESUME_DELAY);
  };

  viewport.addEventListener("pointerdown", hold);
  viewport.addEventListener("touchstart", hold, { passive: true });
  viewport.addEventListener("wheel", () => { hold(); release(); }, { passive: true });
  ["pointerup", "pointercancel", "touchend", "touchcancel", "mouseleave"].forEach((type) => {
    viewport.addEventListener(type, () => { if (holding) release(); }, { passive: true });
  });
  viewport.addEventListener("scroll", () => {
    if (frame) return;
    pos = viewport.scrollLeft;
    const before = pos;
    wrap();
    if (pos !== before) viewport.scrollLeft = pos;
  }, { passive: true });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  }).observe(viewport);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  track.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", () => { pos = viewport.scrollLeft; }, { once: true });
  });
}

function openDialogShell() {
  $("dialog-status").textContent = "";
  const requestForm = $("request-form");
  if (requestForm?.classList.contains("is-sent")) requestForm.reset();
  clearFormSuccess(requestForm);
  setFieldError($("dialog-name"), $("dialog-name-error"), "");
  setFieldError($("dialog-phone"), $("dialog-phone-error"), "");
  if ($("dialog-consent")) setFieldError($("dialog-consent"), $("dialog-consent-error"), "");
  const dialog = $("request-dialog");
  dialog.classList.remove("is-closing");
  dialog.showModal();
  $("dialog-name")?.focus();
}

function openRequest(item, mode, trigger) {
  if (!item) return;
  requestProduct = item;
  returnFocus = { id: item.id, mode };
  const inspection = mode === "inspection";
  $("dialog-title").textContent = `Заказать ${item.title}`;
  $("dialog-lead").textContent = "Оставьте контактные данные, и менеджер свяжется с вами.";
  const choice = $("dialog-choice");
  if (choice) {
    choice.textContent = "";
    choice.hidden = true;
  }
  $("dialog-comment-label").textContent = inspection ? "Удобный день (необязательно)" : "Комментарий (необязательно)";
  $("dialog-comment").placeholder = inspection
    ? "Например, суббота после обеда"
    : "Ваш вопрос или пожелания";
  $("dialog-submit").textContent = "Оформить заявку";
  openDialogShell();
}

function openConsult(trigger) {
  requestProduct = null;
  returnFocus = trigger || null;
  $("dialog-title").textContent = "Получить консультацию";
  $("dialog-lead").textContent =
    trigger?.dataset?.consultLead ||
    "Оставьте контактные данные, и менеджер свяжется с вами.";
  const choice = $("dialog-choice");
  if (choice) {
    choice.textContent = "";
    choice.hidden = true;
  }
  $("dialog-comment-label").textContent = "Комментарий (необязательно)";
  $("dialog-comment").placeholder = trigger?.dataset?.consultComment || "Марка, тип техники, бюджет или вопрос";
  $("dialog-submit").textContent = "Получить консультацию";
  openDialogShell();
}

function closeRequestDialog() {
  const dialog = $("request-dialog");
  if (!dialog.open || dialog.classList.contains("is-closing")) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    dialog.close();
    return;
  }

  dialog.classList.add("is-closing");
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    dialog.removeEventListener("transitionend", onEnd);
    dialog.classList.remove("is-closing");
    if (dialog.open) dialog.close();
  };
  const onEnd = (event) => {
    if (event.target !== dialog || event.propertyName !== "opacity") return;
    finish();
  };
  dialog.addEventListener("transitionend", onEnd);
  window.setTimeout(finish, 320);
}

function setFieldError(input, error, message) {
  error.hidden = !message;
  error.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (message) input.setAttribute("aria-describedby", error.id);
  else input.removeAttribute("aria-describedby");
}

function validPhone(input, error) {
  const ok = phoneNational(input.value).length === 10;
  setFieldError(input, error, ok ? "" : "Укажите телефон полностью.");
  return ok;
}

function validConsent(input, error) {
  if (!input || !error) return true;
  setFieldError(input, error, input.checked ? "" : "Нужно согласие на обработку персональных данных.");
  return input.checked;
}

async function mockSend(button) {
  const previous = button.textContent;
  button.disabled = true;
  button.classList.add("is-loading");
  button.textContent = "Отправляем…";
  await new Promise((resolve) => setTimeout(resolve, 900));
  button.disabled = false;
  button.classList.remove("is-loading");
  button.textContent = previous;
}

function clearFormSuccess(form) {
  if (!form) return;
  form.classList.remove("is-sent");
  form.querySelector(".form-success")?.remove();
}

function showFormSuccess(form, { title, text, actionLabel, onAction }) {
  clearFormSuccess(form);
  const box = document.createElement("div");
  box.className = "form-success";
  box.setAttribute("role", "status");
  box.innerHTML = `
    <span class="form-success__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
    </span>
    <div class="form-success__body">
      <p class="form-success__title">${esc(title)}</p>
      <p class="form-success__text">${esc(text)}</p>
      <p class="form-success__demo">Демо-режим: данные никуда не отправлены.</p>
    </div>
    <button class="form-success__action" type="button">${esc(actionLabel)}</button>`;
  box.querySelector(".form-success__action").addEventListener("click", onAction);
  const head = form.querySelector(":scope > .dialog-head");
  if (head) head.after(box);
  else form.prepend(box);
  form.classList.add("is-sent");
  box.querySelector(".form-success__action").focus({ preventScroll: true });
}

function resetForm(form) {
  clearFormSuccess(form);
  form.reset();
  form.querySelector("input:not([type=hidden]):not([type=checkbox])")?.focus();
}

function bindForms() {
  $("request-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = $("dialog-name");
    const nameOk = Boolean(name?.value.trim());
    setFieldError(name, $("dialog-name-error"), nameOk ? "" : "Укажите имя.");
    const phoneOk = validPhone($("dialog-phone"), $("dialog-phone-error"));
    const consentOk = validConsent($("dialog-consent"), $("dialog-consent-error"));
    if (!nameOk) name?.focus();
    else if (!phoneOk) $("dialog-phone").focus();
    else if (!consentOk) $("dialog-consent").focus();
    if (!nameOk || !phoneOk || !consentOk) return;
    const form = event.target;
    const phone = $("dialog-phone").value.trim();
    const mode = returnFocus?.mode;
    await mockSend($("dialog-submit"));
    showFormSuccess(form, {
      title: requestProduct
        ? (mode === "inspection" ? "Заявка на осмотр отправлена" : "Запрос отправлен")
        : "Заявка отправлена",
      text: requestProduct
        ? `Менеджер позвонит на ${phone}${mode === "inspection" ? " и согласует время осмотра" : ` и расскажет о наличии ${requestProduct.title}`}.`
        : `Менеджер позвонит на ${phone} и поможет с выбором техники.`,
      actionLabel: "Закрыть",
      onAction: closeRequestDialog,
    });
  });

  $("consult-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const phoneOk = validPhone($("consult-phone"), $("consult-phone-error"));
    const consentOk = validConsent($("consult-consent"), $("consult-consent-error"));
    if (!phoneOk) $("consult-phone").focus();
    else if (!consentOk) $("consult-consent").focus();
    if (!phoneOk || !consentOk) return;
    const form = event.target;
    const phone = $("consult-phone").value.trim();
    await mockSend(form.querySelector(".consult-submit"));
    showFormSuccess(form, {
      title: "Заявка отправлена",
      text: `Менеджер перезвонит на ${phone} в рабочее время салона, с 09:00 до 21:00.`,
      actionLabel: "Отправить ещё одну",
      onAction: () => resetForm(form),
    });
  });

  const consultRoot = $("consult");
  const consultVariantBtns = consultRoot?.querySelectorAll("[data-consult-variant-btn]");
  const setConsultVariant = (variant) => {
    if (!consultRoot || !variant) return;
    consultRoot.setAttribute("data-consult-variant", variant);
    const dark = variant === "dark";
    const line = variant === "light";
    consultRoot.querySelectorAll(".consult-eyebrow--light, .consult-title--light").forEach((el) => {
      el.hidden = dark;
    });
    consultRoot.querySelectorAll(".consult-lead--light").forEach((el) => {
      el.hidden = dark || line;
    });
    consultRoot.querySelectorAll(".consult-lead--line").forEach((el) => {
      el.hidden = !line;
    });
    consultRoot.querySelectorAll(".consult-eyebrow--dark, .consult-title--dark, .consult-lead--dark").forEach((el) => {
      el.hidden = !dark;
    });
    const title = consultRoot.querySelector(dark ? ".consult-title--dark" : ".consult-title--light");
    if (title) title.id = "consult-title";
    consultRoot.querySelectorAll(".consult-title").forEach((el) => {
      if (el !== title) el.removeAttribute("id");
    });
    consultVariantBtns?.forEach((item) => {
      item.classList.toggle("is-active", item.getAttribute("data-consult-variant-btn") === variant);
    });
  };
  if (consultRoot) {
    setConsultVariant(consultRoot.getAttribute("data-consult-variant") || "night");
  }
  consultVariantBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      setConsultVariant(btn.getAttribute("data-consult-variant-btn"));
    });
  });

  $("subscribe-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = $("subscribe-email");
    const consent = $("subscribe-consent");
    if (!email || !consent) return;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setFieldError(email, $("subscribe-email-error"), emailOk ? "" : "Укажите электронную почту.");
    setFieldError(consent, $("subscribe-consent-error"), consent.checked ? "" : "Нужно согласие на получение новостей и предложений.");
    if (!emailOk) email.focus();
    else if (!consent.checked) consent.focus();
    if (!emailOk || !consent.checked) return;
    const form = event.target;
    const address = email.value.trim();
    await mockSend(form.querySelector(".footer-subscribe-submit"));
    showFormSuccess(form, {
      title: "Вы подписаны",
      text: `Будем присылать поступления, новые модели и акции салона на ${address}.`,
      actionLabel: "Указать другой адрес",
      onAction: () => resetForm(form),
    });
  });

  const footerRoot = $("site-footer");
  const subscribeVariantBtns = footerRoot?.querySelectorAll("[data-subscribe-variant-btn]");
  const setSubscribeVariant = (variant) => {
    if (!footerRoot || !variant) return;
    footerRoot.setAttribute("data-subscribe-variant", variant);
    ["horizontal", "footer", "accent"].forEach((name) => {
      const on = name === variant;
      footerRoot.querySelectorAll(`.footer-subscribe-title--${name}, .footer-subscribe-lead--${name}`).forEach((el) => {
        el.hidden = !on;
      });
    });
    const title = footerRoot.querySelector(`.footer-subscribe-title--${variant}`);
    if (title) title.id = "subscribe-title";
    footerRoot.querySelectorAll(".footer-subscribe-title").forEach((el) => {
      if (el !== title) el.removeAttribute("id");
    });
    subscribeVariantBtns?.forEach((item) => {
      item.classList.toggle("is-active", item.getAttribute("data-subscribe-variant-btn") === variant);
    });
  };
  subscribeVariantBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      setSubscribeVariant(btn.getAttribute("data-subscribe-variant-btn"));
    });
  });

  bindPhoneMask($("dialog-phone"));
  bindPhoneMask($("consult-phone"));
  bindEmailField($("subscribe-email"));
  $("subscribe-email")?.addEventListener("blur", () => {
    const email = $("subscribe-email");
    const error = $("subscribe-email-error");
    if (!email || !error || !email.value) return;
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setFieldError(email, error, ok ? "" : "Проверьте адрес электронной почты.");
  });

  ["dialog-name", "dialog-phone", "consult-phone", "subscribe-email"].forEach((id) => {
    $(id)?.addEventListener("input", () => {
      const error = $(id + "-error");
      if (error) setFieldError($(id), error, "");
    });
  });
  ["subscribe-consent", "dialog-consent", "consult-consent"].forEach((id) => {
    $(id)?.addEventListener("change", () => {
      const error = $(id + "-error");
      if (error) setFieldError($(id), error, "");
    });
  });
  document.querySelectorAll(".footer-subscribe-policy, .form-consent a").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.stopPropagation();
    });
  });
}

function bindCatalog() {
  document.addEventListener("click", (event) => {
    const categoryLink = event.target.closest("[data-show-category]");
    if (categoryLink) {
      showCategory(categoryLink.dataset.showCategory);
      if (categoryLink.getAttribute("href") === "#catalog") {
        event.preventDefault();
        $("catalog").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    const requestButton = event.target.closest("[data-request]");
    if (requestButton) openRequest(productById(requestButton.dataset.request), requestButton.dataset.mode, requestButton);
    const consultButton = event.target.closest("[data-open-consult]");
    if (consultButton) {
      event.preventDefault();
      openConsult(consultButton);
    }
    if (event.target.closest("[data-model-link]")) saveState();
  });

  document.querySelectorAll(".type-tab").forEach((button) => {
    button.addEventListener("click", () => {
      showCategory(button.dataset.category);
    });
  });

  const resetFilters = () => {
    resetFilterState();
    syncFilterForm();
    syncFilterToggle();
    setFiltersOpen(false);
    render({ animate: true });
  };

  $("filters-toggle")?.addEventListener("click", () => {
    const open = $("filters-toggle").getAttribute("aria-expanded") !== "true";
    setFiltersOpen(open, open ? undefined : { restoreFocus: true });
  });

  $("filters-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!applyFiltersFromForm()) return;
    render({ animate: true });
  });

  $("filter-brands")?.addEventListener("change", (event) => {
    const input = event.target.closest('input[name="brand"]');
    if (!input) return;
    const all = $("filter-brands").querySelector('input[value="all"]');
    const brands = [...$("filter-brands").querySelectorAll('input[name="brand"]:not([value="all"])')];
    if (input.value === "all") {
      if (input.checked) brands.forEach((item) => { item.checked = false; });
      else input.checked = true;
      return;
    }
    if (all) all.checked = false;
    if (!brands.some((item) => item.checked) && all) all.checked = true;
  });

  $("filters-reset")?.addEventListener("click", () => {
    resetFilters();
  });

  document.addEventListener("pointerdown", (event) => {
    const wrap = $("catalog-filters");
    const panel = $("filters-panel");
    if (!wrap || !panel || panel.hidden) return;
    if (wrap.contains(event.target)) return;
    setFiltersOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const panel = $("filters-panel");
    if (!panel || panel.hidden) return;
    setFiltersOpen(false, { restoreFocus: true });
  });

  ["filter-price-from", "filter-price-to"].forEach((id) => {
    $(id)?.addEventListener("input", clearPriceError);
  });

  $("empty-reset")?.addEventListener("click", () => {
    resetFilters();
    $("catalog-title")?.focus();
  });
  document.addEventListener("error", (event) => {
    if (event.target instanceof HTMLImageElement) brokenImage(event.target);
  }, true);
}

function bindDialog() {
  const dialog = $("request-dialog");
  if (!dialog) return;
  $("dialog-close")?.addEventListener("click", () => closeRequestDialog());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeRequestDialog();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeRequestDialog();
  });
  dialog.addEventListener("close", () => {
    dialog.classList.remove("is-closing");
    let target = null;
    if (returnFocus instanceof HTMLElement) {
      target = returnFocus;
    } else if (returnFocus?.id) {
      target = document.querySelector(`[data-request="${returnFocus.id}"][data-mode="${returnFocus.mode}"]`);
    }
    setTimeout(() => (target || $("catalog-title"))?.focus?.(), 0);
  });
}

function bindMenu() {
  const menuButton = $("navmenu");
  const links = $("navlinks");
  if (!menuButton || !links) return;
  const openLabel = menuButton.getAttribute("data-menu-open-label") || "Открыть меню";
  const closeLabel = menuButton.getAttribute("data-menu-close-label") || "Закрыть меню";
  const setOpen = (open) => {
    links.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? closeLabel : openLabel);
  };
  const close = () => setOpen(false);
  menuButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!links.classList.contains("open"));
  });
  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest("#navlinks, #navmenu")) close();
  });
}

function brandsCountLabel(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return n + " марок";
  if (n % 10 === 1) return n + " марка";
  if (n % 10 >= 2 && n % 10 <= 4) return n + " марки";
  return n + " марок";
}

function bindBrandsDirectory() {
  const directory = document.querySelector("[data-brands-directory]");
  if (!directory) return;
  const items = [...directory.querySelectorAll(".brands-page__item")];
  const count = directory.querySelector("[data-brands-count]");
  const buttons = [...directory.querySelectorAll(".brands-page__tab[data-category]")];

  const render = (category) => {
    let visible = 0;
    items.forEach((item) => {
      const cats = String(item.dataset.brandCategories || "").split(/\s+/).filter(Boolean);
      const show = category === "all" || cats.includes(category);
      item.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    });
    if (count) count.textContent = brandsCountLabel(visible);
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => render(button.dataset.category || "all"));
  });

  directory.querySelectorAll("img[data-brand-logo]").forEach((image) => {
    image.addEventListener("error", () => {
      const box = image.closest(".brands-page__logo");
      if (!box) return;
      box.classList.add("brands-page__logo--fallback");
      const fallback = document.createElement("span");
      fallback.className = "brands-page__logo-fallback";
      fallback.textContent = image.dataset.fallback || "";
      box.replaceChildren(fallback);
    }, { once: true });
  });

  render("all");
}

function markCurrentNav() {
  const devToProd = {
    "/dev/o-kompanii": "/o-kompanii",
    "/dev/kontakty": "/kontakty",
    "/dev/kredit-i-lizing": "/kredit-i-lizing",
    "/dev/dostavka": "/dostavka",
    "/dev/brendy": "/brendy"
  };
  let pageUri = "/";
  try {
    const runtime = JSON.parse(document.getElementById("dcms-runtime")?.textContent || "{}");
    pageUri = String(runtime.pageUri || location.pathname || "/").trim() || "/";
  } catch {
    pageUri = location.pathname || "/";
  }
  const normalize = (value) => {
    const cleaned = String(value || "").replace(/\/+$/, "") || "/";
    return devToProd[cleaned] || cleaned;
  };
  const current = normalize(pageUri);
  document.querySelectorAll("#navlinks a[data-nav-href], .footer-top nav a[href]").forEach((link) => {
    const href = normalize(link.getAttribute("data-nav-href") || link.getAttribute("href") || "");
    if (href === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function bindHero() {
  const image = $("hero-img");
  const number = $("hero-num");
  if (!image || !number || !$("hero-prev") || !$("hero-next") || !$("hero-meterfill") || !$("hero-count")) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const assetBase = (image.getAttribute("src") || "").replace(/images\/[^/?#]*([?#].*)?$/, "");
  const slideSrc = (src) => (/^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : assetBase + src);
  let index = 0;
  let started = Date.now();
  let timer = 0;
  let busy = false;

  function paintMeta() {
    const slide = SLIDES[index];
    const label = String(index + 1).padStart(2, "0");
    $("hero-count").textContent = label;
    number.textContent = label;
    $("hero-meterfill").style.width = "0%";
    started = Date.now();
    return slide;
  }

  function paintInstant() {
    const slide = paintMeta();
    image.src = slideSrc(slide.src);
    image.alt = slide.alt;
  }

  function warm(i) {
    const slide = SLIDES[((i % SLIDES.length) + SLIDES.length) % SLIDES.length];
    if (!slide?.src) return;
    const preload = new Image();
    preload.decoding = "async";
    preload.src = slideSrc(slide.src);
  }

  function go(step) {
    if (busy) return;
    const next = (index + step + SLIDES.length) % SLIDES.length;
    if (next === index) return;
    warm(next);

    if (reduced) {
      index = next;
      paintInstant();
      warm(next + step);
      return;
    }

    busy = true;
    const goingPrev = step < 0;
    number.classList.add("is-fading");
    image.classList.toggle("is-prev", goingPrev);
    image.classList.add("is-leaving");

    window.setTimeout(() => {
      index = next;
      const slide = paintMeta();
      image.src = slideSrc(slide.src);
      image.alt = slide.alt;
      image.classList.remove("is-leaving");
      image.classList.add("is-enter");
      image.classList.toggle("is-prev", goingPrev);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          image.classList.remove("is-enter", "is-prev");
          number.classList.remove("is-fading");
          window.setTimeout(() => {
            busy = false;
            warm(index + 1);
          }, 520);
        });
      });
    }, 480);
  }

  $("hero-prev").addEventListener("click", () => go(-1));
  $("hero-next").addEventListener("click", () => go(1));

  const tick = () => {
    if (reduced || document.hidden || busy) return;
    const progress = Math.min(1, (Date.now() - started) / 4000);
    $("hero-meterfill").style.width = (progress * 100) + "%";
    if (progress >= 1) go(1);
  };

  if (!reduced) timer = setInterval(tick, 70);
  document.addEventListener("visibilitychange", () => {
    started = Date.now();
  });
  // Не качаем все hero сразу — только соседний слайд
  warm(1);
  return () => clearInterval(timer);
}

function initCatalogPage() {
  const root = $("catalog-page");
  if (!root) return false;

  const page = {
    category: "moto",
    brands: [],
    priceFrom: null,
    priceTo: null,
    inStockOnly: false,
    visibleLimit: 6,
    lastFocus: null,
  };

  const params = new URLSearchParams(location.search);
  const categoryParam = params.get("category");
  if (categoryParam && ["moto", "atv", "snow"].includes(categoryParam)) {
    page.category = categoryParam;
  }
  const brandsParam = params.get("brands");
  if (brandsParam) {
    page.brands = brandsParam.split(",").map((item) => decodeURIComponent(item.trim())).filter(Boolean);
  }

  const money = (value) => {
    if (value == null) return "Цена по запросу";
    return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
  };

  const itemsInCategory = () => PRODUCTS.filter((item) => item.type === page.category);

  const brandsInPageCategory = () =>
    [...new Set(itemsInCategory().map((item) => item.brand))].sort((a, b) => a.localeCompare(b, "ru"));

  const filteredPage = () =>
    itemsInCategory().filter((item) => {
      if (page.brands.length && !page.brands.includes(item.brand)) return false;
      if (page.priceFrom != null && (item.price == null || item.price < page.priceFrom)) return false;
      if (page.priceTo != null && (item.price == null || item.price > page.priceTo)) return false;
      if (page.inStockOnly && !item.inStock) return false;
      return true;
    });

  const sortedPage = () => {
    const list = filteredPage().slice();
    const mode = $("catalog-sort")?.value || "default";
    if (mode !== "default") {
      list.sort((a, b) => {
        if (a.price == null) return 1;
        if (b.price == null) return -1;
        return mode === "price_asc" ? a.price - b.price : b.price - a.price;
      });
    }
    return list;
  };

  const renderChips = () => {
    const box = $("catalog-active-chips");
    if (!box) return;
    const chips = [];
    page.brands.forEach((brand) => chips.push({ key: "brand", value: brand, label: brand }));
    if (page.priceFrom != null) chips.push({ key: "priceFrom", label: "От " + money(page.priceFrom) });
    if (page.priceTo != null) chips.push({ key: "priceTo", label: "До " + money(page.priceTo) });
    if (page.inStockOnly) chips.push({ key: "inStockOnly", label: "В наличии" });
    box.hidden = chips.length === 0;
    box.innerHTML = chips
      .map(
        (chip, index) =>
          `<span class="catalog-page__chip">${esc(chip.label)} <button type="button" data-chip="${index}" aria-label="Удалить фильтр ${esc(chip.label)}">×</button></span>`
      )
      .join("");
    box._chips = chips;
  };

  const fillBrands = () => {
    const list = $("catalog-brands-list");
    if (!list) return;
    const brands = brandsInPageCategory();
    list.innerHTML = brands
      .map((brand, index) => {
        const id = `catalog-brand-${index}`;
        const checked = page.brands.includes(brand) ? " checked" : "";
        return `<label class="catalog-page__brand-check" for="${id}"><input id="${id}" type="checkbox" value="${esc(brand)}"${checked}>${esc(brand)}</label>`;
      })
      .join("");
  };

  const syncLock = () => {
    const drawerOpen = $("catalog-filter-drawer")?.classList.contains("is-open");
    document.body.classList.toggle("catalog-page-locked", Boolean(drawerOpen));
  };

  const openFilters = () => {
    page.lastFocus = document.activeElement;
    fillBrands();
    $("catalog-price-from").value = page.priceFrom ?? "";
    $("catalog-price-to").value = page.priceTo ?? "";
    $("catalog-stock-only").checked = page.inStockOnly;
    $("catalog-filter-backdrop")?.classList.add("is-open");
    $("catalog-filter-drawer")?.classList.add("is-open");
    $("catalog-filter-drawer")?.setAttribute("aria-hidden", "false");
    $("catalog-filter-backdrop")?.setAttribute("aria-hidden", "false");
    syncLock();
    $("catalog-close-filters")?.focus();
  };

  const closeFilters = () => {
    $("catalog-filter-backdrop")?.classList.remove("is-open");
    $("catalog-filter-drawer")?.classList.remove("is-open");
    $("catalog-filter-drawer")?.setAttribute("aria-hidden", "true");
    $("catalog-filter-backdrop")?.setAttribute("aria-hidden", "true");
    syncLock();
    page.lastFocus?.focus?.();
  };

  const draftFilters = () => ({
    brands: [...($("catalog-brands-list")?.querySelectorAll("input:checked") || [])].map((input) => input.value),
    priceFrom: parsePrice($("catalog-price-from")?.value),
    priceTo: parsePrice($("catalog-price-to")?.value),
    inStockOnly: Boolean($("catalog-stock-only")?.checked),
  });

  const renderPage = () => {
    const items = sortedPage();
    const grid = $("catalog-products");
    const emptyTpl = $("catalog-empty-template");
    if (!grid) return;

    if (!items.length) {
      grid.innerHTML = emptyTpl ? emptyTpl.innerHTML : "";
    } else {
      grid.innerHTML = items
        .slice(0, page.visibleLimit)
        .map((item) => productCardHtml(item, { titleTag: "h2" }))
        .join("");
      bindProductGalleries(grid);
    }

    const count = $("catalog-result-count");
    if (count) count.textContent = `Найдено: ${items.length}`;

    const loadMore = $("catalog-load-more");
    const loaded = $("catalog-loaded-count");
    const loadWrap = $("catalog-load-wrap");
    if (loadMore) loadMore.hidden = items.length <= page.visibleLimit;
    if (loadWrap) loadWrap.hidden = items.length <= page.visibleLimit;
    if (loaded) {
      loaded.textContent = items.length
        ? `Показано ${Math.min(items.length, page.visibleLimit)} из ${items.length}`
        : "";
    }

    document.querySelectorAll(".catalog-page__tab").forEach((tab) => {
      const selected = tab.dataset.category === page.category;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    grid.setAttribute("aria-labelledby", `catalog-tab-${page.category}`);
    renderChips();
  };

  const selectCategory = (category) => {
    page.category = category;
    page.brands = [];
    page.visibleLimit = 6;
    fillBrands();
    renderPage();
  };

  document.querySelectorAll(".catalog-page__tab").forEach((tab) => {
    tab.addEventListener("click", () => selectCategory(tab.dataset.category));
  });

  $("catalog-page")?.querySelector(".catalog-page__tabs")?.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...document.querySelectorAll(".catalog-page__tab")];
    let index = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    index =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    selectCategory(tabs[index].dataset.category);
    tabs[index].focus();
  });

  $("catalog-sort")?.addEventListener("change", () => {
    page.visibleLimit = 6;
    renderPage();
  });

  $("catalog-load-more")?.addEventListener("click", () => {
    page.visibleLimit += 6;
    renderPage();
  });

  $("catalog-products")?.addEventListener("click", (event) => {
    if (event.target.id === "catalog-empty-reset" || event.target.closest("#catalog-empty-reset")) {
      page.brands = [];
      page.priceFrom = null;
      page.priceTo = null;
      page.inStockOnly = false;
      page.visibleLimit = 6;
      fillBrands();
      renderPage();
    }
  });

  $("catalog-active-chips")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-chip]");
    if (!button) return;
    const chip = $("catalog-active-chips")._chips?.[Number(button.dataset.chip)];
    if (!chip) return;
    if (chip.key === "brand") page.brands = page.brands.filter((brand) => brand !== chip.value);
    else if (chip.key === "inStockOnly") page.inStockOnly = false;
    else page[chip.key] = null;
    page.visibleLimit = 6;
    renderPage();
  });

  $("catalog-open-filters")?.addEventListener("click", openFilters);
  $("catalog-close-filters")?.addEventListener("click", closeFilters);
  $("catalog-filter-backdrop")?.addEventListener("click", closeFilters);

  $("catalog-apply-filters")?.addEventListener("click", () => {
    const draft = draftFilters();
    if (draft.priceFrom != null && draft.priceTo != null && draft.priceFrom > draft.priceTo) {
      $("catalog-price-from")?.focus();
      return;
    }
    page.brands = draft.brands;
    page.priceFrom = draft.priceFrom;
    page.priceTo = draft.priceTo;
    page.inStockOnly = draft.inStockOnly;
    page.visibleLimit = 6;
    closeFilters();
    renderPage();
  });

  $("catalog-reset-filters")?.addEventListener("click", () => {
    page.brands = [];
    fillBrands();
    $("catalog-price-from").value = "";
    $("catalog-price-to").value = "";
    $("catalog-stock-only").checked = false;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if ($("catalog-filter-drawer")?.classList.contains("is-open")) closeFilters();
  });

  document.addEventListener(
    "error",
    (event) => {
      if (event.target instanceof HTMLImageElement && event.target.closest("#catalog-page")) {
        brokenImage(event.target);
      }
    },
    true
  );

  fillBrands();
  renderPage();
  return true;
}

/* Яндекс-виджет меряет iframe один раз при загрузке и не перестраивается,
   поэтому при заметной смене размера перезагружаем его. */
function bindMapFrames() {
  if (typeof ResizeObserver === "undefined") return;
  for (const frame of document.querySelectorAll(".contacts-page__map iframe")) {
    let loadedSize = null;
    let timer = 0;
    const size = () => ({ w: Math.round(frame.clientWidth), h: Math.round(frame.clientHeight) });
    frame.addEventListener("load", () => {
      loadedSize = size();
    });
    new ResizeObserver(() => {
      if (!loadedSize) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const next = size();
        if (Math.abs(next.w - loadedSize.w) < 24 && Math.abs(next.h - loadedSize.h) < 24) return;
        loadedSize = null;
        frame.src = frame.src;
      }, 300);
    }).observe(frame);
  }
}

if (!PROMO_ACTIVE) $("promo-card")?.remove();
renderBrandMarquee();
bindMapFrames();
bindShowcase();
bindForms();
bindDialog();
bindMenu();
bindHero();
bindBrandsDirectory();
markCurrentNav();

function initModelGallery() {
  const root = $("model-page");
  if (!root) return false;
  const gallery = root.querySelector("[data-model-gallery]");
  const stage = gallery?.querySelector(".model-page__stage");
  const thumbsWrap = gallery?.querySelector("[data-model-thumbs]");
  const photos = stage ? [...stage.querySelectorAll("img")] : [];
  if (!gallery || !stage || !thumbsWrap || photos.length === 0) return true;

  let index = 0;
  const thumbs = photos.map((photo, photoIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", photo.alt || `Кадр ${photoIndex + 1}`);
    const image = new Image();
    image.src = photo.currentSrc || photo.src;
    image.alt = "";
    button.append(image);
    button.addEventListener("click", () => show(photoIndex));
    thumbsWrap.append(button);
    return button;
  });

  const show = (next) => {
    index = (next + photos.length) % photos.length;
    photos.forEach((photo, photoIndex) => {
      photo.hidden = photoIndex !== index;
      thumbs[photoIndex].setAttribute("aria-pressed", String(photoIndex === index));
    });
    const label = root.querySelector("[data-model-index]");
    if (label) label.textContent = String(index + 1).padStart(2, "0");
  };

  show(0);
  root.querySelector("[data-model-prev]")?.addEventListener("click", () => show(index - 1));
  root.querySelector("[data-model-next]")?.addEventListener("click", () => show(index + 1));
  gallery.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    show(index + (event.key === "ArrowLeft" ? -1 : 1));
  });

  let startX = 0;
  let swiped = false;
  stage.addEventListener("touchstart", (event) => {
    startX = event.touches[0].clientX;
    swiped = false;
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 45) {
      swiped = true;
      show(index + (dx < 0 ? 1 : -1));
    }
  });

  const lightbox = createModelLightbox(photos, (next) => show(next));
  stage.setAttribute("role", "button");
  stage.setAttribute("tabindex", "0");
  stage.setAttribute("aria-label", "Открыть фото на весь экран");
  stage.addEventListener("click", () => {
    if (swiped) {
      swiped = false;
      return;
    }
    lightbox.open(index);
  });
  stage.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    lightbox.open(index);
  });

  return true;
}

function createModelLightbox(photos, onChange) {
  const dialog = document.createElement("dialog");
  dialog.className = "model-lightbox";
  dialog.setAttribute("aria-label", "Фото модели");
  dialog.innerHTML = `
    <button class="model-lightbox__close" type="button" aria-label="Закрыть">×</button>
    <button class="model-lightbox__arrow model-lightbox__arrow--prev" type="button" aria-label="Предыдущий кадр">${lightboxArrow("M15 6H2M6.5 1.5 2 6l4.5 4.5")}</button>
    <div class="model-lightbox__stage">
      <img class="model-lightbox__img" alt="">
    </div>
    <button class="model-lightbox__arrow model-lightbox__arrow--next" type="button" aria-label="Следующий кадр">${lightboxArrow("M1 6h13M9.5 1.5 14 6l-4.5 4.5")}</button>
    <div class="model-lightbox__footer">
      <div class="model-lightbox__thumbs" role="group" aria-label="Превью фото"></div>
      <span class="model-lightbox__num" aria-live="polite"></span>
    </div>`;
  document.body.append(dialog);

  const img = dialog.querySelector(".model-lightbox__img");
  const num = dialog.querySelector(".model-lightbox__num");
  const thumbsWrap = dialog.querySelector(".model-lightbox__thumbs");
  const total = String(photos.length).padStart(2, "0");
  const single = photos.length < 2;
  dialog.querySelectorAll(".model-lightbox__arrow").forEach((btn) => {
    btn.hidden = single;
  });
  thumbsWrap.hidden = single;

  const thumbs = photos.map((photo, photoIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "model-lightbox__thumb";
    button.setAttribute("aria-label", photo.alt || `Кадр ${photoIndex + 1}`);
    const thumbImg = new Image();
    thumbImg.src = photo.currentSrc || photo.src;
    thumbImg.alt = "";
    button.append(thumbImg);
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      render(photoIndex);
    });
    thumbsWrap.append(button);
    return button;
  });

  let current = 0;
  const render = (next) => {
    current = (next + photos.length) % photos.length;
    const photo = photos[current];
    img.src = photo.currentSrc || photo.src;
    img.alt = photo.alt || "";
    num.textContent = `${String(current + 1).padStart(2, "0")} / ${total}`;
    thumbs.forEach((thumb, photoIndex) => {
      thumb.setAttribute("aria-pressed", String(photoIndex === current));
    });
    onChange(current);
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  dialog.querySelector(".model-lightbox__close").addEventListener("click", close);
  dialog.querySelector(".model-lightbox__arrow--prev").addEventListener("click", () => render(current - 1));
  dialog.querySelector(".model-lightbox__arrow--next").addEventListener("click", () => render(current + 1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.classList.contains("model-lightbox__stage")) close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (single || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    render(current + (event.key === "ArrowLeft" ? -1 : 1));
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("model-lightbox-open");
  });

  let startX = 0;
  dialog.addEventListener("touchstart", (event) => {
    startX = event.touches[0].clientX;
  }, { passive: true });
  dialog.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    if (!single && Math.abs(dx) > 45) render(current + (dx < 0 ? 1 : -1));
  });

  return {
    open(start) {
      render(start);
      document.documentElement.classList.add("model-lightbox-open");
      dialog.showModal();
    },
  };
}

async function mountReactCatalog() {
  const root = document.querySelector("[data-catalog-react-root]");
  if (!root) return false;
  try {
    const mod = await import(`./islands/catalog.js${new URL(import.meta.url).search}`);
    const mount = mod.mountCatalog || mod.default;
    mount(root);
    root.removeAttribute("aria-busy");
    return true;
  } catch (error) {
    console.error("catalog island failed", error);
    root.setAttribute("aria-busy", "false");
    return false;
  }
}

const hasReactCatalog = await mountReactCatalog();
const isCatalogPage = hasReactCatalog || initCatalogPage();
initModelGallery();
if (!isCatalogPage) {
  bindCatalog();
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation && navigation.type === "back_forward") restoreState();
  else if ($("product-grid")) render();

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restoreState();
  });
  window.addEventListener("pagehide", saveState);
}

(() => {
  const banner = document.querySelector("[data-cookie-banner]");
  if (!banner) return;

  const storageKey = "klassika-cookie-consent";
  const acceptButton = banner.querySelector("[data-cookie-accept]");
  const declineButton = banner.querySelector("[data-cookie-decline]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let hideTimer = null;

  const hasChoice = () => {
    try {
      return Boolean(window.localStorage.getItem(storageKey));
    } catch {
      return false;
    }
  };

  const saveChoice = (value) => {
    try {
      window.localStorage.setItem(storageKey, value);
    } catch {
      /* ignore quota / private mode */
    }
  };

  const showBanner = () => {
    banner.hidden = false;
    banner.classList.remove("cookie-banner--leaving");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        banner.classList.add("cookie-banner--visible");
      });
    });
  };

  const hideBanner = (choice) => {
    saveChoice(choice);
    banner.classList.remove("cookie-banner--visible");
    banner.classList.add("cookie-banner--leaving");

    const delay = reduceMotion.matches ? 0 : 320;
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      banner.hidden = true;
      banner.classList.remove("cookie-banner--leaving");
    }, delay);
  };

  if (!hasChoice()) {
    window.setTimeout(showBanner, reduceMotion.matches ? 0 : 600);
  }

  acceptButton?.addEventListener("click", () => hideBanner("accepted"));
  declineButton?.addEventListener("click", () => hideBanner("declined"));
})();

// Заявки с витрины /katalog — через общий request-dialog
document.addEventListener("click", (event) => {
  if (!isCatalogPage) return;
  const requestButton = event.target.closest(
    "#catalog-page [data-request], [data-catalog-react-root] [data-request]",
  );
  if (!requestButton) return;
  const item = productById(requestButton.dataset.request);
  if (item) openRequest(item, requestButton.dataset.mode, requestButton);
});
