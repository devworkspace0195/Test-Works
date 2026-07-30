# Portfolio Landing Page — Framer Build

Working record for the premium landing page built for **vimalmukundan.com**, plus the durable reference a future session needs to pick this up cold.

Last updated: 2026-07-30

---

## 1. Project at a glance

This folder is the **Framer agent workspace** — it holds the page copy, the code-component mirrors and this record. It is *not* the Next.js app; that lives beside it in `New Portfolio/` and has not been touched by this work.

It has been worked from two machines, so the path differs:

| Machine | Path |
|---|---|
| macOS (original build, and 2026-07-30 onward) | `/Users/vimalmukundan/New Portfolio/Claude Framer MCP` |
| Windows (2026-07-29 only) | `d:\Work Landing Page` |

| | |
|---|---|
| Framer project | `RowskSTdSOPOoFSiji4B` — display name "Test" |
| Project URL | https://framer.com/projects/Test--RowskSTdSOPOoFSiji4B-iJmCR |
| Page built | `/page-2` — page node `CSLNZpKz6` |
| Breakpoints | Desktop `wMBMlV0N7` (≥1200px) · Tablet `Vf9p1B2zF` (810–1199px) · Phone `JbirBYGhO` (≤809px) |
| Content source | `content.md` in this folder — an extraction of the **old** live site, plus a §12 log of where the build has since diverged |
| Live URL | https://www.vimalmukundan.com/page-2 — **published** (was not, at original build time) |
| Status | **Live, with two changes deployed but unpublished.** Vimal publishes. Canvas structure, node ids and the publish build (0 errors / 0 warnings) are verified; the horizontal rail's pin-and-scroll interaction is **not**. Pending publish: (1) the 2026-07-30 MorphField crash fix — production still serves the broken build; (2) the 2026-07-30 section 7 rework (constellation field, colour logos, motion overhaul — §7c). Both are in the code files only. See §8 and §9. |

Other pages in the project (`/`, `/hisab`, `/sbc`, `/offerstree`, `/inspectionapp`, `/aruvi`, `/page`) are pre-existing and were **not** modified.

---

## 2. How to reconnect

```bash
cd "<workspace path — see §1>"
npx @framer/agent@latest setup                      # installs skills; run BEFORE loading the framer skill
npx @framer/agent@latest session new "<project url>" # prints a session id
npx @framer/agent@latest exec -s <id> <<'EOF'        # all work goes through exec
  ...
EOF
```

