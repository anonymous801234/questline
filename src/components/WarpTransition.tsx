import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { motion } from 'framer-motion'

const DURATION_MS = 2400

export default function WarpTransition({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const id = setTimeout(onComplete, DURATION_MS)
    return () => clearTimeout(id)
  }, [onComplete])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ opacity: { duration: 0.55, ease: 'easeOut' } }}
      className="fixed inset-0 z-[10000] bg-black overflow-hidden"
    >
      <Canvas camera={{ position: [0, 0, 0], fov: 75 }}>
        <color attach="background" args={['#0d0820']} />
        <ambientLight intensity={0.3} />
        <WarpScene />
      </Canvas>

      {/* Vignette + chromatic flash overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.2, 0.6, 1, 0] }}
        transition={{ duration: DURATION_MS / 1000, times: [0, 0.3, 0.7, 0.85, 1] }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255,255,255,0.9) 0%, rgba(255,209,102,0.3) 30%, transparent 70%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Edge vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle at center, transparent 30%, rgba(13,8,32,0.9) 100%)' }}
      />

      {/* Caption */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
        transition={{ duration: DURATION_MS / 1000, times: [0, 0.15, 0.7, 1] }}
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
      >
        <div className="text-[10px] md:text-xs font-mono uppercase tracking-[0.4em] text-white/60 mb-2">
          Opening the gate
        </div>
        <div className="font-display text-3xl md:text-5xl font-bold shimmer-text">
          Descending the tower
        </div>
        <div className="text-xs font-mono text-white/40 mt-3">// chamber · 01 ·</div>
      </motion.div>
    </motion.div>
  )
}

/* ---------------- 3D warp tunnel ---------------- */

function WarpScene() {
  const { camera } = useThree()
  const start = useRef(performance.now())
  const groupRef = useRef<THREE.Group>(null)
  const ringsRef = useRef<THREE.Group>(null)

  // Streak lines flying past the camera
  const streaks = useMemo(() => {
    const arr: { pos: THREE.Vector3; speed: number; color: THREE.Color; len: number }[] = []
    const palette = ['#ff8a3c', '#7c3bff', '#7dc7ff', '#ff3b6b', '#ffd166']
    for (let i = 0; i < 180; i++) {
      const angle = Math.random() * Math.PI * 2
      const r = 0.6 + Math.random() * 4.5
      arr.push({
        pos: new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, -Math.random() * 80),
        speed: 30 + Math.random() * 80,
        color: new THREE.Color(palette[Math.floor(Math.random() * palette.length)]),
        len: 1 + Math.random() * 4,
      })
    }
    return arr
  }, [])

  useFrame((_, dt) => {
    const t = (performance.now() - start.current) / DURATION_MS // 0..1
    const accel = Math.min(1, t * 2.4) // ramp up early

    // camera FOV pulse for warp feel
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = 75 + accel * 50 - Math.max(0, t - 0.85) * 80
    cam.updateProjectionMatrix()
    cam.position.z += dt * (10 + accel * 80)
    cam.rotation.z += dt * 0.4

    // streak speed
    if (groupRef.current) {
      groupRef.current.children.forEach((mesh, i) => {
        const s = streaks[i]
        s.pos.z += dt * s.speed * (0.5 + accel * 4)
        if (s.pos.z > camera.position.z + 4) {
          s.pos.z = camera.position.z - 80 - Math.random() * 40
          const angle = Math.random() * Math.PI * 2
          const r = 0.6 + Math.random() * 4.5
          s.pos.x = Math.cos(angle) * r
          s.pos.y = Math.sin(angle) * r
        }
        mesh.position.copy(s.pos)
        mesh.scale.set(0.04, 0.04, s.len * (0.5 + accel * 3))
      })
    }

    // tunnel rings
    if (ringsRef.current) {
      ringsRef.current.rotation.z += dt * 1.2
    }
  })

  return (
    <>
      {/* radial point light from where we're flying to */}
      <pointLight position={[0, 0, -40]} intensity={5} color="#ff8a3c" distance={120} />

      <group ref={groupRef}>
        {streaks.map((s, i) => (
          <mesh key={i} position={s.pos}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color={s.color} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* concentric rings rushing past */}
      <group ref={ringsRef}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} position={[0, 0, -i * 8 - 4]} rotation={[0, 0, i * 0.3]}>
            <torusGeometry args={[3 + (i % 3) * 0.5, 0.04, 8, 64]} />
            <meshBasicMaterial
              color={['#ff8a3c', '#7c3bff', '#7dc7ff'][i % 3]}
              toneMapped={false}
              transparent
              opacity={0.7}
            />
          </mesh>
        ))}
      </group>

      {/* central white singularity that grows */}
      <Singularity />
    </>
  )
}

function Singularity() {
  const ref = useRef<THREE.Mesh>(null)
  const start = useRef(performance.now())
  useFrame(() => {
    const t = (performance.now() - start.current) / DURATION_MS
    if (!ref.current) return
    const cam = ref.current.parent?.parent as any
    const camZ = cam?.position?.z ?? 0
    ref.current.position.set(0, 0, camZ - 30 + t * 26)
    const scale = 0.4 + t * t * 14
    ref.current.scale.setScalar(scale)
    const mat = ref.current.material as THREE.MeshBasicMaterial
    mat.opacity = Math.min(1, t * 1.5)
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0} toneMapped={false} />
    </mesh>
  )
}
