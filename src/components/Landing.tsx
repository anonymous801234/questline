import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { motion } from 'framer-motion'

export default function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="fixed inset-0 overflow-hidden">
      <Canvas shadows camera={{ position: [0, 1.4, 7], fov: 55 }}>
        <color attach="background" args={['#050810']} />
        <fog attach="fog" args={['#0a1024', 8, 30]} />
        <ambientLight intensity={0.15} color="#5a78a8" />
        <directionalLight position={[-6, 10, -2]} intensity={0.4} color="#7dc7ff" />
        <Stars radius={70} depth={40} count={2000} factor={4} fade speed={0.3} />
        <Sparkles count={120} scale={[18, 8, 12]} size={2.5} speed={0.3} color="#7dc7ff" />
        <Sparkles count={80} scale={[10, 5, 8]} size={1.6} speed={0.5} color="#ff8a3c" />

        <CameraDrift />

        {/* Stone archway in the distance — main focal point */}
        <Archway />

        {/* Two torches flanking */}
        <Torch position={[-2.6, 0, 0]} />
        <Torch position={[2.6, 0, 0]} />

        {/* Floating runes orbiting the gate */}
        <FloatingRunes />

        {/* Gargoyle statues on plinths */}
        <Gargoyle position={[-3.7, 0, 0.3]} />
        <Gargoyle position={[3.7, 0, 0.3]} />

        {/* Stone tile floor stretching forward */}
        <DungeonFloor />
      </Canvas>

      {/* Vignette + gradient overlays */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 50% 60%, transparent 30%, rgba(5,8,16,0.85) 100%)',
      }} />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" />

      {/* Top-left mark */}
      <div className="absolute top-6 left-6 flex items-center gap-2 pointer-events-none">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#ff8a3c] via-[#ff3b3b] to-[#7c3bff]" />
        <div className="font-display font-semibold tracking-wide">Questline</div>
      </div>

      {/* Center hero text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="glass px-3 py-1 text-[10px] uppercase tracking-[0.35em] text-white/70 mb-5"
          style={{ borderColor: 'rgba(255,138,60,0.4)' }}
        >
          ⚔ tower of focus
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1.1 }}
          className="font-display text-5xl md:text-7xl font-bold leading-[0.95] max-w-3xl"
          style={{ textShadow: '0 6px 40px rgba(0,0,0,0.8), 0 0 80px rgba(255,138,60,0.2)' }}
        >
          Your calendar is a <span className="shimmer-text">dungeon</span>.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 1 }}
          className="mt-6 text-base md:text-lg text-white/75 max-w-xl"
          style={{ textShadow: '0 2px 16px rgba(0,0,0,0.85)' }}
        >
          Each meeting is a chamber. Show up, prove the work, claim the gold.
          Spend it on your wizard's sanctum. Cast spells with your bare hands.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-10 pointer-events-auto"
        >
          <button
            onClick={onStart}
            className="relative px-8 py-3 rounded-full font-display font-semibold text-lg tracking-wide group overflow-hidden border-2"
            style={{
              borderColor: '#ff8a3c',
              background: 'linear-gradient(135deg, rgba(255,138,60,0.2), rgba(124,59,255,0.2))',
              boxShadow: '0 0 24px rgba(255,138,60,0.5), inset 0 0 20px rgba(255,138,60,0.15)',
            }}
          >
            <span className="relative z-10">⚔ Enter the tower →</span>
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.9 }}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-stretch gap-2 pointer-events-none"
        >
          {[
            { n: '01', t: 'BIND', d: 'Connect your calendar.' },
            { n: '02', t: 'BANISH', d: 'Show up to chambers, prove the work.' },
            { n: '03', t: 'BUILD', d: 'Spend mana on your sanctum.' },
          ].map((s) => (
            <div key={s.n} className="glass px-4 py-2.5 text-left max-w-[170px]" style={{ borderColor: 'rgba(255,138,60,0.25)' }}>
              <div className="font-mono text-[10px] text-[#ff8a3c]">{s.n} · {s.t}</div>
              <div className="text-xs text-white/70 mt-0.5 leading-snug">{s.d}</div>
            </div>
          ))}
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="absolute bottom-6 text-[10px] font-mono tracking-[0.3em] text-white/40"
        >
          ✋ webcam-controlled · 🔥 runs on your Zo
        </motion.div>
      </div>
    </div>
  )
}

/* ---------------- 3D pieces ---------------- */

function CameraDrift() {
  useFrame((s) => {
    const t = s.clock.elapsedTime
    s.camera.position.x = Math.sin(t * 0.15) * 0.7
    s.camera.position.y = 1.4 + Math.sin(t * 0.2) * 0.2
    s.camera.lookAt(0, 1.6, -4)
  })
  return null
}

function Archway() {
  const portal = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (portal.current) {
      const m = portal.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.55 + Math.sin(s.clock.elapsedTime * 1.6) * 0.15
    }
  })
  return (
    <group position={[0, 0, -4]}>
      {/* left pillar */}
      <mesh position={[-1.6, 1.6, 0]} castShadow>
        <boxGeometry args={[0.6, 3.2, 0.6]} />
        <meshStandardMaterial color="#3b4458" roughness={0.95} />
      </mesh>
      {/* right pillar */}
      <mesh position={[1.6, 1.6, 0]} castShadow>
        <boxGeometry args={[0.6, 3.2, 0.6]} />
        <meshStandardMaterial color="#3b4458" roughness={0.95} />
      </mesh>
      {/* top stone slab */}
      <mesh position={[0, 3.4, 0]} castShadow>
        <boxGeometry args={[3.8, 0.5, 0.7]} />
        <meshStandardMaterial color="#2a3142" roughness={0.95} />
      </mesh>
      {/* keystone */}
      <mesh position={[0, 3.7, 0]}>
        <coneGeometry args={[0.32, 0.5, 4]} />
        <meshStandardMaterial color="#5a6478" />
      </mesh>
      {/* runic etching glow */}
      <mesh position={[0, 3.4, 0.36]}>
        <ringGeometry args={[0.18, 0.22, 6]} />
        <meshBasicMaterial color="#7dc7ff" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* portal (the dark within) */}
      <mesh ref={portal} position={[0, 1.5, 0.02]}>
        <planeGeometry args={[2.2, 2.6]} />
        <meshBasicMaterial color="#7c3bff" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      {/* portal soft glow */}
      <pointLight color="#7c3bff" intensity={2} distance={8} position={[0, 1.5, 0.5]} />
    </group>
  )
}

