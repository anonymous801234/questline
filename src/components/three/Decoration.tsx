import type { DecorationKind } from '../../store'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Decoration({
  kind,
  position,
}: {
  kind: DecorationKind
  position: [number, number, number]
}) {
  return (
    <group position={position}>
      {kind === 'tree' && <Tree />}
      {kind === 'lantern' && <Lantern />}
      {kind === 'mushroom' && <Mushroom />}
      {kind === 'crystal' && <BigCrystal />}
      {kind === 'fountain' && <Fountain />}
      {kind === 'pet' && <Pet />}
      {kind === 'banner' && <Banner />}
      {kind === 'path' && <Path />}
      {kind === 'balloon' && <Balloon />}
      {kind === 'bonfire' && <Bonfire />}
      {kind === 'treehouse' && <Treehouse />}
      {kind === 'pond' && <Pond />}
      {kind === 'rainbow' && <Rainbow />}
      {kind === 'bunny' && <Bunny />}
      {kind === 'chime' && <Chime />}
      {kind === 'telescope' && <Telescope />}
      {kind === 'brazier' && <Brazier />}
      {kind === 'chest' && <Chest />}
      {kind === 'throne' && <Throne />}
      {kind === 'spellbook' && <Spellbook />}
      {kind === 'gargoyle_statue' && <GargoyleStatue />}
      {kind === 'crystal_ball' && <CrystalBall />}
      {kind === 'weapon_rack' && <WeaponRack />}
      {kind === 'familiar' && <Familiar />}
    </group>
  )
}

function Tree() {
  return (
    <group>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.6, 10]} />
        <meshStandardMaterial color="#7c4a1f" />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <coneGeometry args={[0.45, 0.9, 12]} />
        <meshStandardMaterial color="#4ade80" />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <coneGeometry args={[0.32, 0.6, 12]} />
        <meshStandardMaterial color="#86efac" />
      </mesh>
    </group>
  )
}

function Lantern() {
  return (
    <group>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
        <meshStandardMaterial color="#444" />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={1.6} />
      </mesh>
      <pointLight color="#FFD166" intensity={2} distance={5} position={[0, 0.95, 0]} />
    </group>
  )
}

function Mushroom() {
  return (
    <group>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.3, 10]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <sphereGeometry args={[0.22, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FFADAD" emissive="#FFADAD" emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}

function BigCrystal() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.6
  })
  return (
    <group>
      <mesh ref={ref} position={[0, 0.5, 0]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color="#A0E7E5" emissive="#A0E7E5" emissiveIntensity={1.1} />
      </mesh>
      <pointLight color="#A0E7E5" intensity={2} distance={4} position={[0, 0.5, 0]} />
    </group>
  )
}

function Fountain() {
  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.5, 0.55, 0.2, 24]} />
        <meshStandardMaterial color="#BDB2FF" />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.4, 12]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#A0E7E5" emissive="#A0E7E5" emissiveIntensity={0.9} transparent opacity={0.85} />
      </mesh>
      <pointLight color="#A0E7E5" intensity={1.2} distance={4} position={[0, 0.6, 0]} />
    </group>
  )
}

function Pet() {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    ref.current.position.y = 0.3 + Math.sin(t * 2.5) * 0.1
    ref.current.rotation.y = t * 0.5
  })
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#FFC6FF" emissive="#FFC6FF" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[-0.07, 0.05, 0.18]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      <mesh position={[0.07, 0.05, 0.18]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
    </group>
  )
}

