# Portfolio Landing Page — Framer Build

Working record for the premium landing page built for **vimalmukundan.com**, plus the durable reference a future session needs to pick this up cold.

Last updated: 2026-07-30 — **two sessions ran that day, on two machines, in parallel.** The macOS session (§7c) fixed the MorphField crash and reworked Made Alive with; the Windows office session (§7d) rewrote `WordReveal` and built the whole light→dark theme switch (§6b). Neither knew about the other, which is why they touch disjoint files.

---

## 1. Project at a glance

This folder is the **Framer agent workspace** — it holds the page copy, the code-component mirrors and this record. It is *not* the Next.js app; that lives beside it in `New Portfolio/` and has not been touched by this work.

It has been worked from two machines, so the path differs:

| Machine | Path |
|---|---|
| macOS (original build, 2026-07-30 session §7c) | `/Users/vimalmukundan/New Portfolio/Claude Framer MCP` |
| Windows office (2026-07-29 §7b, and 2026-07-30 §7d) | `d:\Work Landing Page` |

| | |
|---|---|
| Framer project | `RowskSTdSOPOoFSiji4B` — display name "Test" |
| Project URL | https://framer.com/projects/Test--RowskSTdSOPOoFSiji4B-iJmCR |
| Page built | `/page-2` — page node `CSLNZpKz6` |
| Breakpoints | Desktop `wMBMlV0N7` (≥1200px) · Tablet `Vf9p1B2zF` (810–1199px) · Phone `JbirBYGhO` (≤809px) |
| Content source | `content.md` in this folder — an extraction of the **old** live site, plus a §12 log of where the build has since diverged |
| Live URL | https://www.vimalmukundan.com/page-2 — **published** (was not, at original build time) |
| Status | **Live and published**, including everything from 2026-07-30: the MorphField crash fix, the Made Alive with rework, and the light→dark theme switch. Vimal publishes. Canvas structure and node ids are verified. **Never driven in a browser by Claude:** the horizontal rail's pin-and-scroll (§9) and the whole theme system, whose maths is verified by Node simulation and whose behaviour only by Vimal's Preview passes. See §9 for the live re-checks still worth doing. |
| ⚠️ Publish tooling | `framer.agent.publish {"action":"preview"}` now fails with **"You do not have permission to publish this site."** The 0-errors/0-warnings compile check this doc used to lean on is **gone** — see §6 for what replaced it. |

Seven sections on the page (it was nine — Experience was deleted and Pet Project parked; see §4).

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

### Traps that cost real time

- **The agent CLI auto-upgrading mid-session invalidates the session.** 0.0.40 → 0.0.41 restarted the relay, killed the live session and lost everything parked in `state`. `session new` was the only way back. Don't park anything you can't afford to re-derive.
- **`framer.agent.serialize({ id }, { pagePath })` takes a single object, not an array.** The typia error `invalid type on $input[0].id` means "parameter 0 needs a string `id`" — it reads misleadingly like an array-index complaint.
- **On a serialized node, `component` and `$componentDisplayName` are top-level keys, not entries in `attributes`.** Scanning `node.attributes.component` silently finds zero component instances while still finding overrides (which *are* in `attributes.codeOverride`) — a convincing false "no components on this page".
- **The whole page serializes to ~164k chars.** Never print it. Digest inside the exec sandbox and `console.log` only a summary; the full object can be parked in `state` for reuse across calls (subject to the upgrade trap above).

---

## 3. Design direction — the rules Vimal set

These override any default instinct. They came from explicit corrections during planning:

1. **Ignore `soul.md` and `Moodboard/`.** Both describe an older fluid-watercolour direction that was explicitly rejected for this build. Do not reintroduce that aesthetic.
2. **Inspire, don't duplicate.** The three references teach principles only — nothing is copied 1:1, and each signature moment is reinterpreted around Vimal's own story.
   - **Mercury** (mercury.com/command) — a living animation as the heart of the hero; playful interaction language.
   - **Google Antigravity** (antigravity.google) — cursor-reactive physics, huge tiles with big board letters, generous whitespace, every element earns its entrance.
   - **Stripe** (the attached indigo light-burst screenshot) — cinematic atmosphere **plus an interactive mode toggle** that recolours the section; carefully crafted load states.
3. **Every section animates on load.** No element renders statically anywhere — on first paint or on scroll into view, content choreographs in (heading → copy → cards, staggered). This is non-negotiable; anything added later must follow it.
4. **Light front half → dark back half → deep-indigo finale.** ⚠️ **Revised 2026-07-30.** The original rule was "light page with an indigo thread, resolving into a deep-indigo close". The page now **switches to dark at About** and stays dark all the way into the indigo finale — one continuous dark run, not a single dark section. That switch is a real system (one component, three overrides, a CSS custom property, a canvas colour convention): **read §6b before changing any colour below Selected Works.** The operative rule there is that every such colour needs a light *and* a dark value.
5. **Typography: grotesque with serif accents.** Heavy tight grotesque headlines, with 1–2 key words per headline set in italic serif.

### Type & colour

- **Clash Display** 600 — all headlines (searched and added for this build).
- **Fraunces** Italic 500 — accent words only, e.g. "*scale.*" in the hero. Uses `opsz` optical-size axis.
- **Archivo** 400/500 — body, labels, nav (already in the project). **Exception:** `WordReveal` (the About paragraphs) is deliberately **Inter**, not Archivo. That is a choice, not drift.

Copy is verbatim from `content.md` with the two typos it flags fixed on canvas: "Lunching 2026" → **"Launching 2026"**, "A comlpete system" → **"A complete system"**.

> ⚠️ **One deliberate exception.** When Selected Works became a two-column layout, each title was re-split into a heading plus a support paragraph. Cards 01–03 keep every original word. **Card 04 is a real rewrite**: "How I built a complete scalable system for a group of…" became **"A complete scalable system"** + **"Built for a group of seasoned property damage estimation professionals."** — because the remainder would otherwise open with "for". This is the only place the page departs from `content.md`'s wording; it is logged in `content.md` §12 and still needs Vimal's sign-off. Don't silently "restore" it.

---

## 4. What's on the page

**Seven** sections, in order, as children of each breakpoint. Node ids are for the **Desktop** breakpoint; tablet/phone equivalents are the compound id (breakpoint id + node id, e.g. `Vf9p1B2zFljjW8gm6A`).

> The ordinals below are **positional and will rot on the next reorder** — they already have once. Everywhere else in this document, sections are named by **name + node id**. Do the same in any new prose.

