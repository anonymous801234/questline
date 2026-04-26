import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Sparkles, Trail } from '@react-three/drei'
import * as THREE from 'three'
import { motion, AnimatePresence } from 'framer-motion'
import HandCam from './HandCam'
import Avatar from './three/Avatar'
import { useHandTracking, type HandState } from '../hooks/useHandTracking'
import { useStore } from '../store'
import { playSfx } from '../audio'

const ENTRY_COST = 50
const ARENA_RADIUS = 8
const PLAYER_HP_MAX = 100

type EnemyKind = 'wisp' | 'gargoyle' | 'boss'
interface Enemy {
  id: number
  kind: EnemyKind
  pos: THREE.Vector3
  hp: number
  maxHp: number
  speed: number
  damage: number
  reward: number
}
interface Projectile {
  id: number
  pos: THREE.Vector3
  vel: THREE.Vector3
  damage: number
  born: number
}
interface Popup {
  id: number
  pos: THREE.Vector3
  text: string
  color: string
  born: number
}
type SkillId = 'shoot' | 'blast' | 'shield' | 'ult'

const SKILL_DEFS: Record<
  SkillId,
  { name: string; emoji: string; gesture: string; cooldown: number; color: string }
> = {
  shoot: { name: 'Bolt', emoji: '⚡', gesture: '👌 pinch', cooldown: 0.35, color: '#ffd166' },
  blast: { name: 'Nova', emoji: '🔥', gesture: '✋ palm', cooldown: 4, color: '#ff3b3b' },
  shield: { name: 'Aegis', emoji: '🛡️', gesture: '✊ fist', cooldown: 8, color: '#7c3bff' },
  ult: { name: 'Ult', emoji: '💥', gesture: '👍 thumbs', cooldown: 25, color: '#3bd16f' },
}

