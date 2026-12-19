/** Тонкая красная полоска сверху при переходе на другую страницу сайта. */

const STORAGE_KEY = 'km-page-progress'
const BAR_ID = 'km-page-progress'

let bar = null
let fill = null
let trickleTimer = null
let value = 0
let active = false

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function ensureBar() {
  if (bar) return bar
  bar = document.createElement('div')
  bar.id = BAR_ID
  bar.className = 'km-page-progress'
  bar.setAttribute('aria-hidden', 'true')
  fill = document.createElement('div')
  fill.className = 'km-page-progress__bar'
  bar.appendChild(fill)
  document.documentElement.appendChild(bar)
  return bar
}

function setProgress(next) {
  value = Math.max(0, Math.min(100, next))
  ensureBar()
  fill.style.transform = `scaleX(${value / 100})`
}

function stopTrickle() {
  if (trickleTimer) {
    clearInterval(trickleTimer)
    trickleTimer = null
  }
}

function startTrickle() {
  stopTrickle()
  if (prefersReducedMotion()) return
  trickleTimer = window.setInterval(() => {
    if (value >= 90) return
    const step = value < 40 ? 4 + Math.random() * 6 : value < 70 ? 1.5 + Math.random() * 2.5 : 0.3 + Math.random()
    setProgress(value + step)
  }, 280)
}

export function startPageProgress() {
  if (active) return
  active = true
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    /* private mode */
  }
  ensureBar()
  bar.classList.add('is-active')
  bar.classList.remove('is-done')
  setProgress(prefersReducedMotion() ? 85 : 12)
  startTrickle()
}

export function finishPageProgress() {
  stopTrickle()
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* private mode */
  }
  if (!bar && !active) return
  ensureBar()
  setProgress(100)
  bar.classList.add('is-active', 'is-done')
  window.setTimeout(() => {
    bar?.classList.remove('is-active', 'is-done')
    setProgress(0)
    active = false
  }, prefersReducedMotion() ? 80 : 320)
}

function isInternalNav(anchor, event) {
  if (event.defaultPrevented) return false
  if (event.button !== 0) return false
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  if (anchor.hasAttribute('download')) return false
  const target = (anchor.getAttribute('target') || '_self').toLowerCase()
  if (target !== '_self' && target !== '') return false

  let url
  try {
    url = new URL(anchor.href, location.href)
  } catch {
    return false
  }
  if (url.origin !== location.origin) return false
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false

  const samePath = url.pathname === location.pathname && url.search === location.search
  if (samePath && url.hash) return false
  if (samePath && !url.hash) return false
  return true
}

function onDocumentClick(event) {
  const anchor = event.target.closest?.('a[href]')
  if (!anchor) return
  if (!isInternalNav(anchor, event)) return
  startPageProgress()
}

function resumeIfNavigating() {
  let pending = false
  try {
    pending = sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    pending = false
  }
  if (!pending) return
  ensureBar()
  bar.classList.add('is-active')
  setProgress(92)
  // Дать браузеру отрисовать кадр, затем дожать до 100%
  requestAnimationFrame(() => {
    requestAnimationFrame(() => finishPageProgress())
  })
}

document.addEventListener('click', onDocumentClick, true)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    stopTrickle()
    active = false
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    bar?.classList.remove('is-active', 'is-done')
    setProgress(0)
    return
  }
  resumeIfNavigating()
})

resumeIfNavigating()
