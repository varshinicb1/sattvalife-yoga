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
      <section className="section-pb">
        <div className="container-page">
          <ReviewWall />
        </div>
      </section>
    </>
  )
}
