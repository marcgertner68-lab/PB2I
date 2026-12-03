/**
 * PB2I — Homepage JS
 */

import { mountComponents, refreshNavbar, initFadeIn, initHeroDiaporama } from '../components.js'
import { initI18n, translateDOM } from '../utils/i18n.js'

window.PB2I_PAGE = 'home'

// 1) Mount immediately — page is visible right away (navbar labels in FR)
mountComponents('')

// 2) Load i18n translations and update DOM
initI18n().then(() => {
  refreshNavbar('')
  translateDOM()
})

// ── Diaporama Hero (4 photos) ──────────────────────────────
initHeroDiaporama({
  containerId: 'hero-polaroids',
  card1Id: 'hero-polaroid-1',
  card2Id: 'hero-polaroid-2',
  interval: 4000
})

initFadeIn('[data-fade]')
