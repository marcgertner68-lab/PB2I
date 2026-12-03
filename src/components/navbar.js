/**
 * PB2I — Navbar component
 * HTML template + desktop/mobile interactions + language switcher
 */

import '../style.css'
import { getActiveLang, saveLang } from '../utils/lang.js'
import { t } from '../utils/i18n.js'

import { getLinks, getHistoryLinks, getAssociationLinks, getCollectionLinks } from '../utils/navLinks.js'

const BASE_URL = import.meta.env.BASE_URL || '/'
export const logoUrl = `${BASE_URL}assets/logo.webp`

// ── Flag icons ───────────────────────────────────────────────
const FLAG_FILES = { fr: 'fr.svg', en: 'gb.svg', de: 'de.svg' }

function flagSvg(lang) {
  const file = FLAG_FILES[lang]
  if (!file) return ''
  return `<img src="${BASE_URL}assets/flags/${file}" alt="${lang.toUpperCase()} flag" width="20" height="14" style="border-radius:2px;flex-shrink:0;object-fit:cover;vertical-align:middle" aria-hidden="true">`
}

function renderDesktopDropdown(id, label, items, activePage, extraActiveKeys = []) {
  const isActive = items.some(l => l.key === activePage) || extraActiveKeys.includes(activePage)
  const menuItems = items.map(l => {
    const isCurrent = activePage === l.key
    const extAttrs = l.external ? ` target="_blank" rel="noopener noreferrer" aria-label="${l.label} (nouvel onglet)"` : ''
    const extIcon = l.external ? ' <span class="text-xs opacity-60 ml-1" aria-hidden="true">↗</span>' : ''
    return `<a href="${l.href}"${extAttrs}${isCurrent ? ' aria-current="page"' : ''} class="nav-dropdown-item${isCurrent ? ' font-bold text-[var(--color-primary-text)]' : ''}">${l.label}${extIcon}</a>`
  }).join('')

  return `
      <div class="relative" data-nav-dropdown="${id}">
        <button data-dropdown-toggle="${id}"
          class="flex items-center gap-1 text-sm font-semibold text-body hover:text-black transition-colors cursor-pointer bg-transparent border-none relative navbar-link${isActive ? ' active' : ''}"
          aria-haspopup="true" aria-expanded="false"
          style="font-family:var(--font-body)">
          ${label}
          <svg data-dropdown-chevron="${id}" class="w-4 h-4 fill-body transition-transform duration-200 flex-shrink-0" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
          </svg>
        </button>
        <div data-dropdown-menu="${id}"
          class="absolute top-[calc(100%+14px)] left-0 bg-white rounded-xl shadow-2xl min-w-56 z-10 opacity-0 pointer-events-none -translate-y-2 transition-all duration-200 overflow-hidden"
          role="menu">
          ${menuItems}
        </div>
      </div>`
}

function renderMobileSubmenu(id, label, items) {
  const subLinks = items.map(l => {
    const extAttrs = l.external ? ` target="_blank" rel="noopener noreferrer" aria-label="${l.label} (nouvel onglet)"` : ''
    const extIcon = l.external ? ' <span class="text-xs opacity-70 ml-1" aria-hidden="true">↗</span>' : ''
    return `<a href="${l.href}"${extAttrs} class="block py-2 pl-4 text-base text-body/80 border-b border-black/10 hover:text-black transition-colors">${l.label}${extIcon}</a>`
  }).join('')

  return `
    <button data-mob-toggle="${id}"
      class="flex items-center justify-between w-full py-3 text-base font-semibold text-body border-b border-black/10 bg-transparent border-l-0 border-r-0 border-t-0 cursor-pointer text-left"
      style="font-family:var(--font-body)">
      ${label}
      <svg data-mob-chevron="${id}" class="w-4.5 h-4.5 fill-body transition-transform duration-200" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
      </svg>
    </button>
    <div data-mob-sub="${id}" class="hidden flex-col pl-4">
      ${subLinks}
    </div>`
}

