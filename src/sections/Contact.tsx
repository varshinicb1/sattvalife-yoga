import { useId, useState, type ReactNode } from 'react'
import { CheckCircle2, Mail } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import { BrandIcon } from '@/components/BrandIcon'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { HONEYPOT, submitForm } from '@/lib/api'

/** Contact form. `type` is stored with the message so the admin app can filter enquiries. */
export function ContactForm({
  type = 'contact',
  messageLabel = 'How can we help?',
  messagePlaceholder = 'Tell us a little about yourself and what you are looking for.',
  submitLabel = 'Send message',
  sentText = 'Your message is with us. Amisha or Nish will reply as soon as they can, usually within a day or two.',
  brief = false,
  extraFields,
}: {
  type?: 'contact' | 'corporate' | 'event' | 'feedback'
  messageLabel?: string
  messagePlaceholder?: string
  submitLabel?: string
  sentText?: string
  /** Only name and email, without last name and phone. */
  brief?: boolean
  extraFields?: React.ReactNode
}) {
  const id = useId()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const data = Object.fromEntries(fd) as Record<string, string>
    // x_* fields are appended to the message; getAll keeps checkbox groups intact
    const extras = [...new Set([...fd.keys()])]
      .filter((k) => k.startsWith('x_'))
      .map((k) => {
        const values = fd.getAll(k).map(String).map((v) => v.trim()).filter(Boolean)
        return values.length ? `${k.slice(2).replace(/_/g, ' ')}: ${values.join(', ')}` : ''
      })
      .filter(Boolean)
    setStatus('sending')
    setError('')
    try {
      await submitForm('/api/contact', {
        firstName: data.firstName?.trim(),
        lastName: data.lastName?.trim(),
        email: data.email?.trim(),
        phone: data.phone?.trim(),
        message: [...extras, data.message?.trim()].filter(Boolean).join('\n'),
        type,
        [HONEYPOT]: data[HONEYPOT],
      })
      form.reset()
      setStatus('sent')
    } catch (err) {
      setError((err as Error).message)
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="panel p-6 text-center sm:p-8">
        <CheckCircle2 className="mx-auto h-12 w-12 text-forest-600" strokeWidth={1.5} />
        <h3 className="mt-4 text-3xl">Thank you</h3>
        <p className="mx-auto mt-2 max-w-sm text-ink-700">{sentText}</p>
        <button type="button" onClick={() => setStatus('idle')} className="btn-outline mt-5">
          {type === 'feedback' ? 'Send more feedback' : 'Send another message'}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="panel card-pad">
      <div className={`grid gap-4 sm:grid-cols-2 ${brief ? '' : 'lg:grid-cols-4'}`}>
        <div>
          <label htmlFor={`${id}-first`} className="field-label">First name</label>
          <input id={`${id}-first`} name="firstName" required autoComplete="given-name" className="field" />
        </div>
        {!brief && (
          <div>
            <label htmlFor={`${id}-last`} className="field-label">Last name</label>
            <input id={`${id}-last`} name="lastName" autoComplete="family-name" className="field" />
          </div>
        )}
        <div>
          <label htmlFor={`${id}-email`} className="field-label">Email</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" inputMode="email" className="field" />
        </div>
        {!brief && (
          <div>
            <label htmlFor={`${id}-phone`} className="field-label">
              Phone <span className="font-normal text-ink-700">(optional)</span>
            </label>
            <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" inputMode="tel" className="field" />
          </div>
        )}
        {extraFields}
        <div className="col-span-full">
          <label htmlFor={`${id}-message`} className="field-label">{messageLabel}</label>
          <textarea id={`${id}-message`} name="message" rows={4} required placeholder={messagePlaceholder} className="field resize-y" />
        </div>
      </div>
      <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {status === 'error' && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <button type="submit" disabled={status === 'sending'} className="btn-outline btn-lg mt-4 w-full sm:w-auto">
        {status === 'sending' ? 'Sending…' : submitLabel}
      </button>
    </form>
  )
}

/**
 * Every "write to us" section: the words and what goes with them side by side,
 * then the form across the full width. Beside a tall form the words left half
 * the section empty.
 */
export function EnquirySection({
  id,
  title,
  text,
  aside,
  form,
  className = '',
}: {
  id: string
  title: string
  text: string
  aside?: ReactNode
  form: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`section-y scroll-mt-16 ${className}`}>
      <div className="container-page">
        <Reveal className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-12">
          <div>
            <h2 className="text-4xl leading-[1.1] sm:text-5xl">{title}</h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed sm:text-lg sm:leading-relaxed text-ink-700">{text}</p>
          </div>
          {aside}
        </Reveal>
        <Reveal delay={0.1} className="section-body">
          {form}
        </Reveal>
      </div>
    </section>
  )
}

/** Home & timetable: a warm close with every way to reach us. */
export function ContactSection() {
  const { settings } = useCmsContent()
  return (
    <EnquirySection
      id="get-in-touch"
            title="We would love to hear from you"
      text="Not sure which class suits you, or have an injury to mention? Ask us anything. We reply personally."
      aside={
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 lg:justify-self-end">
          <a href={whatsappHref(settings.whatsappNumber)} target="_blank" rel="noreferrer" className="btn-outline justify-start">
            <BrandIcon name="whatsapp" className="h-5 w-5" colored />
            WhatsApp {settings.whatsappNumber}
          </a>
          <a href={`mailto:${settings.contactEmail}`} className="btn-outline justify-start">
            <Mail className="h-5 w-5" strokeWidth={1.6} />
            {settings.contactEmail}
          </a>
        </div>
      }
      form={<ContactForm />}
    />
  )
}
