# Keyscape

A touch typing trainer in a 3D room. React 19, Vite 6 and Three.js. No custom backend.
Progress is saved in the browser; accounts (Supabase Auth) are optional and currently
not reachable from the UI (see "Project status").

## Quick start

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # production files in dist/
npm run preview   # serve dist/ locally
npm test          # node:test unit checks for scoring, progress and recommendations
```

## Project status (read this first)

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