// ── HTML ─────────────────────────────────────────────────────
export function createNavbar(activePage = '') {
  const links = getLinks(BASE_URL)
  const historyLinks = getHistoryLinks(BASE_URL)
  const associationLinks = getAssociationLinks(BASE_URL)
  const collectionLinks = getCollectionLinks(BASE_URL)

  const actualitesLink = links.find(l => l.key === 'actualites')
  const museeLink      = links.find(l => l.key === 'musee')
  const contactLink    = links.find(l => l.key === 'contact')

  const renderLink = (l) => l ? `<a href="${l.href}"${activePage === l.key ? ' aria-current="page"' : ''} class="navbar-link${activePage === l.key ? ' active' : ''}">${l.label}</a>` : ''
  const renderMobileLink = (l) => l ? `<a href="${l.href}"${activePage === l.key ? ' aria-current="page"' : ''} class="block py-3 text-base font-semibold text-body border-b border-black/10 transition-opacity hover:opacity-75">${l.label}</a>` : ''

  return `
  <!-- Skip link -->
  <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:bg-primary focus:text-body focus:px-4 focus:py-2 focus:z-[9999]">
    ${t('navbar.skip_link', 'Aller au contenu principal')}
  </a>

  <!-- Navbar -->
  <nav id="navbar" class="navbar" role="navigation" aria-label="${t('navbar.aria_nav', 'Navigation principale')}">
    
    <!-- Mobile Hamburger -->
    <button id="nav-hamburger" class="lg:hidden absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 cursor-pointer p-2 bg-transparent border-none z-50" aria-label="${t('navbar.aria_menu', 'Menu')}" aria-expanded="false">
      <span class="block w-5.5 h-0.5 bg-body rounded transition-all duration-300 origin-center" id="ham-l1"></span>
      <span class="block w-5.5 h-0.5 bg-body rounded transition-all duration-300" id="ham-l2"></span>
      <span class="block w-5.5 h-0.5 bg-body rounded transition-all duration-300 origin-center" id="ham-l3"></span>
    </button>

    <!-- Logo -->
    <div class="flex items-center justify-center lg:justify-start w-full lg:w-auto gap-3 flex-shrink-0">
      <a href="${BASE_URL}index.html" class="flex items-center gap-2 lg:gap-3">
        <img id="navbar-logo" src="${logoUrl}" alt="${t('navbar.logo_alt', 'Logo PB2I — Lion de Belfort')}" class="h-8 lg:h-12 w-auto object-contain" onerror="this.style.display='none'">
        <span class="font-heading font-extrabold text-body text-xl lg:text-sm leading-tight">PB2I</span>
      </a>
    </div>

    <!-- Desktop Links -->
    <div class="hidden lg:flex items-center gap-6 xl:gap-8 flex-1 ml-8">
      ${renderDesktopDropdown('association', t('navbar.association', "L'association"), associationLinks, activePage, ['association'])}
      ${renderLink(actualitesLink)}
      ${renderDesktopDropdown('histoire', t('navbar.histoire', 'Notre histoire'), historyLinks, activePage)}
      ${renderLink(museeLink)}
      ${renderDesktopDropdown('technologies', t('navbar.technologies', 'Technologies'), collectionLinks, activePage, ['imprimantes'])}
      ${renderLink(contactLink)}
    </div>

    <!-- Language Switcher -->
    <div id="nav-lang" class="hidden lg:flex relative ml-auto items-center gap-1">
      <button id="nav-lang-toggle"
        class="flex items-center gap-1.5 text-sm font-semibold text-body hover:text-black transition-colors bg-transparent border-none cursor-pointer"
        aria-haspopup="true" aria-expanded="false"
        style="font-family:var(--font-body)">
        <svg class="w-4 h-4 fill-body flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 17.93V18c0-.553-.447-1-1-1H8v-2c0-1.103-.897-2-2-2H4.07C3.39 11.217 3 10.15 3 9c0-.276.017-.549.048-.817L8 13v1c0 1.103.897 2 2 2v3.93zM18.929 17H17c-1.103 0-2-.897-2-2v-1l-5.947-5.947A8.003 8.003 0 0112 4c3.773 0 6.935 2.62 7.793 6.151L18 12v2c0 .737.405 1.375 1 1.723-.023.43-.07.855-.071.277z"/>
        </svg>
        <span id="nav-lang-label" data-current-lang>FR</span>
        <svg class="w-4 h-4 fill-body" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
        </svg>
      </button>
      <div id="nav-lang-menu"
        class="absolute top-[calc(100%+8px)] right-0 bg-white rounded-xl shadow-2xl min-w-36 z-10 opacity-0 pointer-events-none -translate-y-2 transition-all duration-200 overflow-hidden"
        role="menu">
        <button data-lang="fr" class="nav-lang-item"
          style="font-family:var(--font-body)">${flagSvg('fr')} Français</button>
        <button data-lang="en" class="nav-lang-item"
          style="font-family:var(--font-body)">${flagSvg('en')} English</button>
        <button data-lang="de" class="nav-lang-item"
          style="font-family:var(--font-body)">${flagSvg('de')} Deutsch</button>
      </div>
    </div>
  </nav>

  <!-- Mobile Menu Drawer -->
  <div id="nav-mobile-menu"
    class="fixed z-40 left-0 right-0 bottom-0 overflow-y-auto flex flex-col gap-1 px-6 py-6 -translate-x-full transition-transform duration-400"
    style="top:var(--navbar-mob); background:var(--color-primary)">

    ${renderMobileSubmenu('association', t('navbar.association', "L'association"), associationLinks)}
    ${renderMobileLink(actualitesLink)}
    ${renderMobileSubmenu('histoire', t('navbar.histoire', 'Notre histoire'), historyLinks)}
    ${renderMobileLink(museeLink)}
    ${renderMobileSubmenu('technologies', t('navbar.technologies', 'Technologies'), collectionLinks)}
    ${renderMobileLink(contactLink)}

    <!-- Mobile lang -->
    <div class="flex gap-6 mt-auto pt-6 border-t border-black/10">
      <button data-lang="fr" class="mob-lang-btn flex items-center gap-2 text-sm font-semibold bg-transparent border-none cursor-pointer hover:opacity-100 transition-opacity"
        style="font-family:var(--font-body)">${flagSvg('fr')} FR</button>
      <button data-lang="en" class="mob-lang-btn flex items-center gap-2 text-sm font-semibold bg-transparent border-none cursor-pointer hover:opacity-100 transition-opacity"
        style="font-family:var(--font-body)">${flagSvg('en')} EN</button>
      <button data-lang="de" class="mob-lang-btn flex items-center gap-2 text-sm font-semibold bg-transparent border-none cursor-pointer hover:opacity-100 transition-opacity"
        style="font-family:var(--font-body)">${flagSvg('de')} DE</button>
    </div>
  </div>
  `
}

