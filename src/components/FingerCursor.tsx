import { useEffect, useRef, useState } from 'react'
import { useHandTracking } from '../hooks/useHandTracking'
import { useStore } from '../store'
import HandCam from './HandCam'

/**
 * Global gesture cursor.
 * - Index finger position drives a glowing on-screen ring.
 * - Pinch (thumb+index close) fires a synthetic click on whatever element is
 *   under the cursor — making the entire app finger-controllable.
 */
export default function FingerCursor() {
  const handsEnabled = useStore((s) => s.handsEnabled)
  const { stateRef, landmarksRef, stream, ready } = useHandTracking(handsEnabled)
  const cursorRef = useRef<HTMLDivElement>(null)
  const [pinching, setPinching] = useState(false)
  const lastPinchRef = useRef(0)

  useEffect(() => {
    if (!handsEnabled) return
    let raf = 0
    let prevGesture = 'none'
    const tick = () => {
      const s = stateRef.current
      if (cursorRef.current && s.detected) {
        const w = window.innerWidth
        const h = window.innerHeight
        cursorRef.current.style.transform = `translate3d(${s.x * w - 24}px, ${s.y * h - 24}px, 0)`
        cursorRef.current.style.opacity = '1'
      } else if (cursorRef.current) {
        cursorRef.current.style.opacity = '0'
      }

      // Edge-trigger pinch click
      if (s.gesture === 'pinch' && prevGesture !== 'pinch') {
        const now = performance.now()
        if (now - lastPinchRef.current > 400) {
          lastPinchRef.current = now
          setPinching(true)
          setTimeout(() => setPinching(false), 200)
          const x = s.x * window.innerWidth
          const y = s.y * window.innerHeight
          const el = document.elementFromPoint(x, y) as HTMLElement | null
          if (el) {
            const clickable =
              el.closest('button, a, [role="button"], [data-finger-clickable]') as HTMLElement | null
            if (clickable) {
              clickable.click()
              clickable.dispatchEvent(new Event('finger-click', { bubbles: true }))
            }
          }
        }
      }
      prevGesture = s.gesture
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [handsEnabled, stateRef])

  if (!handsEnabled) return null

  return (
    <>
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 z-[9999] pointer-events-none transition-opacity duration-200"
        style={{ opacity: 0 }}
      >
        <div
          className={`w-12 h-12 rounded-full border-2 ${pinching ? 'border-gold scale-75' : 'border-white/80'} transition-all duration-100`}
          style={{
            boxShadow: pinching
              ? '0 0 24px rgba(255,209,102,0.8), inset 0 0 12px rgba(255,209,102,0.4)'
              : '0 0 18px rgba(160,231,229,0.6)',
            background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
          }}
        />
      </div>
      {ready && stream && <HandCam stream={stream} landmarksRef={landmarksRef} />}
    </>
  )
}
