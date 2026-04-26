import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html, OrbitControls, Sparkles, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { motion, AnimatePresence } from 'framer-motion'
import Avatar from './three/Avatar'
import Decoration from './three/Decoration'
import Island from './three/Island'
import { useStore, type Quest, COINS } from '../store'
import { playSfx } from '../audio'
import { importCalendarQuests } from '../integrations/calendar'

interface Props {
  onShop: () => void
  onPlay: () => void
}

export default function HomeWorld({ onShop, onPlay }: Props) {
  const {
    avatar,
    quests,
    decorations,
    coins,
    streakDays,
    handsEnabled,
    setHandsEnabled,
    setStatus,
    removeQuest,
    finishQuest,
    addQuest,
  } = useStore()
  const [manualTitle, setManualTitle] = useState('')
  const [syncingCalendar, setSyncingCalendar] = useState(false)
  const [syncStatus, setSyncStatus] = useState<string | null>(null)

  const [now, setNow] = useState(Date.now())
  const [confirmFor, setConfirmFor] = useState<Quest | null>(null)

  // Tick clock + auto-prompt due quests
  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now())
      const ten = 10 * 60 * 1000
      quests.forEach((q) => {
        if (q.status === 'scheduled' && q.startTime - Date.now() < ten && q.startTime + 60_000 > Date.now()) {
          setStatus(q.id, 'prompted')
          playSfx('portal')
        }
      })
    }, 5000)
    return () => clearInterval(id)
  }, [quests, setStatus])

  const activePrompt = useMemo(
    () =>
      quests
        .filter((q) => q.status === 'prompted' || q.status === 'in_progress')
        .sort((a, b) => a.startTime - b.startTime)[0],
    [quests],
  )

  useEffect(() => {
    if (activePrompt && activePrompt.status === 'prompted' && !confirmFor) {
      setConfirmFor(activePrompt)
    }
  }, [activePrompt, confirmFor])

  const upcoming = useMemo(
    () =>
      quests
        .filter((q) => q.status !== 'completed')
        .sort((a, b) => a.startTime - b.startTime)
        .slice(0, 6),
    [quests],
  )

  const syncCalendar = async () => {
    setSyncingCalendar(true)
    setSyncStatus(null)
    try {
      const imported = await importCalendarQuests()
      let added = 0
      for (const event of imported) {
        const exists = quests.some(
          (q) => q.source === 'calendar' && q.title === event.title && q.startTime === event.startTime,
        )
        if (exists) continue
        addQuest({
          title: event.title,
          difficulty: event.difficulty,
          source: 'calendar',
          startTime: event.startTime,
          durationMin: event.durationMin,
        })
        added += 1
      }
      setSyncStatus(added > 0 ? `Imported ${added} calendar event${added === 1 ? '' : 's'}.` : 'No calendar events found for today.')
    } catch {
      setSyncStatus('Calendar sync failed.')
    } finally {
      setSyncingCalendar(false)
    }
  }

  // Today's "boss" = hardest open quest, used for the boss-bar HUD
  const todaysBoss = useMemo(() => {
    const open = quests.filter((q) => q.status !== 'completed')
    if (open.length === 0) return null
    const order = { epic: 0, medium: 1, easy: 2 } as const
    return open.sort((a, b) => order[a.difficulty] - order[b.difficulty])[0]
  }, [quests])

  const totalToday = quests.length || 1
  const completedToday = quests.filter((q) => q.status === 'completed').length
  const progressPct = (completedToday / totalToday) * 100

  return (
    <div className="fixed inset-0">
      <Canvas shadows camera={{ position: [4, 3, 6], fov: 50 }}>
        <color attach="background" args={['#070a14']} />
        <fog attach="fog" args={['#0a1428', 12, 28]} />
        <ambientLight intensity={0.18} color="#5a78a8" />
        <directionalLight position={[-6, 12, -4]} intensity={0.45} color="#7dc7ff" castShadow shadow-mapSize={[2048, 2048]} />
        {/* Sanctum's central spell glow */}
        <pointLight position={[0, 4, 0]} intensity={1} color="#7dc7ff" distance={14} />
        <Stars radius={80} depth={40} count={800} factor={3} fade speed={0.2} />
        <Sparkles count={60} scale={[10, 6, 10]} size={2} speed={0.2} color="#7dc7ff" />
        <Sparkles count={40} scale={[8, 5, 8]} size={1.6} speed={0.4} color="#ff8a3c" />

        {/* Sanctum — torchlit stone chamber base */}
        <SanctumBase />
        <SanctumDetails />

        {/* Avatar standing at center */}
        <Avatar kind={avatar} position={[0, 0, 0]} scale={1} />

        {/* Decorations purchased from shop */}
        {decorations.map((d) => (
          <Decoration key={d.id} kind={d.kind} position={d.position} />
        ))}

        {/* Quest orbs floating around */}
        <QuestOrbs
          quests={upcoming}
          now={now}
          onClick={(q) => {
            if (q.status === 'prompted') setConfirmFor(q)
            else if (q.status !== 'completed') finishQuest(q.id)
          }}
        />

        {/* Play portal — bonus mini-game */}
        <PlayPortal onClick={onPlay} />

        {/* Shop sign */}
        <ShopSign onClick={onShop} />

        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={14}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 2.05}
          autoRotate
          autoRotateSpeed={0.25}
        />
      </Canvas>

      {/* Top-left: spirit name + clock */}
      <div className="absolute top-6 left-6 glass px-4 py-2 flex items-center gap-3">
        <div
          className="w-7 h-7 rounded-full"
          style={{
            background:
              avatar === 'peach'
                ? 'linear-gradient(135deg,#FFD6A5,#FFADAD)'
                : avatar === 'mint'
                ? 'linear-gradient(135deg,#A0E7E5,#BDB2FF)'
                : 'linear-gradient(135deg,#BDB2FF,#FFC6FF)',
          }}
        />
        <div>
          <div className="text-[11px] uppercase tracking-widest text-white/50">your hero</div>
          <div className="text-sm font-display font-semibold leading-tight">
            {avatar === 'peach' ? 'Sora · Pyromancer' : avatar === 'mint' ? 'Kai · Tideguard' : 'Nova · Voidmage'}
          </div>
        </div>
        <div className="ml-3 pl-3 border-l border-white/10 font-mono text-sm">
          {new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {/* Top-center: Floor counter — your tower height */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 -translate-y-0 pointer-events-none">
        <div className="flex items-center gap-3 glass px-4 py-1.5">
          <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/50">Floor</div>
          <div className="font-display text-2xl font-bold text-gold leading-none">{streakDays + 1}</div>
          <div className="text-[10px] font-mono text-white/40">of the tower</div>
        </div>
      </div>

      {/* Boss bar — under Floor counter */}
      {todaysBoss && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[min(440px,calc(100%-300px))] pointer-events-none">
          <div className="glass p-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono mb-1">
              <span className="text-sky5 flex items-center gap-1.5 truncate">
                <span className="text-xs">🎯</span>
                <span className="truncate">{todaysBoss.title}</span>
              </span>
              <div className="flex gap-0.5 shrink-0 ml-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`text-[9px] ${
                      i < (todaysBoss.difficulty === 'epic' ? 5 : todaysBoss.difficulty === 'medium' ? 3 : 1)
                        ? 'text-gold'
                        : 'text-white/15'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            <div className="h-3 bg-black/50 rounded-full overflow-hidden border border-white/10 relative">
              <motion.div
                animate={{ width: `${progressPct}%` }}
                transition={{ type: 'tween', duration: 0.4 }}
                className="h-full bg-gradient-to-r from-sky4 via-sky3 to-gold"
              />
              <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-white drop-shadow">
                {completedToday} / {totalToday} today
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top-right: radar + currency */}
      <div className="absolute top-6 right-6 flex items-start gap-2 pointer-events-none">
        <div className="flex flex-col gap-2 items-end">
          <div className="glass px-3 py-1.5 font-mono text-xs flex items-center gap-3">
            <span>🔥 {streakDays}d</span>
            <span>✦ <span className="text-gold">{coins}</span></span>
          </div>
          <div className="glass p-2 w-32">
            <div className="text-[9px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Day Radar</div>
            <DayRadar quests={quests} now={now} />
          </div>
        </div>
      </div>

      {/* Bottom-right: skill button cluster */}
      <div className="absolute bottom-6 right-6 flex items-end gap-3 pointer-events-auto">
        <ActionButton
          emoji="🛒"
          label="Shop"
          color="#BDB2FF"
          onClick={onShop}
        />
        <ActionButton
          emoji="✋"
          label={handsEnabled ? 'Hands ON' : 'Hands'}
          color="#A0E7E5"
          active={handsEnabled}
          onClick={() => setHandsEnabled(!handsEnabled)}
        />
        <ActionButton
          emoji="⚔️"
          label="Dungeon"
          color="#FFD166"
          big
          onClick={onPlay}
        />
      </div>

      {/* Bottom-left: today's schedule */}
      <div className="absolute bottom-6 left-6 w-[min(360px,calc(100%-3rem))] glass p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] uppercase tracking-widest text-white/50">Today's chambers</div>
          <div className="text-[11px] text-white/40">{upcoming.length} upcoming</div>
        </div>
        <div className="space-y-1.5 max-h-56 overflow-y-auto">
          {upcoming.length === 0 && (
            <div className="text-sm text-white/50 py-2">No quests scheduled yet.</div>
          )}
          {upcoming.map((q) => (
            <ScheduleRow
              key={q.id}
              quest={q}
              now={now}
              onClick={() => {
                if (q.status === 'prompted') setConfirmFor(q)
                else if (q.status !== 'completed') finishQuest(q.id)
              }}
              onRemove={() => removeQuest(q.id)}
            />
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button onClick={syncCalendar} disabled={syncingCalendar} className="btn-ghost text-xs disabled:opacity-50">
            {syncingCalendar ? 'Syncing…' : 'Sync calendar'}
          </button>
          {syncStatus && <div className="text-[11px] text-white/50">{syncStatus}</div>}
        </div>

        {/* Manual quick-add — no proof required */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!manualTitle.trim()) return
            addQuest({
              title: manualTitle.trim(),
              difficulty: 'easy',
              source: 'manual',
              startTime: Date.now(),
              durationMin: 15,
            })
            setManualTitle('')
          }}
          className="mt-3 pt-3 border-t border-white/10 flex gap-2"
        >
          <input
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Quick to-do (no proof needed)"
            className="flex-1 text-sm"
          />
          <button type="submit" className="btn-primary text-xs">Add</button>
        </form>
      </div>

      {/* Confirm prompt — "Are you doing this?" */}
      <AnimatePresence>
        {confirmFor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="glass p-6 max-w-md text-center pointer-events-auto"
            >
              <div className="text-5xl">🌟</div>
              <div className="text-xs uppercase tracking-widest text-white/50 mt-3">A chamber opens</div>
              <h3 className="font-display text-2xl font-bold mt-1">{confirmFor.title}</h3>
              <p className="text-white/60 mt-1 text-sm">
                It's time. Are you working on this right now?
              </p>
              <div className="mt-4 text-xs font-mono text-gold">
                Reward on completion: +{COINS[confirmFor.difficulty]} ✦
              </div>
              <div className="mt-6 flex gap-2 justify-center">
                <button
                  onClick={() => {
                    setStatus(confirmFor.id, 'skipped')
                    setConfirmFor(null)
                  }}
                  className="btn-ghost text-sm"
                >
                  Not now
                </button>
                <button
                  onClick={() => {
                    finishQuest(confirmFor.id)
                    playSfx('mana')
                    setConfirmFor(null)
                  }}
                  className="btn-primary text-sm"
                >
                  ⚔ Banish chamber
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------------- HUD subcomponents ---------------- */

function ActionButton({
  emoji,
  label,
  color,
  big,
  active,
  onClick,
}: {
  emoji: string
  label: string
  color: string
  big?: boolean
  active?: boolean
  onClick: () => void
}) {
  const size = big ? 76 : 60
  return (
    <button onClick={onClick} className="relative group" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-full border-2 transition group-hover:scale-105 group-active:scale-95"
        style={{
          borderColor: color,
          background: active
            ? `radial-gradient(circle at 35% 30%, ${color}99, ${color}22)`
            : `radial-gradient(circle at 35% 30%, ${color}55, ${color}11)`,
          boxShadow: `0 0 18px ${color}77, inset 0 0 12px ${color}33`,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className={big ? 'text-3xl' : 'text-2xl'}>{emoji}</div>
      </div>
      <div className="absolute -bottom-5 left-0 right-0 text-center text-[9px] font-mono text-white/60 uppercase tracking-widest whitespace-nowrap">
        {label}
      </div>
    </button>
  )
}

function DayRadar({ quests, now }: { quests: Quest[]; now: number }) {
  // Show today's quests as dots positioned by time-of-day around a circular clock
  const today = quests.filter((q) => {
    const d = new Date(q.startTime)
    const t = new Date(now)
    return d.toDateString() === t.toDateString()
  })
  const hour = new Date(now).getHours() + new Date(now).getMinutes() / 60
  const hourAngle = (hour / 24) * Math.PI * 2 - Math.PI / 2
  return (
    <div
      className="relative w-full aspect-square rounded-full border border-white/15 overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 50%, rgba(189,178,255,0.15), rgba(0,0,0,0.5))' }}
    >
      {/* sweep */}
      <div
        className="absolute top-1/2 left-1/2 origin-left h-px"
        style={{
          width: '50%',
          background: 'linear-gradient(90deg, rgba(255,209,102,0.7), transparent)',
          transform: `rotate(${hourAngle}rad)`,
        }}
      />
      {/* center dot */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gold" />
      {/* quest dots */}
      {today.map((q) => {
        const d = new Date(q.startTime)
        const h = d.getHours() + d.getMinutes() / 60
        const angle = (h / 24) * Math.PI * 2 - Math.PI / 2
        const r = 36
        const x = 50 + (Math.cos(angle) * r) / 50 * 50
        const y = 50 + (Math.sin(angle) * r) / 50 * 50
        const color =
          q.status === 'completed' ? '#4ade80' :
          q.status === 'prompted' ? '#FFD166' :
          q.status === 'in_progress' ? '#FFADAD' :
          q.source === 'calendar' ? '#A0E7E5' : '#BDB2FF'
        const pulse = q.status === 'prompted'
        return (
          <div
            key={q.id}
            className={`absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${pulse ? 'animate-pulse' : ''}`}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              background: color,
              boxShadow: pulse ? `0 0 6px ${color}` : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

/* ---------------- 3D bits ---------------- */

function SanctumBase() {
  // Hexagonal stone chamber floor with cobbled tiles and a glowing runic circle
  const tiles = useMemo(() => {
    const arr: { x: number; z: number; shade: number }[] = []
    const rng = mulberry32(7)
    const half = 4
    for (let xi = -half; xi <= half; xi++) {
      for (let zi = -half; zi <= half; zi++) {
        const x = xi * 0.85
        const z = zi * 0.85
        if (Math.hypot(x, z) > 3.6) continue
        arr.push({ x, z, shade: 0.85 + rng() * 0.3 })
      }
    }
    return arr
  }, [])

  return (
    <group position={[0, -0.25, 0]}>
      {/* dark base under tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.8, 6]} />
        <meshStandardMaterial color="#0a0e1a" roughness={1} />
      </mesh>
      {/* cobblestones */}
      {tiles.map((t, i) => (
        <mesh key={i} position={[t.x, 0.01, t.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.78, 0.78]} />
          <meshStandardMaterial
            color={new THREE.Color(0.32 * t.shade, 0.36 * t.shade, 0.46 * t.shade)}
            roughness={0.95}
          />
        </mesh>
      ))}
      {/* central runic circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.0, 1.1, 64]} />
        <meshBasicMaterial color="#7dc7ff" transparent opacity={0.7} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, 0]}>
        <ringGeometry args={[1.2, 1.24, 64]} />
        <meshBasicMaterial color="#7dc7ff" transparent opacity={0.45} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* runic glyph spokes */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 1.05, 0.034, Math.sin(a) * 1.05]}
            rotation={[-Math.PI / 2, 0, -a + Math.PI / 2]}
          >
            <planeGeometry args={[0.04, 0.18]} />
            <meshBasicMaterial color="#7dc7ff" transparent opacity={0.8} toneMapped={false} />
          </mesh>
        )
      })}
      {/* underside dark cone (the chamber sits on a stone plinth) */}
      <mesh position={[0, -1.5, 0]}>
        <coneGeometry args={[3.0, 2.6, 6]} />
        <meshStandardMaterial color="#1a1a22" roughness={0.95} />
      </mesh>
      {/* dripping rune-stones under chamber */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 1.5, -2.7, Math.sin(a) * 1.5]}
          >
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#7dc7ff" emissive="#7dc7ff" emissiveIntensity={1} />
          </mesh>
        )
      })}
    </group>
  )
}

function SanctumDetails() {
  // Hex perimeter walls + 6 wall-mounted torches
  return (
    <group position={[0, -0.25, 0]}>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2
        const r = 3.4
        return (
          <group key={i}>
            {/* low stone wall segment */}
            <mesh
              position={[Math.cos(a) * r, 0.4, Math.sin(a) * r]}
              rotation={[0, -a, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[2.4, 0.8, 0.5]} />
              <meshStandardMaterial color="#3b4458" roughness={0.95} />
            </mesh>
            {/* wall-mounted torch on top */}
            <SanctumTorch
              position={[Math.cos(a) * r * 0.95, 0.85, Math.sin(a) * r * 0.95]}
              key={`t-${i}`}
            />
          </group>
        )
      })}

      {/* Banners hanging on alternating walls */}
      {[0, 2, 4].map((i) => {
        const a = (i / 6) * Math.PI * 2
        const r = 3.0
        return (
          <SanctumBanner
            key={`b-${i}`}
            position={[Math.cos(a) * r, 1.5, Math.sin(a) * r]}
            rotation={[0, -a, 0]}
            color={['#7c3bff', '#ff3b3b', '#ffd166'][i % 3]}
          />
        )
      })}
    </group>
  )
}

function SanctumTorch({ position }: { position: [number, number, number] }) {
  const flame = useRef<THREE.Mesh>(null)
  const flame2 = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const flicker = 0.85 + Math.sin(t * 18 + position[0]) * 0.08 + (Math.random() - 0.5) * 0.1
    if (flame.current) flame.current.scale.set(1, flicker, 1)
    if (flame2.current) flame2.current.scale.set(1, flicker * 0.9, 1)
    if (light.current) light.current.intensity = 1.8 + flicker * 0.6
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.18, 12]} />
        <meshStandardMaterial color="#1a1a22" roughness={0.95} metalness={0.4} />
      </mesh>
      <mesh ref={flame} position={[0, 0.42, 0]}>
        <coneGeometry args={[0.13, 0.42, 8]} />
        <meshBasicMaterial color="#ff7b1c" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      <mesh ref={flame2} position={[0, 0.38, 0]}>
        <coneGeometry args={[0.08, 0.3, 8]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} />
      </mesh>
      <pointLight ref={light} color="#ff8a3c" intensity={2} distance={6} decay={2} position={[0, 0.4, 0]} />
    </group>
  )
}