function Banner() {
  return (
    <group>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1, 8]} />
        <meshStandardMaterial color="#7c4a1f" />
      </mesh>
      <mesh position={[0.25, 0.85, 0]}>
        <boxGeometry args={[0.5, 0.3, 0.02]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

function Path() {
  return (
    <group>
      {[0, 0.5, 1, 1.5, 2].map((z, i) => (
        <mesh key={i} position={[0, 0.02, z - 1]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 12]} />
          <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  )
}

/* -------- Balloon: drifts above its anchor -------- */
function Balloon() {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    ref.current.position.y = 1.6 + Math.sin(t * 0.6) * 0.15
    ref.current.rotation.z = Math.sin(t * 0.4) * 0.1
  })
  return (
    <group>
      {/* tether */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 1.2, 6]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      <group ref={ref}>
        {/* envelope */}
        <mesh>
          <sphereGeometry args={[0.4, 24, 16]} />
          <meshStandardMaterial color="#FFADAD" />
        </mesh>
        {/* stripes */}
        <mesh position={[0, 0, 0]} scale={[1.01, 1, 0.5]}>
          <sphereGeometry args={[0.4, 24, 16]} />
          <meshStandardMaterial color="#FFD6A5" />
        </mesh>
        {/* basket */}
        <mesh position={[0, -0.55, 0]}>
          <boxGeometry args={[0.28, 0.18, 0.28]} />
          <meshStandardMaterial color="#7c4a1f" />
        </mesh>
        {/* ropes */}
        {[
          [0.13, -0.46, 0.13],
          [-0.13, -0.46, 0.13],
          [0.13, -0.46, -0.13],
          [-0.13, -0.46, -0.13],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.005, 0.005, 0.18, 4]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* -------- Bonfire: animated flame layers -------- */
function Bonfire() {
  const f1 = useRef<THREE.Mesh>(null)
  const f2 = useRef<THREE.Mesh>(null)
  const f3 = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (f1.current) f1.current.scale.set(1, 1 + Math.sin(t * 8) * 0.18, 1)
    if (f2.current) f2.current.scale.set(1, 1 + Math.sin(t * 9 + 1.4) * 0.2, 1)
    if (f3.current) f3.current.scale.set(1, 1 + Math.sin(t * 11 + 2.7) * 0.22, 1)
  })
  return (
    <group>
      {/* logs (criss-cross) */}
      <mesh position={[0, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
        <meshStandardMaterial color="#7c4a1f" />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
        <meshStandardMaterial color="#5a3818" />
      </mesh>
      {/* stones around */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.32, 0.04, Math.sin(a) * 0.32]}>
            <dodecahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial color="#888" roughness={0.9} />
          </mesh>
        )
      })}
      {/* flames */}
      <mesh ref={f3} position={[0, 0.32, 0]}>
        <coneGeometry args={[0.18, 0.5, 8]} />
        <meshBasicMaterial color="#FFADAD" toneMapped={false} transparent opacity={0.85} />
      </mesh>
      <mesh ref={f2} position={[0, 0.28, 0]}>
        <coneGeometry args={[0.13, 0.4, 8]} />
        <meshBasicMaterial color="#FFD166" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      <mesh ref={f1} position={[0, 0.22, 0]}>
        <coneGeometry args={[0.08, 0.28, 8]} />
        <meshBasicMaterial color="#fff" toneMapped={false} />
      </mesh>
      <pointLight color="#FFADAD" intensity={2.2} distance={4} position={[0, 0.4, 0]} />
    </group>
  )
}

/* -------- Treehouse: stacked shapes -------- */
function Treehouse() {
  return (
    <group>
      {/* trunk */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 1.0, 10]} />
        <meshStandardMaterial color="#6b3e16" />
      </mesh>
      {/* canopy */}
      <mesh position={[0, 1.45, 0]}>
        <coneGeometry args={[0.65, 1.1, 12]} />
        <meshStandardMaterial color="#4ade80" />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <coneGeometry args={[0.45, 0.8, 12]} />
        <meshStandardMaterial color="#86efac" />
      </mesh>
      {/* hut */}
      <mesh position={[0, 0.9, 0.18]}>
        <boxGeometry args={[0.35, 0.32, 0.28]} />
        <meshStandardMaterial color="#FFD6A5" />
      </mesh>
      {/* roof */}
      <mesh position={[0, 1.13, 0.18]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.32, 0.22, 4]} />
        <meshStandardMaterial color="#FFADAD" />
      </mesh>
      {/* window */}
      <mesh position={[0, 0.92, 0.33]}>
        <circleGeometry args={[0.05, 16]} />
        <meshBasicMaterial color="#FFD166" />
      </mesh>
      {/* ladder */}
      {[0.1, 0.25, 0.4, 0.55].map((y, i) => (
        <mesh key={i} position={[0.18, y, 0]}>
          <boxGeometry args={[0.02, 0.02, 0.18]} />
          <meshStandardMaterial color="#7c4a1f" />
        </mesh>
      ))}
      <pointLight color="#FFD166" intensity={0.8} distance={3} position={[0, 0.92, 0.33]} />
    </group>
  )
}

