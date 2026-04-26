# Questline ✨

> Finish real work. Earn Shards. Spend them gliding through 3D Sky Islands —
> controlled with your bare hands.

Questline is an "earn-to-play" productivity app. Your to-do list generates
in-game currency (Shards). The only way to enter the 3D Realm is to spend
Shards you actually earned by completing tasks.

Built for the Zo challenge with:

- ⚛️ **Vite + React + TypeScript + Tailwind**
- 🪄 **React Three Fiber + drei** for the 3D Sky Islands realm
- ✋ **MediaPipe Hand Landmarker** for in-browser webcam gesture control
- 💸 **Stripe** (via Zo's native integration) for Shard packs
- 🗓️ **Google Calendar** integration to auto-import quests
- ☁️ **Hosted on Zo Computer** with custom domain

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173 — allow webcam access for the Realm.

## Gestures

| Gesture        | Action                |
| -------------- | --------------------- |
| ✋ Open palm    | Glide forward         |
| 👌 Pinch       | Grab a crystal        |
| ✊ Fist         | Hover / hold position |
| 👍 Thumbs up   | Confirm               |

## Deploy on Zo

Questline is built to live on your Zo computer.

1. **SSH into your Zo** (you've already set this up):
   ```bash
   ssh -p <port> root@<your-zo-host>
   ```
2. **Clone or sync this repo** to your Zo. Either:
   - `git clone` it on the Zo, or
   - sync from your laptop with [Zo Sync Files](https://docs.zocomputer.com/sync-files).
3. **Install + build:**
   ```bash
   npm install
   npm run build
   ```
4. **Register a Zo service** so it runs persistently with HTTPS + auto-restart
   ([docs](https://docs.zocomputer.com/tools/register-user-service.md)). Point
   it at:
   ```bash
   npm run preview     # serves the built site on :4173
   ```
5. Your site is live at `https://yourhandle.zo.space` — attach a custom domain
   via [Zo Custom Domains](https://docs.zocomputer.com/custom-domains).

## Wiring Zo integrations

The frontend already calls these endpoints — implement them on your Zo as
small services that proxy to Zo's tool APIs:

| Endpoint              | Zo tool                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| `GET /api/calendar/today` | [`use-app-google-calendar`](https://docs.zocomputer.com/tools/use-app-google-calendar.md) — return `{ events: [{summary, durationMinutes}] }` |
| `POST /api/checkout`  | [`create-stripe-product`](https://docs.zocomputer.com/tools/create-stripe-product.md) — return `{ url: '<stripe-checkout-url>' }`             |

Until those exist, the app falls back to demo data so the UI is always
playable.

## File map

```
src/
  App.tsx                  # view router
  store.ts                 # Zustand: quests, shards, streak (persisted)
  components/
    Landing.tsx            # hero + 3D islands + CTA
    Dashboard.tsx          # quest board, add/complete/sync
    Realm.tsx              # 3D game + HUD + gate/recap stages
    Shop.tsx               # Shard packs (Stripe)
    TopBar.tsx             # nav + shard/streak badges
    three/Island.tsx       # reusable floating island mesh
  hooks/
    useHandTracking.ts     # MediaPipe Hand Landmarker + gesture parser
  integrations/
    calendar.ts            # /api/calendar/today client (with fallback)
```

## Easter egg 🥚

Try the Konami code on the landing page. (You'll have to dig in to find it.)

## Credits

Built with ❤️ on [Zo Computer](https://zo.computer).
