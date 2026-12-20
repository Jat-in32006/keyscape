# Keyscape — Project Context for Design and Curriculum Review

This file tells a reviewer (for example Claude) what Keyscape is, how it is built,
and what it teaches. The 29 screenshots in `screenshots/` were taken BEFORE the
critique round (see the change list below), so some UI details are newer than the
images.

---

## 1. Product summary

- **Name:** Keyscape (previously "Type Club"; some code keys and the local Vercel
  folder are still named `typeclub`).
- **What it is:** A touch typing trainer in a 3D room. The user types a lesson on a
  full-size 3D keyboard. Two 3D hands with visible bones and joints guide the
  fingers. A 3D heads-up display (HUD) shows the lesson text, the next key, the
  finger to use, and live stats.
- **Course title in the UI:** "Typing Jungle". 30 lessons in 5 sections.
- **Stack:** React 19 + Vite 6 + Three.js 0.187. No backend, no accounts, no router.
  Single page app. All saved data is in the browser `localStorage`.
- **Live URL:** `https://keyscape-typing.vercel.app` (Vercel project `keyscape-typing`). The old URL `https://typeclub.vercel.app` also works. Note: `keyscape.vercel.app` belongs to a different company, so it cannot be used.
- **Run locally:** `npm install`, then `npm run dev` (opens on 127.0.0.1:5173 or the
  next free port). Build with `npm run build`.

### Changes made in the current work session
1. **Sharpness:** the 3D view renders at the full screen pixel density (up to 3x)
   for Balanced and High quality (was capped at 1.5x / 2x). HUD canvas textures and
   key legends are painted at 2x. The renderer reacts to browser zoom changes.
2. **Hand anatomy:** each hand now has a visible skeleton inside the skin:
   3 bones and 4 joints per finger (thumb: metacarpal, proximal, distal), a
   metacarpal bone from the wrist to every knuckle, and a wrist joint. Skin is
   slightly see-through (opacity 0.82) so the bones show. Hand GLBs contain 25
   bones each. Motion is kinematic (inverse kinematics + joint limits + smoothing),
   not a physics simulation.
3. **URL / deploy:** Vercel project renamed to `keyscape-typing`, deployed to production, and aliased to `https://keyscape-typing.vercel.app`. Deployment protection was turned off so the site is public.
4. **Critique round (curriculum + engine + UI):**
   - Curriculum rewritten to 30 lessons in 5 sections: home row (1–7, g/h at lesson 5), top row (8–14: e/i, r/u, t/y, o/w, q/p then words), bottom row (15–20: same-finger pairs v/n, b/m, c/comma, x/period, z/slash, review), capitals & punctuation (21–25: real names, sentences with . and ,, apostrophe and ?, numbers 1–5, numbers 6–0), mastery (26–30: common words, pangram sentences, a short paragraph, weak-key mix, one-minute speed test). Every lowercase word in lessons 1–14 uses only keys learned so far.
   - `text = lines.join(' ')`: the line break is now a real space, shown as a space bar highlight (pending line ends show a faint dot).
   - Default lesson is the first lesson without a star (never hard-coded 25). First run shows a "How to touch type" card (home row, F/J bumps, space bar, eyes on text); it can be reopened from the lesson drawer.
   - Generator: shuffled bags, max 2 uses per word (4 per drill chunk), stops at a target character count (140–225 early, 250 mastery, 330 speed test), lines wrapped at 46–56 chars. No token appears three times in generated word lessons (fixed phrases in explicit `lines` are excluded).
   - Scoring: per-section targets (3★ 95%, 4★ 97%, 5★ 98% + WPM: home 8, top 12, bottom 14, caps 15, mastery 25). Result modal states the exact next goal.
   - Accuracy: one mistake per character position (holding a wrong key costs one mistake), Backspace never counts. Live accuracy = positions attempted vs positions with an error.
   - Hint fading: full guide in home/top, key + finger only in bottom/caps, hint strip hidden in mastery until a mistake (or lost focus). Legend appears only after the first mistake.
   - Weak-key review: per-key errors are saved in `keyscape:keys:v1`; the result modal lists "Keys to practice: u (3), r (1)" and lesson 29 is generated from the top weak keys.
   - HUD: typing + hint panels are smaller and auto-fit above the 3D keyboard (stack must end by 50% of viewport height on desktop, 56% stacked). Day palette contrast raised.
   - HUD/3D: keyboard and hands are hidden in Workspace Explorer; "Hand bones" toggle; "Calm mode" toggle (freezes weather, camera drift and confetti); `prefers-reduced-motion` also freezes weather/confetti.
   - Phones (coarse pointer, ≤700px wide or ≤500px tall) show a "Keyscape needs a real keyboard" screen with buttons for lessons and progress. Tablet/desktop still get the 3D trainer.
   - Branding: "TC" explorer badge → K; 3D poster "Type Club" → "Keyscape"; storage keys renamed to `keyscape:*` with a one-time copy from `typeclub:*`.
   - Explorer mobile: 2-column cards, larger previews, shorter stage; decorative all-caps eyebrows removed (Settings, Stats, Explorer, Audio library); "Distraction-free" renamed "Focus"; drawer shows "about N min" and a "Next" badge; screen-reader copy already exists in App.jsx (`main.sr-only`, `aria-live`).

