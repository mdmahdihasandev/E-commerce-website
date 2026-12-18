import { useEffect } from 'react'
import { site } from '../config/site'

/**
 * Sets a unique document title, meta description and Open Graph tags for
 * the current page. Call it once at the top of any page component.
 */
export function useSEO({ title, documentTitle, description, image } = {}) {
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : site.url
    const fullTitle = title ? `${title} | ${site.name}` : site.name
    const desc = description || site.shortDescription
    const ogImage = image || `${origin}/favicon-192x192.png`
    const currentUrl =
      typeof window !== 'undefined' ? `${origin}${window.location.pathname}` : site.url

    document.title = documentTitle || fullTitle

    const setMeta = (attr, key, content) => {
      if (!content) return
      let el = document.head.querySelector(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:image', ogImage)
    setMeta('property', 'og:url', currentUrl)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', ogImage)
  }, [title, documentTitle, description, image])
}

export default useSEO
