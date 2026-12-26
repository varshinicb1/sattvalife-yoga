import { GoogleG } from '@/components/motion-primitives'
import PageHero from '@/components/PageHero'
import { FEEDBACK, RATING, SERVICES } from '@/data/content'
import { ContactForm } from '@/sections/Contact'

/** Private feedback to the studio. It is saved with the other messages and never published by itself. */
export default function FeedbackPage() {
  return (
    <>
      <PageHero compact title={FEEDBACK.title} intro={FEEDBACK.intro} />
      <section className="section-y">
        <div className="container-page grid items-start gap-5 lg:grid-cols-[1.6fr_1fr] lg:gap-8">
          <ContactForm
            type="feedback"
            brief
            messageLabel={FEEDBACK.question}
            messagePlaceholder={FEEDBACK.hint}
            submitLabel="Send feedback"
            sentText={FEEDBACK.thanks}
            extraFields={
              <>
                <div className="col-span-full">
                  <label htmlFor="feedback-about" className="field-label">
                    What is it about? <span className="font-normal text-ink-700">(optional)</span>
                  </label>
                  <select id="feedback-about" name="x_About" defaultValue="" className="field">
                    <option value="">Choose one</option>
                    <option>Weekly classes</option>
                    {SERVICES.map((s) => (
                      <option key={s.slug}>{s.name}</option>
                    ))}
                    <option>The website</option>
                    <option>Something else</option>
                  </select>
                </div>
                <fieldset className="col-span-full">
                  <legend className="field-label">
                    How was it? <span className="font-normal text-ink-700">(optional)</span>
                  </legend>
                  <div className="flex flex-wrap gap-x-6 gap-y-1">
                    {FEEDBACK.ratings.map((r) => (
                      <label key={r} className="flex min-h-11 items-center gap-2.5 text-base">
                        <input type="radio" name="x_How_was_it" value={r} className="h-5 w-5 accent-forest-700" />
                        {r}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            }
          />
          <div className="grid gap-5">
            <div>
              <h2 className="text-2xl">{FEEDBACK.privateTitle}</h2>
              <p className="mt-1.5 text-base leading-relaxed text-ink-700">{FEEDBACK.privacy}</p>
            </div>
            <div>
              <h2 className="text-2xl">{FEEDBACK.publicTitle}</h2>
              <p className="mt-1.5 text-base leading-relaxed text-ink-700">{FEEDBACK.publicText}</p>
              <a href={RATING.googleUrl} target="_blank" rel="noreferrer" className="btn-outline mt-3">
                <GoogleG className="h-5 w-5" />
                Find us on Google
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