| # | Section | Node id | Anchor | Motion |
|---|---|---|---|---|
| — | `ThemeFade` backdrop | `A7NIJE2k8` | — | **First child of each breakpoint frame.** Fixed, full-viewport, `pointerEvents: none`. The light→dark switch — see §6b. Not a section; it sits above the page frame's fill and below everything else |
| 1 | Nav | `h2ZGLURYO` | — | Sticky glass bar, blur backdrop; fades down last in the load sequence (1.2s delay). Carries `withThemeNav`, which cross-fades it to dark |
| 2 | Hero | `ljjW8gm6A` | — | `MorphField` particle canvas + word-stagger headline with blur + looping scroll cue. **No tag pills** — parked, see below |
| 3 | Selected Works | `JO07rhu9f` | `work` | **Two-column split** (Antigravity-inspired). Text column left — badge/index → heading → support paragraph — and 4:5 portrait media right, with a 140px void between. Opposing entrances: text slides in from the left, media from the right ~60ms behind. Parallax (93%) retained inside the mask; hover zoom on the image. Stacks vertically on phone. Its inner `qjTshNU_k` carries `withThemeText`, which walks the card type from dark to light as the page resolves |
| 4 | About | `M0WIbY7BI` | `about` | **Where the theme switch fires.** 4 × `WordReveal` — words brighten one-by-one, scroll-scrubbed, now sweeping block by block rather than in parallel. Fill is **null** and it holds **no override** — both deliberate and load-bearing, see §6b |
| 5 | Made Alive with | `L4AbTkvyx` | — | **Full-bleed dark orbit stage.** 8 tool chips in their real brand colours orbit an elliptical ring around the headline; the ring turns with scroll and keeps drifting when the page is still. A Mercury-style constellation fills the field behind them, densest in a band along the orbit path. Whole scene is one component, `OrbitAlive` — see §6. **No cursor reactivity** except the chip hover name |
| 6 | What Sets Me Apart | `UUizeXhkt` | — | **Pinned horizontal rail** (Mercury-style). 4 big board-letter cards in a row, each with a `DotField` canvas; desktop pins and scrolls sideways, touch/narrow swipes. **No card hover** — deliberately removed, the cards aren't links so hover advertised interactivity that doesn't exist; the dots carry the cursor response instead. Now dark: `Surface Dark` fill, raised tiles |
| 7 | Let's talk | `k4gvd4jy7` | `contact` | Deep indigo, `LightBurst` canvas + **mode toggle**, character-stagger heading, glass CTA, footer |

⚠️ **Made Alive with and What Sets Me Apart were swapped** relative to the original build — Made Alive with now comes first. Any older prose numbering them 6 and 7 is stale.

### Deleted and parked — do not restore any of these

All three were Vimal's decisions and were **confirmed as deliberate on 2026-07-30**. A future session looking at §7's original build log will find them described as live; they are not.

| What | Node id | State |
|---|---|---|
| Experience | `qNFDIHUkJ` | **Deleted.** Absent from all 493 nodes — not merely unparented. Cut from the page for good |
| Pet Project | `zZDNrIk2Z` | **Parked** — a ground node directly under `/page-2`, not a child of any breakpoint. Still exists, no longer renders. This is a **holding pen, not debris**: Vimal intends to reintroduce the rainfall-tracker content *inside Selected Works*, in a form not yet decided. Leave it where it is |
| Hero Content (4 tag pills) | `PUZdcW13_` | **Parked**, same as above. The hero has no tag pills and should not get them back. Don't spend reads investigating the hero's tag area |

Net effect on components: `MagneticPill` is now used **only** in Let's talk (the email CTA). §6 describes four uses — hero tags, "3 more experiences", pet-project link, email CTA — and the first three are all on parked or deleted nodes.

### Key child nodes

- Hero headline `EZ2WznaV_` — 88px desktop / 64px tablet / 42px phone. **Preset detached** (see §5).
- Finale heading `kDRoivO9z` — 140px / 96px / 60px.
- Hero MorphField instance `EnkcjJvvY` — `density` is now **4200**, retuned by Vimal. Against the `density/520` multiplier and the 260–1000 clamp in §8, that pins particle count at the ceiling on every canvas size. Finale LightBurst instance `fU0CA0JxP`.
- `ThemeFade` instances `A7NIJE2k8` (Desktop) · `Vf9p1B2zFAYOidbNzH` (Tablet) · `JbirBYGhOmyb_7iWr3` (Phone). ⚠️ These are **independent nodes, not replicas** — a control change must be applied to all three by hand.
- Works Inner `qjTshNU_k` — carries the `withThemeText` override. Attached to the container, **not** to a specific card, precisely because the cards get reordered.
- About paragraphs — **four** `WordReveal` instances: `YwhKbRDQe`, `v6KQoyGHr`, `jqN3yVi_u` and `mzUxlI7j_` ("I'm Vimal", 72px serif, added 2026-07-30 and typographically distinct from the other three). The old About Label `xC7jSxY5m` **no longer exists**; About holds only paragraphs.
- Work cards `CDb0GB3sQ`, `zIs0iv6n1`, `M1i7m2Uzt`, `cTBiOeEJ9` — each is now a horizontal row of exactly two children: a **Text Column** and the existing **Media** frame. ⚠️ **DOM order is now `CDb0GB3sQ` (01) → `zIs0iv6n1` (02) → `cTBiOeEJ9` (04) → `M1i7m2Uzt` (03)** — the visually last card is Work Card 03.
- Work Text Columns `NJ9AUZbRC`, `qWgmFb_eK`, `UkQ3pT7sn`, `EEooGp5Sn` (hold Meta → Title → Support).
- Work Support paragraphs `MlgKfMLD6`, `mKJqEJjY6`, `xdZKXg9G5`, `hXAC19zcb` — `Body 2` preset, added for the split layout.
- Work row geometry: desktop 460px text · **140px gap** · 540×675 media (inside the shared 1140px column) · tablet 56px gap / 340×425 · phone vertical, 28px gap, full-width × 420. The Title's old `maxWidth="880px"` was cleared so the 1fr column governs.
- Selected Works **bottom padding: 150 / 150 / 90** (Desktop / Tablet / Phone). It went 150 → 250 → 320 → 150 over the course of 2026-07-30 while the theme switch was scroll-driven and needed runway. It is time-driven now (§6b) and needs none, so it is back to matching its own 150px top padding. **Re-read this value before trusting any number written down elsewhere.**
- Rail track `OOfgK5w5q` — carries the `withHorizontalRail` override; horizontal stack, `width="auto"` so it can exceed the viewport. Its container `BOFiuwySR` is `maxWidth="1188px"` (= 1140 + 2×24 padding) so the heading lands on the same content edge as every other section — see §8.
- Rail cards `z2yfdDlxM`, `NvVNr4GPL`, `tvgBrtnfV`, `r9J7EvTVh` — 820×560 desktop / 600×520 tablet / 300×420 phone. Fill `Surface Raised` (was `rgb(246,246,249)`). Titles `a4kAiwgNo`/`UZG9pa3Uy`/`ZXJtBfb2l`/`YOI1uuI4O` → Ink Inverse; labels `K4vgCQVgv`/`QUxQP8PoK`/`CpZvcVjCb`/`bqKejGwKv` → **Indigo Light** (plain Indigo fails contrast on near-black).
- What Sets Me Apart heading `CW7ZOrOZD` → Ink Inverse. It previously carried **no explicit colour at all**, so it inherited dark-on-dark once the section fill went black.
- `DotField` instances `KBlwkWGas` (neural), `pt_hjj3R8` (lattice), `wgULGefZ0` (compass), `fANVNmdWQ` (constellation) — absolute, `width/height 100%`, `zIndex 0`; card text is `zIndex 1`. All four now `dots = rgba(255,255,255,0.35)`, `accent = Indigo Light`; tile 01's dots had been `rgb(0,0,0)`, invisible on black.
- Orbit stage instance `YCU3G_zxK` — the **only** child of Made Alive with `L4AbTkvyx`. `width/height 100%`. The section is fixed-height (880 / 680 / 540) with `fill="#08080C"`, `padding="0px"`, `overflow="clip"`. The old `Label` (`SsztMzSe9`) and `Logo Ticker` (`MlJBpPHxI`) nodes were deleted — the headline now lives *inside* the component so back-half chips can render behind it and front-half chips in front.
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

