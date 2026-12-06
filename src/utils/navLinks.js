import { t } from './i18n.js'
import { getActiveLang } from './lang.js'

const HISTORY_EXTERNAL_URLS = {
  pionnier: {
    fr: 'https://fr.wikipedia.org/wiki/Fredrik_Rosing_Bull',
    en: 'https://en.wikipedia.org/wiki/Fredrik_Rosing_Bull',
    de: 'https://de.wikipedia.org/wiki/Fredrik_Rosing_Bull',
  },
  federation: {
    fr: 'https://www.bull.com/fr/about/notre-patrimoine',
    en: 'https://www.bull.com/en/about/our-heritage',
    de: 'https://www.bull.com/en/about/our-heritage',
  },
  entreprise: {
    fr: 'https://www.bull.com/fr/about/histoire-bull',
    en: 'https://www.bull.com/en/about/our-heritage/our-history',
    de: 'https://www.bull.com/en/about/our-heritage/our-history',
  },
}

export function getLinks(baseUrl = '/') {
  return [
    { label: t('navbar.histoire'),    href: `${baseUrl}notre-histoire.html`, key: 'histoire' },
    { label: t('navbar.association'), href: `${baseUrl}association.html`,    key: 'association' },
    { label: t('navbar.actualites'),  href: `${baseUrl}actualites.html`,     key: 'actualites' },
    { label: t('navbar.collections'), href: `${baseUrl}collections/musee.html`, key: 'musee' },
    { label: t('navbar.contact'),     href: `${baseUrl}contact.html`,        key: 'contact' },
  ]
}

export function getHistoryLinks(baseUrl = '/') {
  const lang = getActiveLang()
  return [
    { label: t('navbar.frederik_bull', 'Le Pionnier'), href: HISTORY_EXTERNAL_URLS.pionnier[lang] || HISTORY_EXTERNAL_URLS.pionnier.fr, key: 'frederik-rosing-bull', external: true },
    { label: t('navbar.la_saga', 'La Saga'), href: `${baseUrl}notre-histoire.html`, key: 'histoire' },
    { label: t('navbar.le_site', 'Le Site'), href: 'https://france3-regions.franceinfo.fr/bourgogne-franche-comte/territoire-de-belfort/de-l-exposition-universelle-de-paris-a-l-usine-bull-la-folle-histoire-de-la-cathedrale-de-belfort-3448107.html', key: 'site', external: true },
    { label: t('navbar.federation_bull', 'La Fédération'), href: HISTORY_EXTERNAL_URLS.federation[lang] || HISTORY_EXTERNAL_URLS.federation.fr, key: 'federation-bull', external: true },
    { label: t('navbar.entreprise_bull', "L'entreprise"), href: HISTORY_EXTERNAL_URLS.entreprise[lang] || HISTORY_EXTERNAL_URLS.entreprise.fr, key: 'entreprise-bull', external: true },
  ]
}

export function getAssociationLinks(baseUrl = '/') {
  return [
    { label: t('navbar.association', "L'association"), href: `${baseUrl}association.html`, key: 'association' },
    { label: t('navbar.nos_ambitions', 'Nos ambitions'), href: `${baseUrl}nos-ambitions.html`, key: 'nos-ambitions' },
    { label: t('navbar.missions', 'Nos missions'), href: `${baseUrl}nos-missions.html`, key: 'missions' },
    { label: t('navbar.notre_structure', 'Notre structure'), href: `${baseUrl}notre-structure.html`, key: 'notre-structure' },
    { label: t('navbar.notre_fonctionnement', 'Notre fonctionnement'), href: `${baseUrl}notre-fonctionnement.html`, key: 'notre-fonctionnement' },
  ]
}

export function getCollectionLinks(baseUrl = '/') {
  return [
    { label: t('navbar.mecanographie'),  href: `${baseUrl}collections/mecanographie.html`, key: 'mecanographie' },
    { label: t('navbar.imprimantes'),    href: `${baseUrl}collections/impressions.html`, key: 'impressions' },
    { label: t('navbar.magnetographie'), href: `${baseUrl}collections/magnetographie.html`, key: 'magnetographie' },
    { label: t('navbar.ordinateurs', 'Ordinateurs'), href: `${baseUrl}collections/ordinateurs.html`, key: 'ordinateurs' },
    { label: t('navbar.documentation', 'Documentation'), href: `${baseUrl}collections/documentation.html`, key: 'documentation' },
    { label: t('navbar.liens_externes', 'Liens externes'), href: `${baseUrl}collections/liens-externes.html`, key: 'liens-externes' },
  ]
}
