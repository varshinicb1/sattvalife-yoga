import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { m, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ChevronDown, Menu, X } from 'lucide-react'
import { BrandIcon } from '@/components/BrandIcon'
import { LotusMark } from '@/components/motion-primitives'
import { SERVICES, servicePath } from '@/data/content'
import { BOOK_LINK, NAV_LINKS } from '@/lib/nav'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { useScrollLock } from '@/lib/useScrollLock'

/** Cream words on olive, dark ones on pale glass: `text-cream-50` and `text-gold-pale` follow `dark`. */
export function Logo({ dark = true }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <LotusMark className="h-5 w-auto min-[360px]:h-6 xs:h-7 sm:h-8" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.05rem] transition-colors duration-300 min-[360px]:text-[1.2rem] xs:text-[1.35rem] sm:text-[1.5rem] ${dark ? 'text-cream-50' : 'text-ink-900'}`}>Sattvalife</span>{' '}
        <span className={`mt-1 hidden whitespace-nowrap text-xs leading-none transition-colors duration-300 min-[360px]:block ${dark ? 'text-gold-pale' : 'text-amber-700'}`}>
          Yoga &amp; Wellness
        </span>
      </span>
    </span>
  )
}

/* Pale at rest; the capsule lights up gold on hover and for the current page. */
const pill = (active: boolean, dark: boolean) =>
  `flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-[0.95rem] transition-colors duration-200 xl:px-4 ${
    active
      ? dark ? 'border-white/20 bg-white/[0.16] text-gold-pale' : 'border-white/70 bg-white/70 text-amber-700'
      : `border-transparent hover:border-amber-300 hover:bg-metal hover:text-ink-950 ${dark ? 'text-cream-50' : 'text-ink-900'}`
  }`

/**
 * "Our Services" in the desktop bar. Opens on hover with a mouse and on click,
 * tap or keyboard for everyone else; Escape or leaving it closes it.
 */
function ServicesMenu({ dark }: { dark: boolean }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  const [prevPath, setPrevPath] = useState(pathname)
  if (pathname !== prevPath) {
    setPrevPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [open])

  return (
    <div
      ref={box}
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="services-menu"
        /* A mouse has already opened it by hovering, so its click must not close it again. */
        onClick={(e) => setOpen((o) => (e.detail > 0 && window.matchMedia('(hover: hover)').matches ? true : !o))}
        className={pill(pathname.startsWith('/services'), dark)}
      >
        Our Services
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div id="services-menu" className={`absolute left-1/2 top-full -translate-x-1/2 pt-4 ${open ? '' : 'hidden'}`}>
        <ul className="glass-light w-[20rem] rounded p-2">
          {[...SERVICES.map((s) => ({ label: s.name, to: servicePath(s.slug) })), { label: 'See all services', to: '/services' }].map((l) => (
            <li key={l.to} className="last:mt-1 last:border-t last:border-forest-900/[0.08] last:pt-1">
              <NavLink
                to={l.to}
                end
                className={({ isActive }) =>
                  `block rounded-full px-4 py-2.5 text-[1rem] leading-snug transition-colors ${
                    isActive ? 'bg-amber-100 text-amber-700' : 'text-ink-800 hover:bg-metal hover:text-ink-950'
                  }`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** The bar never leaves the screen: the client asked for it to stay frozen while scrolling. */
export default function Navbar() {
  const { settings } = useCmsContent()
  const [overDark, setOverDark] = useState(true)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      const middle = 40
      const dark = [...document.querySelectorAll('section.olive, section.room, footer.olive')]
      setOverDark(dark.some((el) => {
        const { top, bottom } = el.getBoundingClientRect()
        return top <= middle && bottom > middle
      }))
    }
    const queue = () => { frame ||= requestAnimationFrame(look) }
    queue()
    // A page that loads late has nothing to look at yet, so look again when the page changes height
    const grown = new ResizeObserver(queue)
    grown.observe(document.body)
    window.addEventListener('scroll', queue, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      grown.disconnect()
      window.removeEventListener('scroll', queue)
    }
  }, [pathname])

  // Close the mobile menu on navigation (state adjusted during render, React's documented pattern)
  const [prevPath, setPrevPath] = useState(pathname)
  if (pathname !== prevPath) {
    setPrevPath(pathname)
    setOpen(false)
  }

  useScrollLock(open)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  /* The glass takes its tone from what is behind it, so the words on it always stand out. */
  const dark = overDark || open

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-nav min-[1180px]:px-4 min-[1180px]:pt-2 xl:px-8 ${dark ? 'on-dark' : ''}`}
      >
        <div className="relative isolate mx-auto flex h-[calc(60px+env(safe-area-inset-top))] max-w-[86rem] items-center justify-between gap-1.5 px-4 pt-[env(safe-area-inset-top)] xs:px-5 sm:gap-6 sm:px-8 min-[1180px]:px-5">
          {/* On phones the bar is a strip from edge to edge, so the page never shows around it.
              The two glasses are layers of their own, so they can cross-fade and the services menu can blur too */}
          <span aria-hidden="true" className={`glass-dark menu-glass absolute inset-0 -z-10 transition-opacity duration-300 ${dark ? '' : 'opacity-0'}`} />
          <span aria-hidden="true" className={`glass-light menu-glass absolute inset-0 -z-10 transition-opacity duration-300 ${dark ? 'opacity-0' : ''}`} />
          <Link to="/" aria-label="Sattvalife Yoga & Wellness, home" className="shrink-0 rounded-lg">
            <Logo dark={dark} />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 min-[1180px]:flex">
            {NAV_LINKS.map((l) =>
              l.to === '/services' ? (
                <ServicesMenu key={l.to} dark={dark} />
              ) : (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => pill(isActive, dark)}>
                  {l.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link
              to={BOOK_LINK.to}
              className="btn-primary !px-3 !py-2 !text-[0.8125rem] xs:!px-4 xs:!text-sm sm:!px-6 sm:!py-2.5"
            >
              {BOOK_LINK.label}
            </Link>
            <button
              ref={toggleRef}
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className={`-mr-1.5 flex h-11 w-10 items-center justify-center rounded-full transition-colors sm:-mr-2 sm:w-11 min-[1180px]:hidden ${dark ? 'text-cream-50 hover:bg-white/10' : 'text-ink-900 hover:bg-forest-900/10'}`}
            >
              {open ? <X className="h-6 w-6" strokeWidth={1.6} /> : <Menu className="h-6 w-6" strokeWidth={1.6} />}
            </button>
          </div>
        </div>
      </header>

      {/*
        The panel lives OUTSIDE <header>, so nothing set on the header (a blur, a
        transform) can become its containing block and collapse it to nothing.
      */}
      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            className="fixed inset-0 z-[39] overflow-y-auto overscroll-contain olive on-dark pt-[calc(68px+env(safe-area-inset-top))] min-[1180px]:hidden"
            data-lenis-prevent
          >
            <nav aria-label="Mobile" className="container-page flex min-h-full flex-col pb-10 pt-2">
              <ul className="rule-metal rule-rows divide-y border-y">
                {NAV_LINKS.map((l, i) => (
                  <m.li
                    key={l.to}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <NavLink
                      to={l.to}
                      end={l.to === '/' || l.to === '/services'}
                      className={({ isActive }) =>
                        `flex items-center justify-between py-3 font-display text-[1.52rem] leading-tight ${isActive ? 'text-cream-50 underline decoration-amber-300 decoration-1 underline-offset-8' : 'text-gold-pale'}`
                      }
                    >
                      {l.label}
                    </NavLink>
                    {l.to === '/services' && (
                      <ul className="-mt-1 grid gap-x-5 pb-3 xs:grid-cols-2">
                        {SERVICES.map((s) => (
                          <li key={s.slug}>
                            <NavLink
                              to={servicePath(s.slug)}
                              className={({ isActive }) => `block py-2 text-base leading-snug ${isActive ? 'text-gold-pale' : 'text-cream-100'}`}
                            >
                              {s.name}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </m.li>
                ))}
              </ul>
              <div className="mt-8 grid gap-3">
                <Link to={BOOK_LINK.to} className="btn-primary btn-lg w-full">
                  {BOOK_LINK.label}
                </Link>
                <a href={whatsappHref(settings.whatsappNumber)} target="_blank" rel="noreferrer" className="btn-outline btn-lg w-full">
                  <BrandIcon name="whatsapp" className="h-5 w-5" colored onDark /> Message us on WhatsApp
                </a>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-10">
                <a href={`mailto:${settings.contactEmail}`} className="text-sm text-cream-100 underline-offset-4 hover:underline">
                  {settings.contactEmail}
                </a>
              </div>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </>
  )
}
