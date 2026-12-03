/**
 * PB2I — Generic bootstrapper for static content pages
 * Reads the active page key from <html data-page="...">.
 */
import { mountComponents, refreshNavbar } from '../components.js'
import { initI18n, translateDOM } from '../utils/i18n.js'

const page = document.documentElement.dataset.page || ''
window.PB2I_PAGE = page
mountComponents(page)
initI18n().then(() => {
  refreshNavbar(page)
  translateDOM()
})
