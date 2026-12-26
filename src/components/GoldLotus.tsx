import { useEffect, useRef, useState } from 'react'
import { useMotionOk } from '@/hooks/useMotionOk'
import { turnLotus } from '@/lib/lotus3d'

/**
 * The gold lotus, turning slowly in the light. The still picture is there first, and
 * stays for anyone who prefers less motion, saves data or has no WebGL.
 */
export default function GoldLotus({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionOk = useMotionOk()
  const [turning, setTurning] = useState(false)

  useEffect(() => {
    if (!motionOk) return
    let stop: (() => void) | null = null
    let gone = false
    const relief = new Image()
    relief.onload = () => {
      if (!gone && canvas.current) stop = turnLotus(canvas.current, relief, () => setTurning(true))
    }
    relief.src = '/images/opt/lotus-relief.webp'
    return () => {
      gone = true
      stop?.()
      setTurning(false)
    }
  }, [motionOk])

  return (
    <div aria-hidden="true" className={`relative aspect-[9/5] ${className}`}>
      <img
        src="/images/opt/lotus-gold-900.webp"
        alt=""
        width={864}
        height={464}
        loading="lazy"
        className={`absolute inset-0 m-auto w-[86%] ${turning ? 'opacity-0' : ''}`}
      />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full drop-shadow-[0_14px_14px_rgb(70_46_8/0.28)]" />
    </div>
  )
}