---

## 2. File map

```
index.html                     Page shell, Google Fonts (Inter, Lora)
src/main.jsx                   React entry
src/App.jsx                    App state: settings, panels, keyboard input, progress
src/styles.css                 All CSS (topbar, panels, explorer, audio, mobile)
src/theme.js                   Day/night theme flag + 5 keycap looks
src/data/lessons.js            THE CURRICULUM: 30 lessons + deterministic text builder
src/lib/keyboard.js            Keyboard layout (KEY_ROWS), finger map, key guide copy
src/lib/scoring.js             WPM, accuracy, star thresholds
src/hooks/useTypingEngine.js   Typing state machine (strict mode, timer, finish)
src/hooks/useSound.js          Key click / error / finish sounds
src/hooks/useFocusAudio.js     Focus music + ambience playback
src/components/
  World3D.jsx                  Main 3D stage: world scene + HUD scene + input
  KeyboardGuide3D.jsx          Alternate keyboard-only 3D component (not in main app)
  Header.jsx                   Top bar (brand, lesson title, stats, buttons)
  LessonDrawer.jsx             Lesson list panel (left drawer)
  SettingsPanel.jsx            Settings panel (right drawer)
  StatsPanel.jsx               Stats and history panel (right drawer)
  ResultModal.jsx              Lesson-complete popup with stars and confetti
  WorkspaceExplorer.jsx        Full-screen world picker (10 3D worlds)
  WorkspacePreview.jsx         Small CSS-art preview card for each world
  FocusAudioLibrary.jsx        Full-screen audio library (24 tracks)
  TypingText.jsx, Icons.jsx, KeyboardGuide.jsx   Supporting UI
src/three/
  sceneParts.js                Builds the 3D keyboard (keys, case, plate, legends)
  legend.js                    2x canvas key legend painter
  hudCanvases.js               2x canvas painters for HUD panels and icon buttons
  riggedHands.js                GLB hand rig, finger solver, bone + joint skeleton
  hands.js                      Older procedural hands (fallback, not used by World3D)
  materials.js                  Shared PBR textures (Poly Haven 1K) + HDRI loader
  room.js                       Fallback room if a workspace fails to load
  weather.js                    Rain, snow, fog, wind particles
  workspaces/
    manifest.js                 Metadata for 10 worlds (seats, weather, blurbs)
    index.js                    Lazy loader for workspace builders
    kit.js, furniture.js        Shared builders
    interiorsA/B/C.js, outdoorsA/B.js   10 world builders
public/
  assets/textures/<set>/       16 PBR sets x (diffuse, normal, roughness, ao) 1K JPG
  assets/hdri/                 3 HDRIs (1K)
  assets/audio/                24 looped MP3 tracks
  models/hand-left.glb, hand-right.glb   WebXR generic hand meshes (25 bones each)
screenshots/                   29 UI screenshots (see section 9)
CLAUDE_REVIEW_CONTEXT.md       This file
ASSETS.md, AUDIO_CREDITS.md    Asset sources and licences
```

---

## 3. How a typing lesson works (user flow)

1. **Home (typing screen).** 3D keyboard, hands, room, and HUD panels. The lesson
   text panel shows the text in 3 lines. The current letter is highlighted in amber.
   The hint strip shows the next key, the finger name, and a short tip.
2. **Start.** The lesson starts on the first key press. Before that the status says
   "Press any key to begin".
3. **Strict mode (no skipping).** If the user presses a wrong key, the wrong letter
   turns coral with a wavy underline, the hint changes to "Wrong key — you pressed X
   with your ... You need Y with your ...". The cursor does **not** move. The user
   must press the correct key (it becomes a "corrected" letter with an amber
   underline) or press Backspace to clear it.
