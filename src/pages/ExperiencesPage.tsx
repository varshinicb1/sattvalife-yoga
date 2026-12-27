import { useId } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import Folds from '@/components/Folds'
import TickList from '@/components/TickList'
import PageHero from '@/components/PageHero'
import { SectionHeading } from '@/components/motion-primitives'
import { ContactForm, EnquirySection } from '@/sections/Contact'
import { OtherServices } from '@/sections/Services'
import {
  celebrationInterests,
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
          Preferred date <span className="font-normal text-ink-700">(optional)</span>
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
          {celebrationInterests().map((item) => (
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
        title="Celebrate with something calmer"
        intro="A wellness experience your guests will remember, curated around your group."
        photo="roomTable"
        crop="object-[60%_70%]"
      >
        <Link to="/services/special-occasions#enquire" className="btn-outline btn-lg">
          Enquire about your event
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="section-y">
        <div className="container-page">
          <Folds openFirst columns="lg:grid-cols-4" items={CELEBRATION_OCCASIONS.map((o) => ({ title: o.title, content: <p className="text-base leading-relaxed text-ink-700">{o.text}</p> }))} />
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <SectionHeading title="Build your session" intro="Mix movement, stillness and something to share." />
          <div className="section-body">
            <Folds
              as="h3"
              items={CELEBRATION_MENU.map((group) => ({
                title: group.group,
                content: (
                  <>
                    <p className="text-base text-ink-700">{group.note}</p>
                    <TickList items={group.items} className="mt-3" />
                  </>
                ),
              }))}
            />
          </div>
        </div>
      </section>

      {/* Enquiry */}
      <EnquirySection
        id="enquire"
        title="Tell us about your event"
        text="We will come back with ideas, availability and a price. No obligation."
        aside={
          <TickList
            items={['We come to you, at home or a venue of your choice, across Leicestershire, London and UK wide', 'We confirm what we bring and what the venue needs', 'Adapted for every guest, including complete beginners', 'Put together with you: nothing here is a fixed package']}
          />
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
