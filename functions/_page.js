/*
 * Shared by the Cloudflare Pages Functions for /blog/<post> and /services/<service>.
 * Pages that existed at build time have their own HTML file, which is served as it is.
 * One added on the admin page since then has none, so this answers with the parent page's
 * shell carrying the new page's title, description and picture: link previews and search
 * engines need those before any JavaScript runs. If the service is down, the visitor gets
 * the 404 page as before, and the app still shows the page once it loads.
 */
const SERVICE = 'https://sattvalife-cms.cbvarshini1.workers.dev'

/** `find` takes the service's answer and returns { title, text, image } or nothing. */
export async function addedPage({ request, env, next }, parent, api, find) {
  const missing = await next()
  if (missing.status !== 404) return missing
  try {
    const res = await fetch((env.CMS_URL || SERVICE) + api, { signal: AbortSignal.timeout(4000), cf: { cacheTtl: 60 } })
    const page = res.ok && find(await res.json())
    if (!page) return missing
    const url = new URL(request.url)
    const shell = await env.ASSETS.fetch(new URL(parent, url))
    if (!shell.ok) return missing

    const set = (name, value) => ({ element: (el) => { el.setAttribute(name, value) } })
    const link = `https://sattvalife.yoga${url.pathname.replace(/\/$/, '')}`
    let html = new HTMLRewriter()
      .on('title', { element: (el) => { el.setInnerContent(page.title) } })
      .on('meta[property="og:title"], meta[name="twitter:title"]', set('content', page.title))
      .on('link[rel="canonical"]', set('href', link))
      .on('meta[property="og:url"]', set('content', link))
    if (page.text) html = html.on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', set('content', String(page.text).slice(0, 200)))
    if (/^https:\/\//.test(page.image ?? '')) html = html.on('meta[property="og:image"], meta[name="twitter:image"]', set('content', page.image))
    return html.transform(shell)
  } catch {
    return missing
  }
}
