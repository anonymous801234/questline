import type { Difficulty } from '../store'

export interface ImportedEvent {
  title: string
  difficulty: Difficulty
  startTime: number    // ms epoch
  durationMin: number
}

// Wired endpoint: GET /api/calendar/today returns
//   { events: [{ summary, startTime, durationMinutes }] }
// Backed by Zo's Google Calendar tool:
// https://docs.zocomputer.com/tools/use-app-google-calendar.md
export async function importCalendarQuests(): Promise<ImportedEvent[]> {
  try {
    const res = await fetch('/api/calendar/today')
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data?.events)) {
        return data.events.map((e: any) => ({
          title: e.summary ?? 'Untitled event',
          startTime: typeof e.startTime === 'number' ? e.startTime : new Date(e.start).getTime(),
          durationMin: e.durationMinutes ?? 30,
          difficulty: classify(e.summary ?? '', e.durationMinutes),
        }))
      }
    }
  } catch {
    /* fall through */
  }

  // Demo fallback — schedules a few events in the near future so the
  // "task time arrived" prompt fires within ~1 minute.
  const now = Date.now()
  const min = 60 * 1000
  return [
    { title: 'Morning standup', startTime: now + 1 * min, durationMin: 15, difficulty: 'easy' },
    { title: 'Deep focus: design review', startTime: now + 4 * min, durationMin: 45, difficulty: 'medium' },
    { title: 'Ship the demo video', startTime: now + 8 * min, durationMin: 60, difficulty: 'epic' },
    { title: 'Hydrate + stretch', startTime: now + 12 * min, durationMin: 5, difficulty: 'easy' },
  ]
}

function classify(title: string, duration?: number): Difficulty {
  const t = title.toLowerCase()
  if (/(ship|launch|deadline|demo|interview|exam)/.test(t)) return 'epic'
  if ((duration ?? 30) >= 60) return 'medium'
  return 'easy'
}
