import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { analyzePosture, ASANA_LIBRARY, HOLD_SCORE } from '../src/components/posture-lab/pose-analysis'
import { isPostureLabOpen } from '../src/config'

/**
 * Posture corrections are checked with drawn stick figures, and the voice with a
 * stand-in for the browser's speech engine. The scoring is also checked with the
 * joints that the pose model found in photos of real people. None of this replaces
 * trying it with a person in front of a real camera.
 */

type Figure = Record<string, [number, number]>

/** Joints of someone facing the camera, in torso lengths, hips at 0,0 and y pointing up. */
const STAND: Figure = {
  left_shoulder: [0.35, 1], right_shoulder: [-0.35, 1],
  left_elbow: [0.4, 0.45], right_elbow: [-0.4, 0.45],
  left_wrist: [0.42, -0.05], right_wrist: [-0.42, -0.05],
  left_hip: [0.2, 0], right_hip: [-0.2, 0],
  left_knee: [0.2, -0.8], right_knee: [-0.2, -0.8],
  left_ankle: [0.2, -1.6], right_ankle: [-0.2, -1.6],
}
/** The same joints on both sides: someone seen from the side. */
const side = (f: Figure): Figure => Object.fromEntries(Object.entries(f).flatMap(([part, [x, y]]) => [[`left_${part}`, [x, y]], [`right_${part}`, [x + 0.04, y]]]))

const GOOD: Record<string, Figure> = {
  tadasana: STAND,
  vrikshasana: { ...STAND, left_knee: [0.8, -0.45], left_ankle: [-0.05, -0.55], left_wrist: [0.02, 0.6], right_wrist: [-0.02, 0.6], left_elbow: [0.5, 0.55], right_elbow: [-0.5, 0.55] },
  virabhadrasana1: { ...side({ shoulder: [0, 1], elbow: [0.05, 1.55], wrist: [0.05, 2.1], hip: [0, 0] }), left_knee: [0.75, -0.2], left_ankle: [0.85, -1], right_knee: [-0.6, -0.5], right_ankle: [-1.2, -1] },
  virabhadrasana2: { ...STAND, left_elbow: [0.9, 1], left_wrist: [1.45, 1], right_elbow: [-0.9, 1], right_wrist: [-1.45, 1], left_knee: [0.95, -0.2], left_ankle: [1, -1], right_knee: [-0.75, -0.5], right_ankle: [-1.3, -1] },
  trikonasana: { left_shoulder: [0.85, 0.2], right_shoulder: [0.8, 0.75], left_elbow: [0.9, -0.3], right_elbow: [0.85, 1.25], left_wrist: [0.9, -0.8], right_wrist: [0.85, 1.75], left_hip: [0.15, -0.05], right_hip: [-0.15, 0.05], left_knee: [0.5, -0.7], right_knee: [-0.5, -0.65], left_ankle: [0.85, -1.35], right_ankle: [-0.85, -1.35] },
  utkatasana: side({ shoulder: [0.4, 0.92], elbow: [0.75, 1.35], wrist: [1.05, 1.8], hip: [0, 0], knee: [0.7, -0.35], ankle: [0.4, -1.1] }),
  goddess: { ...STAND, left_elbow: [0.9, 1], left_wrist: [0.9, 1.5], right_elbow: [-0.9, 1], right_wrist: [-0.9, 1.5], left_knee: [0.95, -0.25], left_ankle: [0.95, -1], right_knee: [-0.95, -0.25], right_ankle: [-0.95, -1] },
  plank: side({ shoulder: [0, 0.95], elbow: [0, 0.45], wrist: [0, 0], hip: [0.95, 0.6], knee: [1.7, 0.33], ankle: [2.45, 0.05] }),
  adhomukha: side({ shoulder: [-0.75, -0.65], elbow: [-1.1, -1], wrist: [-1.45, -1.35], hip: [0, 0], knee: [0.4, -0.65], ankle: [0.8, -1.3] }),
  bhujangasana: side({ shoulder: [-0.75, 0.65], elbow: [-0.95, 0.25], wrist: [-0.75, -0.1], hip: [0, 0], knee: [0.8, -0.05], ankle: [1.6, -0.05] }),
  sukhasana: { ...STAND, left_knee: [0.75, -0.15], right_knee: [-0.75, -0.15], left_ankle: [-0.2, -0.3], right_ankle: [0.2, -0.3], left_wrist: [0.6, -0.05], right_wrist: [-0.6, -0.05] },
}