export default function Realm({ onExit }: { onExit: () => void }) {
  const [stage, setStage] = useState<'gate' | 'playing' | 'recap'>('gate')
  const { spendCoins, addCoins, coins, avatar } = useStore()
  const { stateRef, landmarksRef, stream, ready, error } = useHandTracking(stage === 'playing' || stage === 'gate')

  // Live game state held in refs (drives rendering); React state is for HUD echo only
  const gameRef = useRef<GameState>({
    hp: PLAYER_HP_MAX,
    score: 0,
    kills: 0,
    bestCombo: 0,
    combo: 0,
    timeLeft: 90,
    enemies: [],
    projectiles: [],
    popups: [],
    cooldowns: { shoot: 0, blast: 0, shield: 0, ult: 0 },
    shieldUntil: 0,
    nextEnemyId: 0,
    nextProjId: 0,
    nextPopupId: 0,
    bossEvery: 30,
    sinceBoss: 0,
    spawnRate: 1.4,
    sinceSpawn: 0,
    over: false,
    lastDamageTime: 0,
  })
  const [hud, setHud] = useState({
    hp: PLAYER_HP_MAX,
    score: 0,
    kills: 0,
    combo: 0,
    timeLeft: 90,
    cd: { shoot: 0, blast: 0, shield: 0, ult: 0 },
    boss: null as { name: string; hp: number; maxHp: number } | null,
    shielded: false,
    bossWarning: false,
  })

  const enter = () => {
    if (!spendCoins(ENTRY_COST)) return
    gameRef.current = createInitialGameState()
    setStage('playing')
  }

  // Tick HUD echo
  useEffect(() => {
    if (stage !== 'playing') return
    const id = setInterval(() => {
      const g = gameRef.current
      const boss = g.enemies.find((e) => e.kind === 'boss')
      setHud({
        hp: g.hp,
        score: g.score,
        kills: g.kills,
        combo: g.combo,
        timeLeft: Math.ceil(g.timeLeft),
        cd: { ...g.cooldowns },
        boss: boss ? { name: 'Procrastination Wraith', hp: boss.hp, maxHp: boss.maxHp } : null,
        shielded: performance.now() / 1000 < g.shieldUntil,
        bossWarning: g.sinceBoss > g.bossEvery - 3 && !boss,
      })
      if (g.over) {
        const reward = Math.round(g.score * 0.4 + g.bestCombo * 5)
        addCoins(reward)
        setStage('recap')
      }
    }, 100)
    return () => clearInterval(id)
  }, [stage, addCoins])

  return (
    <div className="fixed inset-0 z-30 select-none">
      <Canvas shadows camera={{ position: [0, 11, 7], fov: 45 }}>
        <color attach="background" args={['#070a14']} />
        <fog attach="fog" args={['#0a1428', 14, 28]} />
        <ambientLight intensity={0.18} color="#5a78a8" />
        {/* moonlight rim */}
        <directionalLight position={[-6, 12, -4]} intensity={0.5} color="#7dc7ff" castShadow shadow-mapSize={[2048, 2048]} />
        {/* central spell glow */}
        <pointLight position={[0, 4, 0]} intensity={0.8} color="#7dc7ff" distance={14} />
        <Sparkles count={80} scale={[18, 4, 18]} size={2} speed={0.3} color="#7dc7ff" />

        <Arena />

        {stage === 'playing' && (
          <Battle
            avatarKind={avatar}
            stateRef={stateRef}
            gameRef={gameRef}
          />
        )}
        {stage !== 'playing' && (
          <group position={[0, 0.05, 0]}>
            <Avatar kind={avatar} />
          </group>
        )}
      </Canvas>

      {/* Webcam preview with skeleton */}
      {(stage === 'playing' || stage === 'gate') && stream && (
        <HandCam stream={stream} landmarksRef={landmarksRef} />
      )}

      {/* ------- HUD ------- */}
      {stage === 'playing' && (
        <>
          {/* Top-left: HP bar + score */}
          <div className="absolute top-4 left-4 w-72 pointer-events-none">
            <div className="glass p-2.5">
              <div className="flex items-center gap-2">
                <div className={`text-xs font-mono ${hud.hp < 30 ? 'text-sky2 animate-pulse' : 'text-white/70'}`}>
                  HP
                </div>
                <div
                  className="flex-1 h-4 rounded-sm overflow-hidden border-2 border-black/60 relative"
                  style={{
                    background: 'linear-gradient(180deg, #1a1a22, #0a0a14)',
                    boxShadow: 'inset 0 0 6px rgba(0,0,0,0.8)',
                  }}
                >
                  <motion.div
                    animate={{ width: `${(hud.hp / PLAYER_HP_MAX) * 100}%` }}
                    transition={{ type: 'tween', duration: 0.2 }}
                    className="h-full relative"
                    style={{
                      background: 'linear-gradient(180deg, #ff5252 0%, #c41616 60%, #7a0808 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.4)',
                    }}
                  >
                    {/* chevron pattern */}
                    <div
                      className="absolute inset-0 opacity-30"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(135deg, transparent 0 6px, rgba(255,255,255,0.4) 6px 7px)',
                      }}
                    />
                  </motion.div>
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-white drop-shadow">
                    {hud.hp} / {PLAYER_HP_MAX}
                  </div>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-3 text-[11px] font-mono">
                <span className="text-gold">💎 {hud.score}</span>
                <span className="text-white/60">⚔ {hud.kills}</span>
                <span className={hud.combo >= 5 ? 'text-sky5' : 'text-white/60'}>×{hud.combo}</span>
              </div>
            </div>
          </div>

          {/* Top-center: Boss bar */}
          <AnimatePresence>
            {hud.boss && (
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="absolute top-4 left-1/2 -translate-x-1/2 w-[min(440px,80vw)] pointer-events-none"
              >
                <div className="glass p-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="text-sky5 flex items-center gap-1">
                      <span className="text-xs">💀</span> {hud.boss.name}
                    </span>
                    <div className="flex gap-0.5">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <span key={i} className="text-gold text-[9px]">★</span>
                      ))}
                    </div>
                  </div>
                  <div
                    className="h-4 rounded-sm overflow-hidden border-2 border-black/60 relative"
                    style={{
                      background: 'linear-gradient(180deg, #1a1a22, #0a0a14)',
                      boxShadow: 'inset 0 0 6px rgba(0,0,0,0.8)',
                    }}
                  >
                    <motion.div
                      animate={{ width: `${(hud.boss.hp / hud.boss.maxHp) * 100}%` }}
                      className="h-full relative"
                      style={{
                        background: 'linear-gradient(180deg, #ff5252 0%, #c41616 60%, #7a0808 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
                      }}
                    >
                      <div
                        className="absolute inset-0 opacity-30"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(135deg, transparent 0 6px, rgba(255,255,255,0.4) 6px 7px)',
                        }}
                      />
                    </motion.div>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-white drop-shadow">
                      {hud.boss.hp} / {hud.boss.maxHp}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top-right: mini-map + timer */}
          <div className="absolute top-4 right-4 pointer-events-none">
            <div className="glass p-2 w-36">
              <div className="flex items-center justify-between text-[10px] font-mono text-white/60 mb-1.5">
                <span>RADAR</span>
                <span className={hud.timeLeft <= 10 ? 'text-sky2 animate-pulse' : 'text-gold'}>
                  ⏱ {hud.timeLeft}s
                </span>
              </div>
              <MiniMap gameRef={gameRef} />
            </div>
          </div>

          {/* Boss warning */}
          <AnimatePresence>
            {hud.bossWarning && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0.9, 1.1, 1, 1.05] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2 }}
                className="absolute top-1/4 left-1/2 -translate-x-1/2 pointer-events-none"
              >
                <div className="font-display text-3xl md:text-5xl font-bold text-sky5 tracking-widest"
                     style={{ textShadow: '0 0 20px #FFC6FF, 0 0 40px #FFC6FF' }}>
                  ⚠ BOSS INCOMING
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom-left: gesture indicator */}
          <div className="absolute bottom-6 left-6 pointer-events-none">
            <div className="glass p-3 w-32">
              <div className="text-[9px] font-mono uppercase tracking-widest text-white/50 mb-1">Gesture</div>
              <GestureIndicator stateRef={stateRef} ready={ready} />
            </div>
          </div>

          {/* Bottom-right: skill buttons with cooldowns */}
          <div className="absolute bottom-6 right-6 flex items-end gap-3 pointer-events-none">
            {(['shield', 'blast', 'ult', 'shoot'] as SkillId[]).map((id, i) => (
              <SkillButton key={id} id={id} cd={hud.cd[id]} big={i === 3} />
            ))}
          </div>

          {/* Bottom-center: shield indicator + tip ribbon (first 6s) */}
          {hud.shielded && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glass px-3 py-1.5 text-xs text-sky4 font-mono pointer-events-none">
              🛡️ AEGIS ACTIVE
            </div>
          )}
        </>
      )}

      <button
        onClick={onExit}
        className="absolute top-4 left-1/2 -translate-x-1/2 btn-ghost text-xs"
        style={{ display: stage === 'playing' ? 'block' : 'none' }}
      >
        Leave Dungeon
      </button>

      <AnimatePresence>
        {stage === 'gate' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="glass p-7 max-w-md text-center pointer-events-auto">
              <div className="text-xs uppercase tracking-widest text-white/50">Dungeon of Focus</div>
              <h2 className="font-display text-4xl font-bold mt-1">Slay your distractions</h2>
              <p className="mt-2 text-white/70 text-sm">
                Wisps and gargoyles incarnate your procrastination. Defeat the
                Procrastination Wraith for a massive payout. 90 seconds.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-left">
                {Object.entries(SKILL_DEFS).map(([k, v]) => (
                  <div key={k} className="glass px-2 py-1.5 flex items-center gap-2">
                    <div className="text-base">{v.emoji}</div>
                    <div>
                      <div className="font-mono text-white/80">{v.name}</div>
                      <div className="text-[9px] text-white/50">{v.gesture}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 text-xs text-white/50">
                {ready ? '✓ Camera ready' : 'Loading hands…'}
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  onClick={enter}
                  disabled={coins < ENTRY_COST || !ready}
                  className="btn-primary disabled:opacity-40"
                >
                  {coins < ENTRY_COST
                    ? `Need ${ENTRY_COST - coins} more mana`
                    : `Enter — ${ENTRY_COST} ✦`}
                </button>
                <button onClick={onExit} className="btn-ghost text-xs">Back to world</button>
              </div>
              <div className="text-xs text-white/50 mt-1">Wallet: ✦ {coins}</div>
            </div>
          </motion.div>
        )}

        {stage === 'recap' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="glass p-7 max-w-md text-center">
              <div className="text-5xl">{gameRef.current.hp > 0 ? '🏆' : '💀'}</div>
              <h2 className="font-display text-3xl font-bold mt-1">
                {gameRef.current.hp > 0 ? 'Dungeon cleared' : 'You fell in battle'}
              </h2>
              <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                <Stat label="score" value={hud.score} />
                <Stat label="kills" value={hud.kills} />
                <Stat label="best ×" value={gameRef.current.bestCombo} />
              </div>
              <div className="mt-3 font-mono text-gold text-lg">
                +{Math.round(hud.score * 0.4 + gameRef.current.bestCombo * 5)} ✦ earned
              </div>
              <div className="mt-5 flex gap-2 justify-center">
                <button onClick={() => setStage('gate')} className="btn-ghost text-sm">Run again</button>
                <button onClick={onExit} className="btn-primary text-sm">Back to world</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glass p-3 text-sm text-sky2">
          Camera error: {error}
        </div>
      )}
    </div>
  )
}

