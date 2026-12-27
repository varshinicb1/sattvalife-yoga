import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router'
import type { Keypoint } from '@tensorflow-models/pose-detection'

import PageHero from '@/components/PageHero'
import { CameraView } from '@/components/posture-lab/camera-view'
import { ASANA_LIBRARY, analyzePosture, HOLD_SCORE, type PostureAnalysisResult } from '@/components/posture-lab/pose-analysis'
import { VoiceCoach } from '@/components/posture-lab/voice-coach'
import { drawSkeleton } from '@/components/posture-lab/skeleton-renderer'
import type { WorkerRequest, WorkerResponse } from '@/components/posture-lab/pose-worker-protocol'
import {
  Camera,
  CameraOff,
  Sparkles,
  CheckCircle2,
  Shield,
  Timer,
  Award,
  Volume2,
  VolumeX,
  ArrowRight,
  Activity,
  AlertCircle
} from 'lucide-react'

// Served from public/models (MoveNet SinglePose Lightning v4, Apache-2.0).
const MOVENET_MODEL_URL = '/models/movenet-singlepose-lightning-4/model.json'

// Frames are shrunk to this width before going to the worker. MoveNet only
// looks at a 192x192 crop, so full 720p frames are wasted copying.
const FRAME_WIDTH = 480
// At most ~12 inferences a second; the worker also gets a new frame only
// after it has answered the last one, so slow phones simply run slower.
const MIN_FRAME_INTERVAL_MS = 80
const MODEL_LOAD_TIMEOUT_MS = 60_000
/** Seconds a pose is held before it counts. */
const targetHold = 15

function loadPoseWorker(): Promise<{ worker: Worker; backend: string }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../components/posture-lab/pose-worker.ts', import.meta.url), {
      type: 'module'
    })
    const fail = (message: string) => {
      clearTimeout(timer)
      worker.terminate()
      reject(new Error(message))
    }
    const timer = setTimeout(() => fail('Timed out loading the pose model'), MODEL_LOAD_TIMEOUT_MS)
    worker.onerror = (e) => fail(e.message || 'Pose worker failed to start')
    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      if (e.data.type === 'ready') {
        clearTimeout(timer)
        worker.onerror = null
        worker.onmessage = null
        resolve({ worker, backend: e.data.backend })
      } else if (e.data.type === 'error') {
        fail(e.data.message)
      }
    }
    const init: WorkerRequest = { type: 'init', modelUrl: MOVENET_MODEL_URL }
    worker.postMessage(init)
  })
}

async function grabFrame(video: HTMLVideoElement): Promise<{ bitmap: ImageBitmap; scale: number }> {
  const scale = video.videoWidth > FRAME_WIDTH ? video.videoWidth / FRAME_WIDTH : 1
  if (scale > 1) {
    try {
      const bitmap = await createImageBitmap(video, {
        resizeWidth: FRAME_WIDTH,
        resizeHeight: Math.round(video.videoHeight / scale),
        resizeQuality: 'low'
      })
      return { bitmap, scale }
    } catch {
      // Older Safari ignores or rejects resize options; send full size.
    }
  }
  return { bitmap: await createImageBitmap(video), scale: 1 }
}

