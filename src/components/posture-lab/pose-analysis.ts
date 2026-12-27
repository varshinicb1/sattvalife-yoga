import type { Keypoint } from '@tensorflow-models/pose-detection'

export type JointQuality = 'good' | 'warning' | 'error'

export interface AsanaDefinition {
  id: string;
  name: string;
  sanskritName: string;
  category: 'standing' | 'balancing' | 'seated' | 'floor' | 'inversion';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  targetMuscles: string[];
  keyAlignmentRules: string[];
  /** The camera sees this pose from the side; the others face it. */
  sideOn?: true;
}

export interface PostureAnalysisResult {
  detectedPose: string;
  sanskritName: string;
  /** 0 to 1. HOLD_SCORE and above counts towards the hold timer. */
  score: number;
  /** What to put right first, most important first. Never empty. */
  cues: string[];
  /** Colours for the drawn skeleton: shoulders, hips, knees. */
  jointStatus: Record<string, JointQuality>;
  jointAngles: Record<string, number>;
  inFrame: boolean;
}

/** From this score up, the pose counts as held. */
export const HOLD_SCORE = 0.8

export const ASANA_LIBRARY: AsanaDefinition[] = [
  {
    id: 'tadasana',
    name: 'Mountain Pose',
    sanskritName: 'Tādāsana',
    category: 'standing',
    difficulty: 'Beginner',
    description: 'The starting point for every standing pose. Stand tall, feel steady and breathe evenly.',
    targetMuscles: ['Thighs', 'Ankles', 'Abdomen', 'Spine'],
    keyAlignmentRules: [
      'Feet parallel under hips',
      'Shoulders relaxed and aligned over hips',
      'Spine tall, without arching your lower back',
      'Arms relaxed by your sides, or palms together at your chest'
    ]
  },
  {
    id: 'vrikshasana',
    name: 'Tree Pose',
    sanskritName: 'Vṛkṣāsana',
    category: 'balancing',
    difficulty: 'Beginner',
    description: 'Builds balance and focus, and opens the hips.',
    targetMuscles: ['Core', 'Ankles', 'Calves', 'Groin'],
    keyAlignmentRules: [
      'Standing leg firm and straight',
      'Lifted foot on your inner thigh or calf, never on the knee',
      'Hips level and facing forward',
      'Hands together at your chest, or reaching up'
    ]
  },
  {
    id: 'virabhadrasana1',
    sideOn: true,
    name: 'Warrior I',
    sanskritName: 'Vīrabhadrāsana I',
    category: 'standing',
    difficulty: 'Beginner',
    description: 'Builds focus and stamina, and opens the chest and hips.',
    targetMuscles: ['Front thighs', 'Glutes', 'Shoulders', 'Core'],
    keyAlignmentRules: [
      'Front knee bent to a right angle, above your ankle',
      'Back leg straight, heel on the floor',
      'Upper body upright, facing forward',
      'Arms straight up, beside your ears'
    ]
  },
  {
    id: 'virabhadrasana2',
    name: 'Warrior II',
    sanskritName: 'Vīrabhadrāsana II',
    category: 'standing',
    difficulty: 'Beginner',
    description: 'Builds stamina, opens the hips and strengthens the legs and shoulders.',
    targetMuscles: ['Thighs', 'Groin', 'Shoulders', 'Chest'],
    keyAlignmentRules: [
      'Front knee bent to a right angle, above your ankle',
      'Back leg straight and active',
      'Arms out straight, level with your shoulders',
      'Upper body in the middle, looking along your front hand'
    ]
  },
  {
    id: 'trikonasana',
    name: 'Triangle Pose',
    sanskritName: 'Utthita Trikoṇāsana',
    category: 'standing',
    difficulty: 'Beginner',
    description: 'Lengthens the spine, opens the chest and stretches the hamstrings.',
    targetMuscles: ['Hamstrings', 'Groin', 'Sides of the waist', 'Chest'],
    keyAlignmentRules: [
      'Both legs straight and strong',
      'Upper body reaching sideways over your front leg, not dropping forward',
      'Top arm reaching straight up to ceiling',
      'Chest open and turned upward'
    ]
  },
  {
    id: 'utkatasana',
    sideOn: true,
    name: 'Chair Pose',
    sanskritName: 'Utkaṭāsana',
    category: 'standing',
    difficulty: 'Beginner',
    description: 'Warms you up and strengthens the thighs, ankles and back.',
    targetMuscles: ['Front thighs', 'Glutes', 'Calves', 'Back'],
    keyAlignmentRules: [
      'Knees bent and kept behind your toes',
      'Hips sinking down and back',
      'Lean forward slightly, keeping your back long',
      'Arms raised, shoulder-width apart'
    ]
  },
  {
    id: 'goddess',
    name: 'Goddess Pose',
    sanskritName: 'Utkaṭa Koṇāsana',
    category: 'standing',
    difficulty: 'Intermediate',
    description: 'A wide, strong squat that opens the hips and strengthens the legs.',
    targetMuscles: ['Inner thighs', 'Front thighs', 'Glutes', 'Calves', 'Shoulders'],
    keyAlignmentRules: [
      'Feet wide apart, toes turned out',
      'Knees bent and pointing the same way as your toes',
      'Back upright, tummy muscles working',
      'Arms up like goalposts, elbows at a right angle'
    ]
  },
  {
    id: 'plank',
    sideOn: true,
    name: 'Plank Pose',
    sanskritName: 'Phalakasāna',
    category: 'floor',
    difficulty: 'Beginner',
    description: 'A steady hold that strengthens your core, arms and shoulders.',
    targetMuscles: ['Deep core', 'Shoulders', 'Chest', 'Front thighs'],
    keyAlignmentRules: [
      'Shoulders directly above your wrists',
      'One straight line from your head to your heels',
      'Tummy muscles working, hips not sagging or lifting',
      'Arms straight, elbows not locked'
    ]
  },
  {
    id: 'adhomukha',
    sideOn: true,
    name: 'Downward-Facing Dog',
    sanskritName: 'Adho Mukha Śvānāsana',
    category: 'standing',
    difficulty: 'Beginner',
    description: 'A full-body stretch for the back, hamstrings and calves.',
    targetMuscles: ['Hamstrings', 'Calves', 'Shoulders', 'Upper back'],
    keyAlignmentRules: [
      'Body in an upside-down "V" shape',
      'Arms and back in one straight line',
      'Hips pressing high and back',
      'Heels reaching gently toward the floor'
    ]
  },
  {
    id: 'bhujangasana',
    sideOn: true,
    name: 'Cobra Pose',
    sanskritName: 'Bhujaṅgāsana',
    category: 'floor',
    difficulty: 'Beginner',
    description: 'A gentle backbend that opens the chest and strengthens the back.',
    targetMuscles: ['Back', 'Chest', 'Shoulders', 'Glutes'],
    keyAlignmentRules: [
      'Hips and tops of your feet on the floor',
      'Chest lifted with shoulders rolling down and back',
      'Elbows slightly bent, close to your ribs',
      'Neck long, not tipped back'
    ]
  },
  {
    id: 'sukhasana',
    name: 'Easy Seated Pose',
    sanskritName: 'Sukhāsana',
    category: 'seated',
    difficulty: 'Beginner',
    description: 'A calm seat for breathing exercises and meditation.',
    targetMuscles: ['Spine', 'Hips', 'Core'],
    keyAlignmentRules: [
      'Legs crossed comfortably',
      'Spine upright with relaxed shoulders',
      'Top of your head reaching up',
      'Hands resting gently on your knees'
    ]
  }
];