const keypoints = (f: Figure, { torso = 100, hide = [] as string[] } = {}) =>
  Object.entries(f).map(([name, [x, y]]) => ({ name, x: 400 + x * torso, y: 350 - y * torso, score: hide.includes(name) ? 0.1 : 0.9 }))

/**
 * Joints the pose model found in free stock photos of people, run through the
 * Posture Lab as its camera (2026-12-27). `shows` is the pose in the photo, or null
 * for something that is none of the poses. The numbers are photo ids on pexels.com.
 * No photo of Goddess Pose with the arms up was found, so it is missing here.
 */
const REAL = JSON.parse(readFileSync(new URL('./fixtures/real-poses.json', import.meta.url), 'utf8')) as {
  joints: string[]
  photos: { photo: string; shows: string | null; note?: string; joints: [number, number, number][] }[]
}

test('an arm the camera cannot see is not called wrong', () => {
  const [cue] = analyzePosture(keypoints(GOOD.virabhadrasana2, { hide: ['left_elbow', 'left_wrist'] }), 'virabhadrasana2').cues
  expect(cue).toBe('Move to where the camera can see both of your arms.')
})

test('real people doing a pose are recognised, and other positions do not pass for it', () => {
  for (const { photo, shows, note, joints } of REAL.photos) {
    const found = joints.map(([x, y, score], i) => ({ name: REAL.joints[i], x, y, score }))
    const held = ASANA_LIBRARY.map((a) => a.id).filter((id) => analyzePosture(found, id).score >= HOLD_SCORE)
    expect(held, `photo ${photo}, ${shows ?? note}`).toEqual(shows ? [shows] : [])
    if (shows) expect(analyzePosture(found).detectedPose, `photo ${photo}`).toBe(ASANA_LIBRARY.find((a) => a.id === shows)!.name)
  }
})

test('every pose in the list is recognised when it is done well, near or far from the camera', () => {
  expect(Object.keys(GOOD).sort()).toEqual(ASANA_LIBRARY.map((a) => a.id).sort())
  for (const [id, figure] of Object.entries(GOOD)) {
    for (const torso of [40, 100, 220]) {
      const result = analyzePosture(keypoints(figure, { torso }), id)
      expect(result.score, `${id}: ${result.cues.join(' | ')}`).toBeGreaterThanOrEqual(HOLD_SCORE)
    }
    const name = ASANA_LIBRARY.find((a) => a.id === id)!.name
    expect(analyzePosture(keypoints(figure), 'auto').detectedPose, id).toBe(name)
  }
})

test('one pose is never scored as another', () => {
  for (const [id, figure] of Object.entries(GOOD)) {
    for (const other of Object.keys(GOOD).filter((o) => o !== id)) {
      expect(analyzePosture(keypoints(figure), other).score, `${id} scored as ${other}`).toBeLessThan(HOLD_SCORE)
    }
  }
})

test('the first tip is the thing that is wrong', () => {
  const says = (id: string, change: Figure, cue: RegExp) => {
    const result = analyzePosture(keypoints({ ...GOOD[id], ...change }), id)
    expect(result.cues[0], id).toMatch(cue)
  }
  says('tadasana', { left_ankle: [0.8, -1.5], right_ankle: [-0.8, -1.5], left_knee: [0.5, -0.75], right_knee: [-0.5, -0.75] }, /feet under your hips/)
  says('vrikshasana', { left_knee: STAND.left_knee, left_ankle: STAND.left_ankle }, /Lift one foot/)
  says('virabhadrasana2', { left_wrist: [1.3, 0.4], right_wrist: [-1.3, 0.4], left_elbow: [0.85, 0.7], right_elbow: [-0.85, 0.7] }, /level with your shoulders/)
  says('virabhadrasana2', { left_knee: [0.6, -0.5] }, /Bend your front knee/)
  says('plank', side({ hip: [0.95, 0.15] }), /Lift your hips/)
  says('plank', side({ hip: [0.95, 1.05] }), /Lower your hips/)
  says('bhujangasana', side({ shoulder: [-1, 0.05] }), /lift your chest/)
})

test('it asks people to step back instead of guessing at joints it cannot see', () => {
  const result = analyzePosture(keypoints(STAND, { hide: ['left_ankle', 'right_ankle'] }), 'tadasana')
  expect(result.inFrame).toBe(false)
  expect(result.cues[0]).toMatch(/Step back/)
  expect(analyzePosture([], 'tadasana').inFrame).toBe(false)
})

