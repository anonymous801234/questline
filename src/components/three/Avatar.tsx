import { useState, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useStore, type AvatarKind, type Mood, type Quest } from '../../store'

const PALETTE: Record<AvatarKind, { body: string; accent: string; eye: string }> = {
  peach:    { body: '#FFD6A5', accent: '#FFADAD', eye: '#1B1033' },
  mint:     { body: '#A0E7E5', accent: '#BDB2FF', eye: '#1B1033' },
  lavender: { body: '#BDB2FF', accent: '#FFC6FF', eye: '#1B1033' },
}

function buildLines(
  quests: Quest[],
  streakDays: number,
  mood: Mood | null,
  coins: number,
): string[] {
  const hour = new Date().getHours()
  const completed = quests.filter((q) => q.status === 'completed').length
  const pending   = quests.filter((q) => !['completed', 'skipped'].includes(q.status)).length
  const prompted  = quests.find((q) => q.status === 'prompted' || q.status === 'in_progress')

  const lines: string[] = []

  // Time-of-day greetings
  if (hour >= 5  && hour < 9)  lines.push('good morning! 🌞', 'rise and shine~ 🌅', 'fresh start today!')
  if (hour >= 9  && hour < 12) lines.push('morning grind! 💪', "let's slay some quests!")
  if (hour >= 12 && hour < 14) lines.push('lunch break? 🍱', 'halfway through the day~')
  if (hour >= 14 && hour < 17) lines.push('afternoon warrior ⚔️', 'keep pushing! 💫')
  if (hour >= 17 && hour < 20) lines.push('almost done for today! 🌅', 'home stretch! 🏁')
  if (hour >= 20 || hour < 5)  lines.push('burning midnight oil 🕯️', 'late-night hero 🦉')

  // Active quest
  if (prompted) {
    const short = prompted.title.length > 22 ? prompted.title.slice(0, 22) + '...' : prompted.title
    lines.push('"' + short + '" -- time! ⚡', 'time to get going! ⚡')
  }

  // Quest progress
  if (pending === 0 && completed > 0) lines.push('all quests done! 🎉', 'we cleared the board! ✨')
  if (pending === 1) lines.push('one quest left! 📜', 'almost there~ 🌟')
  if (pending > 1)   lines.push(pending + ' quests still open 📜', "let's finish these! ⚔️")
  if (completed === 1) lines.push('first quest banished! 🥳')
  if (completed >= 3)  lines.push(completed + ' quests cleared! 🌟', "we're on a roll!")
  if (completed >= 5)  lines.push(completed + ' done -- legendary! 👑')

  // Streak
  if (streakDays === 0)                   lines.push("let's start a streak today! 🌱")
  if (streakDays >= 1 && streakDays < 3)  lines.push('day ' + streakDays + ' streak! keep going 🔥')
  if (streakDays >= 3 && streakDays < 7)  lines.push(streakDays + '-day streak! 🔥', "don't break it~")
  if (streakDays >= 7)                    lines.push(streakDays + ' days straight!! 🔥🔥', 'UNSTOPPABLE!! 👑')

  // Coins / shards
  if (coins >= 300) lines.push(coins + ' shards!! go shop! 🛒')
  if (coins >= 100 && coins < 300) lines.push('enough shards to shop~ ✦')
  if (coins < 20)   lines.push('need more shards! 💸', 'complete quests for shards~')

  // Mood personality
  if (mood === 'tired')     lines.push('*yawns softly* 😴', 'taking it one step at a time...', 'almost there... maybe...')
  if (mood === 'energized') lines.push('LETS GOOOO!! ⚡⚡', 'SO READY TODAY!! 💥', 'nothing can stop us!!')
  if (mood === 'calm')      lines.push('breathing easy~ 🌿', 'centered and ready 🧘', 'steady wins the race~')

  // Fallback
  if (lines.length < 3) lines.push('hiya! 👋', 'teehee 🌸', 'ooh! 💫')

  return lines
}

interface Props {
  kind: AvatarKind
  position?: [number, number, number]
  scale?: number
  bouncy?: boolean
}

