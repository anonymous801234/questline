import * as THREE from 'three'
import { useMemo } from 'react'

interface Props {
  position?: [number, number, number]
  scale?: number
  colorTop?: string
  colorSide?: string
}

// A simple "floating island": a flat top disk + an inverted cone underside.
export default function Island({ position = [0, 0, 0], scale = 1, colorTop = '#A0E7E5', colorSide = '#BDB2FF' }: Props) {
  const treeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.7 }), [])
  return (
    <group position={position} scale={scale}>
      {/* top */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.2, 0.25, 32]} />
        <meshStandardMaterial color={colorTop} roughness={0.6} />
      </mesh>
      {/* underside cone */}
      <mesh position={[0, -0.7, 0]}>
        <coneGeometry args={[1.2, 1.4, 24]} />
        <meshStandardMaterial color={colorSide} roughness={0.8} />
      </mesh>
      {/* tree */}
      <group position={[0.3, 0.2, 0.2]}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.3, 8]} />
          <meshStandardMaterial color="#7c4a1f" />
        </mesh>
        <mesh position={[0, 0.55, 0]} material={treeMat}>
          <coneGeometry args={[0.25, 0.5, 8]} />
        </mesh>
      </group>
      {/* crystal */}
      <mesh position={[-0.4, 0.35, -0.1]} rotation={[0, 0.3, 0.2]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.6} />
      </mesh>
    </group>
  )
}
