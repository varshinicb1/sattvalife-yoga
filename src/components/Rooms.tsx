import { useState, type ReactNode } from 'react'
import Photo, { UPRIGHT } from '@/components/Photo'
import { Reveal } from '@/components/motion-primitives'
import { ROOMS } from '@/data/content'
import { PHOTOS, type PhotoKey } from '@/data/photos'
import { ring } from '@/lib/bowl'

/**
 * Rooms: a picture from edge to edge with words on its wall. Like the first
 * screen: a headline, one line and one button, on a veil that shades the wall only. A photograph
 * the studio puts in instead has no plain wall, so it gets an even, darker veil.
 */
const VEILS = {
  sound: 'bg-[linear-gradient(180deg,rgb(28_31_16/0.78),rgb(28_31_16/0.5)_38%,transparent_64%)]',
}

/** The same picture in its other light, laid over the first. Fill a `relative` parent. */
export function Relit({ slot, tall = false, className = '' }: { slot: PhotoKey; tall?: boolean; className?: string }) {
  const { relit } = PHOTOS[slot]
  if (!relit) return null
  return (
    <picture className="contents">
      {tall && relit.tallSrc && <source srcSet={relit.tallSrc} media={UPRIGHT} />}
      <img src={relit.src} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />
    </picture>
  )
}

function Room({ slot, veil, crop, label, picture, children }: {
  slot: PhotoKey
  veil: keyof typeof VEILS
  crop: string
  label: string
  /** Replaces the plain picture, for a room whose picture does something. */
  picture?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-label={label} className="room section-y min-h-[36rem] lg:min-h-[38rem]">
      {picture ?? <Photo slot={slot} className="room-picture" imgClassName={crop} />}
      <div aria-hidden="true" className={`room-veil pointer-events-none ${PHOTOS[slot].scene ? VEILS[veil] : 'bg-forest-900/75'}`} />
      {/* Taps beside the words must reach the picture */}
      <div className="container-page pointer-events-none [&_:is(a,button)]:pointer-events-auto">{children}</div>
    </section>
  )
}

/** Where each bowl stands in bowls.webp, in per cent, and its pitch against the largest. */
const BOWLS = [
  { name: 'Ring the large bowl', pitch: 1, box: { left: 21.4, top: 50, width: 28.8, height: 25 } },
  { name: 'Ring the middle bowl', pitch: 1.5, box: { left: 50.8, top: 52, width: 17.2, height: 16.5 } },
  { name: 'Ring the smallest bowl', pitch: 2.25, box: { left: 72.6, top: 59, width: 10.4, height: 10 }, side: true },
  { name: 'Ring the small bowl on the left', pitch: 1.78, box: { left: 0, top: 65, width: 14.6, height: 18 }, side: true },
]

/** Home: tap a bowl to hear it. The words name the service; the sound sells it. */
export function SoundRoom() {
  const { title, text, cta } = ROOMS.sound
  const [rung, setRung] = useState<{ bowl: number; id: number }>({ bowl: -1, id: 0 })
  const strike = (bowl: number) => {
    ring(BOWLS[bowl].pitch)
    setRung((r) => ({ bowl, id: r.id + 1 }))
  }

  return (
    <Room
      slot="roomBowls"
      veil="sound"
      crop="object-[34%_100%]"
      label={title}
      picture={
        PHOTOS.roomBowls.scene && (
          <div className="bowl-frame">
            <div className="bowl-stage">
              <Photo slot="roomBowls" className="h-full w-full" />
              {BOWLS.map((b, i) => (
                <button
                  key={b.name}
                  type="button"
                  aria-label={b.name}
                  onClick={() => strike(i)}
                  className={`absolute z-20 cursor-pointer rounded-b-full ${b.side ? 'bowl-side' : ''}`}
                  style={Object.fromEntries(Object.entries(b.box).map(([k, v]) => [k, `${v}%`]))}
                >
                  {rung.bowl === i && (
                    <span key={rung.id} aria-hidden="true">
                      <span className="bowl-glow" />
                      <span className="bowl-ring" />
                      <span className="bowl-ring [animation-delay:0.5s]" />
                      <span className="bowl-ring [animation-delay:1s]" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )
      }
    >
      <Reveal>
        <h2 className="max-w-[10ch] text-[min(11.2vw,3.5rem)] leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h2>
        <p className="mt-3 max-w-[26ch] text-lg font-semibold leading-snug text-gold-pale sm:text-2xl">{text}</p>
        <button type="button" onClick={() => strike(0)} className="glass-dark btn mt-5 text-cream-50">
          {cta}
        </button>
      </Reveal>
    </Room>
  )
}