/* -------- Pond with floating lily -------- */
function Pond() {
  const lily = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (lily.current) lily.current.position.y = 0.06 + Math.sin(s.clock.elapsedTime) * 0.01
  })
  return (
    <group>
      {/* basin */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.04, 32]} />
        <meshStandardMaterial color="#3a5a8a" />
      </mesh>
      {/* water */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.02, 32]} />
        <meshStandardMaterial color="#A0E7E5" emissive="#A0E7E5" emissiveIntensity={0.3} transparent opacity={0.85} />
      </mesh>
      {/* lily pad */}
      <group ref={lily} position={[0.12, 0.06, 0.05]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.12, 16]} />
          <meshStandardMaterial color="#4ade80" />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#FFC6FF" emissive="#FFC6FF" emissiveIntensity={0.6} />
        </mesh>
      </group>
      <pointLight color="#A0E7E5" intensity={0.6} distance={2} position={[0, 0.2, 0]} />
    </group>
  )
}

/* -------- Rainbow arch -------- */
function Rainbow() {
  const colors = ['#FFADAD', '#FFD6A5', '#FFD166', '#A0E7E5', '#BDB2FF', '#FFC6FF']
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {colors.map((c, i) => (
        <mesh key={i} position={[0, 0, 0]}>
          <torusGeometry args={[0.7 + i * 0.06, 0.025, 8, 32, Math.PI]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.7} />
        </mesh>
      ))}
    </group>
  )
}

/* -------- Bunny: hops around -------- */
function Bunny() {
  const ref = useRef<THREE.Group>(null)
  const ear1 = useRef<THREE.Mesh>(null)
  const ear2 = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (!ref.current) return
    const hop = Math.max(0, Math.sin(t * 2.4)) * 0.18
    ref.current.position.y = hop
    ref.current.position.x = Math.sin(t * 0.6) * 0.4
    ref.current.position.z = Math.cos(t * 0.5) * 0.4
    ref.current.rotation.y = -t * 0.5
    if (ear1.current) ear1.current.rotation.x = Math.sin(t * 4) * 0.2
    if (ear2.current) ear2.current.rotation.x = Math.sin(t * 4 + 0.3) * 0.2
  })
  return (
    <group ref={ref}>
      {/* body */}
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.13, 16, 12]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      {/* head */}
      <mesh position={[0, 0.22, 0.08]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      {/* ears */}
      <mesh ref={ear1} position={[-0.04, 0.34, 0.06]}>
        <capsuleGeometry args={[0.018, 0.12, 4, 8]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      <mesh ref={ear2} position={[0.04, 0.34, 0.06]}>
        <capsuleGeometry args={[0.018, 0.12, 4, 8]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.03, 0.23, 0.16]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      <mesh position={[0.03, 0.23, 0.16]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial color="#1B1033" />
      </mesh>
      {/* tail */}
      <mesh position={[0, 0.13, -0.13]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#FFC6FF" />
      </mesh>
    </group>
  )
}

/* -------- Wind chime: sways -------- */
function Chime() {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (ref.current) ref.current.rotation.z = Math.sin(s.clock.elapsedTime * 1.5) * 0.1
  })
  return (
    <group>
      {/* hanger */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 1.1, 6]} />
        <meshStandardMaterial color="#444" />
      </mesh>
      {/* top disk */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
        <meshStandardMaterial color="#7c4a1f" />
      </mesh>
      <group ref={ref} position={[0, 0.95, 0]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.08, -0.3, Math.sin(a) * 0.08]}>
              <cylinderGeometry args={[0.018, 0.018, 0.45, 8]} />
              <meshStandardMaterial color={['#FFD166', '#A0E7E5', '#BDB2FF', '#FFC6FF'][i]} metalness={0.6} roughness={0.3} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

/* -------- Telescope: angled tube on tripod -------- */
function Telescope() {
  return (
    <group>
      {/* tripod legs */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12]}
            rotation={[Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
            <meshStandardMaterial color="#444" />
          </mesh>
        )
      })}
      {/* base */}
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {/* tube */}
      <mesh position={[0.15, 0.65, 0]} rotation={[0, 0, -Math.PI / 3]}>
        <cylinderGeometry args={[0.06, 0.07, 0.5, 16]} />
        <meshStandardMaterial color="#BDB2FF" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* lens glow */}
      <mesh position={[0.32, 0.85, 0]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={1.4} />
      </mesh>
      <pointLight color="#FFD166" intensity={0.8} distance={2.5} position={[0.32, 0.85, 0]} />
    </group>
  )
}

