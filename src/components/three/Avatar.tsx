import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AvatarKind } from '../../store'

const PALETTE: Record<AvatarKind, { body: string; accent: string; eye: string }> = {
  peach: { body: '#FFD6A5', accent: '#FFADAD', eye: '#1B1033' },
  mint: { body: '#A0E7E5', accent: '#BDB2FF', eye: '#1B1033' },
  lavender: { body: '#BDB2FF', accent: '#FFC6FF', eye: '#1B1033' },
}

interface Props {
  kind: AvatarKind
  position?: [number, number, number]
  scale?: number
  bouncy?: boolean
}

export default function Avatar({ kind, position = [0, 0, 0], scale = 1, bouncy = true }: Props) {
  const ref = useRef<THREE.Group>(null)
  const { body, accent, eye } = PALETTE[kind]

  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    if (bouncy) {
      ref.current.position.y = position[1] + Math.sin(t * 2) * 0.08
      ref.current.rotation.y = Math.sin(t * 0.4) * 0.2
    }
  })

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* body — rounded teardrop */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.45, 32, 32]} />
        <meshStandardMaterial color={body} roughness={0.45} />
      </mesh>
      {/* belly highlight */}
      <mesh position={[0, 0.35, 0.32]}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.35} />
      </mesh>
      {/* hat / accent */}
      <mesh position={[0, 0.95, 0]}>
        <coneGeometry args={[0.28, 0.45, 24]} />
        <meshStandardMaterial color={accent} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.8} />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.13, 0.5, 0.4]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color={eye} />
      </mesh>
      <mesh position={[0.13, 0.5, 0.4]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color={eye} />
      </mesh>
      {/* feet */}
      <mesh position={[-0.18, 0.05, 0.05]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <mesh position={[0.18, 0.05, 0.05]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <pointLight color={body} intensity={0.5} distance={3} position={[0, 0.6, 0]} />
    </group>
  )
}
