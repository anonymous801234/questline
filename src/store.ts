import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type Difficulty = 'easy' | 'medium' | 'epic'
export type AvatarKind = 'peach' | 'mint' | 'lavender'
export type QuestStatus = 'scheduled' | 'prompted' | 'in_progress' | 'awaiting_proof' | 'completed' | 'skipped'
export type Mood = 'tired' | 'energized' | 'calm'

export interface Quest {
  id: string
  title: string
  difficulty: Difficulty
  status: QuestStatus
  source: 'manual' | 'calendar'
  startTime: number      // ms epoch — when it should fire
  durationMin: number
  proofImage?: string    // base64 dataURL
  proofText?: string
  createdAt: number
  completedAt?: number
}

export type DecorationKind =
  | 'tree' | 'lantern' | 'fountain' | 'pet' | 'banner' | 'path' | 'mushroom' | 'crystal'
  | 'balloon' | 'bonfire' | 'treehouse' | 'pond' | 'rainbow' | 'bunny' | 'chime' | 'telescope'
  | 'brazier' | 'chest' | 'throne' | 'spellbook' | 'gargoyle_statue' | 'crystal_ball' | 'weapon_rack' | 'familiar'

export interface OwnedDecoration {
  id: string
  kind: DecorationKind
  position: [number, number, number]
}

export const COINS: Record<Difficulty, number> = { easy: 10, medium: 25, epic: 60 }

export type ShopCategory = 'flora' | 'light' | 'water' | 'companion' | 'wonder' | 'structure'

export const SHOP_ITEMS: {
  kind: DecorationKind
  name: string
  price: number
  emoji: string
  category: ShopCategory
  blurb: string
}[] = [
  // Flora
  { kind: 'tree', name: 'Whispering Tree', price: 30, emoji: '🌳', category: 'flora', blurb: 'Hums when the wind picks up.' },
  { kind: 'mushroom', name: 'Glow Mushroom', price: 25, emoji: '🍄', category: 'flora', blurb: 'Soft pink bioluminescence.' },
  // Light
  { kind: 'lantern', name: 'Sky Lantern', price: 40, emoji: '🏮', category: 'light', blurb: 'Casts a warm pool of light.' },
  { kind: 'bonfire', name: 'Eternal Bonfire', price: 90, emoji: '🔥', category: 'light', blurb: 'Crackling animated flames.' },
  { kind: 'chime', name: 'Wind Chime', price: 55, emoji: '🎐', category: 'light', blurb: 'Sways and shimmers in the breeze.' },
  // Water
  { kind: 'fountain', name: 'Stardust Fountain', price: 120, emoji: '⛲', category: 'water', blurb: 'Spouts sparkling mist.' },
  { kind: 'pond', name: 'Lily Pond', price: 85, emoji: '🪷', category: 'water', blurb: 'A tiny pond with a floating bloom.' },
  // Companions
  { kind: 'pet', name: 'Cloud Pet', price: 200, emoji: '🐾', category: 'companion', blurb: 'A floating familiar.' },
  { kind: 'bunny', name: 'Sky Bunny', price: 150, emoji: '🐰', category: 'companion', blurb: 'Hops around your isle.' },
  // Wonders
  { kind: 'crystal', name: 'Wishing Crystal', price: 60, emoji: '💎', category: 'wonder', blurb: 'Spins and glows. Make a wish.' },
  { kind: 'rainbow', name: 'Rainbow Arch', price: 180, emoji: '🌈', category: 'wonder', blurb: 'A persistent ribbon of color.' },
  { kind: 'telescope', name: 'Star Telescope', price: 110, emoji: '🔭', category: 'wonder', blurb: 'Points up at the stars.' },
  { kind: 'balloon', name: 'Hot Air Balloon', price: 220, emoji: '🎈', category: 'wonder', blurb: 'Drifts above your island.' },
  // Structures
  { kind: 'treehouse', name: 'Treehouse', price: 260, emoji: '🏡', category: 'structure', blurb: 'A two-story hideout in the canopy.' },
  { kind: 'banner', name: 'Quest Banner', price: 80, emoji: '🚩', category: 'structure', blurb: 'Flap of golden cloth.' },
  { kind: 'path', name: 'Glow Path', price: 50, emoji: '✨', category: 'structure', blurb: 'Stepping stones that shimmer.' },
  // Sanctum (dungeon-fantasy)
  { kind: 'brazier', name: 'Iron Brazier', price: 70, emoji: '🔥', category: 'light', blurb: 'A wrought-iron flame pit.' },
  { kind: 'chest', name: 'Treasure Chest', price: 130, emoji: '🪙', category: 'wonder', blurb: 'Shimmering loot inside.' },
  { kind: 'throne', name: 'Obsidian Throne', price: 320, emoji: '👑', category: 'structure', blurb: 'Sit. Rule. Focus.' },
  { kind: 'spellbook', name: 'Floating Spellbook', price: 95, emoji: '📖', category: 'wonder', blurb: 'Pages turn on their own.' },
  { kind: 'gargoyle_statue', name: 'Gargoyle Statue', price: 110, emoji: '🗿', category: 'structure', blurb: 'Watches over the sanctum.' },
  { kind: 'crystal_ball', name: 'Crystal Ball', price: 140, emoji: '🔮', category: 'wonder', blurb: 'Swirls with violet mist.' },
  { kind: 'weapon_rack', name: 'Weapon Rack', price: 120, emoji: '⚔️', category: 'structure', blurb: 'Trophies of slain wraiths.' },
  { kind: 'familiar', name: 'Shadow Familiar', price: 240, emoji: '🦇', category: 'companion', blurb: 'A loyal void-bat.' },
]