4. **Guide.** Every character has a finger mapping (section 5). The matching 3D key
   lifts and glows. The matching 3D finger bends to the key. The HUD shows the
   finger name and a tip such as "Reach up with your left index finger to press r."
   Shift is used automatically for capitals; the opposite-hand Shift key is shown
   (for a left-hand letter the guide uses right Shift, and the reverse).
5. **Live stats.** WPM, accuracy, elapsed time, and a progress bar. WPM shows 0
   until at least 1.5 s have passed.
6. **Finish.** When the last letter is typed, a result popup shows stars (1–5),
   WPM, accuracy, time, and buttons to retry or go to the next lesson.

### Typing engine details (`useTypingEngine.js`)
- `lesson.text` is the source of truth for the characters to type.
- `text = lines.join(' ')`: each visible line break is one real space in the
  text. The typing board draws that space at the end of the line (amber bar when
  it is the current key, faint dot while pending).
- Accuracy counts **one mistake per character position**: a position with `hadError`
  counts once, no matter how many wrong keys were pressed. Backspace never adds an
  error. Live accuracy = (positions attempted − positions with an error) / positions
  attempted.
- Timer pauses while a drawer, panel, explorer, or audio library is open.
- A wrong key in strict mode means an error is *forced* if the learner presses
  ahead by mistake.

### Scoring (`src/lib/scoring.js`)
- `WPM = round(correctChars / 5 / minutes)`, capped at 160. Uses the cursor
  position (correct chars) over the elapsed time.
- `Accuracy = round((totalKeys - errorKeys) / totalKeys * 100)`.
- Stars by section (`STAR_TARGETS`):
  - 3 stars: accuracy >= 95%
  - 4 stars: accuracy >= 97%
  - 5 stars: accuracy >= 98% **and** WPM target: home 8, top 12, bottom 14, caps 15, mastery 25
  - 2 stars: accuracy >= 90%; 1 star: anything lower
- `nextStarGoal({ stars, section })` gives the exact missing target for the modal.
- **Default lesson:** `getFirstIncompleteLesson(progress)` — the first lesson
  without a star (lesson 1 for a new user). `DEFAULT_LESSON_ID = 1` is only a fallback.

---

## 4. The curriculum (source: `src/data/lessons.js`)

### Structure
`COURSE_TITLE = 'Typing Jungle'`. 5 sections, 30 lessons:

| Section | Lessons | Blurb | Content |
| --- | --- | --- | --- |
| Home row | 1–7 | Find your resting place | f j, d k, s l, a ;, g h, home words, review |
| Top row | 8–14 | Reach up and return | e i, r u, t y, o w, q p, top words, home+top mixed |
| Bottom row | 15–20 | Curl down with control | v n, b m, c/comma, x/period, z/slash, review |
| Capitals & punctuation | 21–25 | Shift, marks and numbers | real names, sentences (. ,), apostrophe & ?, numbers 1–5, numbers 6–0 |
| Mastery | 26–30 | Real words, real rhythm | common words, pangram sentences, paragraph, weak-key mix, one-minute speed test |

### How lesson text is generated
- Lessons with `chunks` and/or `words`: a seeded RNG (`id * 7919 + 101`) draws
  tokens from **shuffled bags** until a target character count is reached. A word
  is used at most 2 times; a drill chunk at most 4 times. Lesson 29 is rebuilt at
  play time from saved weak keys (`makeWeakKeyLesson`).
- Fixed lessons (7, 22, 23, 27, 28) use explicit `lines`.
- Lines wrap at 46 chars (56 for the speed test); the typing board shrinks the
  font to fit up to 8 lines.
- Lengths: 149–185 chars in the home row, 190–225 in top/bottom, 171–195 in
  capitals, 235–255 in mastery, 329 in the speed test. `minutes` = about N min.
- Every lowercase word in lessons 1–14 uses only keys taught up to that lesson
  (checked by script). Capitals start at lesson 21; punctuation keys are taught
  in lessons 17–19 (comma, period, slash) and 23 (apostrophe, ?).
- Lesson 29 (`WEAK_KEY_LESSON_ID = 29`) fallback is an all-key word mix; with
  saved weak keys the title becomes "Weak-key mix: <keys>" and the drill is built
  from those keys. Lesson 30 (`SPEED_TEST_LESSON_ID = 30`) is a ~330-char common
  word test with normal scoring.

