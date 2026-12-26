import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { MAP } from '@/data/content'

/**
 * Google map of the area we teach in, never of the hall: the venue is private.
 * It loads only when asked, because Google sets cookies as soon as it does and
 * the cookies page promises nothing is stored without a visitor's say so.
 */
export default function AreaMap() {
  const [shown, setShown] = useState(false)
  const shell = 'h-64 w-full overflow-hidden rounded-3xl border border-forest-900/[0.08] sm:h-80 lg:h-full lg:min-h-[20rem]'

  if (shown) {
    return (
      <iframe
        title={MAP.label}
        src={`https://www.google.com/maps?ll=${MAP.lat},${MAP.lng}&z=${MAP.zoom}&hl=en-GB&output=embed`}
        className={shell}
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    )
  }
  return (
    <div className={`${shell} flex flex-col items-center justify-center bg-gradient-to-br from-forest-50 to-forest-100 px-6 text-center`}>
      <MapPin className="h-9 w-9 text-amber-600" strokeWidth={1.5} aria-hidden="true" />
      <p className="mt-2 font-serif text-2xl text-ink-900">{MAP.heading}</p>
      <button type="button" onClick={() => setShown(true)} className="btn-outline mt-4">
        Show the map
      </button>
      <p className="mt-3 max-w-xs text-sm text-ink-700/80">The map comes from Google, which may set cookies.</p>
    </div>
  )
}
