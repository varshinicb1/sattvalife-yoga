import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'
import { BLOG_POSTS } from '../src/data/content'
import { NOT_FOUND, ROUTE_META, SITE_URL, postMeta, type PageMeta } from '../src/lib/pageMeta'

const CMS_BLOG_URL = 'https://sattvalife-cms.cbvarshini1.workers.dev/api/blog'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Replace exactly one tag; fail the build if index.html no longer has it. */
function swap(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`page-html: ${pattern} not found in index.html`)
  return html.replace(pattern, () => replacement)
}

function render(template: string, route: string | null, { title, desc, noindex }: PageMeta): string {
  const t = escapeHtml(title)
  const d = escapeHtml(desc)
  let html = swap(template, /<title>[^<]*<\/title>/, `<title>${t}</title>`)
  html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${d}" />`)
  html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}" />`)
  html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${d}" />`)
  html = swap(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${t}" />`)
  html = swap(html, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${d}" />`)
  if (route === null || noindex) {
    html = swap(html, /<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow" />')
  }
  if (route === null) {
    html = swap(html, /\s*<link rel="canonical"[^>]*>/, '')
    return swap(html, /\s*<meta property="og:url"[^>]*>/, '')
  }
  html = swap(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(SITE_URL + route)}" />`)
  return swap(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${escapeHtml(SITE_URL + route)}" />`)
}

/** Posts the owner added in the admin app. Best effort: the build must not depend on the CMS being up. */
async function cmsPosts(): Promise<Array<{ slug: string; title: string; excerpt: string }>> {
  try {
    const res = await fetch(CMS_BLOG_URL, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const posts: unknown = await res.json()
    if (!Array.isArray(posts)) return []
    return posts.flatMap((p: Record<string, unknown>) => {
      const slug = p.slug || p.id
      // The slug becomes a file name, so accept plain slugs only.
      if (typeof slug !== 'string' || !/^[\w-]+$/.test(slug) || typeof p.title !== 'string') return []
      return [{ slug, title: p.title, excerpt: typeof p.excerpt === 'string' && p.excerpt ? p.excerpt : ROUTE_META['/blog'].desc }]
    })
  } catch (err) {
    console.warn(`page-html: skipped CMS blog posts (${(err as Error).message})`)
    return []
  }
}

/**
 * After the build, writes one HTML file per page with that page's own title,
 * description and link-preview tags, plus 404.html. The body is the same app
 * shell. Having a 404.html also makes both hosts answer unknown URLs with a
 * real 404 status instead of the home page.
 */
export function pageHtml(): Plugin {
  let outDir = 'dist'
  return {
    name: 'sattvalife-page-html',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const template = await readFile(path.join(outDir, 'index.html'), 'utf8')
      const pages: Record<string, PageMeta> = { ...ROUTE_META }
      for (const post of [...BLOG_POSTS, ...(await cmsPosts())]) pages[`/blog/${post.slug}`] = postMeta(post)

      for (const [route, meta] of Object.entries(pages)) {
        const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
        await mkdir(path.dirname(path.join(outDir, file)), { recursive: true })
        await writeFile(path.join(outDir, file), render(template, route, meta))
      }
      await writeFile(path.join(outDir, '404.html'), render(template, null, NOT_FOUND))
    },
  }
}
