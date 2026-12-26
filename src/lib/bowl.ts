/*
 * A singing bowl made from a handful of sine waves, so no recording has to be
 * downloaded. The two lowest pairs sit a fraction of a hertz apart, which gives
 * the slow beating of a real bowl. Nothing sounds until ring() is called in a tap.
 */

/** Pitch in hertz for the largest bowl, loudness, and seconds to fade. */
const PARTIALS = [
  [174, 0.9, 7],
  [174.9, 0.7, 7],
  [472, 0.34, 4.6],
  [474.4, 0.26, 4.4],
  [903, 0.13, 2.6],
  [1440, 0.06, 1.3],
] as const

let audio: AudioContext | null = null

/** `pitch` is relative to the largest bowl. Smaller bowls are higher and fade sooner. */
export function ring(pitch = 1) {
  try {
    audio ??= new AudioContext()
    void audio.resume()
    const now = audio.currentTime + 0.01
    const out = audio.createGain()
    out.gain.value = 0.2
    out.connect(audio.destination)
    for (const [hertz, loudness, seconds] of PARTIALS) {
      const tone = audio.createOscillator()
      const level = audio.createGain()
      const fade = seconds / Math.sqrt(pitch)
      tone.frequency.value = hertz * pitch
      level.gain.setValueAtTime(0, now)
      level.gain.linearRampToValueAtTime(loudness, now + 0.012)
      level.gain.exponentialRampToValueAtTime(0.0001, now + fade)
      tone.connect(level).connect(out)
      tone.start(now)
      tone.stop(now + fade)
    }
  } catch {
    /* no sound on this device: the rings are still drawn */
  }
}
