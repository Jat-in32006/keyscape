<div align="center">

# Keyscape

**A touch typing trainer set in a 3D room.**

![React](https://img.shields.io/badge/React-19-20232a?style=flat-square&logo=react&logoColor=61DAFB) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)

<img src="screenshots/02-typing-in-progress.png" width="100%" alt="A typing lesson in Keyscape: a 3D keyboard with finger guides, live speed and accuracy" />

</div>

## What it is

You learn to type on a 3D keyboard in a room you can change. Each lesson shows which finger to use, tracks speed and accuracy as you go, and remembers the keys you miss.

- 34 lessons: 30 core lessons and 4 real-text ones
- Finger guidance on a 3D keyboard with procedural hands
- Live speed, accuracy and progress while you type
- Per-key stats, weak-key practice and lesson recommendations
- Badges and a certificate
- Different workspaces, day and night, weather, ambient and focus audio
- Progress saved in the browser. No custom backend

<p align="center">
  <img src="screenshots/04-lesson-drawer.png" width="49%" alt="Lesson drawer" />
  <img src="screenshots/10-stats-with-history.png" width="49%" alt="Stats with history" />
</p>

## Quick start

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # production files in dist/
npm run preview   # serve dist/ locally
npm test          # node:test unit checks for scoring, progress and recommendations
```

Accounts (Supabase Auth) are optional and not reachable from the UI yet. See [Project status](#project-status).

## Architecture

```
src/
  main.jsx              entry: AuthProvider > App
  App.jsx               all app state (progress, settings, engine, overlays) and lesson view
  data/lessons.js       34 lessons (30 core + 4 real text), sections, generators, weak keys, practice
  lib/                  pure logic: scoring, badges, certificate, keyboard map, progress helpers
  hooks/                useTypingEngine (typing state machine), useSound, useAmbience, useFocusAudio
  components/           UI: World3D + 2D overlays/panels; Home/Auth components are not wired yet
  three/                scene build: keyboard, room, hands, HUD canvases, weather, workspaces
  styles.css            single stylesheet; tokens and "sunlit desk" theme layer at the end
supabase/migrations/    SQL for accounts tables, RLS policies and guest-data merge
scripts/                node:test smoke tests
public/                 models, audio, images
```

Data flow: `useTypingEngine` owns lesson text, cursor and timing. It calls
`onFinish`. `App.jsx` saves progress, history and per-key stats to `localStorage`
(`keyscape:*` keys). `World3D` draws the scene and HUD on canvases. DOM panels
(drawer, settings, stats, result) sit on top.

## Project status

- **Home screen, routing and first-run intro (Phase H)** are built as files
  (`Home.jsx`, `CourseMap.jsx`, `FirstRunIntro.jsx`, `QuickCheck.jsx`,
  `src/lib/progress.js`) but `src/App.jsx` is not wired to them yet. The app still
  opens straight into lesson 1. `World3D.jsx` has no home mode yet.
- **Accounts (Phase I, first half)** are built: `src/lib/supabase.js`,
  `src/lib/auth.js`, `AuthControls.jsx`, `AuthDialog.jsx`, `AuthProvider` in
  `main.jsx`. The UI hides itself when the two `VITE_` values are missing. No
  remote progress store or merge yet (I7, I8), and no account routes yet.
- **Hands**: `src/three/proceduralHands.js` replaces the GLB hands in `World3D.jsx`.
  The rest pose still needs work (fingers too straight, palm too large).

## Environment

Copy `.env.example` to `.env.local`:

| Variable | Meaning |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key (never the service role key) |

`VITE_` values are public in the browser bundle. Leave both empty to run as guest only.

## Security notes

- No secrets in `src/`. `.env*` is ignored by git; `.env.example` holds placeholders only.
- `service_role` must never be used in frontend code or any `VITE_` variable.
- Lessons and typing never depend on the network.
- `vercel.json` sets security headers and a Content-Security-Policy. The CSP was not
  tested on a live Vercel deployment. Test it on a preview URL before production.
- Accounts: no passwords (Google OAuth and email magic link, PKCE flow). Row level
  security SQL is in `supabase/migrations/0001_accounts.sql`; the "delete account"
  Edge Function is not written yet.

## Known limitations

- No lint, CI, or browser end-to-end tests yet. Tests cover pure logic only.
- Accounts UI is not reachable until Phase H routing is wired into `App.jsx`.
- No remote progress storage or merge yet.
- `CLAUDE_REVIEW_CONTEXT.md` has older design/curriculum notes (some parts are out of date,
  for example "no accounts").
