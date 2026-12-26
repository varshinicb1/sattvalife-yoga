import { Link } from 'react-router'
import { Mail, MapPin } from 'lucide-react'
import NewsletterForm from '@/components/NewsletterForm'
import { BrandIcon } from '@/components/BrandIcon'
import SocialLinks from '@/components/SocialLinks'
import { Logo } from '@/sections/Navbar'
import { FOOTER_EXPLORE, LEGAL_LINKS } from '@/lib/nav'
import { TIMETABLE } from '@/data/content'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { formatRange } from '@/lib/schedule'

export default function Footer() {
  const { settings } = useCmsContent()
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-forest-900 text-cream-100">
      <img
        src="/images/opt/trishul-mark.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        width={400}
        height={500}
        className="pointer-events-none absolute -right-12 -top-10 w-96 max-w-none opacity-[0.07] object-contain"
      />

      <div className="container-page relative">
        {/* Newsletter */}
        <div className="grid gap-4 border-b border-cream-50/10 py-7 md:grid-cols-2 md:items-center md:gap-8">
          <div>
            <h2 className="text-3xl !text-cream-50 sm:text-4xl">Stay in the flow</h2>
            <p className="mt-2 max-w-md text-cream-100/70">New classes, workshops and seasonal wellbeing tips from Amisha and Nish.</p>
          </div>
          <NewsletterForm />
        </div>

        {/* Four columns; on phones each link list fills its own row, so no column is left half empty */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-7 lg:grid-cols-[1.3fr_1fr_0.8fr_1.3fr] lg:gap-10 lg:py-8">
          {/* 1. Brand */}
          <div className="col-span-2 sm:col-span-1">
            <Link to="/" aria-label="Sattvalife Yoga & Wellness, home" className="inline-block">
              <Logo light />
            </Link>
            <p className="mt-3 max-w-xs text-base leading-relaxed text-cream-100/70">
              Mind-body mastery and purposeful living, from Oadby to anywhere in the world. You don’t have to fit yoga. We help yoga fit into your life.
            </p>
          </div>

          {/* 2. Explore */}
          <nav aria-label="Explore" className="col-span-2 sm:col-span-1">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] !text-amber-300">Explore</h2>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 text-base sm:mt-2.5 sm:block sm:space-y-0.5">
              {FOOTER_EXPLORE.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-block py-1 leading-snug text-cream-100/80 transition-colors hover:text-cream-50">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* 3. Join */}
          <nav aria-label="Join us" className="col-span-2 sm:col-span-1">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] !text-amber-300">Join us</h2>
            <ul className="mt-2 flex flex-wrap gap-x-6 text-base sm:mt-2.5 sm:block sm:space-y-0.5">
              <li>
                <Link to="/classes" className="inline-block py-1 leading-snug text-cream-100/80 transition-colors hover:text-cream-50">Book a class</Link>
              </li>
              <li>
                <Link to="/registration" className="inline-block py-1 leading-snug text-cream-100/80 transition-colors hover:text-cream-50">Register</Link>
              </li>
              <li>
                <Link to="/contact" className="inline-block py-1 leading-snug text-cream-100/80 transition-colors hover:text-cream-50">Contact us</Link>
              </li>
            </ul>
          </nav>

          {/* 4. Socials + where we teach */}
          <div className="col-span-2 sm:col-span-1">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] !text-amber-300">Contact &amp; follow</h2>
            <ul className="mt-2.5 space-y-0.5 text-base">
              <li>
                <a href={whatsappHref(settings.whatsappNumber)} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-cream-100/80 transition-colors hover:text-cream-50">
                  <BrandIcon name="whatsapp" className="h-4 w-4" colored onDark />
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-2 break-all py-1 text-cream-100/80 transition-colors hover:text-cream-50">
                  <Mail className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={1.6} />
                  {settings.contactEmail}
                </a>
              </li>
            </ul>
            <SocialLinks tone="dark" className="-ml-2.5 mt-1.5" />
            <h2 className="mt-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] !text-amber-300">Weekly classes</h2>
            <ul className="mt-2.5 space-y-2 text-base">
              {TIMETABLE.venues.map((v) => (
                <li key={v.id}>
                  <a href={v.mapsUrl} target="_blank" rel="noreferrer" className="group block py-0.5 text-cream-100/80 hover:text-cream-50">
                    <span className="font-semibold text-cream-50">
                      {v.day}s, {formatRange(v)}
                    </span>
                    <span className="mt-0.5 flex items-start gap-1.5 text-sm">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" strokeWidth={1.6} />
                      {v.hall}, {v.postcode}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-2.5 border-t border-cream-50/10 py-4 text-sm text-cream-100/60 md:flex-row md:items-center md:justify-between">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:flex sm:flex-wrap">
            {LEGAL_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="inline-block py-1 hover:text-cream-50">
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