const MIN_CONFIDENCE = 0.35
const STEP_BACK = 'Step back until the camera can see you from head to feet.'
const HOLDING = 'Looking good. Hold the pose and breathe smoothly.'

interface Point { x: number; y: number }

/** Angle at b, in degrees, 0 to 180. */
export function calculateAngle(a: Point, b: Point, c: Point): number {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)
  const angle = Math.abs((radians * 180) / Math.PI)
  return Math.round(angle > 180 ? 360 - angle : angle)
}

/** 1 inside [min, max], fading to 0 over `fade` on either side. Nothing seen scores nothing. */
function within(value: number | undefined, min: number, max: number, fade: number): number {
  if (value === undefined) return 0
  const outside = Math.max(min - value, value - max, 0)
  return Math.max(0, 1 - outside / fade)
}
const atLeast = (value: number | undefined, min: number, fade: number) => within(value, min, Infinity, fade)
const atMost = (value: number | undefined, max: number, fade: number) => within(value, -Infinity, max, fade)
const seen = (...values: (number | undefined)[]) => values.filter((v): v is number => v !== undefined)
const lowest = (values: number[]) => (values.length ? Math.min(...values) : undefined)
const highest = (values: number[]) => (values.length ? Math.max(...values) : undefined)
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : undefined)
const middle = (...points: (Point | undefined)[]): Point | undefined => {
  const p = points.filter((q): q is Point => q !== undefined)
  return p.length ? { x: mean(p.map((q) => q.x))!, y: mean(p.map((q) => q.y))! } : undefined
}