function SanctumBanner({
  position,
  rotation,
  color,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  color: string
}) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    ref.current.rotation.y = rotation[1] + Math.sin(t * 0.7 + position[0]) * 0.05
  })
  return (
    <group position={position} rotation={rotation}>
      {/* hanging rod */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.6, 6]} />
        <meshStandardMaterial color="#5a4a3a" />
      </mesh>
      {/* cloth */}
      <mesh ref={ref} position={[0, 0, 0.01]}>
        <planeGeometry args={[0.5, 0.85]} />
        <meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* sigil */}
      <mesh position={[0, 0, 0.02]}>
        <ringGeometry args={[0.08, 0.12, 6]} />
        <meshBasicMaterial color="#ffd166" transparent opacity={0.9} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  )
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function QuestOrbs({
  quests,
  now,
  onClick,
}: {
  quests: Quest[]
  now: number
  onClick: (q: Quest) => void
}) {
  // Arrange chamber doors in an arc behind the avatar
  return (
    <>
      {quests.map((q, i) => {
        const span = Math.min(quests.length, 6)
        const t = i / Math.max(1, span - 1) - 0.5
        const angle = t * Math.PI * 0.9 - Math.PI / 2
        const radius = 4.6
        return (
          <ChamberDoor
            key={q.id}
            quest={q}
            now={now}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            faceAngle={angle + Math.PI}
            onClick={() => onClick(q)}
          />
        )
      })}
    </>
  )
}