/** The working Posture Lab. PostureLabGate decides who gets to see it. */
export default function PostureLabPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const workerRef = useRef<Worker | null>(null)
  const frameScaleRef = useRef<number>(1)
  const animFrameRef = useRef<number | null>(null)
  const isProcessingRef = useRef<boolean>(false)
  const isRunningRef = useRef<boolean>(false)
  const lastDetectionTimeRef = useRef<number>(0)
  const lastStateUpdateTimeRef = useRef<number>(0)
  const analysisRef = useRef<PostureAnalysisResult | null>(null)

  const [cameraActive, setCameraActive] = useState(false)
  const [modelLoading, setModelLoading] = useState(false)
  const [modelStatus, setModelStatus] = useState<string>('')
  const [cameraError, setCameraError] = useState<string | null>(null)

  const [selectedAsanaId, setSelectedAsanaId] = useState<string>('vrikshasana')
  const [uiAnalysis, setUiAnalysis] = useState<PostureAnalysisResult | null>(null)

  const [holdTimer, setHoldTimer] = useState(0)
  const [posesCompleted, setPosesCompleted] = useState<string[]>([])
  const [voiceGuidance, setVoiceGuidance] = useState(false)

  const [coach] = useState(() => new VoiceCoach())
  const missedRef = useRef(0)
  const selectedAsanaIdRef = useRef(selectedAsanaId)

  // Switching pose resets the hold timer. Done in the event handler rather
  // than an effect so React doesn't render twice.
  const selectAsana = useCallback((id: string) => {
    selectedAsanaIdRef.current = id
    setSelectedAsanaId(id)
    setHoldTimer(0)
    coach.reset()
  }, [coach])

  // Must run inside the tap itself: iPhones block speech that starts any later.
  const toggleVoice = () => {
    if (voiceGuidance) coach.turnOff()
    else coach.turnOn()
    setVoiceGuidance(!voiceGuidance)
  }

  // One-second tick for the hold timer. Two seconds out of the pose starts it again.
  useEffect(() => {
    if (!cameraActive) return
    let held = 0
    const interval = setInterval(() => {
      const current = analysisRef.current
      if (!current || !current.inFrame || current.score < HOLD_SCORE) {
        missedRef.current += 1
        if (missedRef.current >= 2) {
          held = 0
          setHoldTimer(0)
        }
        return
      }
      missedRef.current = 0
      held += 1
      setHoldTimer(held)
      if (held === targetHold) {
        const poseName = current.detectedPose
        coach.announce(`Well done! You held ${poseName} for ${targetHold} seconds.`)
        setPosesCompleted(completed => completed.includes(poseName) ? completed : [...completed, poseName])
      }
    }, 1000)
    return () => clearInterval(interval)
    // A new pose starts a new hold
  }, [cameraActive, selectedAsanaId, coach])

  // Start Camera & Pose Detector
  const startSession = async () => {
    setCameraError(null)
    setModelStatus('Turning on your camera…')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280, max: 1280 },
          height: { ideal: 720, max: 720 }
        },
        audio: false
      })
      streamRef.current = stream

      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        await new Promise<void>((resolve) => {
          const onPlay = () => resolve()
          if (video.readyState >= 2) {
            video.play().then(onPlay).catch(onPlay)
          } else {
            video.onloadedmetadata = () => {
              video.play().then(onPlay).catch(onPlay)
            }
            setTimeout(onPlay, 1000)
          }
        })
      }

      setCameraActive(true)
      isRunningRef.current = true
      setModelLoading(true)
      setModelStatus('Getting ready…')

      // Load MoveNet once, inside a Web Worker so inference never blocks
      // the page. The model is self-hosted under public/models/.
      if (!workerRef.current) {
        try {
          const { worker, backend } = await loadPoseWorker()
          console.info(`Posture Lab: pose model ready (${backend} backend)`)
          worker.onmessage = handleWorkerMessage
          workerRef.current = worker
        } catch (loadErr) {
          console.error('MoveNet failed to load:', loadErr)
          stopSession()
          setCameraError(
            'The Posture Lab could not load. Check your internet connection, then press Start camera to try again.'
          )
          return
        }
      }
      if (!isRunningRef.current) return

      setModelLoading(false)
      setModelStatus('Watching your pose')

      // Start optimized detection loop
      startOptimizedLoop()
    } catch (err) {
      console.error('Failed to start session:', err)
      const errObj = err as Error
      setCameraError(
        errObj.name === 'NotAllowedError'
          ? 'Your browser is blocking the camera. Allow it in your browser settings, then press Start camera.'
          : errObj.name === 'NotFoundError'
          ? 'We could not find a camera on this device.'
          : `The camera did not start. ${errObj.message || 'Please try again.'}`
      )
      setCameraActive(false)
      setModelLoading(false)
      isRunningRef.current = false
    }
  }

  // Results come back from the worker asynchronously. Keypoints are in the
  // shrunken frame's pixels, so scale them back to the video size.
  const handleWorkerMessage = (e: MessageEvent<WorkerResponse>) => {
    if (e.data.type !== 'poses') return
    isProcessingRef.current = false
    if (!isRunningRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const scale = frameScaleRef.current
    const keypoints: Keypoint[] | null = e.data.keypoints
      ? e.data.keypoints.map(kp => ({ ...kp, x: kp.x * scale, y: kp.y * scale }))
      : null

    if (!keypoints) {
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
      // Nobody in the picture: do not leave the last score standing, or the timer running
      const nobody = analyzePosture([])
      analysisRef.current = nobody
      setUiAnalysis(nobody)
      coach.tip(nobody.cues[0])
      return
    }

    const result = analyzePosture(keypoints, selectedAsanaIdRef.current)
    analysisRef.current = result
    if (canvas && video) {
      drawSkeleton(canvas, video, keypoints, result.jointStatus, result.jointAngles)
    }

    // Throttle React state updates to ~3 Hz
    const now = performance.now()
    if (now - lastStateUpdateTimeRef.current >= 300) {
      setUiAnalysis(result)
      lastStateUpdateTimeRef.current = now
      coach.tip(result.cues[0])
    }
  }

  // Frame pump: sends the next camera frame only when the worker is idle.
  const startOptimizedLoop = () => {
    const loop = async () => {
      if (!isRunningRef.current) return

      const video = videoRef.current
      const worker = workerRef.current
      const now = performance.now()

      if (
        video && worker && video.readyState >= 2 && video.videoWidth > 0 &&
        !isProcessingRef.current &&
        now - lastDetectionTimeRef.current >= MIN_FRAME_INTERVAL_MS
      ) {
        isProcessingRef.current = true
        lastDetectionTimeRef.current = now
        try {
          const { bitmap, scale } = await grabFrame(video)
          frameScaleRef.current = scale
          const msg: WorkerRequest = { type: 'frame', bitmap, timestamp: now }
          worker.postMessage(msg, [bitmap])
        } catch {
          isProcessingRef.current = false
        }
      }

      if (isRunningRef.current) {
        animFrameRef.current = requestAnimationFrame(loop)
      }
    }
    animFrameRef.current = requestAnimationFrame(loop)
  }

  // Stop Session
  const stopSession = () => {
    isRunningRef.current = false
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
    coach.stop()
    setCameraActive(false)
    setUiAnalysis(null)
    analysisRef.current = null
    setHoldTimer(0)
    setModelLoading(false)
    setModelStatus('')
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isRunningRef.current = false
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
      if (workerRef.current) workerRef.current.terminate()
      coach.stop()
    }
  }, [coach])

  const selectedAsana = ASANA_LIBRARY.find(a => a.id === selectedAsanaId) || ASANA_LIBRARY[0]
  const scorePercent = uiAnalysis ? Math.round(uiAnalysis.score * 100) : 0

  return (
    <div className="bg-cream-50 text-ink-900 min-h-screen">
      <PageHero
        eyebrow="Practice aid · runs on your device"
        title="Posture Lab"
        intro="Pick a pose, then stand where the camera can see you. You will get simple tips as you hold it. A helpful companion to class, not a replacement for a teacher or medical advice."
      />

      <section className="container-page section-y">
        
        {/* Top Session Stats Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-forest-900/10 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-900/75">Your pose</p>
              <h2 className="text-base font-display font-bold text-forest-950">
                {selectedAsanaId === 'auto' ? 'Any pose' : `${selectedAsana.name} (${selectedAsana.sanskritName})`}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 whitespace-nowrap rounded-2xl bg-cream-100/70 px-2.5 py-2 sm:px-3.5">
              <Timer className="h-4 w-4 text-amber-700" />
              <div>
                <span className="text-xs font-bold uppercase text-forest-900/70 block sm:tracking-wider">Hold</span>
                <span className="font-mono text-sm font-bold text-forest-950">{holdTimer}s / {targetHold}s</span>
              </div>
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap rounded-2xl bg-cream-100/70 px-2.5 py-2 sm:px-3.5">
              <Award className="h-4 w-4 text-amber-700" />
              <div>
                <span className="text-xs font-bold uppercase text-forest-900/70 block sm:tracking-wider">Poses held</span>
                <span className="font-mono text-sm font-bold text-forest-950">{posesCompleted.length}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voiceGuidance}
              disabled={!VoiceCoach.supported}
              className={`flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                voiceGuidance
                  ? 'border-amber-600/40 bg-amber-500/10 text-amber-800 ring-1 ring-amber-600/20'
                  : 'border-forest-900/10 bg-cream-50 text-forest-900/70 hover:bg-cream-100'
              }`}
            >
              {voiceGuidance ? <Volume2 className="h-4 w-4 text-amber-600" /> : <VolumeX className="h-4 w-4 opacity-60" />}
              <span>{!VoiceCoach.supported ? 'No voice in this browser' : voiceGuidance ? 'Spoken tips on' : 'Spoken tips off'}</span>
            </button>
          </div>
        </div>

        {voiceGuidance && (
          <p className="-mt-2 mb-4 text-sm text-forest-900/75">Can’t hear anything? Turn the volume up and take your phone off silent.</p>
        )}

        {/* Main Workstation Layout */}
        <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-x-8">
          
          {/* Main Visual Studio Canvas View (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Live: portrait on phones so a standing body fits. Idle: the cover below sets the height. */}
            <div
              className={`relative w-full overflow-hidden rounded-3xl border border-forest-900/20 bg-forest-950 shadow-2xl ${
                cameraActive ? 'aspect-[3/4] max-h-[60svh] sm:aspect-video sm:max-h-none' : ''
              }`}
            >
              
              {/* Permanent Camera & Canvas Layer */}
              <CameraView videoRef={videoRef} canvasRef={canvasRef} />

              {/* Status Header Badge when active */}
              {cameraActive && (
                <div className="pointer-events-none absolute top-4 left-4 z-20 flex items-center gap-2 rounded-full bg-forest-950/80 px-3.5 py-1.5 text-xs font-medium text-cream-50 backdrop-blur-md border border-cream-50/10">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{modelStatus || 'Watching your pose'}</span>
                </div>
              )}

              {cameraActive && (
                <div className="pointer-events-none absolute top-4 right-4 z-20 hidden items-center sm:flex gap-1.5 rounded-full bg-forest-950/80 px-3.5 py-1.5 text-xs text-cream-100/90 backdrop-blur-md border border-cream-50/10">
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Stays on your device</span>
                </div>
              )}

              {/* Loading AI Spinner */}
              {modelLoading && (
                <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-forest-950/75 p-6 text-center text-cream-50 backdrop-blur-sm">
                  <div className="relative mb-4 flex h-14 w-14 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-amber-500/20 border-t-amber-400 animate-spin" />
                    <Sparkles className="h-6 w-6 text-amber-400 animate-pulse" />
                  </div>
                  <h2 className="font-display text-lg text-cream-50">{modelStatus}</h2>
                  <p className="mt-1 text-xs text-cream-100/90">This can take a few seconds the first time.</p>
                </div>
              )}

              {/* Cover while the camera is off. In normal flow, so the box grows with its text instead of cutting off the button. */}
              {!cameraActive && (
                <div className="relative z-30 flex flex-col sm:aspect-video items-center justify-center bg-forest-950/95 px-6 py-8 text-center text-cream-50">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-inner">
                    <Camera className="h-8 w-8" />
                  </div>
                  <h2 className="font-display text-2xl text-cream-50 font-bold">Ready when you are</h2>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-cream-100/90">
                    Pick a pose, then stand where the camera can see all of you, about 2 metres away. Your video never leaves your phone or computer.
                  </p>

                  {cameraError && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-500/20 px-4 py-2 text-xs text-red-200 border border-red-500/30 max-w-md">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{cameraError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={startSession}
                    className="btn btn-lg mt-6 bg-cream-50 text-ink-950 hover:bg-amber-200"
                  >
                    <Camera className="h-4 w-4" /> Start camera
                  </button>
                </div>
              )}
            </div>

            {/* Live feedback sits under the camera, never over it, so the body stays visible */}
            {cameraActive && (
              <div className="min-h-[6.5rem] rounded-2xl bg-forest-900 p-4 text-cream-50">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                    {selectedAsanaId === 'auto'
                      ? (uiAnalysis?.detectedPose || 'Looking for your pose…')
                      : selectedAsana.name}
                  </span>
                  <span className={`text-sm font-bold ${
                    scorePercent >= 80
                      ? 'text-emerald-400'
                      : scorePercent > 30
                      ? 'text-amber-400'
                      : 'text-amber-200/80'
                  }`}>
                    {scorePercent > 20
                      ? `${scorePercent}% match`
                      : uiAnalysis?.inFrame === false
                      ? 'We can’t see all of you'
                      : 'Get into the pose'}
                  </span>
                </div>

                <p className="flex items-start gap-2 text-sm leading-relaxed text-cream-100/90">
                  <Sparkles className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    {uiAnalysis?.cues && uiAnalysis.cues.length > 0
                      ? uiAnalysis.cues[0]
                      : 'Move back until the camera can see you from head to feet.'}
                  </span>
                </p>
              </div>
            )}

            {/* Bottom Controls Bar */}
            {cameraActive && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 whitespace-nowrap sm:gap-3">
                  <Timer className="h-4 w-4 text-amber-600" />
                  <span className="text-xs font-semibold uppercase text-forest-900/75">Hold:</span>
                  <span className="font-mono text-sm font-bold text-forest-950">{holdTimer}s / {targetHold}s</span>
                </div>

                <button
                  type="button"
                  onClick={stopSession}
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-500/20 transition-colors cursor-pointer"
                >
                  <CameraOff className="h-3.5 w-3.5" /> Stop camera
                </button>
              </div>
            )}

            {/* Privacy Guarantee Note */}
            <div className="flex items-center gap-3 rounded-2xl border border-forest-900/[0.08] bg-cream-50 p-4 text-xs text-forest-900/80">
              <Shield className="h-5 w-5 shrink-0 text-forest-800" />
              <span>
                <strong>Private:</strong> your video is checked on your own phone or computer. No pictures or video are sent to us or anyone else.
              </span>
            </div>
          </div>

          {/* Asana Selector & Alignment Guidelines (5 Cols) */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <h2 className="text-xl font-display text-forest-900 font-bold">Pick a pose</h2>
              <p className="mt-1 text-sm text-forest-900/70">
                Choose the pose you want to practise, or pick Any pose and we will work out which one you are in.
              </p>
            </div>

            {/* Pose Selector Tabs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              <button
                type="button"
                onClick={() => selectAsana('auto')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  selectedAsanaId === 'auto'
                    ? 'border-amber-600 bg-amber-50/90 shadow-md ring-1 ring-amber-600/30'
                    : 'border-forest-900/10 bg-white hover:border-forest-900/20 hover:bg-cream-100/50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-display text-sm font-bold text-forest-950">Any pose</span>
                  {selectedAsanaId === 'auto' && <CheckCircle2 className="h-4 w-4 text-amber-600" />}
                </div>
                <span className="text-xs text-forest-900/75 mt-1">We work out which one</span>
              </button>

              {ASANA_LIBRARY.map(p => {
                const isSelected = p.id === selectedAsanaId
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectAsana(p.id)}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/90 shadow-md ring-1 ring-amber-600/30'
                        : 'border-forest-900/10 bg-white hover:border-forest-900/20 hover:bg-cream-100/50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-display text-sm font-bold text-forest-950">{p.name}</span>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-amber-600" />}
                    </div>
                    <span className="text-xs italic text-forest-900/75">{p.sanskritName}</span>
                    <span className="mt-1.5 rounded-full bg-forest-900/5 px-2 py-0.5 text-xs font-medium text-forest-900/70">
                      {p.category}
                    </span>
                  </button>
                )
              })}
            </div>

          </div>

            {/* Selected Asana Details Card: under the camera on wide screens */}
            <div className="card-pad rounded-3xl border border-forest-900/10 bg-white shadow-sm lg:col-span-7">
              <div className="border-b border-forest-900/10 pb-4">
                <span className="text-xs uppercase tracking-wider text-amber-700 font-bold">{selectedAsana.category}</span>
                <h3 className="font-display text-2xl text-forest-950 mt-1 font-bold">{selectedAsana.name}</h3>
                <p className="text-xs text-forest-900/75 italic">{selectedAsana.sanskritName} • {selectedAsana.difficulty}</p>
                <p className="mt-3 text-xs sm:text-sm text-forest-900/80 leading-relaxed">{selectedAsana.description}</p>
                <p className="mt-2 text-sm font-semibold text-forest-900/85">
                  {selectedAsana.sideOn ? 'Turn side-on to the camera for this one.' : 'Face the camera for this one.'}
                </p>
              </div>

              {/* Key Alignment Rules */}
              <div className="mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900/70 mb-2.5">How to do it</h4>
                <ul className="space-y-1.5 text-xs text-forest-900/80">
                  {selectedAsana.keyAlignmentRules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Target Muscles */}
              <div className="mt-4 pt-4 border-t border-forest-900/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900/70 mb-2">Muscles you will use</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAsana.targetMuscles.map(m => (
                    <span key={m} className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-800">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Premium Studio Offer */}
            <div className="rounded-3xl border border-amber-600/30 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-950 card-pad lg:col-span-5 text-cream-50 shadow-lg">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
                <Award className="h-4 w-4" /> Practise with a teacher
              </div>
              <h3 className="font-display text-xl text-cream-50 mt-2 font-bold">Practise it in class</h3>
              <p className="mt-2 text-xs leading-relaxed text-cream-100/90">
                The Posture Lab is a practice aid. For hands-on corrections and a sequence built around your body, join a class or ask about private sessions.
              </p>
              <Link to="/services/individual-wellness" className="btn-ghost-light mt-4">
                See private sessions <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

        </div>
      </section>
    </div>
  )
}
