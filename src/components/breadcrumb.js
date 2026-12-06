/**
 * PB2I — Accessible Breadcrumb + Schema.org BreadcrumbList JSON-LD
 * Automatically rendered on all internal pages (skipped on homepage).
 */
import { t } from '../utils/i18n.js'

const BASE_URL = import.meta.env.BASE_URL || '/'
const SITE_ORIGIN = 'https://pb2i-belfort.fr'

function getTrail(activePage) {
  const home = { label: t('navbar.home', 'Accueil'), href: `${BASE_URL}index.html`, absUrl: `${SITE_ORIGIN}/` }
  const assoc = { label: t('navbar.association', "L'association"), href: `${BASE_URL}association.html`, absUrl: `${SITE_ORIGIN}/association.html` }
  const tech = { label: t('navbar.technologies', 'Technologies'), href: `${BASE_URL}collections/musee.html`, absUrl: `${SITE_ORIGIN}/collections/musee.html` }
  const news = { label: t('navbar.actualites', 'Actualités'), href: `${BASE_URL}actualites.html`, absUrl: `${SITE_ORIGIN}/actualites.html` }

  const map = {
    'association':          [home, { label: t('navbar.association', "L'association") }],
    'nos-ambitions':        [home, assoc, { label: t('navbar.nos_ambitions', 'Nos ambitions') }],
    'missions':             [home, assoc, { label: t('navbar.missions', 'Nos missions') }],
    'notre-structure':      [home, assoc, { label: t('navbar.notre_structure', 'Notre structure') }],
    'notre-fonctionnement': [home, assoc, { label: t('navbar.notre_fonctionnement', 'Notre fonctionnement') }],
    'actualites':           [home, { label: t('navbar.actualites', 'Actualités') }],
    'article':              [home, news, { label: t('articlePage.article_label', 'Article') }],
    'histoire':             [home, { label: t('navbar.la_saga', 'La Saga') }],
    'site':                 [home, { label: t('navbar.le_site', 'Le Site') }],
    'musee':                [home, { label: t('navbar.collections', 'Nos collections') }],
    'mecanographie':        [home, tech, { label: t('navbar.mecanographie', 'Mécanographie') }],
    'impressions':          [home, tech, { label: t('navbar.imprimantes', 'Impressions') }],
    'imprimantes':          [home, tech, { label: t('navbar.imprimantes', 'Impressions') }],
    'magnetographie':       [home, tech, { label: t('navbar.magnetographie', 'Magnétographie') }],
    'ordinateurs':          [home, tech, { label: t('navbar.ordinateurs', 'Ordinateurs') }],
    'documentation':        [home, tech, { label: t('navbar.documentation', 'Documentation') }],
    'liens-externes':       [home, tech, { label: t('navbar.liens_externes', 'Liens externes') }],
    'contact':              [home, { label: t('navbar.contact', 'Contact') }],
    'legal':                [home, { label: t('footer.legal', 'Mentions légales') }],
  }

  return map[activePage] || null
}

function updateBreadcrumbJsonLd(trail) {
  const existing = document.getElementById('pb2i-breadcrumb-ld')
  if (!trail) {
    existing?.remove()
    return
  }

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.absUrl ? { item: item.absUrl } : {}),
    })),
  }

  const script = existing || document.createElement('script')
  script.id = 'pb2i-breadcrumb-ld'
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(ld)
  if (!existing) document.head.appendChild(script)
}

export function createBreadcrumb(activePage = '') {
  if (!activePage || activePage === 'home' || activePage === 'index') {
    updateBreadcrumbJsonLd(null)
    return ''
  }

  const trail = getTrail(activePage)
  if (!trail) return ''

  updateBreadcrumbJsonLd(trail)

  const items = trail.map((item, idx) => {
    const isLast = idx === trail.length - 1
    const sep = idx > 0 ? '<span class="mx-2 text-gray-400" aria-hidden="true">›</span>' : ''
    if (isLast || !item.href) {
      return `<li class="inline-flex items-center">${sep}<span class="text-gray-700 font-medium" aria-current="page">${item.label}</span></li>`
    }
    return `<li class="inline-flex items-center">${sep}<a href="${item.href}" class="text-[var(--color-primary-text)] hover:underline transition-colors">${item.label}</a></li>`
  }).join('')

  return `
    <nav aria-label="Fil d'Ariane" class="px-4 lg:px-36 pt-4 pb-1 bg-white">
      <ol class="flex flex-wrap items-center text-xs text-muted">${items}</ol>
    </nav>
  `
}