const DOOR_COLOR = {
  scheduled: '#3b4458',
  prompted: '#ff8a3c',
  in_progress: '#ff3b3b',
  awaiting_proof: '#7c3bff',
  completed: '#4ade80',
  skipped: '#3b3b48',
} as const

function ChamberDoor({
  quest,
  now,
  position,
  faceAngle,
  onClick,
}: {
  quest: Quest
  now: number
  position: [number, number, number]
  faceAngle: number
  onClick: () => void
}) {
  const doorRef = useRef<THREE.Group>(null)
  const portalRef = useRef<THREE.Mesh>(null)
  const [hover, setHover] = useState(false)
  const baseColor = DOOR_COLOR[quest.status]
  const open =
    quest.status === 'prompted' ||
    quest.status === 'in_progress' ||
    quest.status === 'awaiting_proof'
  const completed = quest.status === 'completed'

  useFrame((s) => {
    if (!doorRef.current) return
    const t = s.clock.elapsedTime
    // Door opens by rotating on its hinge
    const targetRot = open ? -Math.PI / 2.3 : 0
    doorRef.current.rotation.y += (targetRot - doorRef.current.rotation.y) * 0.06
    // Portal pulse
    if (portalRef.current) {
      const m = portalRef.current.material as THREE.MeshBasicMaterial
      if (open) {
        m.opacity = 0.6 + Math.sin(t * 4) * 0.18
      } else {
        m.opacity = 0
      }
    }
  })

  const minsAway = Math.round((quest.startTime - now) / 60000)
  const timeLabel =
    completed
      ? '✓ banished'
      : minsAway > 0
      ? `in ${minsAway}m`
      : minsAway > -60
      ? quest.status === 'prompted' ? '⚡ NOW' : 'open'
      : `${-minsAway}m ago`

  return (
    <group position={position} rotation={[0, faceAngle, 0]}>
      {/* Stone frame: two pillars + lintel */}
      <mesh position={[-0.55, 1.0, 0]} castShadow>
        <boxGeometry args={[0.18, 2.0, 0.28]} />
        <meshStandardMaterial color="#3b4458" roughness={0.95} />
      </mesh>
      <mesh position={[0.55, 1.0, 0]} castShadow>
        <boxGeometry args={[0.18, 2.0, 0.28]} />
        <meshStandardMaterial color="#3b4458" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow>
        <boxGeometry args={[1.36, 0.22, 0.32]} />
        <meshStandardMaterial color="#2a3142" roughness={0.95} />
      </mesh>
      {/* Keystone with glowing rune */}
      <mesh position={[0, 2.16, 0.16]}>
        <ringGeometry args={[0.07, 0.1, 6]} />
        <meshBasicMaterial
          color={completed ? '#4ade80' : open ? '#ff8a3c' : '#7dc7ff'}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Portal glow inside the frame */}
      <mesh ref={portalRef} position={[0, 0.95, 0.01]}>
        <planeGeometry args={[0.92, 1.85]} />
        <meshBasicMaterial color={baseColor} transparent opacity={0} toneMapped={false} />
      </mesh>

      {/* Hinged door */}
      <group position={[-0.46, 0, 0]}>
        <group ref={doorRef}>
          <mesh
            position={[0.46, 0.95, 0.05]}
            castShadow
            onClick={(e) => {
              e.stopPropagation()
              onClick()
            }}
            onPointerOver={() => {
              setHover(true)
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              setHover(false)
              document.body.style.cursor = 'default'
            }}
          >
            <boxGeometry args={[0.92, 1.85, 0.08]} />
            <meshStandardMaterial
              color={completed ? '#4ade80' : '#5a3818'}
              emissive={hover ? baseColor : '#000'}
              emissiveIntensity={hover ? 0.5 : 0}
              roughness={0.85}
            />
          </mesh>
          {/* iron bands */}
          <mesh position={[0.46, 0.45, 0.1]}>
            <boxGeometry args={[0.92, 0.06, 0.02]} />
            <meshStandardMaterial color="#1a1a22" metalness={0.7} />
          </mesh>
          <mesh position={[0.46, 1.45, 0.1]}>
            <boxGeometry args={[0.92, 0.06, 0.02]} />
            <meshStandardMaterial color="#1a1a22" metalness={0.7} />
          </mesh>
          {/* door rune */}
          <mesh position={[0.46, 0.95, 0.11]}>
            <ringGeometry args={[0.13, 0.18, 6]} />
            <meshBasicMaterial
              color={completed ? '#4ade80' : open ? '#ff8a3c' : '#7dc7ff'}
              transparent
              opacity={open ? 1 : 0.5}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* Light spilling out when open */}
      {open && <pointLight color={baseColor} intensity={2} distance={5} position={[0, 1, 0.5]} />}

      {/* Particle column when prompted/active */}
      {open && <ChamberSparkles color={baseColor} />}

      {/* Mana shower on completion (one-shot via key change) */}
      {completed && <ManaShower />}

      <Html position={[0, 2.5, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none text-center">
          <div className={`text-[10px] font-mono uppercase tracking-widest ${
            quest.status === 'prompted' ? 'text-[#ff8a3c] animate-pulse' : 'text-white/60'
          }`}>
            {timeLabel}
          </div>
          <div className="text-xs text-white max-w-[170px] truncate">{quest.title}</div>
        </div>
      </Html>
    </group>
  )
}