/**
 * Where the body is, measured in its own torso lengths. Pixel distances would
 * change with the camera and with how far back someone stands.
 * `up(a, b)` is how far a is above b; `apart(a, b)` is the sideways distance.
 */
function measure(keypoints: Keypoint[]) {
  const by = new Map(keypoints.filter((k) => (k.score ?? 0) >= MIN_CONFIDENCE).map((k) => [k.name, k as Point]))
  const pair = (part: string) => ({ l: by.get(`left_${part}`), r: by.get(`right_${part}`) })
  const shoulder = pair('shoulder'), elbow = pair('elbow'), wrist = pair('wrist')
  const hip = pair('hip'), knee = pair('knee'), ankle = pair('ankle')
  const midShoulder = middle(shoulder.l, shoulder.r)
  const midHip = middle(hip.l, hip.r)
  if (!midShoulder || !midHip || !(knee.l || knee.r) || !(ankle.l || ankle.r)) return null
  const torso = Math.hypot(midShoulder.x - midHip.x, midShoulder.y - midHip.y)
  if (torso < 10) return null

  const angle = (a?: Point, b?: Point, c?: Point) => (a && b && c ? calculateAngle(a, b, c) : undefined)
  const up = (a?: Point, b?: Point) => (a && b ? (b.y - a.y) / torso : undefined)
  const apart = (a?: Point, b?: Point) => (a && b ? Math.abs(a.x - b.x) / torso : undefined)
  const between = (a?: Point, b?: Point) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) / torso : undefined)
  /** How far a left-right pair is from level, in degrees. Only meaningful facing the camera. */
  const tilt = (l?: Point, r?: Point) => (l && r ? (Math.atan2(Math.abs(l.y - r.y), Math.abs(l.x - r.x)) * 180) / Math.PI : undefined)

  return {
    shoulder, elbow, wrist, hip, knee, ankle, midShoulder, midHip, up, apart, between,
    midAnkle: middle(ankle.l, ankle.r)!,
    kneeAngle: { l: angle(hip.l, knee.l, ankle.l), r: angle(hip.r, knee.r, ankle.r) },
    elbowAngle: { l: angle(shoulder.l, elbow.l, wrist.l), r: angle(shoulder.r, elbow.r, wrist.r) },
    /** Shoulder, hip, ankle: 180 when the whole body is one line. */
    bodyAngle: { l: angle(shoulder.l, hip.l, ankle.l), r: angle(shoulder.r, hip.r, ankle.r) },
    /** Wrist, shoulder, hip: 180 when the arms carry on the line of the back. */
    armAngle: { l: angle(wrist.l, shoulder.l, hip.l), r: angle(wrist.r, shoulder.r, hip.r) },
    /** Degrees the upper body leans away from upright. 90 is lying flat. */
    lean: (Math.atan2(Math.abs(midShoulder.x - midHip.x), midHip.y - midShoulder.y) * 180) / Math.PI,
    shoulderTilt: tilt(shoulder.l, shoulder.r),
    hipTilt: tilt(hip.l, hip.r),
    feetApart: apart(ankle.l, ankle.r),
  }
}
type Body = NonNullable<ReturnType<typeof measure>>

