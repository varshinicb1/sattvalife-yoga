import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useMotionOk } from '@/hooks/useMotionOk'
import { PHOTOS, type PhotoKey } from '@/data/photos'

/**
 * A short silent loop laid over its own first frame. The still underneath is
 * the picture the page is measured on; the loop fades in only once it is
 * playing, and only plays while it is on screen. Fill a `relative` parent.
 */
export function Footage({ slot, paused, className = '' }: { slot: PhotoKey; paused: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const motionOk = useMotionOk()
  const footage = PHOTOS[slot].footage

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (paused) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A browser may refuse to play (battery saver, for one); the still simply stays.
        if (entry.isIntersecting) video.play().catch(() => undefined)
        else video.pause()
      },
      { threshold: 0.35 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [paused, motionOk])

  if (!motionOk || !footage) return null
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'} ${className}`}
    >
      {footage.wide && <source src={footage.wide} type="video/mp4" media="(max-width: 1023px)" />}
      <source src={footage.src} type="video/mp4" />
    </video>
  )
}

/** Anything that moves for more than five seconds needs a way to stop it. */
export function FootageToggle({ slot, paused, onToggle, className = '' }: { slot: PhotoKey; paused: boolean; onToggle: () => void; className?: string }) {
  const motionOk = useMotionOk()
  if (!motionOk || !PHOTOS[slot].footage) return null
  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? 'Play the background video' : 'Pause the background video'}
      className={`absolute flex h-11 w-11 items-center justify-center rounded-full bg-ink-900/55 text-cream-50 backdrop-blur-sm transition-colors hover:bg-ink-900/75 ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}