function ChamberSparkles({ color }: { color: string }) {
  const ref = useRef<THREE.Group>(null)
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        seed: i,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 0.6,
        radius: 0.15 + Math.random() * 0.2,
      })),
    [],
  )
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    ref.current.children.forEach((c, i) => {
      const p = particles[i]
      const y = ((t * p.speed + p.phase) % 2)
      c.position.set(Math.cos(p.phase + t) * p.radius, y, Math.sin(p.phase + t) * p.radius + 0.05)
      const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial
      m.opacity = Math.max(0, 1 - y / 2)
    })
  })
  return (
    <group ref={ref} position={[0, 0.2, 0.05]}>
      {particles.map((p) => (
        <mesh key={p.seed}>
          <sphereGeometry args={[0.04, 6, 6]} />
          <meshBasicMaterial color={color} transparent opacity={1} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function ManaShower() {
  const ref = useRef<THREE.Group>(null)
  const start = useRef(performance.now())
  const orbs = useMemo(
    () =>
      Array.from({ length: 18 }, () => ({
        angle: Math.random() * Math.PI * 2,
        speed: 1 + Math.random() * 2,
        radius: 0.5 + Math.random() * 1.2,
      })),
    [],
  )
  useFrame(() => {
    if (!ref.current) return
    const dt = (performance.now() - start.current) / 1000
    ref.current.children.forEach((c, i) => {
      const p = orbs[i]
      c.position.set(
        Math.cos(p.angle) * p.radius * (1 + dt),
        0.5 + dt * 1.5,
        Math.sin(p.angle) * p.radius * (1 + dt),
      )
      const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial
      m.opacity = Math.max(0, 1 - dt / 2)
    })
  })
  return (
    <group ref={ref} position={[0, 0, 0]}>
      {orbs.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color="#ffd166" transparent opacity={1} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function PlayPortal({ onClick }: { onClick: () => void }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (ref.current) ref.current.rotation.z = s.clock.elapsedTime * 0.6
  })
  return (
    <group position={[3.8, 1.2, -1]}>
      <mesh
        ref={ref}
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'default')}
      >
        <torusGeometry args={[0.6, 0.12, 16, 48]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={1.4} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.55, 32]} />
        <meshBasicMaterial color="#1B1033" transparent opacity={0.6} />
      </mesh>
      <pointLight color="#FFD166" intensity={2} distance={5} />
      <Html position={[0, -0.95, 0]} center>
        <div className="pointer-events-none select-none text-center">
          <div className="text-[10px] font-mono uppercase tracking-widest text-gold">Reward Realm</div>
        </div>
      </Html>
    </group>
  )
}

function ShopSign({ onClick }: { onClick: () => void }) {
  return (
    <group position={[-3.5, 0.6, 1]}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'default')}
      >
        <boxGeometry args={[0.9, 0.5, 0.08]} />
        <meshStandardMaterial color="#BDB2FF" emissive="#BDB2FF" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
        <meshStandardMaterial color="#7c4a1f" />
      </mesh>
      <Html position={[0, 0, 0.06]} center>
        <div className="pointer-events-none select-none text-center font-display font-bold text-ink text-sm">
          🛒 Shop
        </div>
      </Html>
    </group>
  )
}

