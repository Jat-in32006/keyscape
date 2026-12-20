# Keyscape — Research-Backed Remediation Plan

Status: plan only. No application code was changed for this document.
Date: 2026-12-20.

## 1. Sources and extracted practices

Priority articles read in full or abstract:

| # | Source | Practices taken from it |
|---|---|---|
| 1 | ISHIR, "How do you clean up a vibe-coded application before it goes into production?" (Sep 2026) | Start with a technical baseline (map modules, data flows, auth, integrations). Run a risk assessment for oversized files, unused code, duplicated logic and architectural drift. Security review must cover auth vs authorization and RLS on every table when Supabase is used. Tests must check requirements, not the generated implementation. Standardise patterns, harden CI/CD, document the system, add guardrails for future AI work. |
| 4 | Waseem et al., "Vibe Coding in Practice: Flow, Technical Debt, and Guidelines for Sustainable Use" (arXiv:2512.11922, Dec 2025) | Fast generation creates a "flow-debt trade-off": architectural inconsistency, security weaknesses and maintenance cost grow when design rationale is never written down. Countermeasure: explicit design records and human-driven iteration, not only faster prompts. |
| 5 | Vercel, "Agent responsibly" (Mar 2026) | "Green CI is not proof of safety." Agents do not know production realities. Use them to leverage, not to rely: the author must be able to explain the change and own an incident tied to it. Put guardrails into tools (scripts, checks), not only into prose. |
| 7 | Sonar, "The inevitable rise of poor code quality in AI-accelerated codebases" (Oct 2025) | Volume of generated code outpaces manual review. Watch for accelerated duplication, rising complexity and unused code. "Vibe, then verify": an automated check layer on every change. |
| 9 | Invicti, "Why AI-generated code creates hidden security debt" | Recurring risks: hardcoded placeholder credentials, missing input validation, auth flows without authorization checks, dependency risks, logic errors only visible at runtime. Use runtime checks (DAST / browser tests) and prioritise reachable risk. |

Not read for this plan (lower priority in your list): MatrixTribe, TOPS Infosolutions, Sonar "Great Toil Shift", Sonar "Seven Indicators", Invicti/SIG "State of Software 2026". Vendor articles were treated as recommendations, not standards.

## 2. Repository baseline (measured today)

- React 19 + Vite 6 + Three.js 0.187. Static SPA on Vercel. No custom backend.
- Optional Supabase Auth client (PKCE) present. No remote data store yet.
- Largest files: `src/styles.css` 6598 lines, `src/components/World3D.jsx` 1463, `src/App.jsx` 1075.
- Tests: 4 `node:test` checks in `scripts/smoke.test.mjs` (`npm test` passes). No lint, no CI, no browser tests.
- `npm run build` passes. `npm audit --omit=dev`: 0 known vulnerabilities.
- No secrets, `eval`, `innerHTML` or `dangerouslySetInnerHTML` found in `src/`.

## 3. Findings, priority and evidence

### High

**F1 — Built features are not connected, so users cannot reach them.**
- Evidence: `src/App.jsx:5` imports `IntroOverlay`; `Home`, `CourseMap`, `FirstRunIntro`, `QuickCheck`, `AuthControls`, `AuthDialog` are not imported by `App.jsx`. No `hashchange` or route parser exists in `src/`. `App.jsx:261-262` still picks a lesson on load. `Home.jsx` is the only file that uses `useAuth`, `AuthControls`, `AuthDialog`; `AuthDialog` is referenced nowhere else.
- Impact: home screen, guest-first flow, quick check, account dialog and `#signin`/`#account` routes do nothing for a real user. Features look "done" in the tree but are dead.
- Practice: ISHIR baseline/architectural drift; Sonar unused code; arXiv missing design rationale.

**F2 — Accounts have no data layer, and the SQL has never run.**
- Evidence: no `src/lib/progressStore.js`; progress lives only in `localStorage` (22 uses in `src/App.jsx`). `supabase/migrations/0001_accounts.sql` was written but not applied or tested. No remote read/write; no merge call.
- Impact: signing in saves nothing yet. When remote storage is added without RLS tests, cross-user data access becomes possible.
- Practice: ISHIR (RLS on every table); Invicti (authorization, logic flaws).

### Medium