**Dark-half tokens** — added 2026-07-30 for the theme switch (§6b):

| Name | Token id | Value | In use |
|---|---|---|---|
| Surface Dark | `6c0993a0-5b71-4156-9deb-78b4ea968aa8` | `#08080C` | ✅ |
| Surface Raised | `ac55e4ac-5a2e-4862-bee6-1253098c34d6` | `rgba(255,255,255,0.05)` | ✅ |
| Ink Inverse | `8e2f8ce8-1d22-4b4f-b96b-e7ee1a75278c` | `#FFFFFF` | ✅ |
| Ink Inverse Muted | `9934d542-eb52-4ea4-9376-2c37c2688e5a` | `rgba(255,255,255,0.6)` | ✅ |
| Indigo Light | `0322fa91-929d-49f3-84a2-bc0d50b96d0d` | `#8B93F8` | ✅ |

> **Indigo Light exists for one reason: plain Indigo `rgb(79,70,229)` fails contrast on near-black.** Any indigo appearing below Selected Works should be Indigo Light, not Indigo.
>
> ⚠️ The pre-existing `Black` token `c968141f…` (`rgb(0,0,0)`) **may now be unused** — What Sets Me Apart moved to Surface Dark. Check before pruning.

Reference in DSL as `var(--token-<id>)`.

### Text & link styles

| Name | Id | Notes |
|---|---|---|
| Display XL | `SZU_Z78iF` | Clash Display 600, 88/64/44px. **Currently unused** — detached from the hero headline so the Fraunces run could be styled |
| Display L | `zX8VQtaWh` | 56/44/34px — section headings |
| Display M | `hVwEiXzF9` | 32/28/23px — work card titles |
| Body Large | `B6TEV1yEP` | 20/18px — hero subheadline |
| Body 2 | `sPdbmWlq4` | Archivo 400, 16px/1.55em, Ink Muted — the four Selected Works support paragraphs. ⚠️ Created as "Body" but **auto-renamed**: the project already had a "Body" (Inter, `E43m8bCWj`) |
| *(none)* | — | The About paragraphs use **no preset** — `WordReveal` sets its own type from property controls, deliberately in Inter. See §6b for its colour pairs |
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

### Made Alive with `L4AbTkvyx` assets — logos re-sourced in colour 2026-07-30, all verified 200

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

**Seven custom React components and four code overrides** — one override deployed but applied to nothing. Mirrors of their source live in `components/` beside this file — **Framer is the source of truth**; local copies are for reading and diffing only.

| Component | Framer id | Purpose |
|---|---|---|
| `MorphField.tsx` | `codeFile/JHj6xm3` | Hero signature. Particle field morphing between four abstract shapes drawn from Vimal's own case-study domains — fashion ribbon, land plot grid, banking document, falling rain — with cursor spring physics (repel on approach, settle back). Particle count scales with canvas area. |
| `LightBurst.tsx` | `codeFile/xwyZo9J` | Finale. Hundreds of shimmering rays radiating from bottom-centre, with an **interactive mode toggle** cycling Midnight / Daylight / Warm / Bright — cross-fades background gradient, ray colour and glow. |
| `MagneticPill.tsx` | `codeFile/Zbj0zEu` | Pill label/button magnetically pulled toward the cursor, springs back on leave. Variants: outline / fill / glass. ⚠️ **On the live page it is used only in Let's talk (the email CTA)** — the hero tags, "3 more experiences" and pet-project link are all on parked or deleted nodes (§4). |
| `WordReveal.tsx` | `codeFile/kwd9p1G` | Scroll-scrubbed paragraph — words go dim → ink as the block passes through the viewport. **Rewritten 2026-07-30:** honours hard line breaks (splits on newlines first, then words, with a running global index so the scrub carries on unbroken; a blank line renders a stanza spacer); `Size` / `Leading` / `Line Gap` / `Reading Line` controls; **two colour pairs** so it survives the theme switch (§6b); and a corrected scroll offset so the four About paragraphs reveal **sequentially** rather than in parallel. |
| `DotField.tsx` | `codeFile/L8MT2SC` | One dot field per "What Sets Me Apart" card. Same particle + cursor-repel physics as `MorphField` but **settles to a single shape** instead of cycling, so the hero keeps the only morph on the page. Shapes: `neural` / `lattice` / `compass` / `constellation`. Pauses via `IntersectionObserver`. |
| `OrbitAlive.tsx` | `codeFile/W8Cervt` | The whole of Made Alive with `L4AbTkvyx` — backdrop bloom, constellation field, ring, 8 tool chips **and** the headline. **DOM + framer-motion** (see below). Ring angle = a constant idle drift plus scroll progress; chips are only ever *translated*, never rotated, so they stay upright and `depth = (sin θ + 1)/2` alone drives scale, opacity, blur and z-index. Hover reveals the tool's name and nothing else. |
| `ThemeFade.tsx` | `codeFile/l7lW6mV:default` | **New 2026-07-30.** The page's light→dark switch: a fixed, full-viewport, non-interactive backdrop that publishes progress as `--page-dark`. The single source of truth for the whole theme system — **read §6b before touching it.** |

**Why `OrbitAlive` is DOM rather than canvas.** It needs crisp SVG logos and hoverable chips —
neither of which canvas gives you. The useful side effect: canvas components never paint in
Framer's server-side screenshots (§8), but a DOM component does, so editor screenshots are real
verification here. **A blank screenshot of Made Alive with is a genuine bug**, unlike the hero and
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
| `withThemeNav` | `codeFile/HezgMXn:withThemeNav` | Nav `h2ZGLURYO`. Cross-fades the nav as the page resolves to dark. Applied to the shared node — Framer warns and applies to the primary variant, which is correct here. |
| `withThemeText` | `codeFile/b08KSVB:withThemeText` | Works Inner `qjTshNU_k`. Carries the work-card type across the light→dark resolve. |
| `withThemeSurface` | `codeFile/GzFW1cR:withThemeSurface` | ⚠️ **Nothing.** Deployed, then superseded — About's null fill does the same job for free. Kept as documentation of the technique; see §9. |

