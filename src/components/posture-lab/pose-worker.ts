/// Runs MoveNet in a Web Worker so pose inference never blocks the page.
///
/// On the main thread the WebGL backend reads results back with a
/// synchronous dataSync(), which froze the whole page for 200-400 ms per
/// frame (and several seconds on the first frame while shaders compile).
/// Here that cost only stalls this worker.
///
/// Backend order: WebGL (OffscreenCanvas) -> WASM (SIMD) -> CPU.
import * as tf from '@tensorflow/tfjs-core'
import '@tensorflow/tfjs-backend-cpu'
import '@tensorflow/tfjs-backend-webgl'
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm'
import * as poseDetection from '@tensorflow-models/pose-detection'
import wasmUrl from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm.wasm?url'
import wasmSimdUrl from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-simd.wasm?url'
import wasmThreadedSimdUrl from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-threaded-simd.wasm?url'

import type { WorkerRequest, WorkerResponse } from './pose-worker-protocol'

const scope = globalThis as unknown as {
  postMessage: (message: WorkerResponse) => void
  addEventListener: (type: 'message', handler: (event: MessageEvent<WorkerRequest>) => void) => void
}

setWasmPaths({
  'tfjs-backend-wasm.wasm': wasmUrl,
  'tfjs-backend-wasm-simd.wasm': wasmSimdUrl,
  'tfjs-backend-wasm-threaded-simd.wasm': wasmThreadedSimdUrl,
})

let detector: poseDetection.PoseDetector | null = null

async function pickBackend(): Promise<string> {
  for (const name of ['webgl', 'wasm', 'cpu']) {
    try {
      if (await tf.setBackend(name)) {
        await tf.ready()
        return name
      }
    } catch {
      // Try the next backend
    }
  }
  throw new Error('No TensorFlow.js backend is available in this browser.')
}

async function init(modelUrl: string) {
  const backend = await pickBackend()
  detector = await poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, {
    modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
    modelUrl,
  })
  // Warm up once so shader compilation happens now, behind the loading
  // spinner, instead of on the first live frame.
  const blank = tf.zeros([192, 192, 3], 'int32') as tf.Tensor3D
  try {
    await detector.estimatePoses(blank)
  } finally {
    blank.dispose()
  }
  detector.reset()
  return backend
}

scope.addEventListener('message', async (event) => {
  const msg = event.data
  if (msg.type === 'init') {
    try {
      const backend = await init(msg.modelUrl)
      scope.postMessage({ type: 'ready', backend })
    } catch (err) {
      scope.postMessage({ type: 'error', message: err instanceof Error ? err.message : String(err) })
    }
    return
  }

  if (msg.type === 'frame') {
    const { bitmap, timestamp } = msg
    try {
      if (!detector) {
        scope.postMessage({ type: 'poses', keypoints: null, inferenceMs: 0 })
        return
      }
      const start = performance.now()
      const poses = await detector.estimatePoses(bitmap, { maxPoses: 1, flipHorizontal: false }, timestamp)
      scope.postMessage({
        type: 'poses',
        keypoints: poses[0]?.keypoints ?? null,
        inferenceMs: performance.now() - start,
      })
    } catch {
      scope.postMessage({ type: 'poses', keypoints: null, inferenceMs: 0 })
    } finally {
      bitmap.close()
    }
  }
})
