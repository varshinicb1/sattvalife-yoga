import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import type { BlogPost } from '@/data/content'
import { useCmsContent } from '@/hooks/useCmsContent'
import { readingMinutes } from '@/lib/posts'

/** Journal index: first post featured large, the rest in a two-column list. */
export function JournalList({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) {
    return <p className="text-lg text-ink-700">New articles are on their way. Check back soon.</p>
  }
  const [featured, ...rest] = posts

  return (
    <div className="space-y-4 md:space-y-5">
      <Reveal>
        <Link to={`/blog/${featured.slug}`} className="group panel grid items-center gap-4 p-3 lg:grid-cols-2 lg:gap-8">
          <div className="overflow-hidden rounded-xl bg-cream-200">
            <img src={featured.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div>
            <p className="text-sm text-ink-700">
              {[featured.tags.join(', '), `${readingMinutes(featured)} min read`].filter(Boolean).join(' · ')}
            </p>
            <h2 className="mt-1.5 text-4xl leading-tight group-hover:text-ink-600 sm:text-5xl">{featured.title}</h2>
            <p className="mt-3 max-w-[55ch] text-base leading-relaxed sm:text-lg sm:leading-relaxed text-ink-700">{featured.excerpt}</p>
            <span className="mt-4 inline-flex items-center gap-2 font-semibold text-ink-700">
              <span className="link-underline">Read the article</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </Reveal>

      {rest.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 md:gap-5">
          {rest.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.08} className="h-full">
              <Link to={`/blog/${post.slug}`} className="group panel grid h-full grid-cols-[7.5rem_1fr] gap-4 p-3 sm:grid-cols-[10rem_1fr]">
                <div className="self-start overflow-hidden rounded-xl bg-cream-200">
                  <img src={post.image} alt="" loading="lazy" className="block aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </div>
                <div>
                  <p className="text-sm text-ink-700">{readingMinutes(post)} min read</p>
                  <h3 className="mt-1 text-xl leading-snug group-hover:text-ink-600 sm:text-2xl">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-ink-700">{post.excerpt}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}

/** Home: the three newest articles, including any the studio adds in the admin app. */
export function JournalTeaser() {
  const { blogPosts } = useCmsContent()
  return (
    <ul className="section-body max-md:panel max-md:rule-metal-rows max-md:divide-y max-md:px-3 md:grid md:grid-cols-3 md:gap-5">
      {blogPosts.slice(0, 3).map((post, i) => (
        <li key={post.slug}>
          <Reveal delay={i * 0.06} className="h-full">
            <Link to={`/blog/${post.slug}`} className="group grid h-full grid-cols-[5rem_1fr] items-center gap-4 py-3 md:panel md:block md:p-3">
              <div className="overflow-hidden rounded-xl bg-cream-200">
                <img src={post.image} alt="" loading="lazy" className="block aspect-square w-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.03] md:aspect-[16/10]" />
              </div>
              <div className="md:mt-3">
                <h3 className="text-lg leading-snug group-hover:text-ink-600 sm:text-xl">{post.title}</h3>
                <p className="mt-1 text-sm text-ink-700">{readingMinutes(post)} min read</p>
              </div>
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  )
}
