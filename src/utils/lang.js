/**
 * PB2I — Language utility
 *
 * Returns the active language code ('fr' | 'en' | 'de').
 *
 * Priority:
 *  1. Explicit URL parameter (?lang=fr|en|de) — for SEO hreflang & shareable links
 *  2. Value stored in localStorage ('pb2i_lang') — set when user explicitly switches
 *  3. Default: 'fr' (French — ensures Googlebot, whose navigator.language is en-US,
 *     and all first-time visitors land on the French canonical version)
 */

const SUPPORTED = ['fr', 'en', 'de']
const STORAGE_KEY = 'pb2i_lang'

/**
 * Get the language to display.
 * Uses ?lang= if present, then localStorage if the user explicitly chose a language,
 * otherwise defaults to French ('fr').
 */
export function getActiveLang() {
  // 1. Explicit URL parameter (?lang=fr|en|de) for SEO & shareable links
  const urlLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase()
  if (urlLang && SUPPORTED.includes(urlLang)) {
    return urlLang
  }

  // 2. Stored user preference (only set when user explicitly clicks the language switcher)
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored && SUPPORTED.includes(stored)) return stored

  // 3. Default to French (never auto-switch from navigator.language so Googlebot indexes FR)
  return 'fr'
}

/**
 * Persist a language choice and return it.
 */
export function saveLang(lang) {
  if (!SUPPORTED.includes(lang)) return
  localStorage.setItem(STORAGE_KEY, lang)
}
