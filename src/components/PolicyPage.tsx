import type { ReactNode } from 'react'
import { Link } from 'react-router'
import PageHero from '@/components/PageHero'
import { LEGAL_LINKS } from '@/lib/nav'

/**
 * The one layout for privacy, terms, cookies and accessibility: a plain
 * heading, the date, then one readable column. Pages supply bare h2, p and ul
 * elements inside <section>; the .policy class in index.css styles them.
 */
export default function PolicyPage({ path, title, intro, updated, children }: { path: string; title: string; intro?: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageHero compact title={title} intro={intro}>
        <p className="-mt-3 text-sm text-ink-700/80">{updated}</p>
      </PageHero>
      <div className="section-pb">
        <div className="container-page">
          <div className="policy max-w-[44rem]">{children}</div>
          <nav aria-label="Our other policies" className="mt-10 max-w-[44rem] border-t border-forest-900/10 pt-6">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-base">
              {LEGAL_LINKS.filter((l) => l.to !== path).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link-underline inline-block py-1">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  )
}
