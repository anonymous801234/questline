import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { motion } from 'framer-motion'
import { useStore, SHOP_ITEMS, type DecorationKind, type ShopCategory } from '../store'
import Decoration from './three/Decoration'
import Avatar from './three/Avatar'

const COIN_PACKS = [
  { id: 'starter', shards: 200, price: 3, label: 'Starter' },
  { id: 'adventurer', shards: 500, price: 7, label: 'Adventurer', popular: true },
  { id: 'voyager', shards: 1500, price: 18, label: 'Voyager' },
]

const CATEGORIES: { id: ShopCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '✨' },
  { id: 'flora', label: 'Flora', emoji: '🌿' },
  { id: 'light', label: 'Light', emoji: '🔥' },
  { id: 'water', label: 'Water', emoji: '💧' },
  { id: 'companion', label: 'Friends', emoji: '🐾' },
  { id: 'wonder', label: 'Wonders', emoji: '🌈' },
  { id: 'structure', label: 'Build', emoji: '🏡' },
]

export default function Shop({ onBack }: { onBack: () => void }) {
  const { avatar, coins, decorations, buyDecoration, addCoins } = useStore()
  const [tab, setTab] = useState<'decor' | 'coins'>('decor')
  const [category, setCategory] = useState<ShopCategory | 'all'>('all')
  const [loading, setLoading] = useState<string | null>(null)
  const [bought, setBought] = useState<string | null>(null)

  const placeDecoration = (kind: DecorationKind) => {
    // place randomly around the island edge
    const angle = Math.random() * Math.PI * 2
    const r = 1.5 + Math.random() * 1.2
    const ok = buyDecoration(kind, [Math.cos(angle) * r, 0, Math.sin(angle) * r])
    if (ok) {
      setBought(kind)
      setTimeout(() => setBought(null), 1500)
    }
  }

  const buyCoins = async (id: string) => {
    setLoading(id)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pack: id }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.url) {
          window.location.href = data.url
          return
        }
      }
      const pack = COIN_PACKS.find((p) => p.id === id)!
      await new Promise((r) => setTimeout(r, 700))
      addCoins(pack.shards)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="fixed inset-0 flex flex-col md:flex-row bg-ink/50 backdrop-blur-xl">
      {/* Live preview of your island */}
      <div className="flex-1 relative min-h-[40vh]">
        <Canvas camera={{ position: [3, 2.5, 4.5], fov: 50 }}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 6, 3]} intensity={1.2} color="#FFD6A5" />
          <hemisphereLight args={['#BDB2FF', '#FFC6FF', 0.4]} />
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[2.5, 2.5, 0.4, 36]} />
            <meshStandardMaterial color="#A0E7E5" />
          </mesh>
          <mesh position={[0, -1.4, 0]}>
            <coneGeometry args={[2.5, 2, 24]} />
            <meshStandardMaterial color="#BDB2FF" />
          </mesh>
          <Avatar kind={avatar} position={[0, 0, 0]} />
          {decorations.map((d) => (
            <Decoration key={d.id} kind={d.kind} position={d.position} />
          ))}
          <OrbitControls enablePan={false} autoRotate autoRotateSpeed={0.6} minDistance={3} maxDistance={9} />
        </Canvas>
        <button onClick={onBack} className="absolute top-6 left-6 btn-ghost text-sm">← Back to world</button>
        {bought && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 glass px-4 py-2 text-sm"
          >
            Placed on your island! 🌟
          </motion.div>
        )}
      </div>

      {/* Catalog */}
      <div className="w-full md:w-[420px] bg-ink/70 border-l border-white/10 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Sky Shop</h2>
            <div className="glass px-3 py-1.5 font-mono text-sm">
              ✦ <span className="text-gold">{coins}</span>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <TabBtn active={tab === 'decor'} onClick={() => setTab('decor')}>🌿 Decorations</TabBtn>
            <TabBtn active={tab === 'coins'} onClick={() => setTab('coins')}>💎 Mana packs</TabBtn>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'decor' && (
            <>
              {/* Category filter chips */}
              <div className="flex gap-1.5 flex-wrap mb-4">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                      category === c.id
                        ? 'border-gold/70 bg-gold/15 text-gold'
                        : 'border-white/10 text-white/60 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SHOP_ITEMS.filter((i) => category === 'all' || i.category === category).map((item) => {
                  const can = coins >= item.price
                  const owned = decorations.filter((d) => d.kind === item.kind).length
                  return (
                    <motion.button
                      key={item.kind}
                      whileHover={can ? { y: -3 } : undefined}
                      onClick={() => placeDecoration(item.kind)}
                      disabled={!can}
                      className={`glass p-4 text-left transition relative ${
                        can ? 'hover:bg-white/10' : 'opacity-40 cursor-not-allowed'
                      }`}
                    >
                      {owned > 0 && (
                        <div className="absolute top-2 right-2 text-[10px] font-mono text-gold bg-gold/15 px-1.5 py-0.5 rounded-full">
                          ×{owned}
                        </div>
                      )}
                      <div className="text-3xl">{item.emoji}</div>
                      <div className="font-semibold mt-2 text-sm leading-tight">{item.name}</div>
                      <div className="text-[10px] text-white/50 mt-1 leading-snug">{item.blurb}</div>
                      <div className="text-xs text-gold font-mono mt-2">✦ {item.price}</div>
                    </motion.button>
                  )
                })}
              </div>
            </>
          )}

          {tab === 'coins' && (
            <div className="space-y-3">
              <p className="text-xs text-white/60">
                Earn mana by banishing real chambers — or grab a pack via Stripe (Zo native).
              </p>
              {COIN_PACKS.map((p) => (
                <div key={p.id} className={`glass p-4 ${p.popular ? 'ring-2 ring-gold/60' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{p.label}</div>
                      <div className="text-xs text-gold font-mono mt-1">✦ {p.shards}</div>
                    </div>
                    <button
                      onClick={() => buyCoins(p.id)}
                      disabled={loading === p.id}
                      className="btn-primary text-xs disabled:opacity-50"
                    >
                      {loading === p.id ? '…' : `$${p.price}`}
                    </button>
                  </div>
                </div>
              ))}
              <div className="text-[10px] text-white/40 mt-2">
                Demo mode credits mana instantly. Wire <code>/api/checkout</code> to Zo Stripe for real payments.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm transition ${
        active ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}
