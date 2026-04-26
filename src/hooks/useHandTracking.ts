import { useEffect, useRef, useState } from 'react'
import { HandLandmarker, FilesetResolver, type HandLandmarkerResult } from '@mediapipe/tasks-vision'

export type Gesture = 'none' | 'open' | 'pinch' | 'fist' | 'thumbs_up'

export interface HandState {
  x: number
  y: number
  gesture: Gesture
  detected: boolean
}

export interface Landmark {
  x: number
  y: number
  z: number
}

const initial: HandState = { x: 0.5, y: 0.5, gesture: 'none', detected: false }

export function useHandTracking(enabled: boolean) {
  const stateRef = useRef<HandState>(initial)
  const landmarksRef = useRef<Landmark[] | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    let landmarker: HandLandmarker | null = null
    let mediaStream: MediaStream | null = null
    let raf = 0

    // hidden processing video (separate from any UI <video>)
    const video = document.createElement('video')
    video.autoplay = true
    video.playsInline = true
    video.muted = true

    ;(async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
        )
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          numHands: 1,
          runningMode: 'VIDEO',
        })

        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        })
        video.srcObject = mediaStream
        await video.play()
        if (cancelled) return
        setStream(mediaStream)
        setReady(true)

        const tick = () => {
          if (cancelled || !landmarker) return
          if (video.readyState >= 2) {
            const t = performance.now()
            const result = landmarker.detectForVideo(video, t)
            const parsed = parseResult(result)
            stateRef.current = parsed.state
            landmarksRef.current = parsed.landmarks
          }
          raf = requestAnimationFrame(tick)
        }
        tick()
      } catch (e: any) {
        setError(e?.message ?? 'Could not start hand tracking')
      }
    })()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      mediaStream?.getTracks().forEach((t) => t.stop())
      landmarker?.close()
      setReady(false)
      setStream(null)
    }
  }, [enabled])

  return { stateRef, landmarksRef, stream, ready, error }
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function parseResult(r: HandLandmarkerResult): { state: HandState; landmarks: Landmark[] | null } {
  if (!r.landmarks || r.landmarks.length === 0) {
    return { state: { ...initial }, landmarks: null }
  }
  const lm = r.landmarks[0]
  const wrist = lm[0]
  const thumbTip = lm[4]
  const indexTip = lm[8]
  const middleTip = lm[12]
  const ringTip = lm[16]
  const pinkyTip = lm[20]
  const indexMcp = lm[5]

  const scale = dist(wrist, indexMcp) || 0.1
  const pinchDist = dist(thumbTip, indexTip) / scale
  const fingersExtended = [indexTip, middleTip, ringTip, pinkyTip].filter(
    (tip, i) => dist(tip, wrist) / scale > [1.7, 1.8, 1.7, 1.5][i],
  ).length

  let gesture: Gesture = 'none'
  if (pinchDist < 0.45) gesture = 'pinch'
  else if (fingersExtended <= 1 && thumbTip.y < indexMcp.y) gesture = 'thumbs_up'
  else if (fingersExtended === 0) gesture = 'fist'
  else if (fingersExtended >= 3) gesture = 'open'

  return {
    state: { x: 1 - indexTip.x, y: indexTip.y, gesture, detected: true },
    landmarks: lm.map((p) => ({ x: p.x, y: p.y, z: p.z })),
  }
}

// Hand connection pairs for skeleton drawing
export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]
