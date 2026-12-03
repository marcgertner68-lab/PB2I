/**
 * PB2I — Notre fonctionnement page JS
 */
import { mountComponents, refreshNavbar } from '../components.js'
import { prefetch } from '../utils/api.js'
import { initI18n, translateDOM } from '../utils/i18n.js'
import { isFonctionnementArticle, loadArticleGrid } from '../utils/articles.js'

window.PB2I_PAGE = 'notre-fonctionnement'
mountComponents('notre-fonctionnement')
prefetch('articles.json')

const i18nReady = initI18n()
i18nReady.then(() => { refreshNavbar('notre-fonctionnement'); translateDOM() })

loadArticleGrid({
  gridId: 'fonctionnement-articles',
  filterFn: isFonctionnementArticle,
  i18nReady,
})
