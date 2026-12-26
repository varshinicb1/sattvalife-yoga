import { Link } from 'react-router'
import PageHero from '@/components/PageHero'
import { RatingSummary, ReviewWall } from '@/sections/Reviews'

export default function ReviewsPage() {
  return (
    <>
      <PageHero
        eyebrow="Reviews"
        title="Kind words from our students"
        intro="From first-timers to busy office teams, here is what people say after class. Every review below was left on Google."
        aside={<RatingSummary />}
      />
      <section className="section-y">
        <div className="container-page">
          <ReviewWall />
          <p className="mt-6 text-base text-ink-700">
            Been to a class?{' '}
            <Link to="/feedback" className="link-underline font-semibold">
              Send us private feedback
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}