/* ============ DUNGEON / SANCTUM DECORATIONS ============ */

function Brazier() {
  const f1 = useRef<THREE.Mesh>(null)
  const f2 = useRef<THREE.Mesh>(null)
  const lt = useRef<THREE.PointLight>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const flick = 0.85 + Math.sin(t * 18) * 0.08 + (Math.random() - 0.5) * 0.12
    if (f1.current) f1.current.scale.set(1, flick, 1)
    if (f2.current) f2.current.scale.set(1, flick * 0.9, 1)
    if (lt.current) lt.current.intensity = 2 + flick * 0.6
  })
  return (
    <group>
      {/* tripod legs */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.16, 0.25, Math.sin(a) * 0.16]}
            rotation={[Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]}
          >
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#1a1a22" metalness={0.6} roughness={0.6} />
          </mesh>
        )
      })}
      {/* bowl */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.28, 0.18, 0.22, 12]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* coals */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.04, 12]} />
        <meshStandardMaterial color="#ff5252" emissive="#ff3b3b" emissiveIntensity={1} />
      </mesh>
      {/* flame */}
      <mesh ref={f1} position={[0, 0.85, 0]}>
        <coneGeometry args={[0.18, 0.5, 8]} />
        <meshBasicMaterial color="#ff7b1c" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      <mesh ref={f2} position={[0, 0.78, 0]}>
        <coneGeometry args={[0.1, 0.36, 8]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} />
      </mesh>
      <pointLight ref={lt} color="#ff8a3c" intensity={2.2} distance={5} position={[0, 0.8, 0]} />
    </group>
  )
}

function Chest() {
  const lid = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (!lid.current) return
    // breathing creak — lid lifts slightly
    lid.current.rotation.x = -Math.PI / 12 - Math.sin(s.clock.elapsedTime * 0.8) * 0.04
  })
  return (
    <group>
      {/* base */}
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.5, 0.32, 0.32]} />
        <meshStandardMaterial color="#5a3818" roughness={0.85} />
      </mesh>
      {/* metal bands */}
      <mesh position={[0, 0.18, 0.16]}>
        <boxGeometry args={[0.52, 0.34, 0.02]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* lid (slightly open) */}
      <group ref={lid} position={[0, 0.34, -0.16]}>
        <mesh position={[0, 0.08, 0.16]}>
          <boxGeometry args={[0.5, 0.16, 0.32]} />
          <meshStandardMaterial color="#7c4a1f" roughness={0.85} />
        </mesh>
      </group>
      {/* gold glow inside */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.4, 0.04, 0.24]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} />
      </mesh>
      <pointLight color="#ffd166" intensity={1.6} distance={2.5} position={[0, 0.4, 0]} />
    </group>
  )
}

