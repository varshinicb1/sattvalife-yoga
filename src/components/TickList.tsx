import { Check } from 'lucide-react'

export default function TickList({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-2 text-base text-ink-900 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check className="mt-1 h-4 w-4 shrink-0 text-amber-600" strokeWidth={2.2} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  )
}
