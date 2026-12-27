import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react'
import { Fold } from '@/components/Folds'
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
  plain = false,
  extraFields,
}: {
  type?: 'contact' | 'corporate' | 'event' | 'feedback'
  messageLabel?: string
  messagePlaceholder?: string
  submitLabel?: string
  sentText?: string
  /** Only name and email, without last name and phone. */
  brief?: boolean
  /** Without a card of its own, for use inside one. */
  plain?: boolean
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
    <form onSubmit={onSubmit} className={plain ? '' : 'panel card-pad'}>
      <div className={`grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 [&>*]:max-sm:col-span-2 ${brief || plain ? '' : 'lg:grid-cols-4'}`}>
        {/* First and last name share a line on phones */}
        <div className={brief ? '' : 'max-sm:!col-span-1'}>
          <label htmlFor={`${id}-first`} className="field-label">First name</label>
          <input id={`${id}-first`} name="firstName" required autoComplete="given-name" className="field" />
        </div>
        {!brief && (
          <div className="max-sm:!col-span-1">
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

/** Home: a warm close. WhatsApp first; email and the form are a tap away. */
export function ContactSection() {
  const { settings } = useCmsContent()
  return (
    <section id="get-in-touch" className="section-y scroll-mt-16">
      <div className="container-page grid gap-x-12 gap-y-4 lg:grid-cols-2 lg:items-start">
        <Reveal>
          <h2 className="text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">We would love to hear from you</h2>
          <p className="lead mt-2">Ask us anything. We reply personally.</p>
        </Reveal>
        <div className="panel rule-metal-rows divide-y px-4 sm:px-5">
          <ContactRow href={whatsappHref(settings.whatsappNumber)} icon={<BrandIcon name="whatsapp" className="h-6 w-6" colored />} title="WhatsApp" note={settings.whatsappNumber} external />
          <ContactRow href={`mailto:${settings.contactEmail}`} icon={<Mail className="h-6 w-6 text-amber-600" strokeWidth={1.6} />} title="Email" note={settings.contactEmail} />
          <Fold title="Write to us here" as="h3">
            <ContactForm plain />
          </Fold>
        </div>
      </div>
    </section>
  )
}

/** One way to reach us: an icon, a name and the number or address, the whole line a link. */
export function ContactRow({ href, to, icon, title, note, external = false }: { href?: string; to?: string; icon: ReactNode; title: string; note: string; external?: boolean }) {
  const shell = 'group flex items-center gap-4 py-3.5'
  const inner = (
    <>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl leading-snug text-ink-900 sm:text-2xl">{title}</span>
        <span className="block break-words text-base text-ink-700">{note}</span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-amber-600 transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </>
  )
  if (to) return <Link to={to} className={shell}>{inner}</Link>
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className={shell}>
      {inner}
    </a>
  )
}