export default function Avatar({ kind, position = [0, 0, 0], scale = 1, bouncy = true }: Props) {
  const quests     = useStore((s) => s.quests)
  const streakDays = useStore((s) => s.streakDays)
  const mood       = useStore((s) => s.mood)
  const coins      = useStore((s) => s.coins)

  const ref = useRef<THREE.Group>(null)
  const wiggleStart = useRef(0)
  const [reaction, setReaction] = useState<string | null>(null)
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stateRef = useRef({ quests, streakDays, mood, coins })
  stateRef.current = { quests, streakDays, mood, coins }

  const { body, accent, eye } = PALETTE[kind]

  function speak(line: string, durationMs = 2800) {
    if (reactionTimer.current) clearTimeout(reactionTimer.current)
    setReaction(line)
    reactionTimer.current = setTimeout(() => setReaction(null), durationMs)
  }

  function handleClick(e: any) {
    e.stopPropagation()
    wiggleStart.current = Date.now()
    const { quests, streakDays, mood, coins } = stateRef.current
    const pool = buildLines(quests, streakDays, mood, coins)
    speak(pool[Math.floor(Math.random() * pool.length)])
  }

  // Proactive speech: character speaks on his own every ~45-80 seconds
  useEffect(() => {
    let scheduleTimer: ReturnType<typeof setTimeout>

    function schedule() {
      const delay = 45_000 + Math.random() * 35_000
      scheduleTimer = setTimeout(() => {
        const { quests, streakDays, mood, coins } = stateRef.current
        const pool = buildLines(quests, streakDays, mood, coins)
        speak(pool[Math.floor(Math.random() * pool.length)], 3400)
        schedule()
      }, delay)
    }

    // First unprompted line fires 12-20s after mount
    const firstTimer = setTimeout(() => {
      const { quests, streakDays, mood, coins } = stateRef.current
      const pool = buildLines(quests, streakDays, mood, coins)
      speak(pool[Math.floor(Math.random() * pool.length)], 3400)
      schedule()
    }, 12_000 + Math.random() * 8_000)

    return () => {
      clearTimeout(firstTimer)
      clearTimeout(scheduleTimer)
      if (reactionTimer.current) clearTimeout(reactionTimer.current)
    }
  }, [])

  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    const dt = Date.now() - wiggleStart.current
    const isWiggling = dt < 700

    if (bouncy) {
      ref.current.position.y = position[1] + Math.sin(t * 2) * 0.08
      ref.current.rotation.y = Math.sin(t * 0.4) * 0.2
    }

    if (isWiggling) {
      const p = 1 - dt / 700
      if (dt < 180) ref.current.position.y += ((180 - dt) / 180) * 0.28
      ref.current.position.x = position[0] + Math.sin(t * 42) * 0.09 * p
      ref.current.rotation.z = Math.sin(t * 36) * 0.22 * p
    } else {
      ref.current.position.x = position[0]
      ref.current.rotation.z = 0
    }
  })

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh
        position={[0, 0.45, 0]}
        castShadow
        onClick={handleClick}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'default' }}
      >
        <sphereGeometry args={[0.45, 32, 32]} />
        <meshStandardMaterial color={body} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.35, 0.32]}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 0.95, 0]} onClick={handleClick}>
        <coneGeometry args={[0.28, 0.45, 24]} />
        <meshStandardMaterial color={accent} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-0.13, 0.5, 0.4]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color={eye} />
      </mesh>
      <mesh position={[0.13, 0.5, 0.4]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color={eye} />
      </mesh>
      <mesh position={[-0.18, 0.05, 0.05]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <mesh position={[0.18, 0.05, 0.05]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <pointLight color={body} intensity={0.5} distance={3} position={[0, 0.6, 0]} />

      {reaction && (
        <Html position={[0, 1.75, 0]} center distanceFactor={8} zIndexRange={[100, 0]}>
          <div className="avatar-reaction">{reaction}</div>
        </Html>
      )}
    </group>
  )
}
