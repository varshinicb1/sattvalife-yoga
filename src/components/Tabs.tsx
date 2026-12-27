import { useId, useRef, useState, type KeyboardEvent } from 'react'

/** A few short texts, one at a time, under a capsule of names. */
export default function Tabs({ items, label, className = '', textClassName = '' }: {
  items: { title: string; text: string }[]
  /** What the choices are, for screen readers. */
  label: string
  className?: string
  textClassName?: string
}) {
  const id = useId()
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  // The studio can shorten the list while a later one is open
  const current = Math.min(active, items.length - 1)

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (current + step + items.length) % items.length
    setActive(next)
    buttons.current[next]?.focus()
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="tab-bar">
        {items.map((item, i) => (
          <button
            key={item.title}
            ref={(el) => { buttons.current[i] = el }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === current}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === current ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {item.title}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <p key={item.title} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== current} className={`mt-4 ${textClassName}`}>
          {item.text}
        </p>
      ))}
    </div>
  )
}
