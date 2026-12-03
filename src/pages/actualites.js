/**
 * PB2I — Actualités JS
 */
import { mountComponents, refreshNavbar } from '../components.js'
import { prefetch } from '../utils/api.js'
import { initI18n, translateDOM } from '../utils/i18n.js'
import { isFonctionnementArticle, loadArticleGrid } from '../utils/articles.js'

window.PB2I_PAGE = 'articles'
mountComponents('actualites')
prefetch('articles.json')

const i18nReady = initI18n()
i18nReady.then(() => { refreshNavbar('actualites'); translateDOM() })

loadArticleGrid({
  gridId: 'articles-grid',
  noArticlesId: 'no-articles',
  filterFn: a => !isFonctionnementArticle(a),
  i18nReady,
})
