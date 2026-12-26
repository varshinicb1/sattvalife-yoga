import { useId } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { ContactForm, EnquirySection } from '@/sections/Contact'
import { OtherServices } from '@/sections/Services'
import {
  CELEBRATION_INTERESTS,
  CELEBRATION_MENU,
  CELEBRATION_OCCASIONS,
} from '@/data/content'

/** Event-specific fields. Names starting with x_ are appended to the enquiry message. */
function EventFields() {
  const id = useId()
  return (
    <>
      <div>
        <label htmlFor={`${id}-occasion`} className="field-label">Occasion</label>
        <select id={`${id}-occasion`} name="x_Occasion" className="field" defaultValue="">
          <option value="" disabled>Choose…</option>
          {CELEBRATION_OCCASIONS.map((o) => (
            <option key={o.title}>{o.title}</option>
          ))}
          <option>Private or small-group class</option>
          <option>Pop-up class or workshop</option>
          <option>Something else</option>
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-date`} className="field-label">
          Preferred date <span className="font-normal text-ink-700/80">(optional)</span>
        </label>
        <input id={`${id}-date`} name="x_Preferred_date" type="date" className="field" />
      </div>
      <div>
        <label htmlFor={`${id}-guests`} className="field-label">Roughly how many guests</label>
        <select id={`${id}-guests`} name="x_Guests" className="field" defaultValue="">
          <option value="" disabled>Choose…</option>
          <option>Up to 10</option>
          <option>10 to 20</option>
          <option>20 to 40</option>
          <option>40+</option>
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-where`} className="field-label">Where</label>
        <input id={`${id}-where`} name="x_Location" aria-describedby={`${id}-where-help`} className="field" />
        <p id={`${id}-where-help`} className="field-help">Town, or the venue if you have one</p>
      </div>
      <fieldset className="col-span-full">
        <legend className="field-label">What are you drawn to?</legend>
        <p className="field-help !mt-0">Pick as many as you like, or leave it to us.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CELEBRATION_INTERESTS.map((item) => (
            <label key={item} className="cursor-pointer">
              <input type="checkbox" name="x_Interested_in" value={item} className="peer sr-only" />
              <span className="chip !px-4">
                {item}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}

export default function ExperiencesPage() {
  return (
    <>
      <PageHero
        eyebrow="Bespoke special occasion experiences"
        title={
          <>
            Celebrate with <em className="font-normal text-forest-600">something calmer</em>
          </>
        }
        intro="Baby showers, birthdays, pre-wedding celebrations, wellness days and gatherings, hosted as a wellness experience your guests will remember. We come to you, across Leicestershire, London and UK wide, and curate the day around your group."
      >
        <Link to="/services/special-occasions#enquire" className="btn-outline btn-lg">
          Enquire about your event
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      {/* Occasions */}
      <section className="section-pb">
        <div className="container-page grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CELEBRATION_OCCASIONS.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.06}>
              <article className="flex h-full flex-col rounded-3xl border border-forest-900/[0.08] bg-white/85 card-pad shadow-soft">
                <h2 className="text-2xl sm:text-[1.7rem]">{o.title}</h2>
                <p className="mt-1.5 text-base leading-relaxed text-ink-700/85">{o.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What we bring */}
      <section className="section-y border-y border-forest-900/[0.07] bg-cream-100/60">
        <div className="container-page">
          <SectionHeading
            title="Build your session"
            intro="Mix movement, stillness and something to share. Every event is put together with you, so nothing here is a fixed package."
          />
          <div className="section-body grid gap-4 lg:grid-cols-3">
            {CELEBRATION_MENU.map((group, i) => (
              <Reveal key={group.group} delay={i * 0.08}>
                <article className="flex h-full flex-col rounded-3xl border border-forest-900/[0.08] bg-white/90 card-pad shadow-soft">
                  <h3 className="text-3xl">{group.group}</h3>
                  <p className="mt-1 text-base text-ink-700/75">{group.note}</p>
                  <ul className="mt-4 space-y-2 border-t border-forest-900/[0.08] pt-4">
                    {group.items.map((item) => (
                      <li key={item} className="flex gap-3 text-base text-ink-900">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-amber-600" strokeWidth={2.2} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-5">
            <p className="text-base text-ink-700/75">
              Tell us the occasion and roughly how long you have, and we will suggest a shape for the session, then send a quote.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Enquiry */}
      <EnquirySection
        id="enquire"
        title="Tell us about your event"
        text="Every celebration is quoted individually, because they are all different. Share a few details and we will come back with ideas, availability and a price. No obligation."
        aside={
          <ul className="space-y-1.5 text-base text-ink-700/85">
            {['We come to you, at home or a venue of your choice', 'Adapted for every guest, including complete beginners', 'We confirm what we bring and what the venue needs'].map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-1.5 h-4 w-4 shrink-0 text-forest-600" strokeWidth={2.2} />
                {t}
              </li>
            ))}
          </ul>
        }
        form={
          <ContactForm
            type="event"
            messageLabel="Anything else we should know?"
            messagePlaceholder="The occasion, the people coming, and anything that would make the session right for them."
            submitLabel="Send enquiry"
            extraFields={<EventFields />}
          />
        }
      />
      <OtherServices current="special-occasions" />
    </>
  )
}