/* ----------- HUD subcomponents ----------- */

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="glass p-2.5">
      <div className="text-[9px] uppercase tracking-widest text-white/50">{label}</div>
      <div className="font-display text-xl font-bold text-gold">{value}</div>
    </div>
  )
}

function SkillButton({ id, cd, big }: { id: SkillId; cd: number; big?: boolean }) {
  const def = SKILL_DEFS[id]
  const ready = cd <= 0
  const pct = Math.min(1, cd / def.cooldown)
  const size = big ? 72 : 56
  return (
    <div
      className="relative pointer-events-none"
      style={{ width: size, height: size }}
      title={`${def.name} · ${def.gesture}`}
    >
      <div
        className="absolute inset-0 rounded-full border-2 transition"
        style={{
          borderColor: ready ? def.color : 'rgba(255,255,255,0.15)',
          background: ready
            ? `radial-gradient(circle at 35% 30%, ${def.color}55, ${def.color}11)`
            : 'rgba(0,0,0,0.5)',
          boxShadow: ready ? `0 0 18px ${def.color}88` : 'none',
        }}
      />
      {/* cooldown sweep */}
      {!ready && (
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="6"
            strokeDasharray={`${(1 - pct) * 289} 289`}
          />
        </svg>
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={big ? 'text-3xl' : 'text-2xl'}>{def.emoji}</div>
        {!ready && (
          <div className="text-[9px] font-mono text-white/80">{cd.toFixed(1)}</div>
        )}
      </div>
      <div className="absolute -bottom-5 left-0 right-0 text-center text-[9px] font-mono text-white/50 uppercase tracking-widest">
        {def.name}
      </div>
    </div>
  )
}

function GestureIndicator({ stateRef, ready }: { stateRef: React.MutableRefObject<HandState>; ready: boolean }) {
  const [g, setG] = useState<HandState>(stateRef.current)
  useEffect(() => {
    const id = setInterval(() => setG({ ...stateRef.current }), 100)
    return () => clearInterval(id)
  }, [stateRef])
  if (!ready) return <div className="text-xs font-mono">Loading…</div>
  const label =
    g.gesture === 'open' ? '✋ Nova' :
    g.gesture === 'pinch' ? '👌 Bolt' :
    g.gesture === 'fist' ? '✊ Aegis' :
    g.gesture === 'thumbs_up' ? '👍 Ult' : '· · ·'
  return <div className="text-sm font-mono">{label}</div>
}

function MiniMap({ gameRef }: { gameRef: React.MutableRefObject<GameState> }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 200)
    return () => clearInterval(id)
  }, [])
  const enemies = gameRef.current.enemies
  return (
    <div
      key={tick}
      className="relative w-full aspect-square rounded-full border border-white/15 overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 50%, rgba(160,231,229,0.12), rgba(0,0,0,0.5))' }}
    >
      {/* radar sweep */}
      <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
        <div
          className="absolute top-1/2 left-1/2 origin-left h-px"
          style={{
            width: '50%',
            background: 'linear-gradient(90deg, rgba(160,231,229,0.6), transparent)',
          }}
        />
      </div>
      {/* center dot (player) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gold" />
      {/* enemy dots */}
      {enemies.map((e) => {
        const x = 50 + (e.pos.x / ARENA_RADIUS) * 45
        const y = 50 + (e.pos.z / ARENA_RADIUS) * 45
        return (
          <div
            key={e.id}
            className="absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              background: e.kind === 'boss' ? '#FFC6FF' : '#FFADAD',
              boxShadow: e.kind === 'boss' ? '0 0 6px #FFC6FF' : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

/* ----------- Arena (stone dungeon) ----------- */

function Arena() {
  // Generate cobblestone tile grid
  const tiles = useMemo(() => {
    const arr: { x: number; z: number; shade: number }[] = []
    const step = 1.0
    const half = Math.ceil(ARENA_RADIUS / step) + 1
    const rng = (i: number) => {
      const x = Math.sin(i * 928.371) * 43758.5453
      return x - Math.floor(x)
    }
    let i = 0
    for (let xi = -half; xi <= half; xi++) {
      for (let zi = -half; zi <= half; zi++) {
        const x = xi * step
        const z = zi * step
        if (Math.hypot(x, z) > ARENA_RADIUS + 0.2) continue
        arr.push({ x, z, shade: 0.85 + rng(i++) * 0.3 })
      }
    }
    return arr
  }, [])

  return (
    <group>
      {/* dark base under tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[ARENA_RADIUS + 1.2, 64]} />
        <meshStandardMaterial color="#0a0e1a" roughness={1} />
      </mesh>

      {/* Cobblestone tiles — slightly varied gray-blue */}
      {tiles.map((t, i) => (
        <mesh key={i} position={[t.x, 0.01, t.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.92, 0.92]} />
          <meshStandardMaterial
            color={new THREE.Color(0.32 * t.shade, 0.36 * t.shade, 0.46 * t.shade)}
            roughness={0.9}
          />
        </mesh>
      ))}

      {/* Magic glyph circle in the center */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[2.4, 2.55, 64]} />
        <meshBasicMaterial color="#7dc7ff" transparent opacity={0.45} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
        <ringGeometry args={[2.6, 2.7, 64]} />
        <meshBasicMaterial color="#7dc7ff" transparent opacity={0.25} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>

      {/* Outer perimeter wall — low stones */}
      {Array.from({ length: 32 }).map((_, i) => {
        const a = (i / 32) * Math.PI * 2
        const r = ARENA_RADIUS + 0.4
        const h = 0.45 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.4
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * r, h / 2, Math.sin(a) * r]}
            rotation={[0, -a, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.9, h, 0.55]} />
            <meshStandardMaterial color="#3b4458" roughness={0.95} />
          </mesh>
        )
      })}

      {/* Torches — 6 around the arena */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6
        return (
          <Torch key={i} position={[Math.cos(a) * (ARENA_RADIUS - 0.5), 0, Math.sin(a) * (ARENA_RADIUS - 0.5)]} />
        )
      })}

      {/* Atmosphere — ground volumetric mist */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[ARENA_RADIUS, 64]} />
        <meshBasicMaterial color="#1a2540" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Torch({ position }: { position: [number, number, number] }) {
  const flame = useRef<THREE.Mesh>(null)
  const flame2 = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const flicker = 0.85 + Math.sin(t * 18 + position[0]) * 0.08 + (Math.random() - 0.5) * 0.1
    if (flame.current) flame.current.scale.set(1, flicker, 1)
    if (flame2.current) flame2.current.scale.set(1, flicker * 0.9, 1)
    if (light.current) light.current.intensity = 2.2 + flicker * 0.6
  })
  return (
    <group position={position}>
      {/* post */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 1.4, 6]} />
        <meshStandardMaterial color="#2a2a35" roughness={0.95} />
      </mesh>
      {/* brazier */}
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.18, 0.12, 0.18, 12]} />
        <meshStandardMaterial color="#1a1a22" roughness={0.95} metalness={0.4} />
      </mesh>
      {/* flames */}
      <mesh ref={flame} position={[0, 1.75, 0]}>
        <coneGeometry args={[0.15, 0.5, 8]} />
        <meshBasicMaterial color="#ff7b1c" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      <mesh ref={flame2} position={[0, 1.7, 0]}>
        <coneGeometry args={[0.09, 0.36, 8]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} />
      </mesh>
      <pointLight ref={light} color="#ff8a3c" intensity={2.5} distance={9} decay={2} position={[0, 1.7, 0]} />
    </group>
  )
}