// ── Interactions ─────────────────────────────────────────────
// Les listeners attachés à `document` survivent au remplacement du navbar par
// refreshNavbar() : on les révoque via un AbortController avant chaque ré-init.
let navbarDocListeners = null

export function initNavbarInteractions() {
  navbarDocListeners?.abort()
  navbarDocListeners = new AbortController()
  const docSignal = { signal: navbarDocListeners.signal }

  const dropdownIds = ['histoire', 'association', 'technologies']

  function closeDropdown(id) {
    const menu    = document.querySelector(`[data-dropdown-menu="${id}"]`)
    const toggle  = document.querySelector(`[data-dropdown-toggle="${id}"]`)
    const chevron = document.querySelector(`[data-dropdown-chevron="${id}"]`)
    if (!menu) return
    menu.classList.add('opacity-0', 'pointer-events-none', '-translate-y-2')
    menu.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0')
    toggle?.setAttribute('aria-expanded', 'false')
    chevron?.classList.remove('rotate-180')
  }

  function closeAllDropdowns(exceptId = null) {
    dropdownIds.forEach(id => {
      if (id !== exceptId) closeDropdown(id)
    })
  }

  function openDropdown(id) {
    closeAllDropdowns(id)
    const menu    = document.querySelector(`[data-dropdown-menu="${id}"]`)
    const toggle  = document.querySelector(`[data-dropdown-toggle="${id}"]`)
    const chevron = document.querySelector(`[data-dropdown-chevron="${id}"]`)
    if (!menu) return
    menu.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-2')
    menu.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0')
    toggle?.setAttribute('aria-expanded', 'true')
    chevron?.classList.add('rotate-180')
  }

  dropdownIds.forEach(id => {
    const toggle = document.querySelector(`[data-dropdown-toggle="${id}"]`)
    const menu   = document.querySelector(`[data-dropdown-menu="${id}"]`)
    toggle?.addEventListener('click', (e) => {
      e.stopPropagation()
      menu?.classList.contains('opacity-100') ? closeDropdown(id) : openDropdown(id)
      closeLangMenu()
    })
  })

  // Language switcher
  const langToggle = document.getElementById('nav-lang-toggle')
  const langMenu   = document.getElementById('nav-lang-menu')

  function openLangMenu() {
    langMenu.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-2')
    langMenu.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0')
    langToggle.setAttribute('aria-expanded', 'true')
  }
  function closeLangMenu() {
    langMenu.classList.add('opacity-0', 'pointer-events-none', '-translate-y-2')
    langMenu.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0')
    langToggle.setAttribute('aria-expanded', 'false')
  }

  langToggle?.addEventListener('click', (e) => {
    e.stopPropagation()
    langMenu.classList.contains('opacity-100') ? closeLangMenu() : openLangMenu()
    closeAllDropdowns()
  })

  document.querySelectorAll('.nav-lang-item').forEach(btn => {
    btn.addEventListener('click', () => {
      closeLangMenu()
      saveLang(btn.dataset.lang)
      setActiveLang(btn.dataset.lang)
      window.location.reload()
    })
  })

  document.addEventListener('click', () => { closeAllDropdowns(); closeLangMenu() }, docSignal)

  // Mobile hamburger
  const hamburger  = document.getElementById('nav-hamburger')
  const mobileMenu = document.getElementById('nav-mobile-menu')
  const hamL1 = document.getElementById('ham-l1')
  const hamL2 = document.getElementById('ham-l2')
  const hamL3 = document.getElementById('ham-l3')

  hamburger?.addEventListener('click', () => {
    const isOpen = !mobileMenu.classList.contains('-translate-x-full')
    if (isOpen) {
      mobileMenu.classList.add('-translate-x-full')
      hamburger.setAttribute('aria-expanded', 'false')
      hamL1.classList.remove('rotate-45', 'translate-y-2')
      hamL2.classList.remove('opacity-0')
      hamL3.classList.remove('-rotate-45', '-translate-y-2')
      document.body.style.overflow = ''
    } else {
      mobileMenu.classList.remove('-translate-x-full')
      hamburger.setAttribute('aria-expanded', 'true')
      hamL1.classList.add('rotate-45', 'translate-y-2')
      hamL2.classList.add('opacity-0')
      hamL3.classList.add('-rotate-45', '-translate-y-2')
      document.body.style.overflow = 'hidden'
    }
  })

  // Mobile submenus
  dropdownIds.forEach(id => {
    const toggle  = document.querySelector(`[data-mob-toggle="${id}"]`)
    const sub     = document.querySelector(`[data-mob-sub="${id}"]`)
    const chevron = document.querySelector(`[data-mob-chevron="${id}"]`)

    toggle?.addEventListener('click', () => {
      const isOpen = !sub.classList.contains('hidden')
      if (isOpen) {
        sub.classList.add('hidden')
        sub.classList.remove('flex')
        chevron?.classList.remove('rotate-180')
      } else {
        sub.classList.remove('hidden')
        sub.classList.add('flex')
        chevron?.classList.add('rotate-180')
      }
    })
  })

  mobileMenu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('-translate-x-full')
      hamburger?.setAttribute('aria-expanded', 'false')
      hamL1?.classList.remove('rotate-45', 'translate-y-2')
      hamL2?.classList.remove('opacity-0')
      hamL3?.classList.remove('-rotate-45', '-translate-y-2')
      document.body.style.overflow = ''
    })
  })

  document.querySelectorAll('.mob-lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      saveLang(btn.dataset.lang)
      setActiveLang(btn.dataset.lang)
      window.location.reload()
    })
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeAllDropdowns(); closeLangMenu() }
  }, docSignal)

  // Init lang (detects browser language on first visit)
  setActiveLang(getActiveLang())
}

// ── Language helpers ─────────────────────────────────────────
export function setActiveLang(lang) {
  document.querySelectorAll('[data-current-lang]').forEach(el => {
    el.textContent = lang.toUpperCase()
  })
  // Desktop dropdown: active = primary text (white background)
  document.querySelectorAll('.nav-lang-item').forEach(btn => {
    const isActive = btn.dataset.lang === lang
    btn.style.fontWeight = isActive ? '700' : '500'
    btn.style.color = isActive ? 'var(--color-primary-text)' : ''
  })
  // Mobile drawer: active = dark (on primary background)
  document.querySelectorAll('.mob-lang-btn').forEach(btn => {
    const isActive = btn.dataset.lang === lang
    btn.style.fontWeight = isActive ? '700' : '500'
    btn.style.color = isActive ? 'var(--color-on-primary)' : 'rgba(37,37,37,0.7)'
  })
}
