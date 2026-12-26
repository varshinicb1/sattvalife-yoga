import { useParams, Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import { useCmsContent } from '@/hooks/useCmsContent'
import { splitParagraphs } from '@/lib/paragraphs'
import { formatPostDate, readingMinutes } from '@/lib/posts'
import NotFoundPage from '@/pages/NotFoundPage'

/** Paragraphs starting "1. Title: body" render as a numbered heading + text, "(1) ... (2) ..." as a numbered list. */
function Paragraph({ text }: { text: string }) {
  const m = text.match(/^(\d+)\.\s+([^:]{3,80}):\s+(.*)$/s)
  if (m) {
    return (
      <div className="grid grid-cols-[2.5rem_1fr] gap-x-2">
        <span className="font-serif text-3xl leading-none text-amber-600">{m[1]}</span>
        <div>
          <h2 className="text-2xl leading-snug sm:text-[1.7rem]">{m[2]}</h2>
          <p className="mt-2">{m[3]}</p>
        </div>
      </div>
    )
  }
  // "Six tips for ...: (1) First. (2) Second." reads as a numbered list
  const [lead, ...items] = text.split(/\s*\(\d+\)\s*/)
  if (items.length > 1) {
    return (
      <div>
        {lead && <h2 className="text-2xl leading-snug sm:text-[1.7rem]">{lead.replace(/:$/, '')}</h2>}
        <ol className="mt-3 space-y-2.5">
          {items.map((item, i) => (
            <li key={item} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-2">
              <span aria-hidden="true" className="font-serif text-2xl leading-none text-amber-600">{i + 1}</span>
              {item}
            </li>
          ))}
        </ol>
      </div>
    )
  }
  return splitParagraphs(text, 280).map((p) => <p key={p}>{p}</p>)
}

export default function BlogPostPage() {
  const { slug } = useParams()
  const { blogPosts, loading } = useCmsContent()
  const post = blogPosts.find((p) => p.slug === slug)

  if (!post && loading) {
    return (
      <div className="container-page min-h-[80dvh] pt-40" aria-busy="true">
        <div className="mx-auto max-w-[700px] animate-pulse space-y-5">
          <div className="h-4 w-40 rounded-full bg-forest-900/10" />
          <div className="h-12 w-4/5 rounded-2xl bg-forest-900/10" />
          <div className="aspect-[16/9] rounded-3xl bg-forest-900/[0.07]" />
        </div>
      </div>
    )
  }
  if (!post) return <NotFoundPage />

  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2)

  return (
    <article className="pt-[calc(84px+env(safe-area-inset-top))]">
      <header className="container-page pt-5 sm:pt-8">
        <div className="mx-auto max-w-[700px]">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-700/80 hover:text-ink-900">
            <ArrowLeft className="h-4 w-4" /> Journal
          </Link>
          <Reveal>
            <p className="mt-4 text-sm text-ink-700/70">
              {[post.tags.join(', '), `${readingMinutes(post)} min read`].filter(Boolean).join(' · ')}
            </p>
            <h1 className="mt-1.5 text-[2.6rem] leading-[1.08] sm:text-5xl">{post.title}</h1>
            <p className="mt-3 text-ink-700/75">
              By <span className="font-semibold text-ink-900">{post.author}</span> · {formatPostDate(post.date)}
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="mx-auto mt-5 max-w-[700px]">
          <img src={post.image} alt="" className="aspect-[16/9] w-full rounded-3xl object-cover object-[50%_30%] shadow-soft" />
        </Reveal>
      </header>

      <div className="container-page pb-9 pt-6 lg:pb-12 lg:pt-8">
        <div className="mx-auto max-w-[700px] space-y-5 text-lg leading-[1.8] text-ink-900/85 sm:text-[1.2rem]">
          {post.content.map((p, i) => (
            <Paragraph key={i} text={p} />
          ))}
        </div>

        <aside className="mx-auto mt-8 max-w-[700px] rounded-3xl bg-forest-800 p-6 text-center sm:p-8">
          <h2 className="text-3xl !text-cream-50 sm:text-4xl">Practise it with us</h2>
          <p className="mx-auto mt-2 max-w-md text-cream-100/80">On your own, with friends or in a small class, with guidance tailored to your body.</p>
          <Link to="/services" className="btn-ghost-light btn-lg mt-5">
            Explore our services
          </Link>
        </aside>

        {related.length > 0 && (
          <nav aria-label="More from the journal" className="mx-auto mt-8 max-w-[700px]">
            <h2 className="text-3xl">Keep reading</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {related.map((r) => (
                <Link key={r.slug} to={`/blog/${r.slug}`} className="group">
                  <div className="overflow-hidden rounded-3xl bg-cream-200">
                    <img src={r.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                  <h3 className="mt-3 text-2xl leading-snug group-hover:text-ink-600">{r.title}</h3>
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </article>
  )
}