**F3 — Storage access is spread through the UI layer and not validated.**
- Evidence: 7 `JSON.parse` loaders plus 22 `localStorage` calls in `src/App.jsx` (e.g. lines 72, 97, 145, 154, 163, 199, 218). Components also read storage directly (`CertificateModal.jsx`, `src/lib/progress.js`). Loaded shapes are trusted after parsing.
- Impact: any corrupted or hand-edited key can break the UI or produce wrong progress. Swapping to remote storage later would touch many places.
- Practice: Invicti (input validation, logic errors); ISHIR (standard data access boundary).

**F4 — No automated quality gate beyond 4 unit tests.**
- Evidence: no `eslint.config.*`, `.eslintrc*`, `.github/` workflows, `playwright.config.*`. `scripts/smoke.test.mjs` covers only `progress.js` and `scoring.js`. No test covers `useTypingEngine`, storage loaders, auth dialog, or routing.
- Impact: regressions from large AI edits are found late or by users.
- Practice: ISHIR step 7 (CI gates); Sonar "vibe, then verify"; Vercel (green CI is not proof — tests must check real user flows too).

**F5 — Very large, tightly coupled files.**
- Evidence: `App.jsx` holds state, persistence, overlay flags, keyboard listeners, Escape handling and all lesson rendering (1075 lines); `World3D.jsx` 1463 lines; `styles.css` 6598 lines. 6 separate `keydown` listeners across `src/`.
- Impact: every new feature (routing, auth prompts, hands) edits `App.jsx`, so unrelated features break together. This is how F1 happened.
- Practice: Sonar (complexity, duplication); ISHIR (architecture realignment).

**F6 — Error handling covers the happy path, failures are silent or generic.**
- Evidence: many `catch {}` blocks with comments such as "Storage is optional" (`src/lib/auth.js`, `src/lib/supabase.js`, `src/lib/progress.js`, `src/App.jsx`). `src/audio/ambience.js:138` fetches audio; failure handling was not verified in this pass. Auth errors are mapped to sentences in `auth.js`, but network writes do not exist yet.
- Impact: when storage is full, blocked, or the network is down, the user gets no signal and data may silently not save.
- Practice: ISHIR problem 5 (timeouts, retries, error classes); Invicti (logic flaws need runtime tests).

**F7 — Security headers and CSP were added but never verified on a deployment.**
- Evidence: `vercel.json` (added earlier) sets CSP and headers; no preview deploy or header check has been run.
- Impact: CSP may block fonts, blob workers or audio in production; nobody knows yet.
- Practice: Invicti (runtime validation); Vercel (the change author must confirm production behaviour).

### Low

**F8 — Dead and duplicate code.** Unused components: `FirstRunIntro`, `Home`, `KeyboardGuide`, `KeyboardGuide3D`, `QuickCheck`, `Scene`, `TypingText` (the first five are pending wiring; the rest are old). `src/three/riggedHands.js` is no longer imported. `probe-rig.mjs` debug script in root; `screenshots.zip` (21 MB) in root. Practice: Sonar (unused code, duplication).

**F9 — Documentation drift.** `CLAUDE_REVIEW_CONTEXT.md` still says "no backend, no accounts, no router". `README.md` is now the accurate status page. Practice: arXiv (write down design rationale); ISHIR step 9.

**F10 — Bundle size warning.** One JS chunk is about 1 MB (Vite warns over 500 kB). Low priority: no measurement shows slow loads yet. Do not split just to silence the warning; measure first.

## 4. Staged remediation plan

Each stage must leave `npm test` and `npm run build` green. Do not start a stage before the previous one is verified.

### Stage 0 — Safety net (no behaviour change)
1. Add a minimal ESLint flat config with `eslint-plugin-react-hooks` (only if you approve the dev dependency). Rule of thumb: fix errors, not style.
2. Add a GitHub Actions workflow: `npm ci`, `npm test`, `npm run build`. No secrets needed.
3. Add tests before touching storage or routing: route parser, storage load/save with a fake storage object, `useTypingEngine` finish path (pure reducer test or small extraction), auth error mapping.
- Verify: CI green on a branch; `npm test` passes locally.
- Depends on: nothing.