### Full lesson list (generated from `src/data/lessons.js`)

Legend: `|` marks the visible line break. In the typed text each break is a
space. Text is deterministic (except lesson 29).

**Home row**

1. **Home row: f & j** — focus: f · j — 150 chars — about 1 min
   `fjfj jfj jff fjf jf jfjf fff jjff jjj ffj ff | fj ffjj jj ffj jfjf jj fjfj fff jjff jff ffjj | ff jjj jfj jf fj fjf jjff fjfj fjf ffj jjj jfj | jff fff jfjf`
2. **Home row: d & k** — focus: d · k — 149 chars — about 1 min
   `jkj kdd kd kkk jk ddk kk kfd dd fdf dk fj dkd | dfj ddd jdk dk fj dfj jk kd kkk fdf dkd dd ddk | kk ddd kdd jdk jkj kfd jdk ddk dkd kfd kk jkj | fj ddd kdd`
3. **Home row: s & l** — focus: s · l — 149 chars — about 1 min
   `ksl sdj lkd ls sfj jkl klf sss ss ll lss lll | lfd fds sl dsl sls ssl dsl sfj ksl lss sls lll | lfd ss klf ssl sdj ll jkl sss fds ls lkd sl | dsl ls ll sss`
4. **Home row: a & ;** — focus: a · ; — 178 chars — about 1 min
   `;a lka aa; l;l ;;; aa ;aa aaa ;; dsa a;s asdf | jkl; a; sas lad alfalfa flask add asks lass | alas falls fall salsa sad all dad ask alaska | salad falls salad salsa dad alas alaska lad`
5. **Home row: g & h** — focus: g · h — 185 chars — about 1 min
   `ggh hgh fg jhj fgf hhg gg gf jh gh ghf fgh hg | hj hh jhg gash slash hash dash flash flag hall | shall flags gala gas glass half has had glad | gala has flash flags hall glass glad half | slash`
6. **Home row words** — focus: home keys — 204 chars — about 1 min
   `hall flag lad slash half sad has gash flash | dad ask hash salsa fall dash lass salad gas | had glad shall glass flask alfalfa flash has | shall dash flag gas hash sad lass salsa hall | fall had alfalfa glass dad`
7. **Home row review** — focus: rhythm & spaces — 160 chars — about 1 min
   `a glad lad had a flask; dad had a salad | ask dad; add half a glass; dash; fall | all lads shall slash; flash a flag; gas | salad; flask; flag; glass; hall; dash; gas`
**Top row**

8. **Top row: e & i** — focus: e · i — 190 chars — about 1 min
   `iki dei eee ded kik ee iii ede ii ie kie ed | eie ei ied held did life glide idea aside like | ledge shield side high fill hill file fiddle | sigh slide aid field hide die aid ledge fill | sigh idea`
9. **Top row: r & u** — focus: r · u — 197 chars — about 1 min
   `uuu uu uur rrr rr ju uju fr rfr ru rru ur fr | urge girl red radish hurl hue fur issue huge | ride rural rise free user lurk rider rush | usual fire rid sure dried ruler guide rider | radish free rid rural`
10. **Top row: t & y** — focus: t · y — 201 chars — about 1 min
   `tty ty yj tyty yt jy ft yy tt yyt tf tt ty ft | fry light little tree they fight yet dirty | eight state this thirty that title yes sight | the start tight tidy style tired right steady | test fry little dirty`
11. **Top row: o & w** — focus: o · w — 212 chars — about 1 min
   `wowo ow wwo lo ww wo oo sw owow oow lo owow | throw without work how out toy water other | worth your should look those toward story four | would wrote foot yellow whole door world our | follow write two grow slow forest`
12. **Top row: q & p** — focus: q · p — 206 chars — about 1 min
   `qp pqp aq pq ppq qpq pp qq ;p qqp qa p; proper | quality purple quest spoke purpose quite quilt | pale put pop plate quote please quit pepper | help equal people square pile pull apple spell | paper quiet pure hope`
13. **Top row words** — focus: top keys — 220 chars — about 1 min
   `the write please water light right tower | little power regular follow quality story | world letter quarter already yellow flight | really thought together field forest although | lower flower hollow people quiet shoulder | shield`
14. **Home + top mixed** — focus: home & top — 225 chars — about 1 min
   `real yellow shoulder night large world power | tower field early quiet great your ready that | already history story they quarter quick usual | together hollow letter write light flight | thought shield rural lower right little water`
**Bottom row**