interface Check {
  /** 0 to 1. */
  score: number
  weight: number
  /** Said when this is what needs putting right. */
  cue: string
  /** Without this the pose is not that pose at all, whatever else is right. */
  key?: true
  joint?: 'shoulders' | 'hips' | 'knees'
}

const bent = (b: Body): { front?: number; back?: number } => {
  const [front, back] = seen(b.kneeAngle.l, b.kneeAngle.r).sort((x, y) => x - y)
  return { front, back }
}
const levelShoulders = (b: Body, weight: number): Check => ({ score: atMost(b.shoulderTilt, 7, 8), weight, cue: 'Level your shoulders and let them relax.', joint: 'shoulders' })
/** An arm the camera cannot make out is not an arm held wrongly: say so instead of correcting it. */
const armsCue = (b: Body, cue: string) =>
  b.elbow.l && b.elbow.r && b.wrist.l && b.wrist.r ? cue : 'Move to where the camera can see both of your arms.'
/** Both wrists compared with their own shoulders; the lower arm decides. */
const armsUp = (b: Body) => lowest(seen(b.up(b.wrist.l, b.shoulder.l), b.up(b.wrist.r, b.shoulder.r)))

/** What each pose is made of. Weights add up to 100. */
const CHECKS: Record<string, (b: Body) => Check[]> = {
  tadasana: (b) => [
    { key: true, weight: 30, score: Math.min(atLeast(b.up(b.midHip, b.midAnkle), 1.2, 0.3), atLeast(lowest(seen(b.kneeAngle.l, b.kneeAngle.r)), 165, 15)), cue: 'Stand up tall, with both legs straight.', joint: 'knees' },
    { key: true, weight: 20, score: atMost(b.lean, 7, 8), cue: 'Bring your shoulders back over your hips.', joint: 'hips' },
    { weight: 20, score: atMost(b.feetApart, 0.75, 0.4), cue: 'Bring your feet under your hips.' },
    { weight: 15, score: atMost(highest(seen(b.up(b.wrist.l, b.shoulder.l), b.up(b.wrist.r, b.shoulder.r))), -0.15, 0.3), cue: 'Relax your arms by your sides, or bring your palms together at your chest.' },
    levelShoulders(b, 15),
  ],

  vrikshasana: (b) => {
    const { l, r } = b.ankle
    // The lifted foot is the one higher up; the other leg is standing.
    const lifted = l && r ? (l.y < r.y ? 'l' : 'r') : undefined
    const standing = lifted === 'l' ? 'r' : 'l'
    const lift = lifted && b.up(b.ankle[lifted], b.ankle[standing])
    const toKnee = lifted && b.up(b.ankle[lifted], b.knee[standing])
    return [
      { key: true, weight: 40, score: atLeast(lift, 0.3, 0.2), cue: 'Lift one foot and rest it on your inner calf or thigh.' },
      { weight: 15, score: lift !== undefined && lift > 0.2 ? atLeast(Math.abs(toKnee ?? 0), 0.12, 0.08) : 0, cue: 'Move your foot above or below the knee, never on it.', joint: 'knees' },
      { key: true, weight: 20, score: lifted ? atLeast(b.kneeAngle[standing], 165, 15) : 0, cue: 'Straighten your standing leg.', joint: 'knees' },
      { weight: 10, score: atMost(b.lean, 8, 10), cue: 'Stand tall over your standing leg.', joint: 'hips' },
      levelShoulders(b, 15),
    ]
  },

  virabhadrasana1: (b) => [
    { key: true, weight: 30, score: within(bent(b).front, 80, 125, 20), cue: 'Bend your front knee until it is above your ankle.', joint: 'knees' },
    { key: true, weight: 20, score: Math.min(atLeast(bent(b).back, 155, 15), atLeast(b.feetApart, 1.1, 0.4)), cue: 'Step one foot well back and straighten that leg.', joint: 'knees' },
    { key: true, weight: 30, score: atLeast(armsUp(b), 0.7, 0.5), cue: 'Reach both arms straight up, beside your ears.' },
    { weight: 20, score: atMost(b.lean, 14, 12), cue: 'Lift your upper body so it is upright.', joint: 'hips' },
  ],

  virabhadrasana2: (b) => {
    const offLevel = highest(seen(b.up(b.wrist.l, b.shoulder.l), b.up(b.wrist.r, b.shoulder.r)).map(Math.abs))
    const bothArms = b.wrist.l && b.wrist.r ? 1 : 0
    return [
      { key: true, weight: 30, score: within(bent(b).front, 80, 120, 20), cue: 'Bend your front knee closer to a right angle, above your ankle.', joint: 'knees' },
      { key: true, weight: 20, score: Math.min(atLeast(bent(b).back, 158, 15), atLeast(b.feetApart, 1.3, 0.4)), cue: 'Step your feet wide and keep your back leg straight.', joint: 'knees' },
      { key: true, weight: 30, score: bothArms * Math.min(atMost(offLevel, 0.22, 0.25), atLeast(lowest(seen(b.elbowAngle.l, b.elbowAngle.r)), 150, 20)), cue: armsCue(b, 'Hold both arms out straight, level with your shoulders.'), joint: 'shoulders' },
      { weight: 20, score: atMost(b.lean, 10, 12), cue: 'Keep your upper body in the middle, not leaning over your front leg.', joint: 'hips' },
    ]
  },

  trikonasana: (b) => {
    // The lower arm hangs in front of the front leg, and the model then takes the
    // elbow or wrist for the knee, or loses the ankle behind the hand. A knee found
    // on the arm says nothing about the leg; a hidden foot is where the hand is.
    const onArm = (knee?: Point) => [b.elbow.l, b.elbow.r, b.wrist.l, b.wrist.r].some((p) => (b.between(knee, p) ?? 1) < 0.45)
    const knees = seen(onArm(b.knee.l) ? undefined : b.kneeAngle.l, onArm(b.knee.r) ? undefined : b.kneeAngle.r)
    const lowerHand = b.wrist.l && b.wrist.r ? (b.wrist.l.y > b.wrist.r.y ? b.wrist.l : b.wrist.r) : undefined
    return [
      { key: true, weight: 35, score: within(b.lean, 45, 110, 20), cue: 'Reach sideways over your front leg.', joint: 'hips' },
      { key: true, weight: 20, score: atLeast(b.feetApart ?? b.apart(b.ankle.l ?? b.ankle.r, lowerHand), 1.1, 0.4), cue: 'Step your feet wide apart.' },
      { weight: 20, score: knees.length ? atLeast(lowest(knees), 160, 15) : 1, cue: 'Straighten both legs, without locking your knees.', joint: 'knees' },
      { weight: 25, score: atLeast(b.wrist.l && b.wrist.r ? Math.abs(b.up(b.wrist.l, b.wrist.r)!) : undefined, 1.2, 0.5), cue: armsCue(b, 'Reach one arm down and the other straight up to the ceiling.'), joint: 'shoulders' },
    ]
  },

  utkatasana: (b) => [
    { key: true, weight: 45, score: Math.min(...[lowest, highest].map((of) => within(of(seen(b.kneeAngle.l, b.kneeAngle.r)), 80, 140, 18))), cue: 'Bend your knees and sink your hips back, as if into a chair.', joint: 'knees' },
    { key: true, weight: 25, score: atLeast(armsUp(b), 0.45, 0.4), cue: 'Raise your arms, shoulder-width apart.' },
    { weight: 15, score: within(b.lean, 5, 50, 15), cue: 'Lift your chest and keep your back long.', joint: 'hips' },
    { key: true, weight: 15, score: atMost(b.feetApart, 0.7, 0.4), cue: 'Bring your feet closer together.' },
  ],

  goddess: (b) => {
    const elbows = seen(b.elbowAngle.l, b.elbowAngle.r)
    const handsAboveElbows = lowest(seen(b.up(b.wrist.l, b.elbow.l), b.up(b.wrist.r, b.elbow.r)))
    return [
      { key: true, weight: 35, score: within(highest(seen(b.kneeAngle.l, b.kneeAngle.r)), 75, 135, 18), cue: 'Sink your hips lower, with your knees pointing the same way as your toes.', joint: 'knees' },
      { key: true, weight: 20, score: atLeast(b.feetApart, 1.2, 0.4), cue: 'Step your feet wide apart and turn your toes out.' },
      { weight: 30, score: elbows.length < 2 ? 0 : Math.min(within(lowest(elbows), 70, 115, 25), within(highest(elbows), 65, 115, 25), atLeast(handsAboveElbows, 0.2, 0.3)), cue: armsCue(b, 'Hold your arms up like goalposts, elbows at a right angle.'), joint: 'shoulders' },
      { weight: 15, score: atMost(b.lean, 10, 12), cue: 'Lift your chest so your back is upright.', joint: 'hips' },
    ]
  },

  plank: (b) => {
    const flat = b.apart(b.midShoulder, b.midAnkle)
    // How far the hips are above (+) or below (-) the line from shoulders to ankles
    const t = (b.midHip.x - b.midShoulder.x) / (b.midAnkle.x - b.midShoulder.x || 1)
    const lineY = b.midShoulder.y + t * (b.midAnkle.y - b.midShoulder.y)
    const hipsHigh = b.midHip.y < lineY
    return [
      { key: true, weight: 35, score: Math.min(atLeast(flat, 1.8, 0.5), within(b.up(b.midShoulder, b.midAnkle), -0.2, 1.2, 0.3), atLeast(lowest(seen(b.kneeAngle.l, b.kneeAngle.r)), 145, 20)), cue: 'Come onto your hands and toes with both legs straight, side-on to the camera.' },
      { key: true, weight: 40, score: atLeast(mean(seen(b.bodyAngle.l, b.bodyAngle.r)), 158, 18), cue: hipsHigh ? 'Lower your hips until your body is one straight line.' : 'Lift your hips until your body is one straight line.', joint: 'hips' },
      { key: true, weight: 25, score: Math.min(atLeast(highest(seen(b.elbowAngle.l, b.elbowAngle.r)), 150, 20), atMost(lowest(seen(b.apart(b.wrist.l, b.shoulder.l), b.apart(b.wrist.r, b.shoulder.r))), 0.4, 0.3)), cue: 'Straighten your arms, with your shoulders above your wrists.', joint: 'shoulders' },
    ]
  },

  adhomukha: (b) => [
    { key: true, weight: 40, score: Math.min(atLeast(b.up(b.midHip, b.midShoulder), 0.45, 0.3), atLeast(b.up(b.midHip, b.midAnkle), 0.8, 0.4)), cue: 'Press your hips up and back to make an upside-down V.', joint: 'hips' },
    { key: true, weight: 20, score: within(mean(seen(b.bodyAngle.l, b.bodyAngle.r)), 50, 115, 15), cue: 'Walk your hands and feet a little closer together.', joint: 'hips' },
    { weight: 25, score: atLeast(highest(seen(b.armAngle.l, b.armAngle.r)), 155, 25), cue: 'Press through your hands so your arms and back make one line.', joint: 'shoulders' },
    { weight: 15, score: atLeast(mean(seen(b.kneeAngle.l, b.kneeAngle.r)), 150, 25), cue: 'Straighten your legs as far as is comfortable.', joint: 'knees' },
  ],

  bhujangasana: (b) => [
    // The angle at the hips tells lying on the front from sitting with the legs out
    { key: true, weight: 35, score: Math.min(atMost(Math.abs(b.up(b.midHip, b.midAnkle) ?? 9), 0.35, 0.25), atLeast(b.apart(b.midHip, b.midAnkle), 1, 0.4), atLeast(mean(seen(b.bodyAngle.l, b.bodyAngle.r)), 112, 12), atLeast(lowest(seen(b.kneeAngle.l, b.kneeAngle.r)), 150, 10)), cue: 'Lie on your front, side-on to the camera, with your legs straight and your hips and feet on the floor.', joint: 'hips' },
    { key: true, weight: 40, score: atLeast(b.up(b.midShoulder, b.midHip), 0.35, 0.25), cue: 'Press gently through your hands and lift your chest.', joint: 'shoulders' },
    { weight: 25, score: within(mean(seen(b.elbowAngle.l, b.elbowAngle.r)), 80, 172, 20), cue: 'Keep a small bend in your elbows, close to your ribs.' },
  ],

  sukhasana: (b) => [
    { key: true, weight: 40, score: atMost(b.up(b.midHip, b.midAnkle), 0.65, 0.3), cue: 'Sit down on the floor with your legs crossed.', joint: 'hips' },
    { key: true, weight: 20, score: Math.min(1, ...seen(b.kneeAngle.l, b.kneeAngle.r).map((a) => atMost(a, 100, 25)), ...seen(b.up(b.knee.l, b.midHip), b.up(b.knee.r, b.midHip)).map((u) => within(u, -0.65, 0.35, 0.15))), cue: 'Cross your legs and let your knees drop out to the sides.', joint: 'knees' },
    { key: true, weight: 25, score: atMost(b.lean, 8, 10), cue: 'Sit tall, with your shoulders above your hips.', joint: 'hips' },
    levelShoulders(b, 15),
  ],
}