> ⚠️ **A node can hold exactly one code override.** Check before adding. Three nodes currently carry one — `h2ZGLURYO` (nav), `qjTshNU_k` (Works Inner), `OOfgK5w5q` (rail track). About `M0WIbY7BI`'s slot is free, and was deliberately freed.
>
> `createCodeFile` returns a **bare** id (e.g. `b08KSVB`). The `codeOverride` attribute needs the full `codeFile/<id>:<exportName>` form — passing the bare id fails with "No code override exists with id …".

The three `withTheme*` overrides all read `--page-dark` and **measure nothing themselves**, so they cannot desync from the switch. See §6b.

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

### Verifying a change — what is actually available

⚠️ **The publish-preview compile check is gone.** `framer.agent.publish {"action":"preview"}` now
fails with **"You do not have permission to publish this site."** on this account. Earlier entries
in this document cite "status: ready, 0 errors / 0 warnings" as proof a change compiled — that
signal no longer exists. Staging was already disabled (`stagingEnabled: false`,
`publishTarget: "production"`), so there was never a preview URL either.

What remains, cheapest first:

1. **`typecheck()` and `lint()` on the `CodeFile`** — both return `[]` when clean. Fast, and they
   catch real type errors. This is now the primary compile signal.
2. **Export presence after `setFileContent`** — a compile break shows up as a missing export.
3. **Simulate the maths in Node before deploying.** This is the discipline that has caught the most
   real bugs on this project: `DotField`'s shape distribution (§7b), `OrbitAlive`'s star field
   (§7c), and five separate suites across the theme switch (§7d) — including one, the `WordReveal`
   colour blend, that would have shipped invisible copy. Write the assertions against the *live*
   geometry, and where you are fixing a bug, **assert the old values reproduce it first** so the
   fix is measured against a real defect rather than an assumed one.
4. **Vimal's own passes in Framer Preview.** The only place scroll and hover behaviour gets judged
   now.

The ESM harness below still works and is documented because it is the one way *Claude* can drive
real behaviour in a browser — but it was **set aside** during §7d once Vimal began checking in
Preview directly. Reach for it when a behavioural question is worth the setup cost.

Every code file export carries a public `insertURL` ESM module. Fetch it,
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

## 6b. The theme switch (About → footer)

Built 2026-07-30 (§7d). It spans one component, three overrides, a CSS custom property and a canvas
colour convention — which is why it gets its own section rather than living in a session log. **A
future session will break this without being told.**

### Architecture

`ThemeFade` is the **only** thing that measures anything. It runs a `requestAnimationFrame` loop
against the anchor's `getBoundingClientRect()` (never a scroll listener — §8's rule) and publishes
an eased 0→1 as **`--page-dark` on `document.documentElement`**.

`withThemeNav`, `withThemeText` and `WordReveal` all **read that variable and measure nothing
themselves**, so they follow one clock and cannot desync. Treat `--page-dark` as a **public
contract**: changing how `ThemeFade` writes it changes all three at once. That single-channel
design is what made the third-pass rewrite a one-file change.

### It is a trigger, not a scrub — and that is the whole point

An earlier build mapped scroll position straight onto the fade. That is a scrub: the value is a
pure function of where the page sits, so stopping mid-scroll **necessarily** parks the page on a
grey intermediate. No tuning fixes that; the coupling itself is the defect. Vimal's report was
exact — *"I can stop at a place where it is slowly switching to black… the user cannot stop in
between."*

Now, crossing the threshold resolves a target of **exactly 0 or 1** and the switch runs on its own
clock:

- Eases over `duration` ms with cubic ease-in-out. **Every resting state is fully light or fully
  dark** — 60 different stopping points were asserted to settle on 0 or 1, never grey.
- **Duration is independent of scroll speed** — measured identical across a 10×–80× range.
- **On reversal it restarts from the current eased value**, not from 0 or 1, so there is no visible
  jump mid-switch.
- **Mounting deep in the page does not animate** — a deep link lands on the correct state.
- `prefers-reduced-motion` → duration 0, an instant state change.
- Renders nothing under `useIsStaticRenderer()`, so it can't sheet over the Framer canvas.

Built as **two stacked fixed layers** — a solid light base with a dark sheet fading in over it —
rather than by mixing colours in JS, because the colour props usually arrive as `var(--token-…)`
strings that no JS colour parser can read. Cross-fading opacity sidesteps parsing entirely.

It picks its anchor **by rect**, not `getElementById`: all three breakpoints emit `id="about"` and
`getElementById` would happily return a hidden one.

### ⚠️ Only one element may carry the page colour

Because the switch is timed, **a fast flick can outrun it** — About's top edge can arrive while the
backdrop is still mid-transition. If About also painted its own opaque fill, that arrives as a hard
black block against a half-transitioned backdrop. Timing cannot dodge this, because timing is
deliberately decoupled from scroll.

**About `M0WIbY7BI` therefore has `fill = null` and holds no override.** With the backdrop as the
sole element carrying colour, the seam is **structurally impossible at any scroll speed**. This is
the part of the Mercury approach that actually matters.

> The build reached this the long way: it first set About to `Surface Dark`, then added
> `withThemeSurface` to clear that fill at runtime, then replaced both with the null fill once
> `WordReveal` became theme-aware and About's copy could sit at light-mode colours at rest.
> **Do not re-add either.** A transparent About over the white page frame is correct at runtime
> *and* legible on the canvas.
>
> Note the tension this resolves: the *other* dark sections keep a solid fill deliberately.
> Transparent works at runtime but makes them invisible on the Framer canvas (white text on the
> white page frame) and produced 20 linter contrast warnings. A solid fill is identical at runtime
> because the backdrop is that exact colour by then. About is the sole exception, and only because
> it is the section the switch fires against.

### Shipped control values

`ThemeFade` — code defaults and canvas values now **agree**, so a fresh instance behaves like the
existing three:

| Control | Canvas key | Value |
|---|---|---|
| Anchor | `$control__anchorId` | `about` |
| Light | `$control__lightColor` | `#FFFFFF` |
| Dark | `$control__darkColor` | `#08080C` |
| Fire At | `$control__fireAt` | `0.55` — share of viewport height |
| Band | `$control__band` | `0.02` — share of viewport height |
| Duration | `$control__duration` | `700` ms |

**Thresholds are fractions of viewport height, not pixels.** They were absolute px at first, and
fixed pixels cannot behave consistently across viewports: 300px is a third of a 900px desktop
screen but nearly half a 780px phone — **and phone's entire gap between the last work card and
About's copy is only 190px**, smaller than the trigger offset itself. Scroll-up compounded it, the
hysteresis stacking on top to push the return to light 460px below the fold. As fractions, the
switch fires at the same *visual* point on desktop, tablet and phone alike, and scroll-up lag is
**19px** (from 109px, from 460px).

`Band` is deliberately **not zero**: with identical enter and exit thresholds, a resting finger
jittering one pixel flips the theme back and forth.