/* ----------- Game state + Battle component ----------- */

interface GameState {
  hp: number
  score: number
  kills: number
  combo: number
  bestCombo: number
  timeLeft: number
  enemies: Enemy[]
  projectiles: Projectile[]
  popups: Popup[]
  cooldowns: Record<SkillId, number>
  shieldUntil: number
  nextEnemyId: number
  nextProjId: number
  nextPopupId: number
  bossEvery: number
  sinceBoss: number
  spawnRate: number
  sinceSpawn: number
  over: boolean
  lastDamageTime: number
}

function createInitialGameState(): GameState {
  return {
    hp: PLAYER_HP_MAX,
    score: 0,
    kills: 0,
    combo: 0,
    bestCombo: 0,
    timeLeft: 90,
    enemies: [],
    projectiles: [],
    popups: [],
    cooldowns: { shoot: 0, blast: 0, shield: 0, ult: 0 },
    shieldUntil: 0,
    nextEnemyId: 0,
    nextProjId: 0,
    nextPopupId: 0,
    bossEvery: 30,
    sinceBoss: 25, // first boss arrives ~5s into round
    spawnRate: 1.4,
    sinceSpawn: 0,
    over: false,
    lastDamageTime: 0,
  }
}

function Battle({
  avatarKind,
  stateRef,
  gameRef,
}: {
  avatarKind: any
  stateRef: React.MutableRefObject<HandState>
  gameRef: React.MutableRefObject<GameState>
}) {
  const playerGroup = useRef<THREE.Group>(null)
  const lastGestureRef = useRef<string>('none')
  const palmHoldRef = useRef(0)

  useFrame((_, dt) => {
    const g = gameRef.current
    if (g.over) return

    g.timeLeft -= dt
    if (g.timeLeft <= 0) {
      g.timeLeft = 0
      g.over = true
      return
    }

    // Player movement (within arena)
    const hand = stateRef.current
    if (playerGroup.current) {
      const tx = (hand.x - 0.5) * (ARENA_RADIUS - 1) * 1.6
      const tz = (hand.y - 0.5) * (ARENA_RADIUS - 1) * 1.2
      const target = new THREE.Vector3(tx, 0, tz)
      // clamp to arena
      const len = Math.hypot(target.x, target.z)
      if (len > ARENA_RADIUS - 0.6) {
        target.x = (target.x / len) * (ARENA_RADIUS - 0.6)
        target.z = (target.z / len) * (ARENA_RADIUS - 0.6)
      }
      playerGroup.current.position.x += (target.x - playerGroup.current.position.x) * Math.min(1, dt * 8)
      playerGroup.current.position.z += (target.z - playerGroup.current.position.z) * Math.min(1, dt * 8)
      // face nearest enemy
      const nearest = g.enemies
        .filter((e) => e.hp > 0)
        .sort((a, b) => a.pos.distanceTo(playerGroup.current!.position) - b.pos.distanceTo(playerGroup.current!.position))[0]
      if (nearest) {
        const dx = nearest.pos.x - playerGroup.current.position.x
        const dz = nearest.pos.z - playerGroup.current.position.z
        playerGroup.current.rotation.y = Math.atan2(dx, dz)
      }
    }

    // Cooldowns
    for (const k of Object.keys(g.cooldowns) as SkillId[]) {
      g.cooldowns[k] = Math.max(0, g.cooldowns[k] - dt)
    }

    // Gestures → skills (edge-trigger most)
    const gestureChanged = hand.gesture !== lastGestureRef.current
    const playerPos = playerGroup.current?.position ?? new THREE.Vector3()
    if (hand.gesture === 'pinch' && gestureChanged && g.cooldowns.shoot <= 0) {
      // shoot — auto-aim at nearest
      const target = g.enemies.filter((e) => e.hp > 0).sort(
        (a, b) => a.pos.distanceTo(playerPos) - b.pos.distanceTo(playerPos),
      )[0]
      if (target) {
        const dir = new THREE.Vector3().subVectors(target.pos, playerPos).setY(0).normalize()
        g.projectiles.push({
          id: g.nextProjId++,
          pos: playerPos.clone().setY(0.5),
          vel: dir.multiplyScalar(20),
          damage: 12,
          born: performance.now(),
        })
        g.cooldowns.shoot = SKILL_DEFS.shoot.cooldown
      }
    }
    if (hand.gesture === 'open') {
      palmHoldRef.current += dt
      if (palmHoldRef.current > 0.25 && g.cooldowns.blast <= 0) {
        // Nova AoE
        let hits = 0
        g.enemies.forEach((e) => {
          if (e.hp > 0 && e.pos.distanceTo(playerPos) < 3.5) {
            damageEnemy(g, e, 30, '#FFADAD')
            hits++
          }
        })
        if (hits > 0) addPopup(g, playerPos, `NOVA ×${hits}`, '#FFADAD')
        g.cooldowns.blast = SKILL_DEFS.blast.cooldown
        palmHoldRef.current = 0
      }
    } else {
      palmHoldRef.current = 0
    }
    if (hand.gesture === 'fist' && gestureChanged && g.cooldowns.shield <= 0) {
      g.shieldUntil = performance.now() / 1000 + 2.5
      g.cooldowns.shield = SKILL_DEFS.shield.cooldown
      addPopup(g, playerPos, 'AEGIS', '#A0E7E5')
    }
    if (hand.gesture === 'thumbs_up' && gestureChanged && g.cooldowns.ult <= 0) {
      // Ultimate — kill all wisps, big damage to all
      g.enemies.forEach((e) => {
        if (e.hp > 0) damageEnemy(g, e, 80, '#FFC6FF')
      })
      g.cooldowns.ult = SKILL_DEFS.ult.cooldown
      addPopup(g, playerPos, 'CATACLYSM', '#FFC6FF')
    }
    lastGestureRef.current = hand.gesture

    // Spawn enemies
    g.sinceSpawn += dt
    if (g.sinceSpawn > 1 / g.spawnRate) {
      g.sinceSpawn = 0
      spawnEnemy(g)
      // gradually ramp up
      g.spawnRate = Math.min(3.2, g.spawnRate + 0.02)
    }

    // Boss timer
    g.sinceBoss += dt
    if (g.sinceBoss >= g.bossEvery && !g.enemies.find((e) => e.kind === 'boss')) {
      g.sinceBoss = 0
      spawnBoss(g)
    }

    // Move enemies
    g.enemies.forEach((e) => {
      if (e.hp <= 0) return
      const dir = new THREE.Vector3().subVectors(playerPos, e.pos).setY(0)
      const dist = dir.length()
      dir.normalize()
      if (dist > 0.7) e.pos.add(dir.multiplyScalar(e.speed * dt))
      // hit player
      if (dist < 0.7) {
        const shielded = performance.now() / 1000 < g.shieldUntil
        if (!shielded && performance.now() - g.lastDamageTime > 600) {
          g.hp = Math.max(0, g.hp - e.damage)
          g.lastDamageTime = performance.now()
          g.combo = 0
          addPopup(g, playerPos, `-${e.damage}`, '#FFADAD')
          if (g.hp <= 0) {
            g.over = true
          }
        } else if (shielded) {
          // ricochet damage
          damageEnemy(g, e, 8, '#A0E7E5')
        }
      }
    })

    // Move projectiles
    g.projectiles = g.projectiles.filter((p) => {
      p.pos.add(p.vel.clone().multiplyScalar(dt))
      // life
      if (performance.now() - p.born > 2000) return false
      // hit
      const hit = g.enemies.find((e) => e.hp > 0 && e.pos.distanceTo(p.pos) < 0.55)
      if (hit) {
        damageEnemy(g, hit, p.damage, '#FFD166')
        return false
      }
      // out of bounds
      if (Math.hypot(p.pos.x, p.pos.z) > ARENA_RADIUS + 2) return false
      return true
    })

    // Cull dead enemies
    g.enemies = g.enemies.filter((e) => e.hp > 0)

    // Decay popups
    g.popups = g.popups.filter((p) => performance.now() - p.born < 1000)
  })

  return (
    <>
      <group ref={playerGroup} position={[0, 0.05, 0]}>
        <Avatar kind={avatarKind} bouncy={false} />
        {/* Aegis bubble when active */}
        <ShieldBubble gameRef={gameRef} />
      </group>

      {/* Render enemies / projectiles / popups by reading from gameRef each frame */}
      <BattleRenderer gameRef={gameRef} />
    </>
  )
}

