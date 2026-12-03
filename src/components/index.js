/**
 * PB2I — Components entry point
 *
 * Assembles and mounts all shared components (navbar, footer, video overlay).
 * Re-exports utilities so pages can import from '../components.js' sans changement.
 *
 * Structure:
 *   components/navbar.js      → Navbar HTML + interactions + langue
 *   components/footer.js      → Footer HTML
 *   components/video.js       → Video overlay + openVideo()
 *   components/modal.js       → openModal / closeModal / closeAllModals
 *   components/animations.js  → initFadeIn()
 */

import { createNavbar, initNavbarInteractions } from './navbar.js'
import { createBreadcrumb }                      from './breadcrumb.js'
import { getActiveLang }                         from '../utils/lang.js'
import { createFooter }                          from './footer.js'
import { createVideoOverlay, initVideoOverlayClose } from './video.js'
import { createMachineModal }                    from './machineModal.js'

// Re-exports for pages
export { openModal, closeModal, closeAllModals, bindMachineModal } from './modal.js'
export { openVideo }                             from './video.js'
export { initFadeIn }                            from './animations.js'
export { renderLoadError }                       from './loadError.js'
export { createArticleCard, formatArticleDate }  from './articleCard.js'
export { initCarousel }                          from './carousel.js'
export { initHeroDiaporama }                     from './heroDiaporama.js'

/**
 * Injects navbar, footer, video overlay and machine details modal into the page,
 * then wires up all interactions.
 *
 * Call this BEFORE awaiting i18n — components render immediately with default labels,
 * then call refreshNavbar() after initI18n() resolves to update translations.
 *
 * @param {string} activePage - key matching a navbar link (e.g. 'histoire', 'missions')
 */
export function mountComponents(activePage = '') {
  // Reflect the active language on <html lang> so date formatting
  // (Intl.DateTimeFormat reads document.documentElement.lang) and
  // assistive tech follow the user's language choice.
  document.documentElement.lang = getActiveLang()
  injectHreflangLinks()

  // Navbar
  const navbarEl = document.createElement('div')
  navbarEl.id = 'pb2i-navbar-wrapper'
  navbarEl.innerHTML = createNavbar(activePage)
  document.body.prepend(navbarEl)

  // Breadcrumb (internal pages only)
  const mainEl = document.getElementById('main-content')
  if (mainEl && activePage && activePage !== 'home' && activePage !== 'index') {
    const bcEl = document.createElement('div')
    bcEl.id = 'pb2i-breadcrumb-wrapper'
    bcEl.innerHTML = createBreadcrumb(activePage)
    mainEl.prepend(bcEl)
  }

  // Footer
  const footerEl = document.createElement('div')
  footerEl.id = 'pb2i-footer-wrapper'
  footerEl.innerHTML = createFooter()
  document.body.appendChild(footerEl)

  // Video overlay
  const videoEl = document.createElement('div')
  videoEl.innerHTML = createVideoOverlay()
  document.body.appendChild(videoEl)

  // Machine details overlay
  const machineOverlayEl = document.createElement('div')
  machineOverlayEl.innerHTML = createMachineModal()
  document.body.appendChild(machineOverlayEl)

  // Wire interactions
  initNavbarInteractions()
  initVideoOverlayClose()

  // If translations arrive after the page gave up waiting for them,
  // re-render the chrome in the right language.
  document.addEventListener('pb2i:i18n-late', () => {
    refreshNavbar(activePage)
  }, { once: true })

  registerServiceWorker()
}

/**
 * Re-renders just the navbar and footer after translations have loaded.
 * Called after initI18n() resolves so labels are in the correct language.
 * @param {string} activePage
 */
export function refreshNavbar(activePage = '') {
  const wrapper = document.getElementById('pb2i-navbar-wrapper')
  if (wrapper) {
    wrapper.innerHTML = createNavbar(activePage)
    initNavbarInteractions()
  }
  const bcWrapper = document.getElementById('pb2i-breadcrumb-wrapper')
  if (bcWrapper) {
    bcWrapper.innerHTML = createBreadcrumb(activePage)
  }
  refreshFooter()
}

export function refreshFooter() {
  const wrapper = document.getElementById('pb2i-footer-wrapper')
  if (!wrapper) return
  wrapper.innerHTML = createFooter()
}


/**
 * Caches the site for repeat visits and poor connections.
 * Pages and JSON stay network-first, so content can't go stale.
 */
function injectHreflangLinks() {
  const canonical = document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
  if (!canonical || document.head.querySelector('link[rel="alternate"][hreflang]')) return

  const base = canonical.split('?')[0]
  const entries = [
    ['fr', base],
    ['en', `${base}?lang=en`],
    ['de', `${base}?lang=de`],
    ['x-default', base],
  ]
  for (const [hreflang, href] of entries) {
    const link = document.createElement('link')
    link.rel = 'alternate'
    link.hreflang = hreflang
    link.href = href
    document.head.appendChild(link)
  }
}

function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const base = import.meta.env.BASE_URL || '/'
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${base}sw.js`)
      .catch(err => console.warn('[sw] registration failed:', err))
  }, { once: true })
}