interface State {
  onboarded: boolean
  avatar: AvatarKind
  coins: number
  quests: Quest[]
  decorations: OwnedDecoration[]
  streakDays: number
  lastCompletionDate?: string
  handsEnabled: boolean
  mood: Mood | null
  lastMoodDate?: string

  setAvatar: (a: AvatarKind) => void
  finishOnboarding: () => void
  setHandsEnabled: (b: boolean) => void
  setMood: (m: Mood) => void

  addQuest: (q: Omit<Quest, 'id' | 'createdAt' | 'status'> & { status?: QuestStatus }) => void
  setStatus: (id: string, status: QuestStatus) => void
  attachProof: (id: string, p: { image?: string; text?: string }) => void
  finishQuest: (id: string) => void   // grants coins
  removeQuest: (id: string) => void

  buyDecoration: (kind: DecorationKind, position: [number, number, number]) => boolean
  moveDecoration: (id: string, position: [number, number, number]) => void
  addCoins: (n: number) => void
  spendCoins: (n: number) => boolean
}

const todayKey = () => new Date().toISOString().slice(0, 10)

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      onboarded: false,
      avatar: 'peach',
      coins: 0,
      quests: [],
      decorations: [],
      streakDays: 0,
      handsEnabled: false,
      mood: null,

      setAvatar: (a) => set({ avatar: a }),
      finishOnboarding: () => set({ onboarded: true }),
      setHandsEnabled: (b) => set({ handsEnabled: b }),
      setMood: (mood) => set({ mood, lastMoodDate: todayKey() }),

      addQuest: ({ status = 'scheduled', ...rest }) =>
        set((s) => ({
          quests: [
            { id: crypto.randomUUID(), createdAt: Date.now(), status, ...rest },
            ...s.quests,
          ],
        })),

      setStatus: (id, status) =>
        set((s) => ({ quests: s.quests.map((q) => (q.id === id ? { ...q, status } : q)) })),

      attachProof: (id, p) =>
        set((s) => ({
          quests: s.quests.map((q) =>
            q.id === id ? { ...q, proofImage: p.image ?? q.proofImage, proofText: p.text ?? q.proofText } : q,
          ),
        })),

      finishQuest: (id) => {
        const q = get().quests.find((x) => x.id === id)
        if (!q || q.status === 'completed') return
        const reward = COINS[q.difficulty]
        const today = todayKey()
        const last = get().lastCompletionDate
        const streakDays =
          last === today
            ? get().streakDays
            : last && new Date(today).getTime() - new Date(last).getTime() === 86400000
            ? get().streakDays + 1
            : 1
        const multiplier = streakDays >= 7 ? 2 : streakDays >= 3 ? 1.5 : 1
        set((s) => ({
          quests: s.quests.map((x) =>
            x.id === id ? { ...x, status: 'completed', completedAt: Date.now() } : x,
          ),
          coins: Math.round(s.coins + reward * multiplier),
          streakDays,
          lastCompletionDate: today,
        }))
      },

      removeQuest: (id) => set((s) => ({ quests: s.quests.filter((x) => x.id !== id) })),

      buyDecoration: (kind, position) => {
        const item = SHOP_ITEMS.find((i) => i.kind === kind)!
        if (get().coins < item.price) return false
        set((s) => ({
          coins: s.coins - item.price,
          decorations: [...s.decorations, { id: crypto.randomUUID(), kind, position }],
        }))
        return true
      },

      moveDecoration: (id, position) =>
        set((s) => ({
          decorations: s.decorations.map((d) => (d.id === id ? { ...d, position } : d)),
        })),

      addCoins: (n) => set((s) => ({ coins: s.coins + n })),
      spendCoins: (n) => {
        if (get().coins < n) return false
        set((s) => ({ coins: s.coins - n }))
        return true
      },
    }),
    {
      name: 'questline-session',
      // localStorage keeps synced calendar quests around after refreshes
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