function spawnEnemy(g: GameState) {
  const angle = Math.random() * Math.PI * 2
  const r = ARENA_RADIUS - 0.5
  const isGarg = Math.random() < 0.25
  const kind: EnemyKind = isGarg ? 'gargoyle' : 'wisp'
  g.enemies.push({
    id: g.nextEnemyId++,
    kind,
    pos: new THREE.Vector3(Math.cos(angle) * r, 0, Math.sin(angle) * r),
    hp: isGarg ? 36 : 12,
    maxHp: isGarg ? 36 : 12,
    speed: isGarg ? 1.4 : 2.2,
    damage: isGarg ? 14 : 8,
    reward: isGarg ? 30 : 10,
  })
}

function spawnBoss(g: GameState) {
  try { playSfx('boss') } catch {}
  const angle = Math.random() * Math.PI * 2
  g.enemies.push({
    id: g.nextEnemyId++,
    kind: 'boss',
    pos: new THREE.Vector3(Math.cos(angle) * (ARENA_RADIUS - 1), 0, Math.sin(angle) * (ARENA_RADIUS - 1)),
    hp: 220,
    maxHp: 220,
    speed: 1,
    damage: 22,
    reward: 200,
  })
}

function damageEnemy(g: GameState, e: Enemy, dmg: number, color: string) {
  e.hp -= dmg
  addPopup(g, e.pos, `-${dmg}`, color)
  if (e.hp <= 0) {
    g.kills += 1
    g.combo += 1
    g.bestCombo = Math.max(g.bestCombo, g.combo)
    const mult = 1 + Math.min(2, g.combo * 0.1)
    const gain = Math.round(e.reward * mult)
    g.score += gain
    addPopup(g, e.pos, `+${gain}`, '#FFD166')
    // boss kill bonus
    if (e.kind === 'boss') {
      addPopup(g, e.pos, 'WRAITH SLAIN', '#FFC6FF')
      g.score += 100
    }
    // small heal on kill streak
    if (g.combo % 5 === 0) {
      g.hp = Math.min(PLAYER_HP_MAX, g.hp + 10)
      addPopup(g, e.pos, '+10 HP', '#4ade80')
    }
  }
}

