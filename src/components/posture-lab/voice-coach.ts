/** Leave the same tip this long before saying it again. */
const REPEAT_MS = 12_000
/** A tip has to stay on screen this long before it is spoken, so a wobble is not read out. */
const SETTLE_MS = 900

/**
 * Reads tips aloud with the browser's own voice.
 *
 * iPhones and iPads only allow speech that starts from a tap, so turnOn() must be
 * called from the button's click: it says a short line there and then, which
 * unlocks every later one and tells the visitor that the sound works.
 */
export class VoiceCoach {
  private on = false
  private waiting = ''
  private waitingSince = 0
  private lastCue = ''
  private lastCueAt = -Infinity
  /** Chrome drops the end event, and sometimes the speech, of an utterance nothing refers to. */
  private current: SpeechSynthesisUtterance | null = null
  private now: () => number

  constructor(now: () => number = () => performance.now()) {
    this.now = now
  }

  static get supported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
  }

  turnOn() {
    if (!VoiceCoach.supported) return
    this.on = true
    this.reset()
    this.say('Spoken tips are on.')
  }

  turnOff() {
    this.on = false
    this.stop()
  }

  /** Call when the pose changes, so its first tip is spoken straight away. */
  reset() {
    this.waiting = ''
    this.lastCue = ''
    this.lastCueAt = -Infinity
  }

  /** Go quiet at once: the camera was stopped or the page left. */
  stop() {
    this.reset()
    this.current = null
    if (VoiceCoach.supported) window.speechSynthesis.cancel()
  }

  /** Called with the tip on screen several times a second; decides whether to say it. */
  tip(cue: string) {
    if (!this.on) return
    const now = this.now()
    if (cue !== this.waiting) {
      this.waiting = cue
      this.waitingSince = now
    }
    if (now - this.waitingSince < SETTLE_MS) return
    if (cue === this.lastCue && now - this.lastCueAt < REPEAT_MS) return
    // Let the last sentence finish rather than cutting it off half way.
    if (this.current) return
    this.lastCue = cue
    this.lastCueAt = now
    this.say(cue)
  }

  /** For the moment a hold is completed: worth interrupting a tip for. */
  announce(text: string) {
    if (!this.on) return
    window.speechSynthesis.cancel()
    this.say(text)
  }

  private say(text: string) {
    const synth = window.speechSynthesis
    const utterance = new SpeechSynthesisUtterance(text)
    const voices = synth.getVoices()
    utterance.lang = 'en-GB'
    utterance.voice = voices.find((v) => v.lang.replace('_', '-') === 'en-GB') ?? voices.find((v) => v.lang.startsWith('en')) ?? null
    const done = () => {
      if (this.current === utterance) this.current = null
    }
    utterance.onend = done
    utterance.onerror = done
    // Some phones never report the end; do not let that silence every later tip.
    window.setTimeout(done, 3000 + text.length * 90)
    this.current = utterance
    synth.resume()
    synth.speak(utterance)
  }
}