### Stage 1 — Finish and connect Phase H (F1, F8)
1. Add `src/lib/routes.js` (`parseHash` + `routeToTitle`) with unit tests.
2. Wire `App.jsx` to the hash route: default `#home`; `#lesson/<id>`, `#course`, `#practice`, `#explore`, `#audio`; never load a lesson on page load. Restore the hash after auth redirect (already saved by `supabase.js`).
3. Render `Home` (with `World3D` calm/home mode), `LessonDrawer` on `#course`, `FirstRunIntro` before lesson 1, `QuickCheck` on the secondary action. Remove the old `IntroOverlay` usage.
4. Pass `onGoHome` to `Header` (`App.jsx` currently does not), so the logo works.
- Breaking risk: focus and keyboard capture in the lesson view; keep `paused` true whenever no lesson route is active. Test typing, Escape, and browser Back after each step.
- Verify: browser check of each hash, Back button, refresh on a lesson hash, lesson typing still works; add route unit tests.
- Depends on: Stage 0 tests for routes.

### Stage 2 — One storage boundary (F3, F6)
1. Create `src/lib/progressStore.js` with `loadX`/`saveX` for progress, history, settings, key stats, badges, audio, workspaces. Validate parsed shapes; return safe defaults; report save failures (quota, blocked) through a result object, not an empty catch.
2. Replace direct `localStorage` calls in `App.jsx`, `progress.js`, `CertificateModal.jsx` with the store. Keep the same `keyscape:*` keys so existing users keep data.
3. Add unit tests: corrupt JSON, wrong types, missing keys, storage throwing.
- Verify: old local data still loads in a browser profile; `npm test`; build.
- Depends on: Stage 0 tests.

### Stage 3 — Connect accounts safely (F2, F6, F7)
1. Apply `supabase/migrations/0001_accounts.sql` to a throwaway Supabase project. Test with two users: user A cannot select, insert, update or delete user B rows; `merge_guest_data` runs once and keeps the best values.
2. Add the remote backend to `progressStore`, with local as fallback: remote writes are fire-and-forget with retry; typing and the result screen never wait for the network.
3. First sign-in merge per Phase I spec (I8). Keep local data until every call succeeds. Show "We saved N lessons to your account."
4. Wire `AuthDialog` into the app, add `#signin` and `#account`, sign-out prompt, and the `delete-account` Edge Function (service role key only as a function secret).
5. Add tests for merge logic with a fake repository (best stars/WPM/accuracy, attempt union, key stats summed, local data kept on failure).
- Verify: local-only mode works with env vars removed; sign-in, merge, sign-out, delete account on the test project; CSP `connect-src` allows Supabase.
- Depends on: Stage 1 (routes), Stage 2 (store).

### Stage 4 — Runtime and deployment checks (F4, F7)
1. Deploy a preview with `vercel.json`; check headers with `curl -I` and check fonts, audio and 3D render in the browser console. Adjust CSP only with evidence.
2. Add a few Playwright browser tests for the critical flows once routes exist: open `#home`, start lesson 1, type a few keys, finish state, auth dialog open/close with Escape. Keep the list short and meaningful.
- Verify: preview URL checked; tests run in CI or are documented as manual.
- Depends on: Stage 1; can start in parallel with Stage 3.

### Stage 5 — Structure and cleanup (F5, F8, F9, F10)
1. Extract from `App.jsx`: `useProgressPersistence`, `useLessonFlow`, overlay state — only where tests exist. Do not split files for their own sake.
2. Remove unused components (`KeyboardGuide.jsx`, `KeyboardGuide3D.jsx`, `Scene.jsx`, `TypingText.jsx`) and `probe-rig.mjs` after confirming nothing imports them; decide whether `riggedHands.js` stays as a fallback.
3. Update `CLAUDE_REVIEW_CONTEXT.md` or replace it with a pointer to `README.md` and this plan.
4. Measure load time before changing bundle splitting.
- Depends on: Stages 1–3.

## 5. Verification checklist (every stage)

- `npm test` passes, `npm run build` passes.
- The app opens on `#home` (after Stage 1), typing still works in a lesson, progress is saved.
- With `VITE_SUPABASE_*` missing, account UI is hidden and the app runs as guest.
- No new secret, `service_role`, `eval` or `innerHTML` in `src/`.
- Report honestly what was run and what was not.

## 6. Do not do

- Do not rewrite `App.jsx` or `World3D.jsx` in one pass.
- Do not add a backend, analytics or a new library unless a stage needs it.
- Do not change lesson text, scoring or the typing engine as part of cleanup.
- Do not treat a passing build or a vendor recommendation as proof of correctness.