function addPopup(g: GameState, pos: THREE.Vector3, text: string, color: string) {
  g.popups.push({
    id: g.nextPopupId++,
    pos: pos.clone().setY(pos.y + 1),
    text,
    color,
    born: performance.now(),
  })
}

/* ----------- BattleRenderer (reads gameRef each frame) ----------- */

function BattleRenderer({ gameRef }: { gameRef: React.MutableRefObject<GameState> }) {
  // Force a render every frame so we can map enemies/projectiles
  const [, force] = useState(0)
  useFrame(() => force((x) => (x + 1) % 1000000))
  const g = gameRef.current
  return (
    <>
      {g.enemies.map((e) => (
        <EnemyMesh key={e.id} enemy={e} />
      ))}
      {g.projectiles.map((p) => (
        <ProjectileMesh key={p.id} proj={p} />
      ))}
      {g.popups.map((p) => (
        <PopupMesh key={p.id} popup={p} />
      ))}
    </>
  )
}

function EnemyMesh({ enemy }: { enemy: Enemy }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (!ref.current) return
    ref.current.position.copy(enemy.pos).setY(0.4 + Math.sin(s.clock.elapsedTime * 4 + enemy.id) * 0.05)
    ref.current.rotation.y += 0.03
  })
  if (enemy.kind === 'boss') {
    return (
      <group ref={ref}>
        {/* dark core */}
        <mesh>
          <icosahedronGeometry args={[1.0, 1]} />
          <meshStandardMaterial color="#1a1a2a" emissive="#a4297f" emissiveIntensity={1.4} roughness={0.4} />
        </mesh>
        {/* spiked outer halo */}
        <mesh scale={1.45}>
          <icosahedronGeometry args={[1.0, 0]} />
          <meshBasicMaterial color="#ff3b6b" transparent opacity={0.25} wireframe toneMapped={false} />
        </mesh>
        {/* crown */}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.9, 0.6, Math.sin(a) * 0.9]} rotation={[0, -a, 0]}>
              <coneGeometry args={[0.12, 0.4, 4]} />
              <meshStandardMaterial color="#3a3a4a" emissive="#ff3b6b" emissiveIntensity={0.6} />
            </mesh>
          )
        })}
        <pointLight color="#ff3b6b" intensity={3} distance={9} />
      </group>
    )
  }
  if (enemy.kind === 'gargoyle') {
    return (
      <group ref={ref}>
        {/* stone body */}
        <mesh>
          <dodecahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#5a5e6e" roughness={0.95} />
        </mesh>
        {/* glowing eyes */}
        <mesh position={[-0.1, 0.05, 0.4]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
        </mesh>
        <mesh position={[0.1, 0.05, 0.4]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
        </mesh>
        {/* horns / wings hint */}
        <mesh position={[-0.32, 0.3, 0]} rotation={[0, 0, -0.5]}>
          <coneGeometry args={[0.08, 0.3, 4]} />
          <meshStandardMaterial color="#3a3e4a" roughness={1} />
        </mesh>
        <mesh position={[0.32, 0.3, 0]} rotation={[0, 0, 0.5]}>
          <coneGeometry args={[0.08, 0.3, 4]} />
          <meshStandardMaterial color="#3a3e4a" roughness={1} />
        </mesh>
        <pointLight color="#ff3b3b" intensity={0.8} distance={2.5} />
      </group>
    )
  }
  // Wisp — ghostly skull-flame
  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#1a2540" emissive="#7dc7ff" emissiveIntensity={1.6} roughness={0.6} />
      </mesh>
      <mesh scale={1.7}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshBasicMaterial color="#7dc7ff" transparent opacity={0.25} toneMapped={false} />
      </mesh>
      <pointLight color="#7dc7ff" intensity={0.6} distance={2.5} />
    </group>
  )
}

