import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Float, OrbitControls } from '@react-three/drei'
import { motion } from 'framer-motion'
import Avatar from './three/Avatar'
import { useStore, type AvatarKind } from '../store'
import { importCalendarQuests } from '../integrations/calendar'

const CHOICES: { kind: AvatarKind; name: string; vibe: string }[] = [
  { kind: 'peach', name: 'Sora · Pyromancer', vibe: 'Wields fire. +damage on bosses.' },
  { kind: 'mint', name: 'Kai · Tideguard', vibe: 'Wields water. +shield duration.' },
  { kind: 'lavender', name: 'Nova · Voidmage', vibe: 'Wields shadow. +ult cooldown.' },
]

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { avatar, setAvatar, addQuest, finishOnboarding } = useStore()
  const [step, setStep] = useState<'pick' | 'connect'>('pick')
  const [importing, setImporting] = useState(false)
  const [imported, setImported] = useState(0)

  const handleConnect = async () => {
    setImporting(true)
    try {
      const events = await importCalendarQuests()
      events.forEach((e) =>
        addQuest({
          title: e.title,
          difficulty: e.difficulty,
          source: 'calendar',
          startTime: e.startTime,
          durationMin: e.durationMin,
        }),
      )
      setImported(events.length)
    } finally {
      setImporting(false)
    }
  }

  const finish = () => {
    finishOnboarding()
    onDone()
  }

  return (
    <div className="fixed inset-0 flex">
      <div className="flex-1 relative" style={{ background: 'radial-gradient(circle at 50% 50%, #0a1428 0%, #050810 80%)' }}>
        <Canvas camera={{ position: [0, 1.4, 4], fov: 45 }}>
          <color attach="background" args={['#050810']} />
          <ambientLight intensity={0.2} color="#5a78a8" />
          <pointLight position={[2, 2, 2]} intensity={2.5} color="#ff8a3c" distance={6} />
          <pointLight position={[-2, 2, 2]} intensity={2.2} color="#7dc7ff" distance={6} />
          <directionalLight position={[0, 6, 2]} intensity={0.4} color="#7dc7ff" />
          <Float speed={1.5} floatIntensity={0.6}>
            <Avatar kind={avatar} scale={1.6} />
          </Float>
          {/* runic glow ring */}
          <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.7, 0.8, 64]} />
            <meshBasicMaterial color="#7dc7ff" transparent opacity={0.7} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 0.95, 64]} />
            <meshBasicMaterial color="#7dc7ff" transparent opacity={0.4} toneMapped={false} />
          </mesh>
          {/* runic spokes */}
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.85, -0.04, Math.sin(a) * 0.85]}
                rotation={[-Math.PI / 2, 0, -a + Math.PI / 2]}
              >
                <planeGeometry args={[0.04, 0.14]} />
                <meshBasicMaterial color="#7dc7ff" transparent opacity={0.8} toneMapped={false} />
              </mesh>
            )
          })}
          <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.5} />
        </Canvas>
      </div>

      <div className="w-full max-w-md p-8 md:p-12 flex flex-col justify-center bg-ink/60 backdrop-blur-xl border-l border-white/10">
        {step === 'pick' && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs uppercase tracking-[0.25em] text-white/50"
            >
              Step 1 of 2
            </motion.div>
            <h1 className="font-display text-4xl font-bold mt-2">Choose your hero</h1>
            <p className="text-white/60 mt-2 text-sm">
              They'll inhabit your sanctum, descend the dungeon at your command, and grow stronger as you do.
            </p>

            <div className="mt-8 space-y-3">
              {CHOICES.map((c) => (
                <button
                  key={c.kind}
                  onClick={() => setAvatar(c.kind)}
                  className={`w-full text-left glass p-4 transition ${
                    avatar === c.kind ? 'ring-2 ring-gold/70 bg-white/10' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full"
                      style={{
                        background:
                          c.kind === 'peach'
                            ? 'linear-gradient(135deg,#FFD6A5,#FFADAD)'
                            : c.kind === 'mint'
                            ? 'linear-gradient(135deg,#A0E7E5,#BDB2FF)'
                            : 'linear-gradient(135deg,#BDB2FF,#FFC6FF)',
                      }}
                    />
                    <div>
                      <div className="font-semibold">{c.name}</div>
                      <div className="text-xs text-white/50">{c.vibe}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button onClick={() => setStep('connect')} className="btn-primary mt-8 self-start">
              Next: connect calendar →
            </button>
          </>
        )}

        {step === 'connect' && (
          <>
            <div className="text-xs uppercase tracking-[0.25em] text-white/50">Step 2 of 2</div>
            <h1 className="font-display text-4xl font-bold mt-2">Bind your tome</h1>
            <p className="text-white/60 mt-2 text-sm">
              We'll pull today's events from Google Calendar. Each becomes a chamber that
              opens at its scheduled time — your hero must answer the call.
            </p>

            <div className="mt-8 glass p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="text-3xl">🗓️</div>
                <div className="flex-1">
                  <div className="font-semibold">Google Calendar</div>
                  <div className="text-xs text-white/50">via Zo native integration</div>
                </div>
                {imported > 0 && <div className="text-xs text-gold font-mono">✓ {imported} events</div>}
              </div>
              <button
                onClick={handleConnect}
                disabled={importing}
                className="btn-primary w-full text-sm disabled:opacity-50"
              >
                {importing ? 'Syncing today…' : imported > 0 ? 'Sync again' : 'Connect & sync'}
              </button>
            </div>

            <div className="mt-6 flex gap-2">
              <button onClick={() => setStep('pick')} className="btn-ghost text-sm">← Back</button>
              <button onClick={finish} className="btn-primary text-sm flex-1">
                Enter the tower →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
