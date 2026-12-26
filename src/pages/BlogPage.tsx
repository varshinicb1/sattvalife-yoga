import PageHero from '@/components/PageHero'
import { JournalList } from '@/sections/Blog'
import { useCmsContent } from '@/hooks/useCmsContent'

export default function BlogPage() {
  const { blogPosts } = useCmsContent()
  return (
    <>
      <PageHero
        eyebrow="Journal"
        title="Yoga tips & wellbeing insights"
        intro="Simple practices you can use at home and at your desk, from the Sattvalife teachers."
      >
        <a href="#newsletter" className="btn-outline">
          Get new articles by email
        </a>
      </PageHero>
      <section className="section-pb">
        <div className="container-page">
          <JournalList posts={blogPosts} />
        </div>
      </section>
    </>
  )
}