function ScheduleRow({
  quest,
  now,
  onClick,
  onRemove,
}: {
  quest: Quest
  now: number
  onClick: () => void
  onRemove: () => void
}) {
  const minsAway = Math.round((quest.startTime - now) / 60000)
  const time = new Date(quest.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const status = quest.status
  const dot =
    status === 'prompted'
      ? 'bg-gold animate-pulse'
      : status === 'in_progress'
      ? 'bg-sky2 animate-pulse'
      : status === 'awaiting_proof'
      ? 'bg-sky5'
      : status === 'completed'
      ? 'bg-green-400'
      : status === 'skipped'
      ? 'bg-white/20'
      : 'bg-sky4'
  return (
    <div className="flex items-center gap-2 group">
      <div className={`w-2 h-2 rounded-full ${dot} shrink-0`} />
      <button onClick={onClick} className="flex-1 text-left text-sm py-1 hover:text-gold transition truncate">
        <span className="font-mono text-[11px] text-white/50 mr-2">{time}</span>
        {quest.title}
      </button>
      <span className="text-[10px] font-mono text-white/40 w-12 text-right">
        {status === 'completed' ? '✓' : minsAway > 0 ? `${minsAway}m` : status === 'prompted' ? 'now' : ''}
      </span>
      <button
        onClick={onRemove}
        className="text-white/30 hover:text-white/70 text-xs opacity-0 group-hover:opacity-100"
      >
        ✕
      </button>
    </div>
  )
}