**Accepted tradeoff, chosen by Vimal with the consequence stated.** At `Fire At 0.55` About's first
paragraph is on screen while the switch runs (desktop: About's edge ~495px, its copy ~745px), so
its type visibly changes colour mid-transition. Legibility is not at risk — `WordReveal` steps at
the midpoint and holds ≥352/765 separation, and most of those words are still dim from the reveal
at that moment. If it ever reads badly, **raising `Fire At` toward 0.70 moves the switch above
About's first line with no code change.**

`WordReveal` defaults — twelve instances (4 About paragraphs × 3 breakpoints):

| Control | Canvas key | Default |
|---|---|---|
| Size | `$control__size` | `28` — per-breakpoint size is free, each breakpoint holds its own instance |
| Leading | `$control__leading` | `1.45` |
| Line Gap | `$control__lineGap` | `0` — between hard breaks only |
| Reading Line | `$control__readingLine` | `0.75` |
| Dim / Ink | `$control__dim` / `$control__ink` | `rgba(14,14,18,0.16)` / `#0E0E12` — the light page |
| Dim Dark / Ink Dark | `$control__dimDark` / `$control__inkDark` | `rgba(255,255,255,0.16)` / `#FFFFFF` — the dark page |

`Font` is `controls: "basic"`, not `"extended"`, so size lives in exactly one place. The `...font`
spread was reordered and `fontSize`/`lineHeight` destructured out of it — the old spread order would
have let `font.fontSize` silently beat the `Size` control.

> ⚠️ **Control keys derive from the control's *title*, not the prop name** — `$control__fireAt` for
> the prop `enterAt`, `$control__dim`/`$control__ink` for `dimColor`/`inkColor`. And an unknown key
> is **silently ignored** by `applyChanges`. See §8.

### Canvas colour end state

| Node | State |
|---|---|
| About `M0WIbY7BI` | fill **null**, **no override** — see above |
| What Sets Me Apart `UUizeXhkt` | fill `Surface Dark`; heading `CW7ZOrOZD` Ink Inverse |
| Rail tiles `z2yfdDlxM`/`NvVNr4GPL`/`tvgBrtnfV`/`r9J7EvTVh` | `Surface Raised`; titles Ink Inverse; labels **Indigo Light** |
| DotFields `KBlwkWGas`/`pt_hjj3R8`/`wgULGefZ0`/`fANVNmdWQ` | `dots rgba(255,255,255,0.35)`, `accent` Indigo Light |
| Selected Works `JO07rhu9f` | keeps its **light fills**. Only its *text* travels, via `withThemeText`. Panels behind the case-study images and the imagery itself are untouched **by design** |
| Nav `h2ZGLURYO` | keeps its real Ink / Ink Muted tokens on canvas — correct light-mode appearance if the override never mounts. `withThemeNav` takes over at runtime |

`withThemeText` captures each text element's **original computed colour on mount** and lerps toward
a light target: Indigo `rgb(79,70,229)` → Indigo Light `#8B93F8`; anything else → white with
`alpha = clamp(1 - luminance × 0.8, 0.55, 1)`. The luminance rule **preserves hierarchy instead of
flattening to white** — Ink → 0.955, Ink Muted → 0.705, the `Body` preset's `#666` → 0.680, the
same ordering they have in light mode.

> **Why computed colour rather than a canvas attribute:** the work-card text carries **no per-node
> `textColor` at all**. It comes from presets (`Display M` inherits, `Body` is `#666`, `Body 2` is
> Ink Muted), so there is nothing to key off in the DSL. Reading the live computed value handles
> every case, and is safe because Framer always emits the light-mode colour inline — so the capture
> is correct even if the override mounts with the page already scrolled.

`withThemeNav` lerps the nav background `rgba(255,255,255,0.72) → rgba(8,8,12,0.72)` and drives text
colour through an **injected stylesheet** keyed off a `data-theme-nav` attribute — not through
canvas attributes, for the reason in §8's `var()` row.

### ⚠️ The one hard dependency

**About must keep `elementId="about"`.** `ThemeFade` finds its anchor with `[id="about"]`. Rename or
clear it and the page **silently stays light, with no error anywhere** — nothing throws, nothing
warns, the switch simply never fires.

### The rule for anything added below Selected Works

**Every colour that has to survive the switch needs a light *and* a dark value.** Committing to one
theme means the element disappears in the other. Three patterns are already established — copy one
rather than inventing a fourth:

| Pattern | Where | Use when |
|---|---|---|
| Two colour pairs on the component | `WordReveal` (`Dim`/`Ink` + `Dim Dark`/`Ink Dark`) | The element is a code component with its own controls |
| Constants in the override | `withThemeNav` | A fixed pair of known colours |
| Luminance mapping from the original | `withThemeText` | Many elements, colours unknown or preset-derived |

**`WordReveal` steps its colour at the midpoint — it does not blend, and must not.** A blend is
actively wrong here: the copy travels dark→light while the backdrop travels light→dark, so the two
**must** cross, and at the crossing they landed **6/765 apart** — effectively invisible copy for a
few hundred milliseconds. No easing curve avoids it; it is a property of two monotonic ramps moving
in opposite directions. Stepping at 0.5 (within 0.016 of the mathematically optimal point) holds
worst-case separation at **352/765**, with a CSS transition
(`cubic-bezier(0.85, 0, 0.15, 1)`, which rushes the ambiguous middle) doing a fast cross-fade.
Useful side effect: stepping passes colour values through untouched, so `var(--token-…)` references
work with **no parsing machinery at all** — the planned token resolver was deleted rather than
written.

### Robustness — "what if I add another card?"

Nothing is anchored to scroll position, page height or card count. Each frame the component reads
the anchor's rect against the current viewport height, so more content simply means more scrolling
to reach the same *visual* trigger point. The 700ms is the animation's own duration, deliberately
decoupled from scroll — nothing is synchronised to it, so nothing can fall out of sync with it.
What *does* shift the framing is the padding either side of the boundary (Selected Works bottom /
About top), not the number of cards.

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

**Not verified: the rail's actual pin-and-scroll interaction.** Staging is disabled, so there is no reachable preview URL, and server screenshots run neither code components nor overrides. This gap is precisely what let the `window`-scroll bug ship in the first place — see §6 "Verifying a change" for the ESM-harness technique that closes it. **Still not verified** as of 2026-07-30; see §9.

---

## 7c. Session log — 2026-07-30 (macOS, back on the original path)

Reworked **Made Alive with `L4AbTkvyx` only**. Nothing else on the page was touched.

> ⚠️ **A second session ran the same day, on the office Windows machine — see §7d.** The two were
> unaware of each other and touched disjoint files (this one: `MorphField.tsx`, `OrbitAlive.tsx`;
> that one: `WordReveal.tsx` plus four new theme files), so they merged cleanly. Where this log
> and §7d disagree about the page, **§7d is later and read the live project directly.**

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

### Not verified

Only what a real published page can show: how the constellation reads against the section's neighbours at full page scale, and whether the After Effects navy tile sits well beside seven flatter marks. Both are look-and-feel calls for Vimal, not correctness gaps. **This has since been published** — see §9 for the live check.

---

## 7d. Session log — 2026-07-30 (Windows office, `d:\Work Landing Page`)

Ran **in parallel with §7c on a different machine**, which is why the two touch disjoint files.
This session deliberately left `CLAUDE.md` untouched and wrote to a temporary
`SESSION-LOG-2026-07-30.md` instead, so the incoming macOS copy would merge without conflict; that
log has since been folded into this document and deleted.

Two pieces of work: `WordReveal` became editable from the property panel, and the whole light→dark
theme switch was built (§6b).

### It started by finding drift

`CLAUDE.md` was at 2026-07-29 and Vimal had edited the project since without updating it.
Reconciled by serializing `/page-2` (493 nodes) and digesting it — which is how the **9 → 7
sections**, the deleted Experience, the parked Pet Project and hero pills, the swapped
Made Alive with / What Sets Me Apart order and the retuned MorphField `density` were all found.
All of it is now in §4.

**Resolved non-issue, worth recording so nobody re-investigates:** `session new` regenerates
`project-inventory.md`, which lists code files this document never mentions — `SiriEdgeGlow`,
`ScrollColorField`, `FooterCTA`, `ExperienceAccordion`, `ScrollAnchor`, plus `GlassNavBar`,
`PageTransition`, `GlassBackButton`, `InnerPageNav`, `VideoWithLoader`. **None are instanced on
`/page-2`** — they belong to the pre-existing pages. Not drift. (`ExperienceAccordion` is unrelated
to the deleted Experience section here.)

### Reports, in order

1. Property-panel editing for `WordReveal` — hard line breaks did nothing, and size lived in two
   places.
2. Scroll-driven dark mode from About to the footer.
3. > "the screen should go dark and fade in to black"

   Rejecting the first build's **rising edge**, which swept dark upward from the bottom of the
   viewport to keep top copy legible while black filled in below. Rejected on sight; the `softness`
   control went with it.
4. > "I can stop at a place where it is slowly switching to black, so it's like gray. I don't want
   > that way — the theme switch happens in fade, but the user cannot stop in between."

   With mercury.com as the reference. This is the report that turned a scrub into a trigger (§6b).
5. > "the switch to dark theme is coming early, like way early… when the user scrolls up, the switch
   > to white theme is happening even delayed. both of it is worse in phone."

   Absolute-pixel thresholds. Both screenshots matched the configured values exactly — no logic
   problem, just the wrong units, then the wrong numbers.
6. Several About paragraphs brightening at once instead of the reveal travelling down the block.

### Decisions taken at each fork

**Uniform fade over a rising edge** — Vimal's call, on look. It had a real cost: the rising
gradient had been masking a hard black block mid-fade, which the uniform version immediately
exposed and which had to be fixed properly (§6b, single source of colour).

**Trigger over scrub** — the switch runs on its own clock. Not tuning; the scroll-coupling *was*
the defect.

**Override on the container `qjTshNU_k`, not on "the last card"** — and this paid off within the
same session: Vimal reordered the cards mid-session, so the visually last card became Work Card 03.
Anything pinned to a specific card would have silently stopped working.

**Text only for Selected Works** — the light-grey / indigo-soft panels behind the case-study images
keep their fills and the imagery is not dimmed. Only type travels.

**Step over blend in `WordReveal`** — forced by the maths, not preference. See §6b.

**Rejected: merging the About paragraphs into one instance.** `WordReveal` supports blank-line
stanza spacing, so paragraphs 2–4 could have been one instance and would sweep perfectly
continuously. But `mzUxlI7j_` ("I'm Vimal", 72px serif) uses different typography and cannot merge
anyway, and merging would give up per-paragraph editing and the container's gap. Fixing the scroll
offset achieved the same sequencing with **no canvas restructuring at all**.

**Rejected: making About transparent via an override** (at the point where its fill was still
`Surface Dark`). It would have worked, but cost canvas editability for no visual gain. Superseded
anyway when the null fill turned out to give the same thing for free.

### Build order

1. Serialize and digest `/page-2`; reconcile against the committed doc.
2. `WordReveal` line-splitting rewritten — **maths asserted in Node before deploying** (15
   assertions).
3. `ThemeFade` + `withThemeNav` built; five new colour tokens; dark fills and inverse type applied
   across all three breakpoints.
4. Second pass — the hard black block and the darkening work card; `withThemeText` added, its
   colour maths asserted in Node (26 assertions) before deploying.
5. Third pass — `ThemeFade` rewritten as a threshold trigger; state machine asserted in Node.
   `withThemeNav` and `withThemeText` needed **no changes**, because both already read
   `--page-dark`.
6. Fourth and fifth passes — thresholds made viewport-relative, then tuned to `0.55` / `0.02` **in
   both places**: the canvas control values *and* the `defaultValue` in code, so the two agree.
7. `WordReveal` made theme-aware (the blocking prerequisite — see below); About's fill set to null
   and its override removed.
8. Sixth pass — the reveal offset fixed so paragraphs sweep instead of firing in parallel.

### The prerequisite that had to be dealt with first

About's paragraphs were white-on-dark: they only worked once the backdrop was dark. **That was
already a latent bug** — on a fast scroll the copy appeared against a still-light backdrop and went
briefly invisible. The early trigger had been hiding it, and moving the trigger to the boundary
would have made it happen every time, worst on phone where only 100px separates About's edge from
its first line. So `WordReveal` had to gain two colour pairs before the switch point could be
corrected.

### Verified

Five Node simulation suites, **99 assertions, all passing**, re-run at end of session:
`WordReveal` line splitting (15) · `withThemeText` colour maths (26) · `ThemeFade` state machine
(24) · `WordReveal` theme-swap separation (16) · `WordReveal` reveal sequencing (18).

Two are worth calling out as method:

- The **theme-swap suite caught a real bug before it shipped** — the first implementation blended
  the copy colour and would have made it invisible mid-switch.
- The **sequencing suite is built to fail against the old offsets first**: it asserts the old values
  *do* produce simultaneous reveals, so the fix is measured against a reproduced bug rather than an
  assumed one. (One assertion initially failed at 484 vs 488px — that was the harness's own 4px
  sampling step, not a real difference. Fixed in the test, not the component. A sweep's step size
  sets the floor on what it can measure.)

Behaviour was verified by **Vimal in Framer Preview**: the fade, the nav cross-fade, the injected
stylesheet, the work-card text cross-fade.

### Not verified

**Nothing in this session was driven in a browser by Claude.** `publish --preview` became
permission-blocked partway through, and the ESM harness of §6 was set aside once Vimal began
checking in Preview directly. The maths is proven; the behaviour rests on Vimal's passes.

⚠️ **The five Node suites do not live in this repo.** They were written into the office machine's
session scratchpad, not into `components/` or any tracked folder, so they did not travel with the
push. See §9.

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

> **"the dot animation on the hero section is only showing in tablet and mobile"** *(2026-07-30, §7d, and the same symptom a third time)* — note that Vimal separately retuned the hero `density` control to **4200**. That is a canvas value, not a code change, and does not affect either fix above.

#### The theme switch — four reports, four root causes *(2026-07-30, §7d)*

> **"the screen should go dark and fade in to black"**

The first build swept dark **upward from the bottom of the viewport** — a rising edge, so copy at
the top stayed legible while black filled in below. Rejected on sight in favour of a uniform fade;
the `softness` control was deleted with it.

That had a consequence worth knowing: **the rising gradient had been masking a hard black block**
mid-fade. The fade window ended when About's *first content* reached the fold, so About's **top
edge** became visible around `p ≈ 0.53` — a fully-black section butting against a still-grey
backdrop. Going uniform exposed it immediately. Fixed properly by the single-source-of-colour rule
(§6b), not by re-hiding it.

> **"I can stop at a place where it is slowly switching to black, so it's like gray. I don't want that way — the theme switch happens in fade, but the user cannot stop in between."**

**Root cause: it was a scrub.** `--page-dark` was computed directly from scroll position every
frame, so the value was a pure function of where the page sat — stopping mid-scroll *necessarily*
parked on grey. **No amount of tuning fixes this; the coupling itself is the problem.** Rewritten as
a threshold trigger driving a timed tween (§6b). `withThemeNav` and `withThemeText` needed **zero
changes**, because both already read `--page-dark` — which is the payoff for keeping that variable
as the single channel.

> **"the switch to dark theme is coming early, like way early… when the user scrolls up, the switch to white theme is happening even delayed. both of it is worse in phone."**

**Root cause: the thresholds were absolute pixels.** `trigger` was 300px, so the switch fired while
About's top edge was still 300px *below the fold* — the last work card fully on screen with room to
spare. Scroll-up compounded it: 160px of hysteresis stacked on top, pushing the return to light out
to **460px** below the fold.

Phone was worst for a concrete reason: 300px is a third of a 900px desktop screen but nearly half a
780px phone, **and phone's entire gap between the last work card and About's copy is only 190px —
smaller than the trigger offset itself.** Fixed pixels cannot behave consistently across viewports.

Fixed in two steps: thresholds became **fractions of viewport height** (firing at the same visual
point on all three breakpoints), then the numbers themselves were tuned — `Fire At` `1.0 → 0.55`,
`Band` `0.12 → 0.02`. Scroll-up lag **460px → 109px → 19px**.

> **"several paragraphs brighten at once"** *(the About reveal)*

**Root cause: both scroll offsets referenced the element's *start* edge** —
`offset: ["start 0.92", "start 0.38"]`. That gives every block the same fixed window of
`0.54 × viewport` — **486px at a 900px viewport, no matter how tall the block is** — anchored only
to where it begins. Adjacent paragraphs sit far closer together than 486px (paragraph 3's top is
~194px below paragraph 2's), so their windows overlapped ~60%. Simultaneous reveals were the
*guaranteed* outcome of that geometry; simulation reproduced 3 paragraphs mid-reveal at once.

**Fix: reference the *end* edge for the second offset, at the same viewport line** —
`offset: ["start 0.75", "end 0.75"]`. Progress is 0 when the block's top crosses the line and 1 when
its bottom crosses it. Two properties fall out, both structural rather than tuned:

- **The window equals the block's own height**, so reveal rate is proportional to length — which is
  what reads as line by line. Measured 108 / 164 / 120 / 80px windows against heights
  110 / 162 / 122 / 81; previously all four were ~486px despite heights differing by 81px.
- **Consecutive blocks cannot overlap.** Block N+1 cannot start until its top reaches the line,
  which is after block N's bottom has passed it — separated by exactly the container's 44px gap.

New `Reading Line` control (0.4–0.95, default 0.75) exposes the height. Memoised with `useMemo`,
because `useScroll` re-subscribes whenever the offset array identity changes.

**Rule for any future scroll-scrubbed reveal here: never reference the same edge for both offsets.**
`["start X", "start Y"]` produces a viewport-sized window that ignores the element entirely.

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
| Made Alive with read "bouncy and tacky" | Two causes, both structural rather than tuning. **`useSpring` overshoots by definition** — there were four (chip hover lift, orbit slowdown, bloom, cursor tilt). And **`animation-direction: alternate`** decelerates to a full stop and reverses, so `oa-float` and `oa-tw` bounced at every extreme. Fixed by deleting all four springs and both keyframes: continuous motion is now rAF + sine phase (never stops, never reverses), and entrances use `[0.33, 0, 0.2, 1]` over ~1.5s with small travel instead of expo-out `[0.22, 1, 0.36, 1]` over 0.5s with a `scale 0.5 → 1` pop. Objective regression test: `useSpring` must not appear in the `framer-motion` import list, and `@keyframes` must not appear at all |
| A replica silently kept its own overridden value | Converting the tiles grid to a horizontal row worked on desktop and tablet but phone still rendered a vertical stack: the phone replica carried its own `stackDirection="vertical"` from the original 2×2 build, so it never inherited the primary's change. **When changing a layout attribute, check every replica for a pre-existing override of that same attribute** — inheritance only applies where the replica hasn't overridden |
| ⚠️ Framer **silently normalises a non-token `var()` in `textColor`** | Setting `textColor="var(--nav-fg, rgb(14,14,18))"` returned **no error**, then stored `rgb(0, 0, 0)` — the custom property was discarded and the value resolved at parse time. It also wiped the nav's Ink / Ink Muted tokens, which had to be restored. This is worse than a rejection: it looks applied and quietly regresses the colour. **Never drive canvas colour from a runtime CSS custom property** — inject a stylesheet with `!important` from an override instead (`!important` in an author stylesheet outranks the inline colour Framer emits on text) |
| `$control__<name>` keys off the control's **display title**, not the prop name | `WordReveal`'s props are `dimColor`/`inkColor` but the canvas attributes are `$control__dim`/`$control__ink`; `ThemeFade`'s `enterAt` is `$control__fireAt` ("Fire At"). This briefly looked like the local mirror being stale — it wasn't. Same title-not-value trap as the enum row above |
| ⚠️ `applyChanges` **silently ignores an unknown `$control__` key** | No error, no warning — the write is a no-op, and the value that reads back is the code default. A pass that set `$control__enterAt` (the *prop* name) did nothing, and the read-back happened to match what was intended, so it looked like it had worked. **To prove a control write landed, write a value that differs from the default and read it back.** ⚠️ That trick no longer works on `Fire At` / `Band`, whose code defaults now equal the live values — write a deliberately wrong value (e.g. `0.9`) first, confirm *that* reads back, then write the real one |
| `component` / `$componentDisplayName` are **top-level keys** on a serialized node | Not entries in `attributes`. Scanning `node.attributes.component` finds zero component instances while still finding overrides (which *are* in `attributes.codeOverride`), producing a convincing false "no components on this page" reading. Also in §2 |
| `createCodeFile` returns a **bare** id | e.g. `b08KSVB`. The `codeOverride` attribute needs the full `codeFile/<id>:<exportName>` form; the bare id fails with "No code override exists with id …" |
| Making the dark sections transparent broke the Framer canvas | Transparent works at runtime but renders white text over the page frame's white Canvas fill, and produced 20 linter contrast warnings. A solid `Surface Dark` fill is identical at runtime — the backdrop is that exact colour by then — and keeps the sections editable. **About is the deliberate exception** and must stay null-filled; see §6b |
| A blended colour cross-fade made copy invisible mid-transition | Blending copy dark→light while the backdrop goes light→dark means the two **must** cross; at the crossing they landed 6/765 apart. No easing curve avoids it — it is a property of two monotonic ramps moving in opposite directions. **Step the colour at the midpoint instead**, with a CSS transition doing a fast cross-fade. Caught by Node simulation before deploying |
| A section-wide override kept working only by luck | An override attached to "the last card" would have broken silently when Vimal reordered the cards later the same day. **Attach to the container, not to a positional child** |

---

## 9. Known follow-ups

### Live checks worth running — published, but never verified against the live URL

Everything from 2026-07-30 is published. None of it has been checked *on the live page*; the
verification below was written when these changes were still pending publish and is still the right
list.

- **MorphField hero crash (§8).** Reload the live page **at least 5 times at 1512×900** — a single green run proves nothing, one of the three original diagnostic runs was green on the *broken* build — plus one run each at 1280, 1000, 810 and 390. Pass = zero `Runtime.exceptionThrown` from the MorphField chunk and non-zero painted pixels (~3–4% coverage) on *every* run.
- **Made Alive with `L4AbTkvyx` (§7c).** At desktop / tablet / phone: dots present and drifting slowly, all eight logos in colour, chip glass tinted, hover naming the tool, and **nothing bouncing** — the orbit should take ~2 minutes per revolution.
- **The theme switch (§6b, §7d).** At all three breakpoints: the fade itself, the nav cross-fade, the work-card text cross-fade, and — the actual requirement — that it **never rests on grey** at any stopping point. Also worth a look at `Fire At 0.55`'s accepted tradeoff: About's first paragraph changing colour mid-transition.
- **The rail's pin behaviour has *still* never been driven in a browser.** Everything about `withHorizontalRail` is verified by compile + structure only. Confirm at ≥1000px: the section should pin, cards should travel 1:1 with scroll, the counter should run 01→04, and the pin should release cleanly after card 04. On the editor canvas it deliberately renders as a flat swipe row; that is not a bug.

### Loose ends in the theme system

- **`components/ThemeSurface.tsx` is deployed but applied to nothing.** §6b's null-fill approach replaced it. Delete it, or keep it as the documented way to hand a section's background to the backdrop if another section ever needs the same treatment. It is currently the second option by default.
- **⚠️ Two docstrings still describe `withThemeSurface` as live, and it isn't.** `ThemeFade.tsx`'s header block states that "`withThemeSurface` clears the About section's background at runtime so this backdrop is the sole source of colour", and `ThemeSurface.tsx` opens with "Applied to the About section." **The single-source-of-colour rule they describe is still correct and still load-bearing — only the mechanism changed.** Left unfixed deliberately: `components/` is a *mirror* and Framer is the source of truth (§6), so editing the local file would put the mirror out of step with what is actually deployed. **Fix it in Framer via `setFileContent`, then re-mirror.**
- **⚠️ The five Node verification suites are not in this repo.** `wordreveal-check.js` (15 assertions) · `themetext-check.js` (26) · `themefade-check.js` (24) · `wordreveal-colour-check.js` (16) · `wordreveal-sequence-check.js` (18) — 99 in total, all passing at end of session. They live **only in the office machine's session scratchpad**, so they did not travel with the push and will not appear after a pull. Copy them into the repo before that scratchpad is cleaned, or accept they are gone and re-derive from §6b if the maths ever needs re-checking.
- **Nothing in the theme system has been driven in a browser by Claude.** The maths is proven by simulation; the behaviour rests entirely on Vimal's Preview passes.
- **`--page-dark` is load-bearing.** Three consumers read it and none measure anything themselves. Treat the write in `ThemeFade` as a public contract — see §6b.
- **The `components/` mirrors have never been diffed against what is actually deployed.** Cheap to do and worth doing once: `getCodeFile(<path>).content` for the five files changed on 2026-07-30 (`WordReveal`, `ThemeFade`, `ThemeNav`, `ThemeText`, `ThemeSurface`), diffed against `components/`. No session has read the deployed source back out to check — and the two stale docstrings above are a known, deliberate divergence that such a diff will surface.

### Design and copy calls

- **Card 04's copy was rewritten, not just re-split.** "How I built a complete scalable system for a group of…" → "A complete scalable system" + "Built for a group of…". The only wording departure from `content.md` on the whole page (see §3 and `content.md` §12). Needs Vimal's sign-off, or a replacement phrasing.
- **Made Alive with's accent word no longer matches the heading.** Vimal changed the heading to "My toolstack" while `accentWord` is still `alive`, so nothing renders in Fraunces italic there. Harmless, but setting Accent to `toolstack` (or another word in the new heading) would restore the serif accent that every other section heading carries.
- **After Effects is the only chip with a solid dark tile.** `#00005B` is genuinely part of its logo, so it stays, but it reads heavier than the other seven. If it ever looks like a hole, the fallback is keeping only the `#9999FF` "Ae" glyph.
- **Two near-blacks sit in the dark half by design.** Made Alive with and What Sets Me Apart use a *cosmic near-black* `#08080C`, deliberately distinct from the finale's deep indigo `#1E1B4B`, so they read as different moments rather than a repeat. ⚠️ The old note here suggested darkening Pet Project if the rhythm read choppy — that is **void**: Pet Project is parked off-page (§4), and the page is now one continuous dark run from About anyway.

### Housekeeping

- **Anchor links assume `/page-2`.** If this page is promoted to the home page, rewrite `/page-2#work` → `/#work` and `/page-2#about` → `/#about` on the nav links (`y1cPqTM5m`, `DCltSniev`) and footer links (`Py5wFB4U0`, `KqLaV37YI`), including their tablet/phone compound ids. ⚠️ Do **not** touch About's `elementId="about"` while doing it — §6b depends on it.
- **Unused styles:** `Ink Faint` token and the `Display XL` preset are defined but not referenced. The pre-existing `Black` token `c968141f…` may have joined them now that What Sets Me Apart uses Surface Dark. Keep or prune deliberately.
- **Publishing is Vimal's call — and Claude can no longer even preview it.** `framer.agent.publish {"action":"preview"}` fails with "You do not have permission to publish this site." on this account. Never publish unprompted. `stagingEnabled: false` / `publishTarget: "production"`, so the only target is ever the live site.
- **Pre-existing pages untouched.** Any future work should stay scoped to `/page-2` unless asked otherwise.
