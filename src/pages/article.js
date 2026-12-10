/**
 * PB2I — Article detail JS
 */
import { mountComponents, refreshNavbar, initFadeIn, createArticleCard, formatArticleDate, initCarousel, renderLoadError } from '../components.js'
import { renderArticleContent, renderArticleGallery } from '../components/articleBody.js'
import { fetchArticles, prefetch } from '../utils/api.js'
import { initI18n, translateDOM, t } from '../utils/i18n.js'

window.PB2I_PAGE = 'articles'
mountComponents('actualites')
prefetch('articles.json')
const i18nReady = initI18n()
i18nReady.then(() => { refreshNavbar('actualites'); translateDOM() })


async function loadArticle() {
  const params    = new URLSearchParams(window.location.search)
  const articleId = params.get('id')

  const header = document.getElementById('article-header')
  const body   = document.getElementById('article-body')

  try {
    const baseUrl = import.meta.env.BASE_URL || '/'
    // Wait for translations too, so the page renders in the right language
    const [all] = await Promise.all([fetchArticles(), i18nReady])
    const lang = document.documentElement.lang || 'fr'

    const article = all.find(a => a.id === articleId) || all[0]
    if (!article) {
      const missing = new Error('Article not found')
      missing.notFound = true
      throw missing
    }

    // formatArticleDate is now imported from components.js

    // Update page title
    document.title = `${article.title} — PB2I`
    document.getElementById('article-page-title').textContent = `${article.title} — PB2I`

    // Update social/SEO metas dynamically for the loaded article
    const setMeta = (selector, content) => {
      const el = document.querySelector(selector)
      if (el && content) el.setAttribute(el.tagName === 'LINK' ? 'href' : 'content', content)
    }
    const pageUrl = `https://pb2i-belfort.fr/article.html?id=${encodeURIComponent(article.id)}`
    const thumbAbs = article.thumbnail.startsWith('http')
      ? article.thumbnail
      : new URL(article.thumbnail.replace(/^\//, ''), 'https://pb2i-belfort.fr/').href
    setMeta('meta[property="og:image"]', article.thumbnail.startsWith('http') ? article.thumbnail : baseUrl + article.thumbnail.replace(/^\//, ''))
    setMeta('meta[property="og:title"]', `${article.title} — PB2I`)
    setMeta('meta[property="og:description"]', article.excerpt || '')
    setMeta('meta[name="description"]', article.excerpt || '')
    setMeta('meta[property="og:url"]', pageUrl)

    // Dynamically create/update canonical link so Googlebot never sees a static bare article.html canonical
    let canonicalEl = document.querySelector('link[rel="canonical"]')
    if (!canonicalEl) {
      canonicalEl = document.createElement('link')
      canonicalEl.rel = 'canonical'
      document.head.appendChild(canonicalEl)
    }
    canonicalEl.href = pageUrl

    // Prevent bare article.html (missing or unknown ?id=) from being indexed as a duplicate / soft-404
    if (!articleId || !all.some(a => a.id === articleId)) {
      setMeta('meta[name="robots"]', 'noindex, follow')
    }

    // Inject Schema.org NewsArticle JSON-LD for rich search results
    const ldScript = document.getElementById('pb2i-article-ld') || document.createElement('script')
    ldScript.id = 'pb2i-article-ld'
    ldScript.type = 'application/ld+json'
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.excerpt || '',
      datePublished: article.date,
      image: [thumbAbs],
      inLanguage: lang,
      author: { '@type': 'Organization', name: article.author || 'PB2I' },
      publisher: {
        '@type': 'Organization',
        name: 'PB2I — Musée Bull et de la Mécanographie',
        logo: { '@type': 'ImageObject', url: 'https://pb2i-belfort.fr/assets/logo.webp' }
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': `https://pb2i-belfort.fr/article.html?id=${encodeURIComponent(article.id)}` }
    })
    if (!ldScript.parentNode) document.head.appendChild(ldScript)

    // Render header
    header.innerHTML = `
      <h1 class="text-body font-heading font-bold text-3xl lg:text-4xl leading-tight mb-6" >
        ${article.title}
      </h1>
    `

    // Render body: `content` holds ordered blocks (paragraphs and inline images),
    // then the gallery catches the images that were not placed in the text.
    const { html: contentHtml, usedImages } = renderArticleContent(article.content, { baseUrl, title: article.title })

    body.innerHTML = `
      <div class="max-w-3xl mx-auto">
        <!-- Article Text content -->
        <div>
          ${contentHtml}

          ${renderArticleGallery(article.images, usedImages)}

          ${article.attachments && article.attachments.length > 0 ? `
            <div class="mt-8 pt-6 border-t border-black/5">
              <h3 class="text-lg font-bold font-heading text-[var(--color-primary-text)] mb-4">Liens & Documents utiles</h3>
              <div class="flex flex-col gap-3">
                ${article.attachments.map(att => `
                  <a href="${att.url}" target="_blank" class="flex items-center gap-3 p-4 rounded-xl border border-black/5 bg-warm-bg hover:bg-white hover:shadow-md transition-all group">
                    <div class="bg-primary/10 text-[var(--color-primary-text)] w-10 h-10 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                      </svg>
                    </div>
                    <span class="text-sm font-semibold text-body group-hover:text-[var(--color-primary-text)] transition-colors">${att.label}</span>
                  </a>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

      </div>

      <!-- Author -->
      <div class="border-primary/10 flex items-center gap-3 mt-12 pt-8 border-t" >
        <div class="bg-primary w-12 h-12 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
          >${article.author.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
        <div>
          <p class="text-[var(--color-primary-text)] text-sm font-semibold" >${article.author}</p>
          <p class="text-black/50 text-xs" >${formatArticleDate(article.date, lang)}</p>
        </div>
      </div>
    `

    // Related articles
    const related = all.filter(a => a.id !== article.id).slice(0, 8) // up to 8 articles for the carousel
    const relTrack = document.getElementById('articles-track')
    if (relTrack) {
      const baseUrl = import.meta.env.BASE_URL || '/'
      relTrack.innerHTML = related.map((a, i) => `
        <div class="carousel-item flex-[0_0_85%] sm:flex-[0_0_calc(50%-12px)] lg:flex-[0_0_calc(25%-18px)] min-w-0">
          ${createArticleCard(a, i, baseUrl, lang)}
        </div>
      `).join('')
      initFadeIn('[data-fade]')
      
      initCarousel({
        trackId: 'articles-track',
        dotsId: 'articles-dots',
        itemSelector: '.carousel-item',
        visibleFn: () => window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 2 : 1,
        carouselId: 'articles-carousel'
      })
    }

  } catch (err) {
    if (err?.notFound) {
      if (header) header.innerHTML = `<h1 class="page-title text-[var(--color-primary-text)]">${t('ui.article_not_found_title', 'Article introuvable')}</h1>`
      if (body)   body.innerHTML   = `<p class="text-muted">${t('ui.article_not_found', "Cet article n'existe pas ou a été supprimé.")}</p>`
      return
    }
    // Network failure: keep the page retryable instead of claiming the article is gone.
    if (header) header.innerHTML = ''
    renderLoadError(body, {
      message: t('ui.articles_error', 'Impossible de charger les articles.'),
      onRetry: loadArticle,
    })
  }
}

loadArticle()
