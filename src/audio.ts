/**
 * Procedural fantasy-game music + SFX.
 * Supports mood-specific music (tired / calm / energized / default).
 * Pad layer runs continuously; sequencer restarts on mood change.
 */

let ctx: AudioContext | null = null
let masterGain: GainNode | null = null
let reverbSend: GainNode | null = null
let padGain: GainNode | null = null
let padStarted = false
let started = false
let muted = false
let schedulerRunId = 0

const N: Record<string, number> = {
  D2: 73.42, F2: 87.31, G2: 98.00, A2: 110.0, AS2: 116.54,
  D3: 146.83, F3: 174.61, G3: 196.0, A3: 220.0, AS3: 233.08, C4: 261.63,
  D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, AS4: 466.16, C5: 523.25, D5: 587.33,
}

/* ---- Default (BPM 84) ---- */
const DEFAULT_BPM = 84
const DEFAULT_BASS: (string | null)[][] = [
  ['D2', null, null, null, 'A2', null, null, null, 'F2', null, null, null, 'A2', null, 'D2', null],
  ['D2', null, null, null, 'AS2', null, null, null, 'G2', null, null, null, 'A2', null, 'D2', null],
  ['D2', null, null, null, 'A2', null, null, null, 'F2', null, null, null, 'AS2', null, 'A2', null],
  ['D2', null, null, 'F2', 'A2', null, 'D2', null, 'AS2', null, null, 'G2', 'F2', null, 'A2', null],
]
const DEFAULT_KICK  = [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
const DEFAULT_HAT   = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
const DEFAULT_LEAD: ({ n: string; len: number } | null)[][] = [
  [{ n: 'A4', len: 2 }, null, { n: 'F4', len: 2 }, null, { n: 'D4', len: 4 }, null, null, null,
   { n: 'C5', len: 2 }, null, { n: 'A4', len: 2 }, null, { n: 'F4', len: 4 }, null, null, null],
  [{ n: 'D5', len: 2 }, null, { n: 'C5', len: 2 }, null, { n: 'A4', len: 4 }, null, null, null,
   { n: 'AS4', len: 2 }, null, { n: 'A4', len: 2 }, null, { n: 'G4', len: 4 }, null, null, null],
  [{ n: 'F4', len: 2 }, null, { n: 'A4', len: 2 }, null, { n: 'D5', len: 4 }, null, null, null,
   { n: 'C5', len: 2 }, null, { n: 'A4', len: 2 }, null, { n: 'F4', len: 4 }, null, null, null],
  [{ n: 'G4', len: 2 }, null, { n: 'F4', len: 2 }, null, { n: 'E4', len: 2 }, null, { n: 'D4', len: 6 }, null,
   null, null, null, null, null, null, null, null],
]

/* ---- Tired (BPM 58) — sleepy lullaby ---- */
const TIRED_BPM = 58
const TIRED_BASS: (string | null)[][] = [
  ['D2', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ['D2', null, null, null, null, null, null, null, 'F2', null, null, null, null, null, null, null],
  ['D2', null, null, null, null, null, null, null, null, null, null, null, 'A2', null, null, null],
  ['D2', null, null, null, null, null, null, null, 'F2', null, null, null, null, null, null, null],
]
const TIRED_KICK = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
const TIRED_HAT  = [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
const TIRED_LEAD: ({ n: string; len: number } | null)[][] = [
  [{ n: 'D4', len: 6 }, null, null, null, null, null, { n: 'A3', len: 6 }, null, null, null, null, null, null, null, null, null],
  [{ n: 'F4', len: 8 }, null, null, null, null, null, null, null, { n: 'D4', len: 6 }, null, null, null, null, null, null, null],
  [{ n: 'C4', len: 6 }, null, null, null, null, null, { n: 'A3', len: 6 }, null, null, null, null, null, null, null, null, null],
  [{ n: 'D4', len: 16 }, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
]

/* ---- Calm (BPM 72) — gentle flow ---- */
const CALM_BPM = 72
const CALM_BASS: (string | null)[][] = [
  ['D2', null, null, null, 'A2', null, null, null, 'F2', null, null, null, 'G2', null, null, null],
  ['D2', null, null, null, 'F2', null, null, null, 'A2', null, null, null, 'G2', null, null, null],
  ['D2', null, null, null, 'A2', null, null, null, 'D2', null, null, null, 'F2', null, null, null],
  ['D2', null, null, null, 'G2', null, null, null, 'A2', null, null, null, 'D2', null, null, null],
]
const CALM_KICK = [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
const CALM_HAT  = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
const CALM_LEAD: ({ n: string; len: number } | null)[][] = [
  [{ n: 'F4', len: 2 }, null, { n: 'A4', len: 2 }, null, { n: 'D5', len: 4 }, null, null, null,
   { n: 'C5', len: 2 }, null, { n: 'A4', len: 4 }, null, null, null, null, null],
  [{ n: 'G4', len: 2 }, null, { n: 'A4', len: 2 }, null, { n: 'F4', len: 4 }, null, null, null,
   { n: 'D4', len: 4 }, null, null, null, null, null, null, null],
  [{ n: 'A4', len: 2 }, null, { n: 'C5', len: 2 }, null, { n: 'A4', len: 4 }, null, null, null,
   { n: 'G4', len: 2 }, null, { n: 'F4', len: 4 }, null, null, null, null, null],
  [{ n: 'D4', len: 4 }, null, null, null, { n: 'F4', len: 2 }, null, { n: 'G4', len: 2 }, null,
   { n: 'A4', len: 8 }, null, null, null, null, null, null, null],
]

/* ---- Energized (BPM 110) — driving pulse ---- */
const ENRG_BPM = 110
const ENRG_BASS: (string | null)[][] = [
  ['D2', null, 'A2', null, 'D2', null, 'AS2', null, 'D2', null, 'G2', null, 'A2', null, 'D2', null],
  ['D2', null, 'A2', null, 'D3', null, 'AS2', null, 'G2', null, null, 'F2', 'A2', null, 'D2', null],
  ['D2', null, 'A2', null, 'D2', null, 'F2', null, 'D2', null, 'A2', null, 'AS2', null, 'G2', null],
  ['D2', null, 'F2', null, 'A2', null, 'D2', null, 'AS2', null, 'G2', null, 'A2', null, 'D2', null],
]
const ENRG_KICK = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
const ENRG_HAT  = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]
const ENRG_LEAD: ({ n: string; len: number } | null)[][] = [
  [{ n: 'D4', len: 1 }, null, { n: 'F4', len: 1 }, null, { n: 'A4', len: 2 }, null, { n: 'D5', len: 2 }, null,
   { n: 'C5', len: 2 }, null, { n: 'A4', len: 2 }, null, null, null, null, null],
  [{ n: 'AS4', len: 1 }, null, { n: 'A4', len: 1 }, null, { n: 'G4', len: 2 }, null, { n: 'F4', len: 2 }, null,
   { n: 'D4', len: 2 }, null, { n: 'E4', len: 2 }, null, null, null, null, null],
  [{ n: 'F4', len: 1 }, null, { n: 'G4', len: 1 }, null, { n: 'A4', len: 1 }, null, { n: 'AS4', len: 1 }, null,
   { n: 'C5', len: 2 }, null, { n: 'D5', len: 4 }, null, null, null, null, null],
  [{ n: 'D5', len: 1 }, null, { n: 'C5', len: 1 }, null, { n: 'A4', len: 2 }, null, { n: 'G4', len: 2 }, null,
   { n: 'F4', len: 2 }, null, { n: 'D4', len: 4 }, null, null, null, null, null],
]

function ensureContext() {
  if (!ctx) {
    const Cls = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Cls) return null
    ctx = new Cls() as AudioContext

    masterGain = ctx.createGain()
    masterGain.gain.value = muted ? 0 : 0.55
    masterGain.connect(ctx.destination)

    const conv = ctx.createConvolver()
    conv.buffer = makeImpulse(ctx, 2.4, 2.6)
    reverbSend = ctx.createGain()
    reverbSend.gain.value = 0.35
    reverbSend.connect(conv)
    conv.connect(masterGain)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setMoodAudio(mood: 'tired' | 'energized' | 'calm') {
  const c = ensureContext()
  if (!c || !masterGain) return
  const vol = mood === 'tired' ? 0.38 : mood === 'energized' ? 0.70 : 0.52
  if (!muted) {
    masterGain.gain.cancelScheduledValues(c.currentTime)
    masterGain.gain.linearRampToValueAtTime(vol, c.currentTime + 0.6)
  }
  // Restart sequencer with mood-specific patterns
  startSequencer(mood)
}

export function setMuted(b: boolean) {
  muted = b
  try { localStorage.setItem('questline-muted', b ? '1' : '0') } catch {}
  if (masterGain && ctx) {
    masterGain.gain.cancelScheduledValues(ctx.currentTime)
    masterGain.gain.linearRampToValueAtTime(b ? 0 : 0.55, ctx.currentTime + 0.2)
  }
}
export function isMuted() { return muted }
try { muted = localStorage.getItem('questline-muted') === '1' } catch {}

export function unlockAudio() {
  ensureContext()
  startMusic()
}
export const startAmbient = unlockAudio

/* ---- Pad (runs once, continuously) ---- */
function startPad() {
  if (padStarted || !ctx || !masterGain || !reverbSend) return
  padStarted = true

  padGain = ctx.createGain()
  padGain.gain.value = 0.16
  padGain.connect(masterGain)
  padGain.connect(reverbSend)

  const padFilter = ctx.createBiquadFilter()
  padFilter.type = 'lowpass'
  padFilter.frequency.value = 600
  padFilter.Q.value = 1
  padFilter.connect(padGain)

  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.07
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 200
  lfo.connect(lfoGain)
  lfoGain.connect(padFilter.frequency)
  lfo.start()

  ;[N.D3, N.D3 * 1.005, N.A3, N.F3].forEach((f) => {
    const o = ctx!.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = ctx!.createGain()
    g.gain.value = 0.5
    o.connect(g)
    g.connect(padFilter)
    o.start()
  })
}

/* ---- Sequencer (restarts on mood change) ---- */
type MoodKey = 'tired' | 'energized' | 'calm' | null

function startSequencer(mood: MoodKey = null) {
  if (!ctx || !masterGain || !reverbSend) return

  schedulerRunId++
  const myId = schedulerRunId

  const bpm  = mood === 'tired' ? TIRED_BPM : mood === 'energized' ? ENRG_BPM : mood === 'calm' ? CALM_BPM : DEFAULT_BPM
  const step = 60 / bpm / 4

  const BASS = mood === 'tired' ? TIRED_BASS : mood === 'energized' ? ENRG_BASS : mood === 'calm' ? CALM_BASS : DEFAULT_BASS
  const KICK = mood === 'tired' ? TIRED_KICK : mood === 'energized' ? ENRG_KICK : mood === 'calm' ? CALM_KICK : DEFAULT_KICK
  const HAT  = mood === 'tired' ? TIRED_HAT  : mood === 'energized' ? ENRG_HAT  : mood === 'calm' ? CALM_HAT  : DEFAULT_HAT
  const LEAD = mood === 'tired' ? TIRED_LEAD : mood === 'energized' ? ENRG_LEAD : mood === 'calm' ? CALM_LEAD : DEFAULT_LEAD

  // Start slightly ahead so first notes don't clip
  let nextNoteTime = ctx.currentTime + 0.1
  let stp = 0
  let bar = 0

  const scheduler = () => {
    if (schedulerRunId !== myId) return  // killed by newer mood change
    while (nextNoteTime < ctx!.currentTime + 0.18) {
      const t = nextNoteTime
      const stepInBar = stp % 16
      const barIdx = bar % 4

      const bassNote = BASS[barIdx][stepInBar]
      if (bassNote) playBass(N[bassNote], t, step * 4)
      if (KICK[stepInBar]) playKick(t)
      if (HAT[stepInBar]) playHat(t)
      const leadEvent = LEAD[barIdx][stepInBar]
      if (leadEvent) playLead(N[leadEvent.n], t, step * leadEvent.len)

      nextNoteTime += step
      stp++
      if (stp % 16 === 0) bar++
    }
    setTimeout(scheduler, 30)
  }
  scheduler()
}

function startMusic() {
  if (started) return
  started = true
  startPad()
  startSequencer(null)
}

/* ---- Synth voices ---- */
function playBass(freq: number, t: number, dur: number) {
  if (!ctx || !masterGain) return
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq
  const sub = ctx.createOscillator(); sub.type = 'sine'; sub.frequency.value = freq
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(900, t)
  filter.frequency.exponentialRampToValueAtTime(220, t + dur)
  filter.Q.value = 4
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.32, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(filter); sub.connect(filter); filter.connect(g); g.connect(masterGain)
  o.start(t); sub.start(t); o.stop(t + dur + 0.05); sub.stop(t + dur + 0.05)
}

function playLead(freq: number, t: number, dur: number) {
  if (!ctx || !masterGain || !reverbSend) return
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 2
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.16, t + 0.04)
  g.gain.linearRampToValueAtTime(0.12, t + dur * 0.6)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  const g2 = ctx.createGain()
  g2.gain.setValueAtTime(0, t)
  g2.gain.linearRampToValueAtTime(0.04, t + 0.04)
  g2.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g); o2.connect(g2)
  g.connect(masterGain); g.connect(reverbSend); g2.connect(masterGain); g2.connect(reverbSend)
  o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1)
}

function playKick(t: number) {
  if (!ctx || !masterGain) return
  const o = ctx.createOscillator(); o.type = 'sine'
  o.frequency.setValueAtTime(150, t)
  o.frequency.exponentialRampToValueAtTime(40, t + 0.18)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.45, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
  o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 0.3)
}

function playHat(t: number) {
  if (!ctx || !masterGain) return
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1)
  const src = ctx.createBufferSource(); src.buffer = buf
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.08, t + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
  src.connect(hp); hp.connect(g); g.connect(masterGain); src.start(t)
}

