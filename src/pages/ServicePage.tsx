import { Link, useParams } from 'react-router'
import { ArrowRight } from 'lucide-react'
import Folds from '@/components/Folds'
import PageHero from '@/components/PageHero'
import TickList from '@/components/TickList'
import { SERVICES } from '@/data/content'
import { useWide } from '@/hooks/useWide'
import { ContactForm, EnquirySection } from '@/sections/Contact'
import { OtherServices } from '@/sections/Services'
import NotFoundPage from '@/pages/NotFoundPage'

/** One page per service, drawn from SERVICES in content.ts. */
export default function ServicePage() {
  const { slug } = useParams()
  const wide = useWide()
  const service = SERVICES.find((s) => s.slug === slug)
  if (!service?.page) return <NotFoundPage />
  const { title, intro, sections, notes, enquiry } = service.page
  const folds = sections.map((s) => ({
    title: s.title,
    content: (
      <>
        <p className="text-base leading-relaxed text-ink-700">{s.text}</p>
        {s.items && <TickList items={s.items} className="mt-3" />}
        {s.link && (
          <Link to={s.link.to} className="mt-3 inline-flex items-center gap-2 font-semibold text-ink-800">
            <span className="link-underline">{s.link.label}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </>
    ),
  }))
  // On wide screens the notes stand beside the enquiry form instead
  if (!wide && notes.length > 0) folds.push({ title: 'Good to know', content: <TickList items={notes} /> })

  return (
    <>
      <PageHero
        eyebrow={service.name}
        title={title}
        intro={intro}
        photo={service.photo}
        crop="object-[50%_30%]"
      >
        <a href="#enquire" className="btn-outline btn-lg">
          Ask about a session
          <ArrowRight className="h-4 w-4" />
        </a>
      </PageHero>

      <section className="section-y">
        <div className="container-page">
          <Folds openFirst items={folds} />
        </div>
      </section>

      <EnquirySection
        id="enquire"
        title={enquiry.title}
        text={enquiry.text}
        aside={wide && <TickList items={notes} />}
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