function Torch({ position }: { position: [number, number, number] }) {
  const flame = useRef<THREE.Mesh>(null)
  const flame2 = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const flicker = 0.85 + Math.sin(t * 18 + position[0]) * 0.1 + (Math.random() - 0.5) * 0.12
    if (flame.current) flame.current.scale.set(1, flicker, 1)
    if (flame2.current) flame2.current.scale.set(1, flicker * 0.9, 1)
    if (light.current) light.current.intensity = 2.4 + flicker * 0.7
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 1.8, 6]} />
        <meshStandardMaterial color="#2a2a35" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.18, 0.14, 0.18, 12]} />
        <meshStandardMaterial color="#1a1a22" roughness={0.95} metalness={0.4} />
      </mesh>
      <mesh ref={flame} position={[0, 2.18, 0]}>
        <coneGeometry args={[0.16, 0.55, 8]} />
        <meshBasicMaterial color="#ff7b1c" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      <mesh ref={flame2} position={[0, 2.13, 0]}>
        <coneGeometry args={[0.1, 0.4, 8]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} />
      </mesh>
      <pointLight ref={light} color="#ff8a3c" intensity={2.6} distance={9} decay={2} position={[0, 2.1, 0]} />
    </group>
  )
}

function Gargoyle({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.3 + position[0]) * 0.05
    }
  })
  return (
    <group position={position}>
      {/* plinth */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.7, 0.8, 0.7]} />
        <meshStandardMaterial color="#2a3142" roughness={0.95} />
      </mesh>
      {/* gargoyle body */}
      <group ref={ref} position={[0, 1.0, 0]}>
        <mesh>
          <dodecahedronGeometry args={[0.35, 0]} />
          <meshStandardMaterial color="#5a5e6e" roughness={0.95} />
        </mesh>
        {/* glowing eyes */}
        <mesh position={[-0.08, 0.05, 0.28]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
        </mesh>
        <mesh position={[0.08, 0.05, 0.28]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
        </mesh>
        {/* horns */}
        <mesh position={[-0.18, 0.22, 0]} rotation={[0, 0, -0.5]}>
          <coneGeometry args={[0.05, 0.22, 4]} />
          <meshStandardMaterial color="#3a3e4a" roughness={1} />
        </mesh>
        <mesh position={[0.18, 0.22, 0]} rotation={[0, 0, 0.5]}>
          <coneGeometry args={[0.05, 0.22, 4]} />
          <meshStandardMaterial color="#3a3e4a" roughness={1} />
        </mesh>
        <pointLight color="#ff3b3b" intensity={0.8} distance={2} />
      </group>
    </group>
  )
}

function FloatingRunes() {
  const runes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        seed: i,
        radius: 2.2 + (i % 4) * 0.6,
        speed: 0.15 + (i % 3) * 0.05,
        phase: (i / 14) * Math.PI * 2,
        height: 1 + Math.sin(i * 1.7) * 1.4,
        color: ['#7dc7ff', '#ff8a3c', '#ffd166', '#7c3bff'][i % 4],
      })),
    [],
  )
  return (
    <>
      {runes.map((r) => (
        <Rune key={r.seed} {...r} />
      ))}
    </>
  )
}

function Rune({
  radius,
  speed,
  phase,
  height,
  color,
}: {
  radius: number
  speed: number
  phase: number
  height: number
  color: string
}) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime * speed + phase
    ref.current.position.set(Math.cos(t) * radius, height + Math.sin(t * 2) * 0.2, Math.sin(t) * radius - 4)
    ref.current.rotation.y += 0.02
    ref.current.rotation.x += 0.01
  })
  return (
    <Float speed={1.4} floatIntensity={0.4}>
      <mesh ref={ref}>
        <octahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
    </Float>
  )
}

function DungeonFloor() {
  // Long stone-tile floor leading toward the archway
  const tiles = useMemo(() => {
    const arr: { x: number; z: number; shade: number }[] = []
    const rng = (i: number) => {
      const x = Math.sin(i * 928.371) * 43758.5453
      return x - Math.floor(x)
    }
    let i = 0
    for (let xi = -5; xi <= 5; xi++) {
      for (let zi = -8; zi <= 2; zi++) {
        arr.push({ x: xi * 0.9, z: zi * 0.9, shade: 0.85 + rng(i++) * 0.3 })
      }
    }
    return arr
  }, [])
  return (
    <group position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#0a0e1a" roughness={1} />
      </mesh>
      {tiles.map((t, i) => (
        <mesh key={i} position={[t.x, 0.005, t.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.82, 0.82]} />
          <meshStandardMaterial
            color={new THREE.Color(0.32 * t.shade, 0.36 * t.shade, 0.46 * t.shade)}
            roughness={0.95}
          />
        </mesh>
      ))}
    </group>
  )
}
