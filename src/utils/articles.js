/**
 * PB2I — Shared article filtering & grid rendering helpers
 */
import { createArticleCard, initFadeIn, renderLoadError } from '../components.js'
import { fetchArticles } from './api.js'
import { t } from './i18n.js'

const FONCTIONNEMENT_TAGS = new Set(['AG', 'AGM', 'Mitgliederversammlung', 'Fonctionnement'])

export function isFonctionnementArticle(article) {
  return article.id === 'ag-acs-pb2i-2024' || (article.tags || []).some(tag => FONCTIONNEMENT_TAGS.has(tag))
}

export async function loadArticleGrid({ gridId, noArticlesId = null, filterFn = () => true, i18nReady }) {
  const grid = document.getElementById(gridId)
  const noArticle = noArticlesId ? document.getElementById(noArticlesId) : null
  if (!grid) return

  try {
    const baseUrl = import.meta.env.BASE_URL || '/'
    const [allArticles] = await Promise.all([fetchArticles(), i18nReady])
    const lang = document.documentElement.lang || 'fr'
    const articles = allArticles.filter(filterFn)

    if (!articles.length) {
      grid.innerHTML = noArticle
        ? ''
        : `<p class="text-sm text-gray-500 col-span-full text-center py-8">${t('ui.no_news', 'Aucune actualité disponible.')}</p>`
      noArticle?.classList.remove('hidden')
      return
    }

    grid.innerHTML = articles.map((a, i) => createArticleCard(a, i, baseUrl, lang)).join('')
    initFadeIn('[data-fade]')
  } catch (err) {
    console.error(err)
    renderLoadError(grid, {
      message: t('ui.articles_error', 'Impossible de charger les articles.'),
      onRetry: () => loadArticleGrid({ gridId, noArticlesId, filterFn, i18nReady }),
    })
  }
}
