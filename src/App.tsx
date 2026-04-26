import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Landing from './components/Landing'
import Onboarding from './components/Onboarding'
import HomeWorld from './components/HomeWorld'
import Realm from './components/Realm'
import Shop from './components/Shop'
import FingerCursor from './components/FingerCursor'
import WarpTransition from './components/WarpTransition'
import { useStore } from './store'
import { isMuted, setMuted, unlockAudio, playSfx } from './audio'

type View = 'landing' | 'onboarding' | 'world' | 'realm' | 'shop'

export default function App() {
  const onboarded = useStore((s) => s.onboarded)
  const [view, setView] = useState<View>(onboarded ? 'world' : 'landing')
  const [warping, setWarping] = useState(false)
  const [muted, setMutedState] = useState(isMuted())

  // Unlock audio on first interaction anywhere
  useEffect(() => {
    const unlock = () => {
      unlockAudio()
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    setMutedState(next)
  }

  const goWithWarp = (next: View) => {
    playSfx('warp')
    setView(next)
    setWarping(true)
  }

  return (
    <div className="min-h-screen relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {view === 'landing' && (
            <Landing onStart={() => (onboarded ? goWithWarp('world') : setView('onboarding'))} />
          )}
          {view === 'onboarding' && <Onboarding onDone={() => goWithWarp('world')} />}
          {view === 'world' && (
            <HomeWorld onShop={() => setView('shop')} onPlay={() => setView('realm')} />
          )}
          {view === 'realm' && <Realm onExit={() => setView('world')} />}
          {view === 'shop' && <Shop onBack={() => setView('world')} />}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {warping && <WarpTransition onComplete={() => setWarping(false)} />}
      </AnimatePresence>

      <FingerCursor />

      {/* Global mute toggle */}
      <button
        onClick={toggleMute}
        className="fixed bottom-3 left-3 z-[60] glass px-2.5 py-1.5 text-[11px] font-mono opacity-60 hover:opacity-100"
        title={muted ? 'Unmute music' : 'Mute music'}
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </div>
  )
}