function evaluate(id: string, body: Body): { score: number; checks: Check[] } {
  const checks = CHECKS[id](body)
  const total = checks.reduce((sum, c) => sum + c.weight, 0)
  let score = checks.reduce((sum, c) => sum + c.score * c.weight, 0) / total
  // Standing in frame is not Warrior II: without its key parts a pose cannot count as held.
  if (checks.some((c) => c.key && c.score < 0.5)) score = Math.min(score, 0.6)
  return { score, checks }
}

/**
 * Compares one frame with the chosen pose, or with every pose when none is
 * chosen, and says what to put right first.
 */
export function analyzePosture(keypoints: Keypoint[], targetPoseId = 'auto'): PostureAnalysisResult {
  const body = measure(keypoints)
  if (!body) {
    return { detectedPose: 'Looking for you…', sanskritName: '', score: 0, cues: [STEP_BACK], jointStatus: {}, jointAngles: {}, inFrame: false }
  }

  const jointAngles: Record<string, number> = {}
  for (const [name, value] of [['leftKnee', body.kneeAngle.l], ['rightKnee', body.kneeAngle.r], ['leftElbow', body.elbowAngle.l], ['rightElbow', body.elbowAngle.r]] as const) {
    if (value !== undefined) jointAngles[name] = value
  }

  let id = targetPoseId
  if (!CHECKS[id]) {
    id = Object.keys(CHECKS).reduce((best, next) => (evaluate(next, body).score > evaluate(best, body).score ? next : best))
    if (evaluate(id, body).score < 0.7) {
      return { detectedPose: 'No pose yet', sanskritName: '', score: 0, cues: ['Move into any of the poses in the list and hold it.'], jointStatus: {}, jointAngles, inFrame: true }
    }
  }

  const { score, checks } = evaluate(id, body)
  const jointStatus: Record<string, JointQuality> = {}
  for (const c of checks) {
    if (!c.joint) continue
    const status: JointQuality = c.score >= 0.8 ? 'good' : c.score >= 0.4 ? 'warning' : 'error'
    const before = jointStatus[c.joint]
    if (!before || before === 'good' || status === 'error') jointStatus[c.joint] = status
  }
  const cues = checks
    .filter((c) => c.score < 0.8)
    .sort((a, b) => (1 - b.score) * b.weight - (1 - a.score) * a.weight)
    .map((c) => c.cue)
  if (cues.length === 0) cues.push(HOLDING)

  const asana = ASANA_LIBRARY.find((a) => a.id === id)!
  return { detectedPose: asana.name, sanskritName: asana.sanskritName, score, cues, jointStatus, jointAngles, inFrame: true }
}
