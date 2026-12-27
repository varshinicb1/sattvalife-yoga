import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Plus } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import { useWide } from '@/hooks/useWide'

export interface FoldItem {
  title: string
  content: ReactNode
  /** An address on the page: a link to it opens the fold. */
  id?: string
}

/** One line that opens on a tap. A closed <details> is still found by "find in page" and by Google. */
export function Fold({ title, children, id, open = false, as: Tag = 'h2', className = '' }: {
  title: string
  children: ReactNode
  id?: string
  open?: boolean
  as?: 'h2' | 'h3' | 'p'
  className?: string
}) {
  const { hash } = useLocation()
  return (
    <details id={id} open={open || (id !== undefined && hash === `#${id}`)} className={`group/fold scroll-mt-24 [&_summary::-webkit-details-marker]:hidden ${className}`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5">
        <Tag className="font-display text-xl leading-snug sm:text-2xl">{title}</Tag>
        <Plus className="h-5 w-5 shrink-0 text-amber-600 transition-transform duration-300 group-open/fold:rotate-45 [.on-dark_&]:text-gold-pale" aria-hidden="true" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  )
}

/**
 * Details that wait for a tap, so a phone screen keeps to one thing: a single
 * card with a line for each. Wide screens have the room, so there every item is
 * an open card.
 */
export default function Folds({ items, as = 'h2', openFirst = false, columns = 'lg:grid-cols-3' }: {
  items: FoldItem[]
  as?: 'h2' | 'h3'
  openFirst?: boolean
  columns?: string
}) {
  const wide = useWide()
  const Tag = as
  if (wide) {
    return (
      <div className={`grid gap-5 ${columns}`}>
        {items.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.06}>
            <article id={item.id} className="panel card-pad h-full scroll-mt-24">
              <Tag className="text-3xl">{item.title}</Tag>
              <div className="mt-1.5">{item.content}</div>
            </article>
          </Reveal>
        ))}
      </div>
    )
  }
  return (
    <div className="panel rule-metal-rows divide-y px-4 sm:px-5">
      {items.map((item, i) => (
        <Fold key={item.title} title={item.title} id={item.id} as={as} open={openFirst && i === 0}>
          {item.content}
        </Fold>
      ))}
    </div>
  )
}
