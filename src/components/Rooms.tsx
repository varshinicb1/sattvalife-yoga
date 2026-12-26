import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import Photo, { UPRIGHT } from '@/components/Photo'
import { Reveal } from '@/components/motion-primitives'
import { ROOMS } from '@/data/content'
import { PHOTOS, type PhotoKey } from '@/data/photos'
import { useMotionOk } from '@/hooks/useMotionOk'
import { ring } from '@/lib/bowl'

/**
 * Rooms: a picture from edge to edge with words on its wall. The words
 * stand on smoked glass, so the veil only settles the top of the picture. A photograph the studio puts in
 * instead has no plain wall, so it gets an even, darker veil.
 */
const VEILS = {
  breath: 'bg-[linear-gradient(180deg,rgb(28_29_14/0.45),transparent_60%)]',
  sound: 'bg-[linear-gradient(180deg,rgb(28_30_14/0.45),transparent_60%)]',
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
    <section aria-label={label} className="room section-y min-h-[30rem] sm:min-h-[32rem] lg:min-h-[36rem]">
      {picture ?? <Photo slot={slot} className="room-picture" imgClassName={crop} />}
      <div aria-hidden="true" className={`room-veil pointer-events-none ${PHOTOS[slot].scene ? VEILS[veil] : 'bg-forest-900/75'}`} />
      {/* Taps beside the words must reach the picture */}
      <div className="container-page pointer-events-none [&_:is(a,button)]:pointer-events-auto">{children}</div>
    </section>
  )
}

const IN_MS = 4000
const OUT_MS = 6000

/** Home: candles that brighten for a breath in and dim for a breath out. */
export function BreathRoom() {
  const box = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [inhale, setInhale] = useState(false)
  const moves = useMotionOk() && Boolean(PHOTOS.roomCandles.relit)
  const breathing = moves && visible && !paused
  const { title, text } = ROOMS.breath

  useEffect(() => {
    if (!box.current) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!breathing) return
    const timer = window.setTimeout(() => setInhale((i) => !i), inhale ? IN_MS : OUT_MS)
    return () => window.clearTimeout(timer)
  }, [breathing, inhale])

  // Starts on a breath in, and rests with the candles low.
  const [was, setWas] = useState(breathing)
  if (was !== breathing) {
    setWas(breathing)
    setInhale(breathing)
  }

  const crop = 'object-[30%_50%]'
  return (
    <Room slot="roomCandles" veil="breath" crop={crop} label={title}
      picture={
        <>
          <Photo slot="roomCandles" className="room-picture" imgClassName={crop} />
          {moves && (
            <div
              aria-hidden="true"
              className="room-picture transition-opacity ease-in-out"
              style={{ opacity: inhale ? 1 : 0, transitionDuration: `${paused ? 600 : inhale ? IN_MS : OUT_MS}ms` }}
            >
              <Relit slot="roomCandles" className={crop} />
            </div>
          )}
        </>
      }
    >
      <div ref={box} className="glass-dark card-pad w-fit max-w-lg rounded">
        <Reveal>
          <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">{title}</h2>
          <p className="lead mt-3 max-w-[40ch]">{text}</p>
        </Reveal>
        {moves && (
          <div className="mt-3 flex min-h-12 items-center gap-4">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play the candles' : 'Pause the candles'}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/[0.14] text-cream-50 transition-colors hover:border-amber-300 hover:bg-metal hover:text-ink-950"
            >
              {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
            </button>
            {!paused && (
              <span aria-hidden="true" className="font-display text-2xl text-gold-pale sm:text-3xl">
                {inhale ? 'Breathe in' : 'Breathe out'}
              </span>
            )}
          </div>
        )}
      </div>
    </Room>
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
      <Reveal className="glass-dark card-pad max-w-lg rounded">
        <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">{title}</h2>
        <p className="lead mt-3 max-w-[42ch]">{text}</p>
        <button type="button" onClick={() => strike(0)} className="btn-ghost-light btn-lg mt-5">
          {cta}
        </button>
      </Reveal>
    </Room>
  )
}