function Throne() {
  return (
    <group>
      {/* seat */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.7, 0.16, 0.6]} />
        <meshStandardMaterial color="#1a1a22" roughness={0.7} metalness={0.3} />
      </mesh>
      {/* legs */}
      {[
        [-0.3, 0.2, -0.25],
        [0.3, 0.2, -0.25],
        [-0.3, 0.2, 0.25],
        [0.3, 0.2, 0.25],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.08, 0.4, 0.08]} />
          <meshStandardMaterial color="#1a1a22" />
        </mesh>
      ))}
      {/* tall back */}
      <mesh position={[0, 1.05, -0.28]}>
        <boxGeometry args={[0.7, 1.3, 0.08]} />
        <meshStandardMaterial color="#1a1a22" roughness={0.7} metalness={0.3} />
      </mesh>
      {/* spikes on top */}
      {[-0.25, -0.08, 0.08, 0.25].map((x, i) => (
        <mesh key={i} position={[x, 1.78, -0.28]}>
          <coneGeometry args={[0.05, 0.24, 4]} />
          <meshStandardMaterial color="#3a3a4a" metalness={0.6} />
        </mesh>
      ))}
      {/* gold rim */}
      <mesh position={[0, 0.5, -0.24]}>
        <boxGeometry args={[0.72, 0.04, 0.04]} />
        <meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={0.5} metalness={0.8} />
      </mesh>
      {/* glowing sigil on backrest */}
      <mesh position={[0, 1.1, -0.23]}>
        <ringGeometry args={[0.13, 0.18, 6]} />
        <meshBasicMaterial color="#7c3bff" transparent opacity={0.9} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <pointLight color="#7c3bff" intensity={0.8} distance={3} position={[0, 1.1, -0.1]} />
    </group>
  )
}

function Spellbook() {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime
    ref.current.position.y = 0.5 + Math.sin(t * 1.5) * 0.08
    ref.current.rotation.y = t * 0.8
    ref.current.rotation.z = Math.sin(t * 1.2) * 0.1
  })
  return (
    <group>
      {/* lectern */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.12, 0.4, 6]} />
        <meshStandardMaterial color="#5a3818" />
      </mesh>
      {/* book */}
      <group ref={ref}>
        <mesh rotation={[Math.PI / 2.2, 0, 0]}>
          <boxGeometry args={[0.32, 0.05, 0.22]} />
          <meshStandardMaterial color="#2a1a4a" />
        </mesh>
        {/* glowing pages */}
        <mesh position={[0, 0, 0.01]} rotation={[Math.PI / 2.2, 0, 0]}>
          <planeGeometry args={[0.28, 0.18]} />
          <meshBasicMaterial color="#7dc7ff" transparent opacity={0.6} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <pointLight color="#7dc7ff" intensity={1.2} distance={3} position={[0, 0.5, 0]} />
    </group>
  )
}

function GargoyleStatue() {
  return (
    <group>
      {/* plinth */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#2a3142" roughness={0.95} />
      </mesh>
      {/* body */}
      <mesh position={[0, 0.7, 0]}>
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#5a5e6e" roughness={0.95} />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.07, 0.74, 0.24]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
      </mesh>
      <mesh position={[0.07, 0.74, 0.24]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
      </mesh>
      {/* horns */}
      <mesh position={[-0.16, 0.92, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.05, 0.22, 4]} />
        <meshStandardMaterial color="#3a3e4a" />
      </mesh>
      <mesh position={[0.16, 0.92, 0]} rotation={[0, 0, 0.5]}>
        <coneGeometry args={[0.05, 0.22, 4]} />
        <meshStandardMaterial color="#3a3e4a" />
      </mesh>
      <pointLight color="#ff3b3b" intensity={0.6} distance={2} position={[0, 0.74, 0]} />
    </group>
  )
}

function CrystalBall() {
  const ball = useRef<THREE.Mesh>(null)
  const mist = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (ball.current) ball.current.rotation.y = t * 0.6
    if (mist.current) mist.current.rotation.y = -t * 0.4
  })
  return (
    <group>
      {/* stand */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.18, 0.22, 0.06, 8]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.7} />
      </mesh>
      {/* claws */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.14, 0.28, Math.sin(a) * 0.14]}
            rotation={[0, -a, 0]}
          >
            <coneGeometry args={[0.04, 0.16, 4]} />
            <meshStandardMaterial color="#3a3a4a" metalness={0.6} />
          </mesh>
        )
      })}
      {/* orb */}
      <mesh ref={ball} position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.18, 24, 16]} />
        <meshStandardMaterial color="#7c3bff" emissive="#7c3bff" emissiveIntensity={0.7} transparent opacity={0.85} />
      </mesh>
      {/* inner mist */}
      <mesh ref={mist} position={[0, 0.45, 0]} scale={0.85}>
        <sphereGeometry args={[0.18, 16, 12]} />
        <meshBasicMaterial color="#ffd166" transparent opacity={0.18} wireframe />
      </mesh>
      <pointLight color="#7c3bff" intensity={1.6} distance={3} position={[0, 0.45, 0]} />
    </group>
  )
}

