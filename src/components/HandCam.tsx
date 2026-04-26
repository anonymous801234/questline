import { useEffect, useRef } from 'react'
import { HAND_CONNECTIONS, type Landmark } from '../hooks/useHandTracking'

interface Props {
  stream: MediaStream | null
  landmarksRef: React.MutableRefObject<Landmark[] | null>
}

export default function HandCam({ stream, landmarksRef }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream
  }, [stream])

  useEffect(() => {
    let raf = 0
    const draw = () => {
      const c = canvasRef.current
      const v = videoRef.current
      if (c && v && v.videoWidth) {
        c.width = v.videoWidth
        c.height = v.videoHeight
        const ctx = c.getContext('2d')!
        ctx.clearRect(0, 0, c.width, c.height)
        const lms = landmarksRef.current
        if (lms) {
          // mirrored: flip x
          const px = (p: Landmark) => (1 - p.x) * c.width
          const py = (p: Landmark) => p.y * c.height

          // glow connections
          ctx.lineCap = 'round'
          ctx.lineWidth = 4
          ctx.strokeStyle = 'rgba(189, 178, 255, 0.95)'
          ctx.shadowBlur = 14
          ctx.shadowColor = 'rgba(160, 231, 229, 0.9)'
          for (const [a, b] of HAND_CONNECTIONS) {
            ctx.beginPath()
            ctx.moveTo(px(lms[a]), py(lms[a]))
            ctx.lineTo(px(lms[b]), py(lms[b]))
            ctx.stroke()
          }
          // joints
          ctx.shadowBlur = 18
          ctx.shadowColor = '#FFD166'
          ctx.fillStyle = '#FFD166'
          for (const lm of lms) {
            ctx.beginPath()
            ctx.arc(px(lm), py(lm), 4, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.shadowBlur = 0
        }
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [landmarksRef])

  return (
    <div className="absolute bottom-6 right-6 w-56 md:w-72 aspect-[4/3] glass overflow-hidden pointer-events-none">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute top-2 left-2 text-[10px] font-mono uppercase tracking-widest text-white/70">
        ✋ you
      </div>
    </div>
  )
}