15. **Bottom row: v & n** — focus: v · n — 200 chars — about 1 min
   `nnv fv nj nvnv vn jn vf vv nn nv vvn vnvn vv | event river give native safe invent invite | valve vine fan van have vein visit even haven | live heaven never favorite oven adventure save | evening seven novel`
16. **Bottom row: b & m** — focus: b · m — 208 chars — about 1 min
   `mmb bb bbm fb mb mbm mj bm bf bmb jm mm | momentum minimum member boot book umbrella man | bubble van humble moment marble animal | remember summer bring mobile broom habit boat | problem ban museum number brain boom`
17. **Bottom row: c & comma** — focus: c · , — 206 chars — about 1 min
   `dc k, ,,, ,cc cc, kk, ccc c,c dcd cd ,,, | camera cup cure camp comic circle cinema actor | doctor can cucumber panic bacon coat coconut | cup, cat, pancake come car cream ocean cap, | care city correct cabin music`
18. **Bottom row: x & period** — focus: x · . — 213 chars — about 1 min
   `xxx l. x. .x xs sxs sx x.x ll. ... sx ll. box. | Next text. exit. expert box fix. exit exam. | exact Excellent. mix. vortex exam text. text | Fix it. Mix it. index six exercise extra mix | fix taxi six. next taxi. Box it.`
19. **Bottom row: z & slash** — focus: z · / — 205 chars — about 1 min
   `za aza ;/ zzz /zz //; zz/ /// az z/z az zoo | zone breeze yes/no quiz prize fizz citizen | zebra input/output buzz true/false crazy | he/she lazy zoo/zone zest freeze and/or zoom | read/write left/right open/close`
20. **Bottom row review** — focus: bottom keys — 223 chars — about 1 min
   `myth lucky jump excellent quartz sphinx | comfortable lazy vivid examination maximum | dwarf quick combination bicycle captain cabin | boxer brown zebra waltz village fjord zucchini | jinx crazy vocabulary number glyph rhythm | dwarf`
**Capitals & punctuation**

21. **Capitals: real names** — focus: shift — 204 chars — about 1 min
   `Quinn Hana Thanks Kate Vera Wyn Gail Zoe June | Hello Welcome Sydney Berlin Cara Ben Nina | Vienna Jude Please Paris Uma Tokyo Xena Rita | Tara Finn Sam Lena April Omar Monday Friday | Yara Mia Pia Emma Dan Cairo`
22. **Sentences with . and ,** — focus: sentences — 171 chars — about 1 min
   `The quick brown fox jumps over the lazy dog. | Pack my box with five dozen liquor jugs. | She sells seashells by the seashore. | Keep calm, breathe, and type with steady rhythm.`
23. **Apostrophe and ?** — focus: ' · ? — 174 chars — about 1 min
   `Don't stop. It's easy when you relax. | Where is the key? Who can help? What's next? | It's fine, isn't it? That's the right way. | Can't you see? You're doing well, so keep going.`
24. **Numbers 1 to 5** — focus: 1 2 3 4 5 — 188 chars — about 1 min
   `f5 51 d3 55 23 4 15 11 2 35 3 12 45 f4 54321 | 345 22 24 a1 33 1 34 s2 123 5 44 234 12345 123 | 23 55 12 22 5 f5 d3 a1 s2 d3 f4 f5 15 24 33 42 | Page 12. Line 35. f5 4 3 2 1 12 15 24 35 | 1, 2, 3.`
25. **Numbers 6 to 0** — focus: 6 7 8 9 0 — 195 chars — about 1 min
   `89 j7 00 77 66 890 k8 90 678 67 7 ;0 l9 09876 | 67890 06 j6 9 99 6 78 8 789 88 0 06 k8 8 00 | 789 7 678 67890 09876 Call 555 0199. 80 90 100 | 100 250 365 67 78 89 90 06 k8 l9 ;0 j6 j7 | Page 60, line 8.`
**Mastery**

26. **Common words** — focus: common words — 251 chars — about 1 min
   `between into around where them there that time | through when have than such think work your | well about take make back people very which | will like always more friend write give should | world great other know could look come what | most good with and little`
27. **Pangram sentences** — focus: every letter — 235 chars — about 1 min
   `The quick brown fox jumps over the lazy dog. | Pack my box with five dozen liquor jugs. | How vexingly quick daft zebras jump! | Sphinx of black quartz, judge my vow. | Waltz, bad nymph, for quick jigs vex. | Bright vixens jump; dozy fowl quack.`
