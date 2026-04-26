import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ---------------- Sky Fish (koi) ---------------- */
// A small koi-style fish that swims along a smooth orbit, body wiggles like a tail.

interface SkyFishProps {
  radius?: number
  height?: number
  speed?: number
  phase?: number
  color?: string
  accent?: string
  scale?: number
}

export function SkyFish({
  radius = 5,
  height = 1.2,
  speed = 0.25,
  phase = 0,
  color = '#FFADAD',
  accent = '#FFD6A5',
  scale = 1,
}: SkyFishProps) {
  const ref = useRef<THREE.Group>(null)
  const tailRef = useRef<THREE.Mesh>(null)

  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime * speed + phase
    const x = Math.cos(t) * radius
    const z = Math.sin(t) * radius
    const y = height + Math.sin(t * 2) * 0.4
    ref.current.position.set(x, y, z)
    // Face along velocity (tangent of circle)
    ref.current.rotation.y = -t + Math.PI / 2
    // Tail wiggle
    if (tailRef.current) tailRef.current.rotation.y = Math.sin(s.clock.elapsedTime * 6 + phase) * 0.6
    // Body sway
    ref.current.rotation.z = Math.sin(s.clock.elapsedTime * 3 + phase) * 0.15
  })

  return (
    <group ref={ref} scale={scale}>
      {/* body */}
      <mesh>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {/* belly stripe */}
      <mesh position={[0, -0.05, 0]} scale={[0.95, 0.4, 1]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      {/* head bump */}
      <mesh position={[0, 0, 0.18]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {/* eye */}
      <mesh position={[0.08, 0.04, 0.22]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      <mesh position={[-0.08, 0.04, 0.22]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      {/* dorsal fin */}
      <mesh position={[0, 0.18, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.08, 0.18, 4]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* tail group (wiggles) */}
      <group ref={tailRef as any} position={[0, 0, -0.22]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.14, 0.22, 6]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      </group>
      {/* side fins */}
      <mesh position={[0.18, -0.04, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <coneGeometry args={[0.06, 0.14, 4]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <mesh position={[-0.18, -0.04, 0]} rotation={[0, 0, Math.PI / 4]}>
        <coneGeometry args={[0.06, 0.14, 4]} />
        <meshStandardMaterial color={accent} />
      </mesh>
    </group>
  )
}

/* ---------------- Butterfly ---------------- */
// Flits in a figure-8 path, wings flap.

interface ButterflyProps {
  center?: [number, number, number]
  scale?: number
  speed?: number
  phase?: number
  color?: string
}

export function Butterfly({
  center = [0, 1.5, 0],
  scale = 1,
  speed = 0.6,
  phase = 0,
  color = '#FFC6FF',
}: ButterflyProps) {
  const ref = useRef<THREE.Group>(null)
  const leftWing = useRef<THREE.Mesh>(null)
  const rightWing = useRef<THREE.Mesh>(null)

  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime * speed + phase
    // Lemniscate (figure-8)
    const a = 1.4
    const denom = 1 + Math.sin(t) * Math.sin(t)
    const x = (a * Math.cos(t)) / denom
    const z = (a * Math.cos(t) * Math.sin(t)) / denom
    const y = Math.sin(t * 2) * 0.4
    ref.current.position.set(center[0] + x, center[1] + y, center[2] + z)
    ref.current.rotation.y = Math.atan2(-Math.sin(t), Math.cos(t)) + Math.PI / 2

    const flap = Math.sin(s.clock.elapsedTime * 14 + phase) * 0.9
    if (leftWing.current) leftWing.current.rotation.y = flap
    if (rightWing.current) rightWing.current.rotation.y = -flap
  })

  return (
    <group ref={ref} scale={scale}>
      {/* body */}
      <mesh>
        <capsuleGeometry args={[0.025, 0.12, 4, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      {/* wings — two flat planes that flap */}
      <mesh ref={leftWing} position={[0.05, 0, 0]}>
        <planeGeometry args={[0.22, 0.18]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.95} />
      </mesh>
      <mesh ref={rightWing} position={[-0.05, 0, 0]}>
        <planeGeometry args={[0.22, 0.18]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.95} />
      </mesh>
    </group>
  )
}

/* ---------------- Snail ---------------- */
// Inches forward on top of a small platform.

interface SnailProps {
  position?: [number, number, number]
  scale?: number
  color?: string
  shellColor?: string
}

export function Snail({
  position = [0, 0, 0],
  scale = 1,
  color = '#FFD6A5',
  shellColor = '#BDB2FF',
}: SnailProps) {
  const ref = useRef<THREE.Group>(null)
  const antennaL = useRef<THREE.Mesh>(null)
  const antennaR = useRef<THREE.Mesh>(null)
  const startX = useRef(position[0])

  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    // small back-and-forth crawl
    ref.current.position.x = startX.current + Math.sin(t * 0.4) * 0.4
    ref.current.position.y = position[1] + Math.abs(Math.sin(t * 4)) * 0.02
    if (antennaL.current) antennaL.current.rotation.x = Math.sin(t * 1.2) * 0.2
    if (antennaR.current) antennaR.current.rotation.x = Math.cos(t * 1.4) * 0.2
  })

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* foot — stretched ellipsoid */}
      <mesh position={[0, 0.06, 0]} scale={[1.4, 0.4, 0.6]}>
        <sphereGeometry args={[0.12, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {/* head */}
      <mesh position={[0.16, 0.12, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* eye stalks */}
      <mesh ref={antennaL} position={[0.18, 0.18, 0.04]}>
        <cylinderGeometry args={[0.005, 0.005, 0.1, 6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh ref={antennaR} position={[0.18, 0.18, -0.04]}>
        <cylinderGeometry args={[0.005, 0.005, 0.1, 6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0.18, 0.24, 0.04]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      <mesh position={[0.18, 0.24, -0.04]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      {/* shell — torus + sphere swirl */}
      <mesh position={[-0.04, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.11, 0.06, 12, 24]} />
        <meshStandardMaterial color={shellColor} roughness={0.4} />
      </mesh>
      <mesh position={[-0.04, 0.16, 0]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color={shellColor} roughness={0.4} />
      </mesh>
    </group>
  )
}

/* ---------------- Jellyfish (drifts gently) ---------------- */
export function SkyJelly({
  position = [0, 0, 0],
  color = '#A0E7E5',
  scale = 1,
  phase = 0,
}: {
  position?: [number, number, number]
  color?: string
  scale?: number
  phase?: number
}) {
  const ref = useRef<THREE.Group>(null)
  const tentacles = useMemo(() => Array.from({ length: 8 }), [])
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime + phase
    ref.current.position.y = position[1] + Math.sin(t * 0.7) * 0.3
    ref.current.children.forEach((c, i) => {
      if (i === 0) return
      c.rotation.x = Math.sin(t * 1.2 + i) * 0.3
    })
  })
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.35, 24, 16, 0, Math.PI * 2, 0, Math.PI / 1.7]} />
        <meshStandardMaterial color={color} transparent opacity={0.7} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      {tentacles.map((_, i) => {
        const a = (i / tentacles.length) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.18, -0.2, Math.sin(a) * 0.18]}>
            <cylinderGeometry args={[0.008, 0.005, 0.5, 6]} />
            <meshStandardMaterial color={color} transparent opacity={0.6} />
          </mesh>
        )
      })}
      <pointLight color={color} intensity={0.6} distance={3} />
    </group>
  )
}
