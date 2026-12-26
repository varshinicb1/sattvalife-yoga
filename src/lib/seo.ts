import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useCmsContent } from '@/hooks/useCmsContent'
import { SERVICES, servicePath } from '@/data/content'
import { NOT_FOUND, ROUTE_META, SITE_URL, postMeta, serviceMeta } from '@/lib/pageMeta'

function setMeta(key: string, content: string) {
  const isProperty = key.startsWith('og:')
  const selector = isProperty ? `meta[property="${key}"]` : `meta[name="${key}"]`
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(isProperty ? 'property' : 'name', key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = href
}

/** Keeps <title>, description, canonical and social tags in sync with the route. */
export function usePageMeta() {
  const { pathname } = useLocation()
  const { blogPosts } = useCmsContent()

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
    let info = ROUTE_META[path]
    const post = path.startsWith('/blog/') ? blogPosts.find((p) => `/blog/${p.slug}` === path) : undefined
    if (post) info = postMeta(post)
    const service = info ? undefined : SERVICES.find((s) => s.page && servicePath(s.slug) === path)
    if (service) info = serviceMeta(service)
    if (!info) info = NOT_FOUND

    document.title = info.title
    setMeta('description', info.desc)
    setMeta('og:title', info.title)
    setMeta('og:description', info.desc)
    setMeta('og:url', SITE_URL + (path === '/' ? '/' : path))
    setMeta('twitter:title', info.title)
    setMeta('twitter:description', info.desc)
    setMeta('robots', info === NOT_FOUND || info.noindex ? 'noindex, follow' : 'index, follow')
    setCanonical(SITE_URL + (path === '/' ? '/' : path))
  }, [pathname, blogPosts])
}
