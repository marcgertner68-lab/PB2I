/**
 * PB2I — Notre fonctionnement page JS (accès protégé par mot de passe)
 */
import { mountComponents, refreshNavbar } from '../components.js'
import { prefetch } from '../utils/api.js'
import { initI18n, translateDOM } from '../utils/i18n.js'
import { isFonctionnementArticle, loadArticleGrid } from '../utils/articles.js'

window.PB2I_PAGE = 'notre-fonctionnement'
mountComponents('notre-fonctionnement')

const i18nReady = initI18n()
i18nReady.then(() => { refreshNavbar('notre-fonctionnement'); translateDOM() })

const AUTH_KEY = 'pb2i_fonctionnement_auth'
const EXPECTED_SHA256 = '6606753e5a126d7068012a526d44c3eb2f7fcd09d5faeb30c77dbfd87ca7e758'

// Fallback hash when crypto.subtle is unavailable (non-HTTPS LAN IP)
function fnv1a(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16)
}

async function verifyPassword(value) {
  const clean = value.trim()
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(clean)
    const buf = await crypto.subtle.digest('SHA-256', data)
    const hex = Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('')
    return hex === EXPECTED_SHA256
  }
  return fnv1a(clean) === '254beb81'
}

function unlockPage() {
  document.getElementById('fonctionnement-gate')?.classList.add('hidden')
  document.getElementById('fonctionnement-content')?.classList.remove('hidden')
  prefetch('articles.json')
  loadArticleGrid({
    gridId: 'fonctionnement-articles',
    filterFn: isFonctionnementArticle,
    i18nReady,
  })
}

if (sessionStorage.getItem(AUTH_KEY) === '1') {
  unlockPage()
} else {
  const form = document.getElementById('fonctionnement-auth-form')
  const input = document.getElementById('fonctionnement-password')
  const errorEl = document.getElementById('fonctionnement-error')

  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const ok = await verifyPassword(input?.value || '')
    if (ok) {
      sessionStorage.setItem(AUTH_KEY, '1')
      errorEl?.classList.add('hidden')
      unlockPage()
    } else {
      errorEl?.classList.remove('hidden')
      if (input) {
        input.value = ''
        input.focus()
      }
    }
  })
}
