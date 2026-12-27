import { useId } from 'react'
import { Link } from 'react-router'
import Folds from '@/components/Folds'
import TickList from '@/components/TickList'
import PageHero from '@/components/PageHero'
import { Reveal } from '@/components/motion-primitives'
import Paragraphs from '@/components/Paragraphs'
import { ContactForm, EnquirySection } from '@/sections/Contact'
import { OtherServices } from '@/sections/Services'
import { CORPORATE, COURSES, REVIEWS } from '@/data/content'
import { pounds } from '@/lib/booking'
import { useWide } from '@/hooks/useWide'
import { openBooking } from '@/lib/bookingStore'

function TeamSizeField() {
  const id = useId()
  return (
    <>
      <div className="lg:col-span-2">
        <label htmlFor={`${id}-company`} className="field-label">Company</label>
        <input id={`${id}-company`} name="x_Company" autoComplete="organization" className="field" />
      </div>
      <div className="lg:col-span-2">
        <label htmlFor={`${id}-size`} className="field-label">Team size</label>
        <select id={`${id}-size`} name="x_Team_size" className="field" defaultValue="">
          <option value="" disabled>Choose…</option>
          <option>Under 10</option>
          <option>10 to 25</option>
          <option>25 to 50</option>
          <option>50+</option>
        </select>
      </div>
    </>
  )
}

export default function CorporatePage() {
  const plan = COURSES.find((c) => c.id === 'corporate')!
  const quotes = REVIEWS.filter((r) => r.author === 'Sally Cook' || r.author === 'Jiten Anand')
  const [photoA, photoB] = CORPORATE.images
  const wide = useWide()

  return (
    <>
      <PageHero
        eyebrow="Corporate wellness"
        title="Yoga that works at work"
        intro={CORPORATE.tagline}
        picture={
          <img
            src={photoB.small}
            srcSet={`${photoB.small} 640w, ${photoB.src} 1024w`}
            sizes="(min-width: 1024px) 43vw, 100vw"
            width={photoB.w}
            height={photoB.h}
            alt={photoB.alt}
            className="h-full w-full object-cover"
          />
        }
      >
        <Link to="/services/corporate-wellness#enquire" className="btn-outline btn-lg">
          Request a proposal
        </Link>
      </PageHero>

      <section className="section-y">
        <div className="container-page section-split grid lg:grid-cols-2">
          <Reveal>
            <img
              src={photoA.small}
              srcSet={`${photoA.small} 800w, ${photoA.src} 1600w`}
              sizes="(min-width: 1024px) 45vw, 100vw"
              width={photoA.w}
              height={photoA.h}
              alt={photoA.alt}
              loading="lazy"
              className="aspect-[4/3] w-full rounded object-cover object-[50%_60%] lg:aspect-[16/9]"
            />
            <h2 className="mt-4 text-4xl leading-[1.12] sm:text-5xl">Healthier, happier teams</h2>
            <p className="mt-1.5 text-lg text-ink-700">
              <span className="font-semibold text-ink-900">{pounds(plan.price)}</span> {plan.unit}, at your workplace or online.
            </p>
            <button type="button" onClick={() => openBooking({ courseId: 'corporate' })} className="btn-primary btn-lg mt-4 w-full sm:w-auto">
              Book at {pounds(plan.price)} a session
            </button>
          </Reveal>
          <div className="lg:self-center">
            <Folds
              columns="lg:grid-cols-1"
              items={[
                {
                  title: CORPORATE.offersTitle,
                  content: (
                    <>
                      <p className="text-base leading-relaxed text-ink-700">{CORPORATE.offersIntro}</p>
                      <TickList items={CORPORATE.offers} className="mt-3" />
                    </>
                  ),
                },
                { title: 'How we work with teams', content: <Paragraphs text={CORPORATE.body} className="text-base leading-relaxed text-ink-700" /> },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="on-dark section-y olive">
        <div className="container-page grid gap-7 md:grid-cols-2 md:gap-12">
          {quotes.map((q, i) => (
            // One voice at a time on phones; the other is on the Reviews page too
            <Reveal key={q.author} delay={i * 0.1} className={i > 0 ? 'max-md:hidden' : ''}>
              <figure>
                <blockquote className="font-display text-2xl leading-snug text-gold-pale">“{q.text}”</blockquote>
                <figcaption className="mt-3 text-cream-100">
                  <span className="font-semibold text-cream-50">{q.author}</span>, {q.context?.toLowerCase()}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      <EnquirySection
        id="enquire"
        title="Plan a session for your team"
        text="We will reply with ideas, dates and a quote."
        aside={wide && <TickList items={plan.features} />}
        form={
          <ContactForm
            type="corporate"
            messageLabel="What would you like to achieve?"
            messagePlaceholder="For example: a weekly lunchtime class, a wellbeing morning, or desk yoga for a busy team."
            submitLabel="Send enquiry"
            extraFields={<TeamSizeField />}
          />
        }
      />
      <OtherServices current="corporate-wellness" />
    </>
  )
}