28. **A short paragraph** — focus: steady rhythm — 255 chars — about 1 min
   `Touch typing is a simple skill. Keep your | eyes on the screen, not on your hands. Rest | your fingers on the home row. Reach for each | key with the right finger, then return to | the home row. Slow down when you make a | mistake. Speed comes with steady practice.`
29. **Weak-key mix** — focus: your weak keys — 253 chars — about 1 min
   `quartz fuzzy village examination boxer number | myth jazz zebra quiz quick waltz vivid puzzle | fox dwarf jump maximum vortex lazy excellent | fjord crazy bicycle cabin lucky captain rhythm | equal jinx combination zucchini buzzer glyph | liquid vocabulary sphinx`
30. **One-minute speed test** — focus: all keys — 329 chars — about 2 min
   `take good keyboard which than that the quiet when brown | think very this well where first into these should after | will because like year could over always from finger | great give only them with what practice before have and | people you much about around relax there row rhythm most | such time steady home some write they come through`

### Raw word / chunk pools
The exact pools are in `src/data/lessons.js` (`DEFS`). The generated text above
comes from those pools with the fixed seed, so the text is always the same for a
given lesson id.

---

## 5. Finger and key mapping (`src/lib/keyboard.js`)

- Home position: left hand on `a s d f`, right hand on `j k l ;`. Thumbs on Space
  (the guide always says right thumb for space).
- Finger zones (`FINGER_CHARS`):
  - left pinky: `` ` 1 q a z `` and also `Shift` (left)
  - left ring: `2 w s x`
  - left middle: `3 e d c`
  - left index: `4 5 r t f g v b`
  - right index: `6 7 y u h j n m`
  - right middle: `8 i k ,`
  - right ring: `9 o l .`
  - right pinky: `0 - = p [ ] \ ; ' /` and right `Shift`
- For a capital letter, `shiftCode` is the **opposite** hand's Shift (left-hand
  letter → right Shift). For punctuation that needs Shift (e.g. `:`), the Shift
  hand is picked from the letter's finger in the same way.
- Guide copy (`getGuideCopy`):
  - top row → "Reach up with your <finger> to press <key>."
  - bottom row → "Curl down with your <finger> to press <key>."
  - home key → "Tap <key> with your <finger>, then rest on the home row."
  - same row, not home key (g, h) → "Stretch your <finger> across to press <key>."
  - space → "Press the space bar with your right thumb, then settle back on the home row."
  - shifted → "Hold <left/right> shift and press <key> with your <finger>."
- Numbers row, `- = [ ] \ ' /` exist on the 3D keyboard and have finger mappings,
  but **no lesson types them** (lessons only use letters, space, comma, period,
  semicolon, and capitals).
- `g` and `h` are on the home row but belong to the index fingers and are first
  taught in lesson 17 ("Index reach: g & h"), not in the home-row section.
- `b` is mapped to the left index finger (standard touch typing). No early lesson
  drills `b` alone.

---

## 6. Screens and controls

- **Top bar (overlay):** lesson button, Keyscape logo, "TYPING JUNGLE · LESSON n OF 30",
  lesson title, live WPM / Accuracy / Time / Progress, Restart, Sound, Stats,
  Settings buttons, profile "Jatin S" (static placeholder).
- **3D HUD panels:** brand + lesson card (top left), stats card (top), row of 8 icon
  buttons (lessons, explore, audio, restart, sound, stats, theme, settings), big
  typing board (3 lines), hint strip (next keycap, finger name, tip, legend, and
  "Drag to look around · click a key to type").
- **Lesson drawer (left):** course progress, 5 sections, 30 lessons, stars, length.
- **Settings panel (right):** workspace (opens explorer), focus audio (opens
  library, music + environment volume), practice view (Standard / Immersive /
  Focus), screen theme (Night / Day), keycap look (5 looks: Starry Night, Ocean
  Blue, Sakura Pink, Mint Fresh, Sunset Coral), switches for animated hand guide,
  on-screen keyboard, key sounds, environmental sounds, graphics quality
  (Low / Balanced / High), lesson text size (Small / Medium / Large), rules note.
- **Stats panel (right):** 4 tiles (best WPM, best accuracy, time practised,
  stars), course progress, per-section progress, recent attempts (last 8),
  reset progress with confirm.
- **Result modal:** stars, message by star count, WPM, accuracy, time, errors,
  buttons: Retry, Next lesson, Close, "Open lessons".