On Windows PowerShell the heredoc becomes a single-quoted here-string piped into `exec` (single quotes so `$` and backticks aren't expanded):

```powershell
@'
console.log(await framer.getProjectInfo())
'@ | npx @framer/agent@latest exec -s <id>
```

**Session ids are per-machine and change every time** — never hardcode the `-s 2` used during this build. After `session new`, read the generated task map at
`~/.claude/skills/framer/projects/RowskSTdSOPOoFSiji4B/index.md` and follow its rows before editing.

Canvas edits go through `framer.agent.applyChanges(dsl, { pagePath: "/page-2" })`. Always read the full diagnostics it returns and fix every error before moving on.

---

## 3. Design direction — the rules Vimal set

These override any default instinct. They came from explicit corrections during planning:

1. **Ignore `soul.md` and `Moodboard/`.** Both describe an older fluid-watercolour direction that was explicitly rejected for this build. Do not reintroduce that aesthetic.
2. **Inspire, don't duplicate.** The three references teach principles only — nothing is copied 1:1, and each signature moment is reinterpreted around Vimal's own story.
   - **Mercury** (mercury.com/command) — a living animation as the heart of the hero; playful interaction language.
   - **Google Antigravity** (antigravity.google) — cursor-reactive physics, huge tiles with big board letters, generous whitespace, every element earns its entrance.
   - **Stripe** (the attached indigo light-burst screenshot) — cinematic atmosphere **plus an interactive mode toggle** that recolours the section; carefully crafted load states.
3. **Every section animates on load.** No element renders statically anywhere — on first paint or on scroll into view, content choreographs in (heading → copy → cards, staggered). This is non-negotiable; anything added later must follow it.
4. **Light page → deep-indigo finale.** White canvas with an indigo accent thread running through it, resolving into a full-screen deep-indigo close.
5. **Typography: grotesque with serif accents.** Heavy tight grotesque headlines, with 1–2 key words per headline set in italic serif.

### Type & colour

- **Clash Display** 600 — all headlines (searched and added for this build).
- **Fraunces** Italic 500 — accent words only, e.g. "*scale.*" in the hero. Uses `opsz` optical-size axis.
- **Archivo** 400/500 — all body, labels, nav (already in the project).

Copy is verbatim from `content.md` with the two typos it flags fixed on canvas: "Lunching 2026" → **"Launching 2026"**, "A comlpete system" → **"A complete system"**.

> ⚠️ **One deliberate exception.** When Selected Works became a two-column layout, each title was re-split into a heading plus a support paragraph. Cards 01–03 keep every original word. **Card 04 is a real rewrite**: "How I built a complete scalable system for a group of…" became **"A complete scalable system"** + **"Built for a group of seasoned property damage estimation professionals."** — because the remainder would otherwise open with "for". This is the only place the page departs from `content.md`'s wording; it is logged in `content.md` §12 and still needs Vimal's sign-off. Don't silently "restore" it.

---

## 4. What's on the page

Nine sections, in order, as children of each breakpoint. Node ids are for the **Desktop** breakpoint; tablet/phone equivalents are the compound id (breakpoint id + node id, e.g. `Vf9p1B2zFljjW8gm6A`).

| # | Section | Node id | Anchor | Motion |
|---|---|---|---|---|
| 1 | Nav | `h2ZGLURYO` | — | Sticky glass bar, blur backdrop; fades down last in the load sequence (1.2s delay) |
| 2 | Hero | `ljjW8gm6A` | — | `MorphField` particle canvas + word-stagger headline with blur + magnetic tag pills + looping scroll cue |
| 3 | Selected Works | `JO07rhu9f` | `work` | **Two-column split** (Antigravity-inspired). Text column left — badge/index → heading → support paragraph — and 4:5 portrait media right, with a 140px void between. Opposing entrances: text slides in from the left, media from the right ~60ms behind. Parallax (93%) retained inside the mask; hover zoom on the image. Stacks vertically on phone |
| 4 | About | `M0WIbY7BI` | `about` | 3 × `WordReveal` — words brighten one-by-one, scroll-scrubbed |
| 5 | Experience | `qNFDIHUkJ` | — | 5 rows cascade in (90ms stagger), indigo hover tint + 6px slide |
| 6 | What Sets Me Apart | `UUizeXhkt` | — | **Pinned horizontal rail** (Mercury-style). 4 big board-letter cards in a row, each with a `DotField` canvas; desktop pins and scrolls sideways, touch/narrow swipes. **No card hover** — deliberately removed, the cards aren't links so hover advertised interactivity that doesn't exist; the dots carry the cursor response instead |
| 7 | Made Alive with | `L4AbTkvyx` | — | **Full-bleed dark orbit stage.** 8 tool chips in their real brand colours orbit an elliptical ring around the headline; the ring turns with scroll and keeps drifting when the page is still. A Mercury-style constellation fills the field behind them, densest in a band along the orbit path. Whole scene is one component, `OrbitAlive` — see §6. **No cursor reactivity** except the chip hover name |
| 8 | Pet Project | `zZDNrIk2Z` | — | Card with pulsing "Ongoing" dot + floating ⛈️ emoji |
| 9 | Let's talk | `k4gvd4jy7` | `contact` | Deep indigo, `LightBurst` canvas + **mode toggle**, character-stagger heading, glass CTA, footer |

### Key child nodes

- Hero headline `EZ2WznaV_` — 88px desktop / 64px tablet / 42px phone. **Preset detached** (see §5).
- Finale heading `kDRoivO9z` — 140px / 96px / 60px.
- Hero MorphField instance `EnkcjJvvY`; finale LightBurst instance `fU0CA0JxP`.
- Work cards `CDb0GB3sQ`, `zIs0iv6n1`, `M1i7m2Uzt`, `cTBiOeEJ9` — each is now a horizontal row of exactly two children: a **Text Column** and the existing **Media** frame.
- Work Text Columns `NJ9AUZbRC`, `qWgmFb_eK`, `UkQ3pT7sn`, `EEooGp5Sn` (hold Meta → Title → Support).
- Work Support paragraphs `MlgKfMLD6`, `mKJqEJjY6`, `xdZKXg9G5`, `hXAC19zcb` — `Body 2` preset, added for the split layout.
- Work row geometry: desktop 460px text · **140px gap** · 540×675 media (inside the shared 1140px column) · tablet 56px gap / 340×425 · phone vertical, 28px gap, full-width × 420. The Title's old `maxWidth="880px"` was cleared so the 1fr column governs.
- Rail track `OOfgK5w5q` — carries the `withHorizontalRail` override; horizontal stack, `width="auto"` so it can exceed the viewport. Its container `BOFiuwySR` is `maxWidth="1188px"` (= 1140 + 2×24 padding) so the heading lands on the same content edge as every other section — see §8.
- Rail cards `z2yfdDlxM`, `NvVNr4GPL`, `tvgBrtnfV`, `r9J7EvTVh` — 820×560 desktop / 600×520 tablet / 300×420 phone.
- `DotField` instances `KBlwkWGas` (neural), `pt_hjj3R8` (lattice), `wgULGefZ0` (compass), `fANVNmdWQ` (constellation) — absolute, `width/height 100%`, `zIndex 0`; card text is `zIndex 1`.
- Orbit stage instance `YCU3G_zxK` — the **only** child of section 7. `width/height 100%`. Section is fixed-height (880 / 680 / 540) with `fill="#08080C"`, `padding="0px"`, `overflow="clip"`. The old `Label` (`SsztMzSe9`) and `Logo Ticker` (`MlJBpPHxI`) nodes were deleted — the headline now lives *inside* the component so back-half chips can render behind it and front-half chips in front.
  All three breakpoint instances (`YCU3G_zxK`, `Vf9p1B2zFYCU3G_zxK`, `JbirBYGhOYCU3G_zxK`) resolve every control from the component's defaults — **no stored per-instance overrides**, so changing a default in code is enough. Verified 2026-07-30; re-check with `serializeNodes` before assuming it still holds.

### Links

| Target | URL |
|---|---|
| Resume / CV | `https://drive.google.com/file/d/1o56hjgAFAW37JBNRLmcXk4ENslTYgt3Z/view?usp=sharing` |
| LinkedIn | `https://www.linkedin.com/in/vimalmukundan/` |
| Email CTA | `mailto:vimalgoessocial@gmail.com` |
| Rainfall Tracker | `https://amballoor.github.io/mazha/` |
| In-page | `/page-2#work`, `/page-2#about` (smooth scroll) |

---

## 5. Design system reference

### Colour tokens (all created for this build)

| Name | Token id | Value | In use |
|---|---|---|---|
| Canvas | `3280b0f7-07fe-43a1-a823-dcf3f9671789` | `#FFFFFF` | ✅ |
| Ink | `2661240b-a141-49d4-939a-2e19fca5e194` | `rgb(14,14,18)` | ✅ |
| Ink Muted | `3e92738b-328e-4269-9bfa-80e2c8baed19` | `rgb(93,93,107)` | ✅ |
| Ink Faint | `14e623c7-a812-4cac-b0de-40f0f7a45c7c` | `rgb(180,180,192)` | ⚠️ unused |
| Indigo | `b0aca403-72c4-4c14-9cf4-0c64cefb7cc3` | `rgb(79,70,229)` | ✅ |
| Indigo Deep | `c4568584-ef17-4c58-b63c-c8b31649a8d4` | `rgb(30,27,75)` | ✅ |
| Indigo Soft | `57318463-e1e7-4818-9064-06773454d9bc` | `rgb(238,240,255)` | ✅ |
| Hairline | `07ba61a2-f7ce-495b-8010-563c363d4343` | `rgba(14,14,18,0.1)` | ✅ |

Reference in DSL as `var(--token-<id>)`.

### Text & link styles

| Name | Id | Notes |
|---|---|---|
| Display XL | `SZU_Z78iF` | Clash Display 600, 88/64/44px. **Currently unused** — detached from the hero headline so the Fraunces run could be styled |
| Display L | `zX8VQtaWh` | 56/44/34px — section headings |
| Display M | `hVwEiXzF9` | 32/28/23px — work card titles |
| Body Large | `B6TEV1yEP` | 20/18px — hero subheadline |
| Body 2 | `sPdbmWlq4` | Archivo 400, 16px/1.55em, Ink Muted — the four Selected Works support paragraphs. ⚠️ Created as "Body" but **auto-renamed**: the project already had a "Body" (Inter, `E43m8bCWj`) |
| Label | `xtztzgyL5` | 13/12px uppercase, 0.14em tracking — eyebrows and badges |
| Nav Link | `twa5Yechd` | LinkStylePreset — muted → ink on hover |
| Footer Link | `BRMOrbAxs` | LinkStylePreset — white 65% → 100% on hover |

> ⚠️ **Name collision risk:** referencing `textStylePreset="Body"` resolves to the pre-existing **Inter** style, not the Archivo one built here. Reference by id, or use "Body 2".
>
> Framer also creates shadow preset entries per breakpoint (e.g. `TyN8zmmwk`, `dOqjR6kan` both carry `$originalId: SZU_Z78iF`). Those are the same style seen per-breakpoint, not duplicates — never edit them directly.

### Reused case-study assets (already in the project)

| Card | Asset |
|---|---|
| 01 Fashion week | `https://framerusercontent.com/assets/DxEyIR7lfn5x3stNNNkCEl1pko.mp4` (looping video) |
| 02 Hisab | `https://framerusercontent.com/images/3cwSZK6Esi5qwTzBxDjgbnCotk.jpg` |
| 03 OffersTree | `https://framerusercontent.com/images/6f9yO2fdgvt0FNt1ozlOrwnxb1k.png` |
| 04 Inspection tool | `https://framerusercontent.com/images/4LCqh6mOifRiWgzorW6HewU208.jpg` |

### Section 7 assets — logos re-sourced in colour 2026-07-30, all verified 200

**Tool logos.** Real brand marks, in colour. Each path carries its own `fill`, so multi-colour
marks render properly instead of collapsing to a silhouette — `Glyph.paths` is
`{ d, fill }[]`, **not** `string[]`, and the `<svg>` no longer sets `fill="currentColor"`.
Inlined inside `OrbitAlive.tsx`; no runtime network dependency. Framer's `Logos` icon set is
still unused.

Where a brand publishes a dark-background variant, **that** is the one used — the light variants
are invisible on `#08080C`.

| Tool | Source | Fills · viewBox |
|---|---|---|
| Figma | `svgl.app/library/figma.svg` | 5 paths `#0ACF83 #A259FF #F24E1E #FF7262 #1ABCFE` · `0 0 54 80` |
| Framer | `svgl.app/library/framer_dark.svg` | `#FFFFFF` · `0 0 256 384` |
| Claude | `svgl.app/library/claude-ai-icon.svg` | `#D97757` · `0 0 256 257` |
| Cursor | `svgl.app/library/cursor_dark.svg` | `#EDECEC` · `0 0 466.73 532.09` |
| ChatGPT | `svgl.app/library/openai_dark.svg` | `#FFFFFF` · `0 0 256 260` |
| Notion | `svgl.app/library/notion.svg` | `#FFFFFF` + `#000000` · `0 0 256 268` — its real white-tile mark |
| Miro | `cdn.simpleicons.org/miro` | `#FFD02F` · `0 0 24 24` — the yellow dark-bg mark, not simpleicons' `#050038` |
| After Effects | `svgl.app/library/after-effects.svg` | `#00005B` tile + 2×`#9999FF` glyph · `0 0 83 80` — the tile is **kept**, it is part of the real logo |

Non-square viewBoxes are fine: the chip `<svg>` uses `preserveAspectRatio="xMidYMid meet"` in a
square box, so every mark optically matches without hand-squaring viewBoxes.

> `openai`, `cursor`, `miro`, `claude`, `adobe*`, `spline`, `protopie` and `midjourney` are all
> **404 on simpleicons** (trademark removals) — and `svgl.app/library/{claude,cursor,miro}.svg`
> 404 too. Use `https://api.svgl.app?search=<name>` to find the real slug; it returns
> `route.light` / `route.dark` when a brand has both. Miro is not on svgl at all.

**Brand-tinted chip glass.** Cursor and OpenAI are officially monochrome, so their true mark on
a dark field is white. Rather than falsify two logos, each tool's `tint` colours the *chip* —
its glass gradient and border — so all eight read as branded. `tint` is no longer a hover glow.

**Abstract imagery: removed.** The five dark Unsplash photos and the whole `FloatCard` layer
were deleted 2026-07-30. Mercury's stage is dots and type only, and the photos carried the
pendulum keyframe that made the section read bouncy. There is no `images` prop any more.

---

## 6. Code components

Six custom React components and one code override were written for this build. Mirrors of their source live in `components/` beside this file — **Framer is the source of truth**; local copies are for reading and diffing only.

| Component | Framer id | Purpose |
|---|---|---|
| `MorphField.tsx` | `codeFile/JHj6xm3` | Hero signature. Particle field morphing between four abstract shapes drawn from Vimal's own case-study domains — fashion ribbon, land plot grid, banking document, falling rain — with cursor spring physics (repel on approach, settle back). Particle count scales with canvas area. |
| `LightBurst.tsx` | `codeFile/xwyZo9J` | Finale. Hundreds of shimmering rays radiating from bottom-centre, with an **interactive mode toggle** cycling Midnight / Daylight / Warm / Bright — cross-fades background gradient, ray colour and glow. |
| `MagneticPill.tsx` | `codeFile/Zbj0zEu` | Pill label/button magnetically pulled toward the cursor, springs back on leave. Variants: outline / fill / glass. Used for hero tags, "3 more experiences", pet-project link, and the email CTA. |
| `WordReveal.tsx` | `codeFile/kwd9p1G` | Scroll-scrubbed paragraph — words go dim → ink as the block passes through the viewport. Used for the three About paragraphs. |
| `DotField.tsx` | `codeFile/L8MT2SC` | One dot field per "What Sets Me Apart" card. Same particle + cursor-repel physics as `MorphField` but **settles to a single shape** instead of cycling, so the hero keeps the only morph on the page. Shapes: `neural` / `lattice` / `compass` / `constellation`. Pauses via `IntersectionObserver`. |
| `OrbitAlive.tsx` | `codeFile/W8Cervt` | The whole of section 7 — backdrop bloom, constellation field, ring, 8 tool chips **and** the headline. **DOM + framer-motion** (see below). Ring angle = a constant idle drift plus scroll progress; chips are only ever *translated*, never rotated, so they stay upright and `depth = (sin θ + 1)/2` alone drives scale, opacity, blur and z-index. Hover reveals the tool's name and nothing else. |

**Why `OrbitAlive` is DOM rather than canvas.** It needs crisp SVG logos and hoverable chips —
neither of which canvas gives you. The useful side effect: canvas components never paint in
Framer's server-side screenshots (§8), but a DOM component does, so editor screenshots are real
verification here. **A blank screenshot of section 7 is a genuine bug**, unlike the hero and
finale.

**The one canvas inside it — `StarField` — has an SVG fallback for exactly that reason.** Live,
it is a `<canvas>`: 1000+ animated dots as DOM nodes would thrash compositing, and canvas gives
the sub-pixel radii that keep the dots small and soft. Under `useIsStaticRenderer()` (the editor
canvas *and* server screenshots) it renders inline `<circle>` elements instead — subsampled to
~700 so the editor stays responsive. Both paths share one seeded `mulberry32`, so they agree.
**Don't "simplify" this to canvas-only** — that silently breaks screenshot verification for the
whole section.

Field shape: dot count is area-derived (`clamp(round(w·h/950)·dotIntensity, 220, 2600)`, never
fixed — §8), and placement is rejection-sampled against a Gaussian band peaked on the orbit
(`u = hypot((x−cx)/rx, (y−cy)/ry)`, peak at `u = 1`, σ 0.55) times a rectangular edge fade. Alpha
tracks the same weight, so the band is brighter and the periphery fainter. Measured across
five breakpoints: exact target counts, 0 out-of-bounds points, ~56% of dots in the ring band vs
~3% in the clear centre where the headline sits.

**Motion rules for this component.** These are the fix for "bouncy and tacky" — do not regress:

1. **No `useSpring` anywhere.** Springs overshoot; that is the bounce. The imports from
   `framer-motion` are exactly `motion, useAnimationFrame, useMotionValue, useScroll,
   useTransform` — if `useSpring` reappears in that list, the fix has been undone.
2. **No CSS keyframes, ever `alternate`.** `animation-direction: alternate` decelerates to a
   full stop and reverses, which reads as a bounce at each extreme. All continuous motion is
   rAF + sine phase, so it never stops and never reverses.
3. **Entrances use `EASE = [0.33, 0, 0.2, 1]`** with long durations and small travel — not the
   old expo-out `[0.22, 1, 0.36, 1]`, which covers most of its distance in the first third.

**Geometry is derived, never hard-coded per breakpoint.** `geometryFor(width, height)` ramps
`rx`, `ry`, chip size, headline size, card scale and which card slots are used off the *measured*
width, and clamps the ring so it can never outgrow its container. Property controls act as
multipliers. This is deliberate — the hero bug in §8 was caused by exactly the opposite.

### Code overrides

| Override | Framer id | Applied to |
|---|---|---|
| `withHorizontalRail` | `codeFile/zDL7imp:withHorizontalRail` | Rail track `OOfgK5w5q`. Mercury-style pinned horizontal scroll. |

`withHorizontalRail` uses CSS `position: sticky` + a transform — it **never intercepts wheel events**, so native scroll momentum, trackpad inertia, keyboard paging and the scrollbar keep working, and the pin releases cleanly after the last card. It **pins unless** the pointer is coarse (real touch), `prefers-reduced-motion` is set, or the viewport is under 1000px — those degrade to a native side-swipe rail with scroll-snap. Progress is driven by a rAF loop, never a scroll listener (see §8).

> On the **Framer editor canvas** `useIsStaticRenderer()` is true, so the rail always renders as a plain swipe row and will never pin. The pin can only be judged in **Preview** or on a published page — a flat row on the canvas is not a bug. An override was chosen over rebuilding the tiles as a code component because `how-projects-work.md` §Components is explicit: never rebuild a canvas element as a code component when an override is enough. The four cards stay canvas-editable with their real text styles.

### Editing a code component

```js
const file = await framer.getCodeFile("MorphField.tsx")   // by path, or "codeFile/JHj6xm3"
await file.setFileContent(updatedSource)

const after = await framer.getCodeFile("MorphField.tsx")
console.log(after.exports, await after.typecheck(), await after.lint())
```

`framer.setFileContent(...)` at the top level **does not exist** — it must be called on the `CodeFile` instance. Always confirm the returned `exports` still lists the component afterwards (a compile break shows up as a missing export).

A `CodeFile` also exposes **`typecheck()` and `lint()`** — both return `[]` when clean. Use them; they are far faster than a publish-preview round trip and catch real type errors. There is no `getFileContent()` — the current source is the `content` property.

> One known benign diagnostic: `textWrap` is rejected by React's CSS types (`error 2353`). Cast the style object with `as React.CSSProperties` rather than dropping the property.

### Verifying motion without publishing

**Staging is disabled on this project** (`framer.agent.publish {"action":"preview"}` reports
`stagingEnabled: false`, `publishTarget: "production"`). There is no preview URL — the only
publish target is the live site, which is Vimal's call. So scroll and hover behaviour cannot be
checked by visiting a URL.

The way around it: every code file export carries a public `insertURL` ESM module. Fetch it,
point a local HTML harness at it with an import map, and drive it in a real browser.

```js
// exports[0].insertURL → https://framer.com/m/<Name>-<hash>.js@<version>
// which re-exports the real module on framerusercontent.com
```

The harness needs an import map for `react`, `react/jsx-runtime`, `react-dom/client` and
`framer-motion` (esm.sh works), plus a 3-line local shim for `framer` exporting
`addPropertyControls`, `ControlType` and `useIsStaticRenderer`. Wrap the component in tall
spacers so `useScroll` has somewhere to travel. Serve the directory with
`python3 -m http.server` and drive it with **Playwright** (`npm i playwright`, Chromium) — that
is more reliable than the `browse` daemon, which does not survive separate CLI invocations.

Measurement technique that actually worked (2026-07-30):

- **Take radii from the DOM, not from samples.** Recovering the orbit angle needs `rx`/`ry`;
  read them straight off `#stage svg ellipse`. Deriving them from `max(|x|)` over a short arc
  under-estimates both and produces wildly wrong angles.
- **Timestamp inside the page.** `page.evaluate` round-trips are hundreds of ms and vary, so a
  Node-side `waitForTimeout` loop reported the drift rate 3× too fast. Sample with
  `performance.now()` in one in-page loop and return the whole trace.
- **Use the image centroid to judge field motion.** Counting lit sub-pixels reports ~12% churn
  per 100ms — that is antialiasing flicker from sub-0.1px movement, not visible motion. The
  brightness-weighted centroid is noise-robust: it showed 2.5px of travel over 5s.
- **Prove "no cursor response" by recording listeners.** Monkeypatch
  `EventTarget.prototype.addEventListener` *before* the module loads and capture
  `new Error().stack` at each registration, then attribute by stack. This showed the only
  pointer listeners come from framer-motion's baseline gesture plumbing on `motion.div`, with
  none attributable to `OrbitAlive` itself.

Confirmed this way after the 2026-07-30 rework: idle drift **0.0547 rad/s** (target 0.055; one
revolution per 115s) with **0 direction reversals** across 24 samples, scroll sweep **~91°**
(target 92°), field centroid travelling **2.5px per 5s**, hover fading the name label in over
0.5s, and `prefers-reduced-motion` giving **0px** of chip movement with the canvas replaced by
623 static SVG dots.

One more trap: **headless screenshots silently drop any layer using CSS `filter`** — chips and
headline vanished from captures while `getBoundingClientRect` and computed opacity proved them
visible and hover still hit them. Trust Framer's own screenshot service for visuals; use the
harness for behaviour.

---

## 7. Session log — original build (macOS)

### The brief

> "my goal is to create a portfolio landing page which is highly interactive, heavy on transitions, and feels so premium-looking. I want it to have transitions that responds to scroll. fonts that stand out. When you create the design the images or thumbnails for the case studies are on the framer page itself. For all other assets that you want, like images and icons, just use dummy images or dummy icons that you can find from the regular internet… If you notice this website, these are highly premium-looking. There is no static text, meaning the text shows up everything as a load state… The moment the page loads, it shows as highly interactive and elegant."

With three references and what was liked about each: Mercury's morphing hero animation and fun design language; Antigravity's cursor physics, big tiles with big board letters, generous whitespace and animated-on-load sections; and a Stripe section supplied as a screenshot.

### Planning — three corrections

The first plan was rejected three times. Each rejection changed the direction materially:

1. > "ignore user provided design DNA, I want to start from scratch the new prompt I gave you with design references and my prompt. That should be the source of your new design. Ignore soul.md. Ignore the old mood board. Use the content from content.md."

   → Dropped the fluid-watercolour direction sourced from `soul.md` and `Moodboard/`. Design now derives solely from the brief + three references.

2. > "The Stripes section has a button that I can change it to Daylight, Warm, and Bright to different modes, so it is interactive in that way, not just an image."

   → The finale gained a real interactive mode toggle (Midnight / Daylight / Warm / Bright) built into `LightBurst`, rather than a static gradient.

3. > "My goal is to inspire and innovate, not really duplicate. Learn from the best and reproduce. Also, every load state, the moment the screen loads, every section has an animation."

   → Reframed every reference as principle-only. The hero stopped being "a Mercury-style morph" and became the domain-story particle field. Load animation was promoted to a non-negotiable rule covering **all nine sections**, not just the hero.

### Design decisions chosen

- **Colour mood:** light page with a deep-indigo finale (over all-light or all-dark).
- **Typography:** grotesque headlines with italic serif accent words (over pure grotesque or serif-led).

### Build order

1. Framer setup, session, project inspection — found the four case-study assets already in the project.
2. Font search (Clash Display, Fraunces) → colour tokens, text styles, link styles.
3. Four code components written and deployed.
4. Sections built in five passes: nav + hero → selected works → about + experience → tiles + ticker + pet project → finale + footer.
5. Tablet (810) and Phone (390) breakpoints with per-breakpoint overrides.
6. Verification: per-section screenshots, full-page screenshot, link audit.

---

## 7b. Session log — 2026-07-29 (Windows, `d:\Work Landing Page`)

Reconnected from a different machine and reworked two sections. The original build above is untouched apart from those two.

### Prompts, in order

1. > "connect the framer mcp"

   → There is no Framer MCP server and there isn't meant to be: the integration is the `@framer/agent` CLI plus a skill. Ran `npx @framer/agent@latest setup`, loaded the `framer` skill, opened a session against the project URL Vimal then supplied.

2. *(Antigravity SDK screenshot attached)* > "I want the selected works section in this design, so you have the text on the left side and on the right side you have the image. There is sufficient white space in the middle."

3. *(Mercury `command` screenshot + https://mercury.com/command)* > "for the section 'What Sets Me Apart,' I really like this approach… This is essentially a horizontal scroll, so when the user scrolls the landing page… the card will be moving horizontally. When the cards are completed, the user scrolls and the page scrolls vertically to the other section, so this kind of breaks this routine vertical scroll… Each card that you created can be a highly visual play with the interactive dots, like in the hero section."

4. > "1. The horizontal scroll is not working, meaning I cannot see any cards that are not in the viewport when I scroll down… 2. I don't want the hover effect on the card… that looks very tacky."

5. > "now update the claude.md file. keep the log, history, activity, prompts, changes"

### Decisions taken at each fork

**Selected Works** — all four rows keep text-left (over an alternating zigzag), matching the reference. Titles re-split into heading + support (over keeping one long title, or writing fresh descriptions). Media is **4:5 soft portrait** over a true square: the four case-study assets are 1.6–1.8:1 landscape and a 1:1 crop would cut ~40% off each.

**What Sets Me Apart** — desktop pins, touch gets a native swipe carousel (over pinning everywhere, which makes a touchscreen feel broken, or dropping the rail on mobile). One distinct dot shape per card (over four simultaneous morphing fields, which would compete with the hero's signature). Section **stays light** (over going Mercury-dark), preserving the light → indigo-finale arc so the contact section keeps its punch.

**Hover** — removed entirely rather than softened. The cards aren't links and have no click action, so hover feedback was advertising interactivity that doesn't exist; the dot fields carry the cursor response instead.

### Build order

1. Selected Works: `+Text Column` per card on the Desktop primary, reparent Meta + Title into it, add a `Body 2` support paragraph, flip the card to a horizontal row, resize media to 540×675. Then per-breakpoint overrides for tablet and phone.
2. `DotField.tsx` written, shape maths asserted **before** deploying (0% of points needed clamping at every density), then deployed and instanced 4× behind the tiles.
3. `HorizontalRail.tsx` override written and applied to the tiles track; section restructured for full-bleed.
4. Two defects fixed on Vimal's report (§8), plus four caught during build (§8 table).

### Verified vs. not

Verified: both code files compile (`framer.agent.publish {"action":"preview"}` → `status: ready`, **0 errors, 0 warnings**); canvas structure and node ids; per-breakpoint geometry measured with `getRect` (460 · 140 · 540 exactly); hover cleared on all 12 card instances; layout by screenshot at all three breakpoints.

**Not verified: the rail's actual pin-and-scroll interaction.** Staging is disabled, so there is no reachable preview URL, and server screenshots run neither code components nor overrides. This gap is precisely what let the `window`-scroll bug ship in the first place — see §6 "Verifying motion without publishing" for the ESM-harness technique that closes it.

---

## 7c. Session log — 2026-07-30 (macOS, back on the original path)

Reworked **section 7 only**. Nothing else on the page was touched.

### Prompts, in order

1. *(Mercury `/command` hero screenshot attached — white dots on near-black)* > "the orbit stage component, which is essentially my tool stack… I want to switch it to the light color theme, meaning I don't want the black block there. The background should be white… the orbit also can have the constellation effect, the dots effect, but make the dots smoother. It has to be gradual. It doesn't have to respond to the mouse cursor… Keep the particle intensity a little higher. Make the dots a little smaller… Also keep the logos of the tools as the original logo, meaning it should be the colored one, not icons that are used now, not white icons."

2. *(mid-plan)* > "show the names on hover. keep that" — narrowing "no cursor response": the chip hover label survives.

3. *(rejecting the completed light-theme plan)* > "I have a change of mind: keep the color tone black itself and keep the dots white, just like in Mercury… You can see the pace and the way these dots move in Mercury. It's very slow and gradual. Now, on our website, it's very bouncy and looks very tacky. I want it to be more floating, with a gradual ease-in pace. https://mercury.com/command"

### The reversal, and what survived it

A complete light-theme plan was written and approved-adjacent before prompt 3 reversed it. **The dark tone stays.** What carried over unchanged: colour logos, the constellation field, no cursor reactivity, hover names, and removing the floating imagery. What changed: the field is white-on-black rather than ink-on-white, and the **motion overhaul became the centre of the work** rather than a side-effect.

Worth knowing: the light-theme version had a coherent rationale (it would have restored design rule §3.4, *light page → deep-indigo finale*). It was rejected on look, not logic. Don't re-propose it.

### Decisions taken at each fork

**Imagery** — removed outright, over keeping it calmer. Mercury's stage is dots and type only, and the five photos carried the `oa-float` pendulum keyframe that was part of the bounce.

**Monochrome brands** — Cursor and OpenAI have no colour mark; their real dark-background logo *is* white. Chose **brand-tinted chip glass** over accepting two white chips, and over inventing colours for them (which would have shipped technically wrong logos).

**Dot distribution** — denser in a band along the orbit, over an even centre-weighted nebula. The band reinforces the ring and leaves the headline clear air; a centre-weighted cloud would have fought the type.

**Canvas + SVG fallback** — over canvas-only (breaks screenshot verification for the whole section) and over SVG-only (1800 animated DOM nodes).

### Build order

1. Logo paths fetched from svgl/simpleicons and machine-extracted into the `{ d, fill }[]` map — no hand transcription.
2. Component rewritten: `StarField` added, `FloatCard` / dust / tilt / springs / keyframes deleted, motion re-eased, chip glass re-tinted.
3. **Star-field maths asserted in node before deploying** — exact target counts at 5 breakpoints, 0 out-of-bounds points, band/centre distribution measured. Same discipline as `DotField` in §7b.
4. `esbuild` bundle check, then deploy, then `typecheck()` + `lint()` (both `[]`).
5. Screenshots at all three breakpoints; Playwright harness for motion.

### Verified

Compile clean (`typecheck` `[]`, `lint` `[]`, publish preview `status: ready`, **0 errors / 0 warnings**); export intact; all three breakpoint instances resolve from component defaults with **no stale `images` / `cursorTilt` overrides** and no divergent replica values; section fill untouched at `#08080C`; layout, colour logos, tinted glass and the dot field confirmed by screenshot at all three breakpoints.

Motion measured in a real browser — numbers in §6. Everything hit target: drift 0.0547 rad/s with **0 direction reversals**, sweep ~91°, field centroid 2.5px per 5s, reduced-motion 0px.

**Deployed to the code file, not published.** The live site still shows the old dark stage with white glyphs and the pendulum float. This change is queued behind — and will publish together with — the MorphField crash fix from earlier the same day (§8, §9).

### Not verified

Only what a real published page can show: how the constellation reads against the section's neighbours at full page scale, and whether the After Effects navy tile sits well beside seven flatter marks. Both are look-and-feel calls for Vimal after publish, not correctness gaps.

---

## 8. Bugs and fixes

### Reported by Vimal

> **"the dot animation on the hero section is only showing in tablet and mobile, not in desktop"**

Investigation ruled out the canvas first — all three breakpoint instances of `MorphField` had identical attributes and sizing. The cause was in the component code, and it was **two bugs compounding**:

1. **Ribbon shape maths sent particles off-canvas.** `shapeRibbon` computed `t = (i / count) * 3 - strand` with `strand = i % 3`, placing roughly two-thirds of particles at normalised x outside `[0,1]`. Simulated: only **33.5%** of particles were on-canvas during the ribbon phase.
2. **Fixed particle count regardless of canvas size.** 520 particles read as a dense field on a 390px phone hero but roughly 4× sparser across a full desktop hero — combined with light-grey dots at 0.28 alpha on white, it read as nothing at all. This is exactly why it appeared to "work" on tablet/mobile only.

**Fix applied** (`MorphField.tsx`, redeployed twice — once for the logic, once to tune density):

- Ribbon remapped to `t = ((i * 7919 + strand * 37) % count) / count` → **100%** of particles on-canvas (verified by simulation).
- Particle count now scales with canvas area: `clamp(round(area / 1700), 260, 1000)`, multiplied by `density / 520` so the Density property control still works as a multiplier. Shape point sets regenerate on resize.
- Legibility raised: ink alpha floor `0.28 → 0.42`, accent alpha `0.75 → 0.8`, dot radius scales up to 1.5× on large canvases.
- Instance dot colour `#B9B9CC → #A0A0B6`.
- Cursor physics, morph cycle, reduced-motion and static-render paths left unchanged.

Guard against regressions: fixed particle counts and normalised coordinates outside `[0,1]` are the two failure modes here.

> **"The horizontal scroll is not working — I just simply vertically scroll down and cannot move between the cards."**

The `withHorizontalRail` override pinned but never translated. Root cause: it used `window.addEventListener("scroll", …)`.

**Framer's published pages scroll inside a container element, not the window, and `scroll` events do not bubble** — so a window-level listener never fires and scroll-derived state stays frozen at its initial value. The evidence is in this project already: across the 18 overrides in `Examples.tsx` there are **zero** `window` scroll listeners and **four** `document` listeners, every one with `capture: true`; `withScrollHide` even reads `target.scrollTop` for the non-document case.

**Fix:** progress is now read from a `requestAnimationFrame` loop gated by an `IntersectionObserver`, using `getBoundingClientRect()`. A bounding rect is viewport-relative, so it is correct no matter which element scrolls — strictly more robust than any listener. A capture-phase `document` scroll listener remains only as a restart nudge.

Two secondary fixes landed with it:
- The override now returns `forwardRef` and passes `ref` through, matching all 18 working overrides. It previously swallowed the ref.
- Travel distance is measured from the inner Framer node's `getBoundingClientRect().width`, not `track.scrollWidth`, which reads `0` when sampled before layout and silently drops the rail into swipe mode forever. Re-measured on rAF and again after 400ms.

**Rules for any future scroll-driven code here:** never listen on `window`; prefer a rAF loop over listeners entirely; always `forwardRef` in an override; never trust `scrollWidth` on first paint.

> **"The particle/dot effect on the hero is not showing up on the live website. On devices with smaller width, the dots appear."** *(2026-07-30, reported against the published site)*

⚠️ **This is a second, independent cause of the same symptom — not a regression of the density/ribbon fix above.** That fix is present and working in the published bundle (`(i * 7919 + strand * 37) % count` and the area-scaled particle count were both verified live). Do not re-open that investigation.

The published page threw once per load, inside the MorphField frame loop:

```
TypeError: Cannot read properties of undefined (reading '0')
  at k (…/gvL2Cqzrm….De1H7hxu.mjs:1:20432)   → project(shapePoints[from][i % count])
```

It threw on `i === 0`, the **first** particle, so `shapePoints[from]` itself was `undefined` — the shape index was out of range:

```ts
const start = performance.now()          // captured when the effect runs
const t     = (now - start) / 1000       // `now` = the rAF timestamp
const idx   = Math.floor((t % total) / cycle)   // t < 0  ⇒  idx === -1
```

**A rAF callback receives its frame's start time, which routinely precedes the `performance.now()` captured when the callback was scheduled.** Measured on the live page: 194/308, 202/241 and 202/333 callbacks ran backwards, worst case −102 ms. Any negative delta at all — even −0.1 ms — gives `idx === -1` and `SHAPES[-1] === undefined`.

Two things turned one bad frame into a permanently blank hero:
1. `ctx.clearRect(...)` runs *before* the particle loop, so the canvas is wiped first.
2. `raf = requestAnimationFrame(frame)` was the **last statement** in `frame`, so the throw meant the loop was never rescheduled — and MorphField, unlike `DotField`, had no `IntersectionObserver` to restart it. Nothing ever did.

**It was never actually width-dependent** — it is a race desktop loses more often. Measured painted pixels on the live hero canvas: three reloads at 1512×900 gave 210,615 / **0** / 207,972; 810 gave 92,380; 390 gave **0**. Ruled out along the way: exactly one `MorphField` instance exists in the published DOM with identical props at every breakpoint (`dotColor rgb(160,160,182)`, `density 520`, `interactive true`), identical CSS with no media-query variants, and a correctly sized canvas (3024×1800 at 1512 CSS px, dpr 2).

**Fix applied** (`MorphField.tsx`, redeployed 2026-07-30):

- `const t = Math.max(0, (now - start) / 1000)` — clamp elapsed time.
- `idx` normalised with `((Math.floor(local / cycle) % SHAPES.length) + SHAPES.length) % SHAPES.length`, so no future arithmetic change can index outside `SHAPES`.
- The frame body moved into `draw(now)`; `frame` wraps it in `try { … } finally { … requestAnimationFrame(frame) }`, so a throw now costs one frame instead of the animation. Plus an early bail on `!count || !shapePoints.length`.
- `IntersectionObserver` (`rootMargin: "200px"`, `!raf` re-entry guard) mirroring `DotField` — pauses the loop off-screen and gives it a self-heal restart. `io.disconnect()` added to the cleanup.
- Cursor physics, morph timings, shape generators, particle-count scaling, colours, alphas, reduced-motion/static paths and property controls all untouched.

Verified before deploying by bundling the pre-fix and post-fix components and running both in headless Chrome under a harness that forces every rAF callback to receive `performance.now() - 50`: pre-fix went blank with this exact TypeError **3/3 runs**; post-fix painted with zero errors **4/4 runs**. Then `framer.agent.publish {"action":"preview"}` → `ready`, 0 errors, 0 warnings, one change (`/page-2` updated).

**Rules for any future canvas/rAF code here:**
- **Never feed `now - start` into an array index without clamping.** rAF timestamps can precede the `performance.now()` you captured when scheduling. Normalise computed indices with a double modulo as well.
- **Always reschedule the next frame in a `finally`.** A loop whose `requestAnimationFrame` is the last statement dies permanently on its first throw — and with `clearRect` at the top of the frame, it dies *blank*, which looks like a layout or CSS bug and sends you to the wrong place.
- **Give every canvas loop an `IntersectionObserver` restart.** It pauses off-screen work and doubles as the only path back from a stalled loop. `DotField` had one and self-healed; `MorphField` did not and stayed dead.
- `LightBurst` uses elapsed time only inside `Math.sin(...)`, where negative values are harmless, and `DotField` does no time-based indexing — MorphField was the only component affected.

### Hit during the build

| Issue | Resolution |
|---|---|
| Inline font styles silently rejected while a `textStylePreset` is set | Detach first with `textStylePreset="null"` (this inlines the preset values), *then* apply inline styles. Hit three separate times — hero accent run, work-card indices, pet paragraphs |
| Code-component instances collapsed to 200×200 despite being pinned on all four sides | Absolute 4-side pinning is not enough — set explicit `width="100%" height="100%"` |
| `gap` ignored on a stack | `gap` is incompatible with `stackDistribution="space-between"` / `space-around` / `space-evenly`. Use `start`/`center`/`end` + `gap`, or distribution alone |
| Scroll-target links rejected | `scrollTargetEnabled="true"` and `elementId` must exist on the **target section first**; only then can `link.href="/page-2#work"` be applied |
| Text-style breakpoint slot `small` rejected | Slot labels depend on breakpoint **count**: 2 breakpoints ⇒ `default` + `medium` only. After the Phone breakpoint was added there were 3, so `small` became valid — `Display XL` now carries all three |
| Grid warned that `gridColumnMinWidth` exceeded available width | Reduced 320px → 280px |
| Lint: "ground nodes overlap each other" | Pre-existing parked reference frames beside the canvas; nudged apart, **not deleted** |
| Custom component previews looked blank in editor screenshots | Canvas/RAF-based components never paint in server-side screenshots. Only the **browser preview** proves them — do not treat a blank screenshot as a bug |
| Enum property control returned the **display title**, not the option value | `$control__shape` read back as `"Neural"`, not `"neural"`. A lowercase lookup table silently fell through to its default, which would have rendered the *same* shape on all four rail cards. Normalise with `String(v).toLowerCase()` before any enum lookup in a code component |
| Rail heading sat 24px right of the rail cards | A full-bleed child forces horizontal padding off the **section**, but the page's content edge is `max(24, (vw−1140)/2)` — produced elsewhere by 24px section padding around a 1140px inner. Fix: give the inner `maxWidth="1188px"` (1140 + 2×24) so its padded text edge still resolves to the same value. Phone uses 1180 + 20px |
| Swipe rail opened on card 02 instead of card 01 | `scroll-snap-align: center` with `scroll-snap-type: mandatory` cannot centre the first card (it sits at the scroll origin), so the browser snaps past it. Use `scroll-snap-align: start` plus `scroll-padding-left` to preserve the content inset |
| `position: sticky` inside `overflow="clip"` ancestors | Not a bug — Framer's `clip` does not create a scroll container, so sticky still resolves to the viewport. Precedent: the nav `h2ZGLURYO` is sticky under the same `overflow="clip"` breakpoint. `overflow="hidden"` **would** break it |
| A `style` MotionValue and an `animate` target fighting over the same property | In `OrbitAlive`, `style={{ scale }}` (depth) plus `animate={{ scale: 1 }}` (entrance) on one element makes the entrance overwrite the depth value. Fix: **one concern per element.** Chips nest four deep — orbit position → depth → entrance → hover lift — so every MotionValue owns its own node and transforms compose naturally |
| `filter: blur(0px)` silently killing `backdrop-filter` | A live `blur(0px)` still creates a stacking context, which stops a descendant's `backdrop-filter` from sampling. The depth blur now resolves to the literal string `"none"` once a chip is on the near half, so front chips keep their glass |
| Exec sandbox rejected `components/OrbitAlive.tsx` | `framer.agent exec`'s `fs` is sandboxed and, on Windows, **relative paths and `/tmp` both fail** (`/tmp` resolves to `D:\tmp`). Use absolute paths: `fs.readFileSync("d:/Work Landing Page/components/OrbitAlive.tsx", "utf8")` |
| `framer.agent.readProject` rejected `{ queries: [...] }` | It takes the array directly: `readProject([{ type: "screenshot", id: "<node>" }], { pagePath })`. The screenshot query keys off `id`, not `nodeIds` |
| Virtual rich-text ids invalidated **mid-batch** | `SET v:<node>:0:0 text="…"` failed with "no longer exists in `<node>`" because an earlier `MOVE` in the **same** `applyChanges` call had reparented the owning node. Re-reading showed the id was perfectly valid afterwards. Do copy edits in a **separate** call from any structural `MOVE`, or use `framer.agent.replaceText` (which is the documented tool for in-place copy edits anyway) |
| Section 7 read "bouncy and tacky" | Two causes, both structural rather than tuning. **`useSpring` overshoots by definition** — there were four (chip hover lift, orbit slowdown, bloom, cursor tilt). And **`animation-direction: alternate`** decelerates to a full stop and reverses, so `oa-float` and `oa-tw` bounced at every extreme. Fixed by deleting all four springs and both keyframes: continuous motion is now rAF + sine phase (never stops, never reverses), and entrances use `[0.33, 0, 0.2, 1]` over ~1.5s with small travel instead of expo-out `[0.22, 1, 0.36, 1]` over 0.5s with a `scale 0.5 → 1` pop. Objective regression test: `useSpring` must not appear in the `framer-motion` import list, and `@keyframes` must not appear at all |
| A replica silently kept its own overridden value | Converting the tiles grid to a horizontal row worked on desktop and tablet but phone still rendered a vertical stack: the phone replica carried its own `stackDirection="vertical"` from the original 2×2 build, so it never inherited the primary's change. **When changing a layout attribute, check every replica for a pre-existing override of that same attribute** — inheritance only applies where the replica hasn't overridden |

---

## 9. Known follow-ups

- **Anchor links assume `/page-2`.** If this page is promoted to the home page, rewrite `/page-2#work` → `/#work` and `/page-2#about` → `/#about` on the nav links (`y1cPqTM5m`, `DCltSniev`) and footer links (`Py5wFB4U0`, `KqLaV37YI`), including their tablet/phone compound ids.
- **Unused styles:** `Ink Faint` token and the `Display XL` preset are defined but not referenced. Keep or prune deliberately. (`Body 2` is now in use — the Selected Works support paragraphs.)
- **The rail's pin behaviour has never been driven in a browser.** Staging is disabled on this project, so there is no preview URL and server screenshots run neither code components nor overrides. Everything about `withHorizontalRail` is verified by compile + structure only. Confirm in Framer Preview at ≥1000px — the section should pin, cards should travel 1:1 with scroll, the counter should run 01→04, and the pin should release cleanly after card 04. On the editor canvas it deliberately renders as a flat swipe row; that is not a bug.
- **Card 04's copy was rewritten, not just re-split.** "How I built a complete scalable system for a group of…" → "A complete scalable system" + "Built for a group of…". The only wording departure from `content.md` on the whole page (see §3 and `content.md` §12). Needs Vimal's sign-off, or a replacement phrasing.
- **Page rhythm is now dark → white → indigo.** Section 7 is full-bleed dark (Vimal's call, reaffirmed on 2026-07-30 after a light-theme version was planned and then reversed — see §7c). It uses a *cosmic near-black* `#08080C` deliberately distinct from the finale's deep indigo `#1E1B4B`, so they read as two different moments rather than a repeat, and both edges are hard (film-frame). If it ever reads choppy in preview, the cheap fix is darkening Pet Project (section 8) too — that's a separate design call, not a defect.
- **The section 7 accent word no longer matches the heading.** Vimal changed the heading to "My toolstack" while `accentWord` is still `alive`, so nothing renders in Fraunces italic there. Harmless, but setting Accent to `toolstack` (or another word in the new heading) would restore the serif accent that every other section heading carries.
- **After Effects is the only chip with a solid dark tile.** `#00005B` is genuinely part of its logo, so it stays, but it reads heavier than the other seven. If it ever looks like a hole, the fallback is keeping only the `#9999FF` "Ae" glyph.
- **⚠️ The MorphField fix is deployed but NOT published.** As of 2026-07-30 the hero crash fix (§8) sits in the code file only; production still serves the broken build until Vimal hits Publish. `framer.agent.publish {"action":"preview"}` reports ready / 0 errors / 0 warnings with one change (`/page-2` updated). After publishing, re-verify against the live URL: reload **at least 5 times at 1512×900** (a single green run proves nothing — one of the three original diagnostic runs was green on the broken build), plus one run each at 1280, 1000, 810 and 390. Pass = zero `Runtime.exceptionThrown` from the MorphField chunk and non-zero painted pixels (~3–4% coverage) on *every* run.
- **⚠️ The section 7 rework is deployed but NOT published.** As of 2026-07-30 the constellation field, colour logos and motion overhaul (§7c) sit in the code file alongside the MorphField fix; both go live on the same Publish. After publishing, check section 7 on the live page at desktop / tablet / phone: dots present and drifting slowly, all eight logos in colour, chip glass tinted, hover naming the tool, and **nothing bouncing** — the orbit should take ~2 minutes per revolution.
- **Publishing is Vimal's call.** Always `framer.agent.publish {"action":"preview"}` first — it does not publish, it returns diagnostics plus a `confirmationHash`; publishing needs a separate `{"action":"confirm_publish", …}`. Never publish unprompted. Note `stagingEnabled: false` / `publishTarget: "production"`, so the only target is the live site.
- **Pre-existing pages untouched.** Any future work should stay scoped to `/page-2` unless asked otherwise.