function WeaponRack() {
  return (
    <group>
      {/* frame */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#5a3818" />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#5a3818" />
      </mesh>
      <mesh position={[-0.28, 0.275, 0]}>
        <boxGeometry args={[0.04, 0.5, 0.04]} />
        <meshStandardMaterial color="#5a3818" />
      </mesh>
      <mesh position={[0.28, 0.275, 0]}>
        <boxGeometry args={[0.04, 0.5, 0.04]} />
        <meshStandardMaterial color="#5a3818" />
      </mesh>
      {/* sword */}
      <group position={[-0.15, 0.275, 0.05]}>
        <mesh>
          <boxGeometry args={[0.04, 0.45, 0.02]} />
          <meshStandardMaterial color="#cccccc" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.26, 0]}>
          <boxGeometry args={[0.12, 0.04, 0.04]} />
          <meshStandardMaterial color="#5a3818" />
        </mesh>
      </group>
      {/* axe */}
      <group position={[0.05, 0.275, 0.05]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.45, 6]} />
          <meshStandardMaterial color="#5a3818" />
        </mesh>
        <mesh position={[0.06, 0.18, 0]}>
          <boxGeometry args={[0.12, 0.1, 0.02]} />
          <meshStandardMaterial color="#888" metalness={0.8} />
        </mesh>
      </group>
      {/* staff with crystal */}
      <group position={[0.18, 0.275, 0.05]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
          <meshStandardMaterial color="#3a2a5a" />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <octahedronGeometry args={[0.07, 0]} />
          <meshStandardMaterial color="#7dc7ff" emissive="#7dc7ff" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  )
}

function Familiar() {
  const ref = useRef<THREE.Group>(null)
  const wing1 = useRef<THREE.Mesh>(null)
  const wing2 = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (!ref.current) return
    // figure-8 around an anchor
    const a = 0.7
    const denom = 1 + Math.sin(t) * Math.sin(t)
    ref.current.position.set(
      (a * Math.cos(t)) / denom,
      0.7 + Math.sin(t * 2) * 0.2,
      (a * Math.cos(t) * Math.sin(t)) / denom,
    )
    ref.current.rotation.y = Math.atan2(-Math.sin(t), Math.cos(t)) + Math.PI / 2
    const flap = Math.sin(t * 14) * 0.7
    if (wing1.current) wing1.current.rotation.z = flap
    if (wing2.current) wing2.current.rotation.z = -flap
  })
  return (
    <group ref={ref}>
      {/* body */}
      <mesh>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color="#1a1a22" emissive="#7c3bff" emissiveIntensity={0.5} />
      </mesh>
      {/* glowing eyes */}
      <mesh position={[-0.04, 0.02, 0.08]}>
        <sphereGeometry args={[0.018, 6, 6]} />
        <meshBasicMaterial color="#7c3bff" toneMapped={false} />
      </mesh>
      <mesh position={[0.04, 0.02, 0.08]}>
        <sphereGeometry args={[0.018, 6, 6]} />
        <meshBasicMaterial color="#7c3bff" toneMapped={false} />
      </mesh>
      {/* wings — triangular */}
      <mesh ref={wing1} position={[0.08, 0, 0]}>
        <planeGeometry args={[0.2, 0.12]} />
        <meshStandardMaterial color="#1a1a22" side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={wing2} position={[-0.08, 0, 0]}>
        <planeGeometry args={[0.2, 0.12]} />
        <meshStandardMaterial color="#1a1a22" side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#7c3bff" intensity={0.8} distance={2} />
    </group>
  )
}