- **Workspace Explorer (full screen):** 10 world cards with filters (All /
  Favourites / Recent), live 3D stage, weather chips, seat chips (3 seats per
  world), camera dock (turn, raise/lower, zoom, reset), Save favourite, Back to
  typing, practice view toggle. The 3D keyboard and hands stay visible in front.
- **Focus Audio Library (full screen):** 24 loops in 13 categories, play/pause,
  favourite, music and environment sliders, credits view with licences.
- **Practice layouts:** Standard (all panels), Immersive (typing board + stats
  only), Focus (typing board + stats, dimmed world). An "Exit ... view" button
  shows in the corner.
- **Mobile:** panels stack; the top bar is hidden and HUD panels take the top.

### Defaults (`DEFAULT_SETTINGS` in `App.jsx`)
sound on, hands on, bones on, calm off, keyboard on, font scale medium, theme night,
look starry, workspace bedroom, weather auto, layout standard, quality balanced,
ambience on, music volume 0.5, environment volume 0.7, music not muted.

### Saved data (`localStorage`)
- `keyscape:progress:v1` — per-lesson best stars / scores
- `keyscape:settings:v1` — all settings
- `keyscape:history:v1` — attempt history (max 40)
- `keyscape:workspaces:v1` — favourites and recent worlds
- `keyscape:audio:v1` — favourite audio tracks
- `keyscape:keys:v1` — per-key error counts for weak-key review
- `keyscape:intro:v1` — "1" after the first-run typing basics card is closed
- Old `typeclub:*` keys are copied once to the matching `keyscape:*` key at start.

### The 10 workspaces (`manifest.js`)
Cozy Bedroom (night plants, warm lamps), Lakeside Bench (dawn water, reeds),
Forest Cabin (plank walls, hearth, pines), Corner Coffee Shop (brick, marble,
leather), Mountain Viewpoint (snowy peak, clouds), Beachside Workspace (sand,
waves, palms), Japanese Garden (koi pond, raked sand, maple), Modern Office
(concrete, glass, city), Grand Library (walnut shelves, brass lamps), Neon Loft
(cyan/magenta loft over a night city). Each has its own weather options and 3
camera seats.

### 3D scene details
- Keyboard: 5-row full layout with numeric row, rounded box keys, painted legends,
  per-finger colour zones, glowing amber accent keys (Space, Enter, Tab, Caps Lock),
  status LED bars. Key hover / wrong / press animations.
- HUD: canvas-painted panels floating in a second camera layer. Text is Lora
  serif on the typing board, Inter for UI.
- Hands: skinned GLB hands, scaled 38x, positioned at the keyboard. Each finger has
  a 3-bone chain solved toward the target key pad (3-joint planar IK with joint
  clamps, thumb separate). Finger highlight glow in the shader. Skeleton bones
  and joints are visible inside the translucent skin.
- Lighting: PMREM room environment for key material, per-workspace HDRI, shadow
  map from a directional light, fog per workspace, weather particles.
- Textures: 1K JPG PBR sets (diffuse, normal, roughness, AO) from Poly Haven.

---

## 7. Known weak points (after the critique round)

### Still open / not done
1. **Neon Loft lighting artifact** (dark striped slab on the right of that room) was not changed.
2. **3D HUD icon buttons have no visible text labels** (they are drawn on a canvas; aria labels exist only on the DOM header buttons).
3. **Explorer on tablet still shows a mostly blank wall** in the upper part of the stage (camera seat framing), though the stage is shorter now.
4. **Day-theme canvas text** is darker (palette changed), but was not re-measured for WCAG contrast. Legend text is 28px on the 2048 canvas (about 9–10 CSS px at 1440 wide).
5. **Numbers/punctuation coverage is still partial:** digits, comma, period, slash, apostrophe, ?, capitals are taught; minus, brackets, quotes, ! and other shifted symbols are not.
6. **Slow keys are not tracked** — weak-key review uses error counts only, not per-key speed.
7. **Strict mode is always on** (no option to turn it off).
8. **Lesson 30 speed test** has no countdown timer; it is a ~330-char text (~1 min at 60 WPM) with normal scoring.
9. **Top bar profile "Jatin S"** is still a hard-coded placeholder.
10. **Explorer and audio library have no URLs**, so browser Back does not close them.
11. **Hand arm sleeves** (dark cylinders at the wrists) are still shown when hands are on; there is a "Hand bones" switch but no switch for sleeves.
12. **Screenshots in `screenshots/` are from before the critique round.**