function ProjectileMesh({ proj }: { proj: Projectile }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    if (ref.current) ref.current.position.copy(proj.pos)
  })
  return (
    <Trail width={1.2} length={4} color={new THREE.Color('#FFD166')} attenuation={(t) => t * t}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial color="#FFD166" toneMapped={false} />
      </mesh>
    </Trail>
  )
}

function PopupMesh({ popup }: { popup: Popup }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!ref.current) return
    const dt = (performance.now() - popup.born) / 1000
    ref.current.position.set(popup.pos.x, popup.pos.y + dt * 1.4, popup.pos.z)
  })
  return (
    <group ref={ref}>
      <Html center distanceFactor={6}>
        <div
          className="font-mono font-bold text-base whitespace-nowrap pointer-events-none select-none"
          style={{
            color: popup.color,
            textShadow: `0 2px 12px rgba(0,0,0,0.6), 0 0 18px ${popup.color}`,
            opacity: Math.max(0, 1 - (performance.now() - popup.born) / 1000),
          }}
        >
          {popup.text}
        </div>
      </Html>
    </group>
  )
}

function ShieldBubble({ gameRef }: { gameRef: React.MutableRefObject<GameState> }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    if (!ref.current) return
    const active = performance.now() / 1000 < gameRef.current.shieldUntil
    ref.current.visible = active
    ref.current.rotation.y += 0.05
    ref.current.rotation.x += 0.02
  })
  return (
    <mesh ref={ref} position={[0, 0.5, 0]} visible={false}>
      <sphereGeometry args={[1.1, 24, 16]} />
      <meshBasicMaterial color="#A0E7E5" transparent opacity={0.22} wireframe />
    </mesh>
  )
}
