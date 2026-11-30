import type { Keypoint } from '@tensorflow-models/pose-detection'

/** Messages the Posture Lab page sends to pose-worker.ts. */
export type WorkerRequest =
  | { type: 'init'; modelUrl: string }
  /** bitmap is transferred; timestamp is in milliseconds. */
  | { type: 'frame'; bitmap: ImageBitmap; timestamp: number }

/** Messages pose-worker.ts sends back. Keypoints are in bitmap pixels. */
export type WorkerResponse =
  | { type: 'ready'; backend: string }
  | { type: 'error'; message: string }
  | { type: 'poses'; keypoints: Keypoint[] | null; inferenceMs: number }