### 3D / rendering notes
- Room textures are 1K JPG and can look soft when zoomed deep in Explorer.
- Hand skin is semi-transparent (opacity 0.82) to show the skeleton; "Hand bones" in Settings hides the skeleton meshes. Only the active finger is highlighted.
- The hand motion is kinematic (joint clamps + smoothing), not physics.
- Calm mode and `prefers-reduced-motion` stop weather particles, workspace animation, camera drift and confetti.

---

## 8. Suggested review outputs

When reviewing, please give:
1. A verdict on the lesson order and whether each lesson matches a known
   touch-typing method (for example home-row anchors first, g/h placement,
   punctuation after letters, capitals last).
2. Concrete replacement lesson definitions (id, title, focus, `chunks` or
   `words`, or fixed lines) for any lesson you would change, in the same format
   as section 4.
3. Notes on pacing: target characters per lesson, WPM/accuracy goals per section,
   and star thresholds.
4. Any fixes to the line-break typing gap, default lesson, strict mode, or the
   star rules.
5. UI issues that affects learning (hints, contrast, mobile readability).

---

## 9. Screenshot index (`screenshots/`) — taken before the critique round

Desktop 1440×900:
- `01-home-night-idle.png`, `02-typing-in-progress.png`, `03-wrong-key.png`
- `04-lesson-drawer.png`, `05-settings-panel.png`, `06-stats-empty.png`
- `07-audio-library.png`, `08-audio-credits.png`
- `09-result-modal.png`, `10-stats-with-history.png`,
  `11-lesson-drawer-progress.png`
- `12-home-day.png`, `13-explorer-day-bedroom.png`
- `14-layout-immersive.png`, `15-layout-focus.png`
- `16-explorer-01-bedroom.png` … `16-explorer-10-cyberpunk.png` (all 10 worlds)

Mobile 780×1688 (390×844 at 2x):
- `17-mobile-home.png`, `18-mobile-lessons.png`, `19-mobile-settings.png`,
  `20-mobile-explorer.png`

## Phase F (December 2026)
- Lessons 31-34 added ("Real text" section): original sentences/passages plus an Aesop retelling (public domain).
- Practice area (unlocked after lesson 30): 1-minute test, 3-minute test, pasted own text. Timed tests stop at the limit; long texts scroll in a 3-line HUD window. Guidance switches (keyboard, hand guide) live in the practice panel.
- Per-key stats now store errors, count and totalMs in `keyscape:keys:v1` (from lessons and practice). `getWeakKeys` ranks by errors + slowness; lesson 29 is a real-word text with the weakest key in most words (max 2 repeats). Result modal shows slow keys and a "Practice weak keys" button.
- Setting "Target speed" (`targetWpm`, default 'auto' = 5-star speed per section). Stats shows a red-to-green per-key speed chart (hidden with no timing data).
- Badges in Stats (first lesson, first 5 stars, section finished, 3-day streak) stored in `keyscape:badges:v1`.
- Certificate PNG after lesson 30 (`src/lib/certificate.js`), name stored in `keyscape:name:v1`, offered in lesson-30 result and Stats.
- Home/intro and drawer copy: free, no ads, data stays in the browser.

## Phase G: "Sunlit desk" visual reset (December 2026)
- Tokens in `src/styles.css` (end of file): day default `#F2F6F5` and evening `#172A27` on `[data-theme="evening"]`; old `html[data-theme="day"]` blocks renamed to `legacy-day` so they no longer apply.
- Fonts: Figtree (UI) and Atkinson Hyperlegible (lesson text) loaded in `index.html`; old Inter/Lora removed.
- Themes: setting `theme` is `auto` (prefers-color-scheme), `day` or `evening`; `night` saves become `evening`; meta theme-color follows the resolved theme.
- `src/theme.js`: `PALETTES`, `FINGER_TOKENS`, single "desk" keycap look (old 8 looks removed from the picker).
- 3D keyboard (`sceneParts.js`, `legend.js`): keys coloured by finger (idle = neutral + 30% day / 20% evening; target = full finger colour + yellow emissive), space/modifiers neutral and never glow; legends Figtree.
- HUD (`hudCanvases.js`): new day/evening palettes, flat cards, highlight current letter, primary fixed underline, wavy error underline, accuracy thresholds 95/90.
- CSS override layer at file end restyles panels, buttons, controls, stats, result, intro, practice, explorer, audio. Old layout CSS remains underneath.
