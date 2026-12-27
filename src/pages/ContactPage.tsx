import { ClipboardList, Mail } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { SectionHeading } from '@/components/motion-primitives'
import { ContactForm, ContactRow, EnquirySection } from '@/sections/Contact'
import AreaMap from '@/components/AreaMap'
import { BrandIcon } from '@/components/BrandIcon'
import { TIMETABLE } from '@/data/content'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { formatRange, venueNote } from '@/lib/schedule'

/** The ways to reach us as one list, then the form, then where we teach. */
export default function ContactPage() {
  const { settings } = useCmsContent()

  return (
    <>
      <PageHero compact title="How can we help?" intro="Ask us anything. Amisha or Nish will reply personally." />

      <section className="section-y" aria-label="Ways to reach us">
        <div className="container-page">
          <div className="panel rule-metal-rows divide-y px-4 sm:px-5 lg:grid lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:px-0 lg:[&>*]:px-6">
            <ContactRow href={whatsappHref(settings.whatsappNumber)} icon={<BrandIcon name="whatsapp" className="h-6 w-6" colored />} title="WhatsApp" note={settings.whatsappNumber} external />
            <ContactRow href={`mailto:${settings.contactEmail}`} icon={<Mail className="h-6 w-6 text-amber-600" strokeWidth={1.6} />} title="Email" note={settings.contactEmail} />
            <ContactRow to="/registration" icon={<ClipboardList className="h-6 w-6 text-amber-600" strokeWidth={1.6} />} title="Register for classes" note="A health form, about three minutes" />
          </div>
        </div>
      </section>

      <EnquirySection
        id="enquiry"
        title="Send us a message"
        text="Mention any injury or condition, and we will tell you how we would adapt the class."
        form={<ContactForm />}
      />

      <section className="section-y">
        <div className="container-page">
          <SectionHeading title="Where we teach" intro="We send you the full address once your place is booked." />
          <div className="section-body grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <ul className="panel rule-metal-rows divide-y px-4 sm:px-5 lg:self-center">
              {TIMETABLE.venues.map((v) => (
                <li key={v.id} className="py-3.5">
                  <h3 className="text-2xl">{v.area}</h3>
                  <p className="mt-0.5 text-base font-semibold text-ink-900">
                    {v.day}s, {formatRange(v)}
                  </p>
                  <p className="text-base text-ink-700">{venueNote(v)}</p>
                </li>
              ))}
            </ul>
            <AreaMap />
          </div>
        </div>
      </section>
    </>
  )
}