function makeImpulse(c: AudioContext, seconds: number, decay: number) {
  const len = c.sampleRate * seconds
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
  }
  return buf
}

/* ---- SFX ---- */
type SfxName = 'click' | 'portal' | 'mana' | 'boss' | 'shop' | 'warp' | 'damage'

export function playSfx(name: SfxName) {
  const c = ensureContext()
  if (!c || muted || !masterGain) return
  const t = c.currentTime
  switch (name) {
    case 'click': blip(c, 880, t, 0.05, 0.08); break
    case 'portal': {
      const o = c.createOscillator(); const g = c.createGain()
      o.type = 'triangle'
      o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.5)
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
      o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 0.6); break
    }
    case 'mana': [523.25, 659.25, 783.99].forEach((f, i) => blip(c, f, t + i * 0.04, 0.4, 0.1)); break
    case 'boss': {
      const o = c.createOscillator(); const g = c.createGain()
      o.type = 'sawtooth'
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.6)
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
      o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 0.8); break
    }
    case 'shop': blip(c, 660, t, 0.06, 0.1); blip(c, 990, t + 0.06, 0.1, 0.08); break
    case 'warp': {
      const o = c.createOscillator(); const g = c.createGain()
      o.type = 'sawtooth'
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(1200, t + 1.4)
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.14, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5)
      const f = c.createBiquadFilter(); f.type = 'lowpass'
      f.frequency.setValueAtTime(800, t); f.frequency.exponentialRampToValueAtTime(4000, t + 1.4)
      o.connect(f); f.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 1.6); break
    }
    case 'damage': blip(c, 180, t, 0.08, 0.16); break
  }
}

function blip(c: AudioContext, freq: number, t: number, dur: number, vol: number) {
  if (!masterGain) return
  const o = c.createOscillator(); const g = c.createGain()
  o.type = 'sine'; o.frequency.value = freq
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + dur + 0.05)
}
