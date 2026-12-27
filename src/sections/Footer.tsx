import { Link } from 'react-router'
import { Mail, MapPin } from 'lucide-react'
import { Fold } from '@/components/Folds'
import NewsletterForm from '@/components/NewsletterForm'
import { BrandIcon } from '@/components/BrandIcon'
import SocialLinks from '@/components/SocialLinks'
import { Logo } from '@/sections/Navbar'
import { BOOK_LINK, FOOTER_EXPLORE, LEGAL_LINKS } from '@/lib/nav'
import { SERVICES, servicePath, TIMETABLE } from '@/data/content'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { useWide } from '@/hooks/useWide'
import { formatRange, venueNote } from '@/lib/schedule'

/** A list of links: closed to one line on phones, where the menu already has them all. */
function FooterLinks({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  const wide = useWide(640)
  const list = (
    <ul className="grid grid-cols-2 gap-x-6 text-base sm:mt-2.5 sm:block sm:space-y-0.5">
      {links.map((l) => (
        <li key={l.to}>
          <Link to={l.to} className="inline-block py-1 leading-snug text-cream-100 transition-colors hover:text-gold-pale">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  )
  return (
    <nav aria-label={title} className="col-span-2 sm:col-span-1">
      {wide ? (
        <>
          <h2 className="text-[1.28rem] leading-tight">{title}</h2>
          {list}
        </>
      ) : (
        <Fold title={title} className="border-b border-cream-50/15">
          {list}
        </Fold>
      )}
    </nav>
  )
}

export default function Footer() {
  const { settings } = useCmsContent()
  const year = new Date().getFullYear()

  return (
    <footer className="on-dark olive relative isolate overflow-hidden">
      <img
        src="/images/opt/lotus-gold-900.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        width={864}
        height={464}
        className="pointer-events-none absolute -right-16 top-6 w-[30rem] max-w-none opacity-[0.07] object-contain"
      />

      <div className="container-page relative">
        {/* Newsletter */}
        <div id="newsletter" className="grid scroll-mt-24 gap-4 rule-metal border-b py-7 md:grid-cols-2 md:items-center md:gap-8">
          <div>
            <h2 className="text-4xl leading-tight sm:text-5xl">Stay in the flow</h2>
            <p className="mt-2 max-w-md text-cream-100">New classes, workshops and seasonal wellbeing tips from Amisha and Nish.</p>
          </div>
          <NewsletterForm />
        </div>

        {/* Four columns; on phones each link list is one line that opens */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 py-6 max-sm:gap-y-0 max-sm:pt-0 lg:grid-cols-[1.3fr_0.8fr_1.1fr_1.2fr] lg:gap-10 lg:py-8">
          {/* 1. Brand */}
          <div className="col-span-2 max-sm:hidden sm:col-span-1">
            <Link to="/" aria-label="Sattvalife Yoga & Wellness, home" className="inline-block">
              <Logo />
            </Link>
            <p className="mt-3 max-w-xs text-base leading-relaxed text-cream-100">
              Mind-body mastery and purposeful living, from Oadby to anywhere in the world. You don’t have to fit yoga. We help yoga fit into your life.
            </p>
          </div>

          {/* 2. Explore */}
          <FooterLinks title="Explore" links={[BOOK_LINK, ...FOOTER_EXPLORE]} />

          {/* 3. Services */}
          <FooterLinks title="Our services" links={SERVICES.map((l) => ({ label: l.name, to: servicePath(l.slug) }))} />

          {/* 4. Socials + where we teach */}
          <div className="col-span-2 max-sm:mt-5 sm:col-span-1">
            <h2 className="text-[1.28rem] leading-tight">Contact &amp; follow</h2>
            <ul className="mt-2.5 space-y-0.5 text-base">
              <li>
                <a href={whatsappHref(settings.whatsappNumber)} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-cream-100 transition-colors hover:text-gold-pale">
                  <BrandIcon name="whatsapp" className="h-4 w-4" colored onDark />
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-2 break-all py-1 text-cream-100 transition-colors hover:text-gold-pale">
                  <Mail className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={1.6} />
                  {settings.contactEmail}
                </a>
              </li>
            </ul>
            <SocialLinks tone="dark" className="-ml-2.5 mt-1.5" />
            <h2 className="mt-4 text-[1.28rem] leading-tight max-sm:hidden">Weekly classes</h2>
            <ul className="mt-2.5 space-y-2 text-base max-sm:hidden">
              {TIMETABLE.venues.map((v) => (
                <li key={v.id}>
                  <span className="block font-semibold text-cream-50">
                    {v.day}s, {formatRange(v)}
                  </span>
                  <span className="mt-0.5 flex items-start gap-1.5 text-sm text-cream-100">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" strokeWidth={1.6} />
                    <span>
                      {v.area}. {venueNote(v)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-2.5 rule-metal border-t py-4 text-sm text-cream-100/90 md:flex-row md:items-center md:justify-between">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:flex sm:flex-wrap">
            {LEGAL_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="inline-block py-1 hover:text-gold-pale">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p>© {year} Sattvalife Yoga &amp; Wellness</p>
        </div>
      </div>
    </footer>
  )
}
