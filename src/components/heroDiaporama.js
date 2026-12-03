/**
 * PB2I — Mini diaporama automatique Hero
 * Fait tourner 4 photos historiques dans les 2 cadres polaroid superposés.
 */
import { t } from '../utils/i18n.js'

export const HERO_SLIDES = [
  {
    src: '/assets/images/mecanographie.webp',
    alt: 'Atelier mécanographique à cartes perforées',
    caption: 'Atelier mécanographique à cartes perforées',
    captionKey: 'hero.photo_caption_1',
    href: 'collections/mecanographie.html'
  },
  {
    src: '/assets/images/musee.webp',
    alt: 'Exposition permanente dans nos locaux',
    caption: 'Exposition permanente dans nos locaux',
    captionKey: 'hero.photo_caption_2',
    href: 'collections/musee.html'
  },
  {
    src: '/assets/images/imprimantes.webp',
    alt: 'Unités d\'impression et de stockage',
    caption: 'Unités d\'impression et de stockage',
    captionKey: 'hero.photo_caption_3',
    href: 'collections/impressions.html'
  },
  {
    src: '/assets/images/magnetographie.webp',
    alt: 'Imprimantes non impact magnétographiques',
    caption: 'Imprimantes non impact magnétographiques',
    captionKey: 'hero.photo_caption_4',
    href: 'collections/magnetographie.html'
  }
]

export function initHeroDiaporama({
  containerId = 'hero-polaroids',
  card1Id = 'hero-polaroid-1',
  card2Id = 'hero-polaroid-2',
  interval = 4000
} = {}) {
  const container = document.getElementById(containerId)
  const card1 = document.getElementById(card1Id)
  const card2 = document.getElementById(card2Id)
  if (!container || !card1 || !card2) return

  const baseUrl = import.meta.env.BASE_URL || '/'

  // Préchargement des images suivantes (0 et 1 sont déjà dans le DOM avec fetchpriority="high")
  HERO_SLIDES.slice(2).forEach(slide => {
    const img = new Image()
    img.src = `${baseUrl}${slide.src.replace(/^\//, '')}`
  })

  // Carte 1 commence sur la photo 0 (mécanographie), Carte 2 sur la photo 1 (musée)
  let idx1 = 0
  let idx2 = 1
  let nextCardToUpdate = 1 // Alterne la mise à jour : carte 1, puis carte 2

  function updateCard(cardEl, slide) {
    const img = cardEl.querySelector('.card-polaroid-img')
    const caption = cardEl.querySelector('.card-polaroid-caption')

    // Disparition douce
    if (img) img.style.opacity = '0'
    if (caption) caption.style.opacity = '0'

    setTimeout(() => {
      const localizedTitle = t(slide.captionKey, slide.caption)
      cardEl.href = `${baseUrl}${slide.href}`
      cardEl.title = localizedTitle

      if (img) {
        img.src = `${baseUrl}${slide.src.replace(/^\//, '')}`
        img.alt = localizedTitle
        img.style.opacity = '1'
      }
      if (caption) {
        caption.setAttribute('data-i18n', slide.captionKey)
        caption.textContent = localizedTitle
        caption.style.opacity = '1'
      }
    }, 400)
  }

  function advance() {
    if (nextCardToUpdate === 1) {
      idx1 = (idx2 + 1) % HERO_SLIDES.length
      updateCard(card1, HERO_SLIDES[idx1])
      nextCardToUpdate = 2
    } else {
      idx2 = (idx1 + 1) % HERO_SLIDES.length
      updateCard(card2, HERO_SLIDES[idx2])
      nextCardToUpdate = 1
    }
  }

  // Respecte le choix d'accessibilité utilisateur (pas d'animation forcée si mouvement réduit)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  let timer = setInterval(advance, interval)

  // Pause au survol ou à la prise de focus pour laisser le temps de lire
  const pause = () => clearInterval(timer)
  const resume = () => {
    clearInterval(timer)
    timer = setInterval(advance, interval)
  }

  container.addEventListener('mouseenter', pause)
  container.addEventListener('mouseleave', resume)
  container.addEventListener('focusin', pause)
  container.addEventListener('focusout', resume)
  document.addEventListener('visibilitychange', () => {
    document.hidden ? pause() : resume()
  })
}
