import { Link, useParams } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Photo from '@/components/Photo'
import { Reveal } from '@/components/motion-primitives'
import { SERVICES } from '@/data/content'
import { ContactForm, EnquirySection } from '@/sections/Contact'
import { OtherServices } from '@/sections/Services'
import NotFoundPage from '@/pages/NotFoundPage'

/** One page per service, drawn from SERVICES in content.ts. */
export default function ServicePage() {
  const { slug } = useParams()
  const service = SERVICES.find((s) => s.slug === slug)
  if (!service?.page) return <NotFoundPage />
  const { title, intro, sections, notes, enquiry } = service.page

  return (
    <>
      <PageHero
        eyebrow={service.name}
        title={title}
        intro={intro}
        aside={<Photo slot={service.photo} priority className="w-full rounded-3xl shadow-soft" imgClassName="object-[50%_30%]" />}
      >
        <a href="#enquire" className="btn-outline btn-lg">
          Ask about a session
          <ArrowRight className="h-4 w-4" />
        </a>
      </PageHero>

      <section className="section-pb">
        <div className="container-page grid gap-4 lg:grid-cols-3">
          {sections.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <article className="flex h-full flex-col rounded-3xl border border-forest-900/[0.08] bg-white/85 card-pad shadow-soft">
                <h2 className="text-2xl sm:text-[1.7rem]">{s.title}</h2>
                <p className="mt-1.5 text-base leading-relaxed text-ink-700/85">{s.text}</p>
                {s.items && (
                  <ul className="mt-3 space-y-2">
                    {s.items.map((item) => (
                      <li key={item} className="flex gap-3 text-base text-ink-900">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-amber-600" strokeWidth={2.2} />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {s.link && (
                  <Link to={s.link.to} className="mt-3 inline-flex items-center gap-2 font-semibold text-ink-800">
                    <span className="link-underline">{s.link.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <EnquirySection
        id="enquire"
        className="border-t border-forest-900/[0.07] bg-cream-100/60"
        title={enquiry.title}
        text={enquiry.text}
        aside={
          <ul className="space-y-1.5 text-base text-ink-700/85">
            {notes.map((n) => (
              <li key={n} className="flex gap-3">
                <Check className="mt-1.5 h-4 w-4 shrink-0 text-forest-600" strokeWidth={2.2} />
                {n}
              </li>
            ))}
          </ul>
        }
        form={
          <ContactForm
            key={service.slug}
            messageLabel="What would you like?"
            messagePlaceholder={enquiry.placeholder}
            submitLabel="Send enquiry"
            /* Goes in as the first line of the message, so the studio sees which page it came from. */
            extraFields={<input type="hidden" name="x_Service" value={service.name} />}
          />
        }
      />
      <OtherServices current={service.slug} />
    </>
  )
}
