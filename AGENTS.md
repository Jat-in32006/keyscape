# AGENTS.md — instructions for AI coding agents

Read `README.md` and this file before you change code. Read the files you plan to edit.

## Rules

1. Read the existing architecture before changing code. Check `src/App.jsx`,
   `src/hooks/useTypingEngine.js`, `src/data/lessons.js` and `src/three/` first.
2. Reuse existing components, helpers and design tokens. Do not add a parallel version.
3. Avoid duplicate implementations. One source of truth per feature.
4. Preserve existing functionality unless the user explicitly asks to change it.
5. Validate all user-controlled input at the point it enters the app.
6. Enforce authorization on the server (RLS or backend), never only by hiding UI.
7. Never hardcode secrets, keys or tokens. Use `VITE_` only for public values.
   The Supabase `service_role` key must never appear in frontend code.
8. Add or update tests when you change logic. `npm test` runs `node:test` checks.
9. Run `npm test` and `npm run build` after changes. Report what you ran and saw.
10. Document significant architectural changes in `README.md` and
    `CLAUDE_REVIEW_CONTEXT.md`.
11. Avoid unnecessary dependencies. No new library unless it is clearly needed.
12. Never claim a feature or security fix works without verification. If you did not
    run it or view it, say so.

## Engineering standards (from research)

Read `docs/REMEDIATION_PLAN.md` before any large change. It records the sources,
evidence and staged plan. Key habits required of every agent:

- Baseline first: map files, data flow and tests before editing.
- Verify, do not trust: a green build or passing tests written by the same agent
  are not proof. Check the requirement, and check the running app when you can.
- Prefer small, staged changes that keep the app working after each step.
- Write down the reason for architectural decisions (this file, README, plan).
- Keep one data access boundary; do not scatter storage or network calls in UI.
- Watch for duplication, oversized files and unused code; remove dead code only
  after checking imports.
- Test failure paths (corrupt storage, offline, blocked popup), not only the happy path.

## Commands

- `npm run dev` — local dev server on 127.0.0.1
- `npm run build` — must pass before finishing
- `npm test` — node:test smoke tests (`scripts/smoke.test.mjs`)

## Map

- `src/App.jsx`: holds the app state and the lesson view. It is the wiring point.
- `src/data/lessons.js`: lessons and generators. Do not change lesson text unless asked.
- `src/hooks/useTypingEngine.js`: typing state machine. Do not change scoring behaviour
  unless asked.
- `src/lib/*`: pure logic with no React import (keeps it testable with node:test).
- `src/three/proceduralHands.js`: current hands (imported by `World3D.jsx`).
  `riggedHands.js` is the old GLB version, kept as reference.
- `src/components/Home.jsx`, `CourseMap.jsx`, `FirstRunIntro.jsx`, `QuickCheck.jsx`,
  `AuthControls.jsx`, `AuthDialog.jsx`: built but not wired into `App.jsx` yet.
- `supabase/migrations/0001_accounts.sql`: accounts schema and RLS.

## Known incomplete work

- Phase H routing/home wiring in `App.jsx` is open.
- Phase I storage repository, merge, prompts and account routes are open.
- Procedural hand rest pose still needs visual fixes.