test('Posture Lab opens on previews only, never on the public addresses', () => {
  for (const host of ['sattvalife.yoga', 'www.sattvalife.yoga', 'sattvalife-yoga.pages.dev', 'sattvalife-yoga.web.app', 'sattvalife-yoga.firebaseapp.com', 'localhost.evil.com']) {
    expect(isPostureLabOpen(host), host).toBe(false)
  }
  for (const host of ['localhost', 'my-branch.sattvalife-yoga.pages.dev', 'sattvalife-yoga--pr25-abc.web.app']) {
    expect(isPostureLabOpen(host), host).toBe(true)
  }
})

test('visitors to sattvalife.yoga see a notice, and nothing links to Posture Lab', async ({ page }) => {
  const asked: string[] = []
  // Serve this build as if it were the public site
  await page.route('https://sattvalife.yoga/**', async (route) => {
    const url = new URL(route.request().url())
    asked.push(url.pathname)
    await route.fulfill({ response: await route.fetch({ url: `http://localhost:4173${url.pathname}${url.search}` }) })
  })
  await page.route(/workers\.dev/, (route) => route.abort())
  await page.goto('https://sattvalife.yoga/posture-lab')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Not open to visitors just yet')
  await expect(page.getByRole('button', { name: /camera/i })).toHaveCount(0)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  expect(asked.filter((path) => /PostureLabPage|pose-worker|models/.test(path))).toEqual([])
  await page.waitForLoadState('networkidle')
  await page.goto('https://sattvalife.yoga/')
  await expect(page.locator('a[href*="posture-lab"]')).toHaveCount(0)
  await page.waitForLoadState('networkidle')
})

/** Stand-ins for the camera, the pose worker and the speech engine. window.lab drives them. */
async function openLab(page: Page) {
  await page.route(/workers\.dev/, (route) => route.abort())
  await page.addInitScript(() => {
    const lab = { figure: null as unknown, spoken: [] as string[], cancelled: 0 }
    Object.assign(window, { lab })
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = 640
      canvas.height = 480
      setInterval(() => canvas.getContext('2d')!.fillRect(0, 0, 640, 480), 50)
      return canvas.captureStream(20)
    }
    class FakeWorker {
      onmessage: ((e: { data: unknown }) => void) | null = null
      onerror = null
      terminate() {}
      postMessage(message: { type: string }) {
        const data = message.type === 'init' ? { type: 'ready', backend: 'test' } : { type: 'poses', keypoints: lab.figure, inferenceMs: 1 }
        setTimeout(() => this.onmessage?.({ data }), 5)
      }
    }
    Object.assign(window, { Worker: FakeWorker })
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [],
        resume() {},
        cancel: () => (lab.cancelled += 1),
        speak: (u: SpeechSynthesisUtterance) => {
          lab.spoken.push(u.text)
          setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 100)
        },
      },
    })
  })
  await page.goto('/posture-lab')
}
const spoken = (page: Page) => page.evaluate(() => (window as unknown as { lab: { spoken: string[] } }).lab.spoken)
const show = (page: Page, figure: Figure | null) =>
  page.evaluate((f) => Object.assign((window as unknown as { lab: object }).lab, { figure: f }), figure && keypoints(figure))

test('spoken tips start with the tap, follow the pose, praise the hold and stop with the camera', async ({ page }) => {
  test.setTimeout(60_000)
  await openLab(page)
  const voice = page.getByRole('button', { name: /Spoken tips/ })
  await expect(voice).toHaveAttribute('aria-pressed', 'false')
  // Checked in the same task as the click: phones refuse speech that starts later
  const atOnce = await voice.evaluate((el: HTMLElement) => {
    el.click()
    return [...(window as unknown as { lab: { spoken: string[] } }).lab.spoken]
  })
  expect(atOnce).toEqual(['Spoken tips are on.'])
  await expect(voice).toHaveAttribute('aria-pressed', 'true')

  await show(page, STAND)
  await page.getByRole('button', { name: /Start camera/i }).first().click()
  await expect.poll(() => spoken(page)).toContain('Lift one foot and rest it on your inner calf or thigh.')

  await show(page, GOOD.vrikshasana)
  await expect.poll(() => spoken(page)).toContain('Looking good. Hold the pose and breathe smoothly.')
  await expect.poll(() => spoken(page), { timeout: 25_000 }).toContain('Well done! You held Tree Pose for 15 seconds.')

  // Walking out of the picture is worth saying too
  await show(page, null)
  await expect.poll(() => spoken(page)).toContain('Step back until the camera can see you from head to feet.')

  await page.getByRole('button', { name: /Stop/i }).first().click()
  const count = (await spoken(page)).length
  await page.waitForTimeout(1500)
  expect((await spoken(page)).length).toBe(count)
})
