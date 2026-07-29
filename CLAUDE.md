# Portfolio Landing Page — Framer Build

Working record for the premium landing page built for **vimalmukundan.com**, plus the durable reference a future session needs to pick this up cold.

Last updated: 2026-07-29

---

## 1. Project at a glance

This folder (`Claude Framer MCP/`) is the **Framer agent workspace** — it holds the page copy and this record. It is *not* the Next.js app; that lives one level up in `New Portfolio/` and has not been touched by this work.

| | |
|---|---|
| Framer project | `RowskSTdSOPOoFSiji4B` — display name "Test" |
| Project URL | https://framer.com/projects/Test--RowskSTdSOPOoFSiji4B-iJmCR |
| Page built | `/page-2` — page node `CSLNZpKz6` |
| Breakpoints | Desktop `wMBMlV0N7` (≥1200px) · Tablet `Vf9p1B2zF` (810–1199px) · Phone `JbirBYGhO` (≤809px) |
| Content source | `content.md` in this folder — verbatim, source of truth |
| Status | **Built, verified, deliberately NOT published.** Vimal publishes. |

Other pages in the project (`/`, `/hisab`, `/sbc`, `/offerstree`, `/inspectionapp`, `/aruvi`, `/page`) are pre-existing and were **not** modified.

---

## 2. How to reconnect

```bash
cd "/Users/vimalmukundan/New Portfolio/Claude Framer MCP"
npx @framer/agent@latest setup                      # installs skills; run BEFORE loading the framer skill
npx @framer/agent@latest session new "<project url>" # prints a session id
npx @framer/agent@latest exec -s <id> <<'EOF'        # all work goes through exec
  ...
EOF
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

---

## 4. What's on the page

Nine sections, in order, as children of each breakpoint. Node ids are for the **Desktop** breakpoint; tablet/phone equivalents are the compound id (breakpoint id + node id, e.g. `Vf9p1B2zFljjW8gm6A`).

| # | Section | Node id | Anchor | Motion |
|---|---|---|---|---|
| 1 | Nav | `h2ZGLURYO` | — | Sticky glass bar, blur backdrop; fades down last in the load sequence (1.2s delay) |
| 2 | Hero | `ljjW8gm6A` | — | `MorphField` particle canvas + word-stagger headline with blur + magnetic tag pills + looping scroll cue |
| 3 | Selected Works | `JO07rhu9f` | `work` | 4 full-width cards; parallax media inside masks (93%), rise+scale on view, hover zoom |
| 4 | About | `M0WIbY7BI` | `about` | 3 × `WordReveal` — words brighten one-by-one, scroll-scrubbed |
| 5 | Experience | `qNFDIHUkJ` | — | 5 rows cascade in (90ms stagger), indigo hover tint + 6px slide |
| 6 | What Sets Me Apart | `UUizeXhkt` | — | 4 big board-letter tiles, 2×2 grid, lift + tint on hover, 100ms stagger |
| 7 | Made Alive with | `L4AbTkvyx` | — | Infinite logo ticker (velocity 40, slows to 35% on hover) |
| 8 | Pet Project | `zZDNrIk2Z` | — | Card with pulsing "Ongoing" dot + floating ⛈️ emoji |
| 9 | Let's talk | `k4gvd4jy7` | `contact` | Deep indigo, `LightBurst` canvas + **mode toggle**, character-stagger heading, glass CTA, footer |

### Key child nodes

- Hero headline `EZ2WznaV_` — 88px desktop / 64px tablet / 42px phone. **Preset detached** (see §5).
- Finale heading `kDRoivO9z` — 140px / 96px / 60px.
- Hero MorphField instance `EnkcjJvvY`; finale LightBurst instance `fU0CA0JxP`.
- Work cards `CDb0GB3sQ`, `zIs0iv6n1`, `M1i7m2Uzt`, `cTBiOeEJ9`.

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
| Body 2 | `sPdbmWlq4` | ⚠️ Created as "Body" but **auto-renamed** — the project already had a "Body" (Inter, `E43m8bCWj`). Currently unused |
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

Everything else (tool logos in the ticker) is a **dummy placeholder** from Framer's `Logos` vector set, awaiting Vimal's real assets.

---

## 6. Code components

Four custom React components were written for this build. Mirrors of their source live in `components/` beside this file — **Framer is the source of truth**; local copies are for reading and diffing only.

| Component | Framer id | Purpose |
|---|---|---|
| `MorphField.tsx` | `codeFile/JHj6xm3` | Hero signature. Particle field morphing between four abstract shapes drawn from Vimal's own case-study domains — fashion ribbon, land plot grid, banking document, falling rain — with cursor spring physics (repel on approach, settle back). Particle count scales with canvas area. |
| `LightBurst.tsx` | `codeFile/xwyZo9J` | Finale. Hundreds of shimmering rays radiating from bottom-centre, with an **interactive mode toggle** cycling Midnight / Daylight / Warm / Bright — cross-fades background gradient, ray colour and glow. |
| `MagneticPill.tsx` | `codeFile/Zbj0zEu` | Pill label/button magnetically pulled toward the cursor, springs back on leave. Variants: outline / fill / glass. Used for hero tags, "3 more experiences", pet-project link, and the email CTA. |
| `WordReveal.tsx` | `codeFile/kwd9p1G` | Scroll-scrubbed paragraph — words go dim → ink as the block passes through the viewport. Used for the three About paragraphs. |

### Editing a code component

```js
const file = await framer.getCodeFile("MorphField.tsx")   // by path, or "codeFile/JHj6xm3"
await file.setFileContent(updatedSource)
```

`framer.setFileContent(...)` at the top level **does not exist** — it must be called on the `CodeFile` instance. Always confirm the returned `exports` still lists the component afterwards (a compile break shows up as a missing export).

---

## 7. Session log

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

---

## 9. Known follow-ups

- **Anchor links assume `/page-2`.** If this page is promoted to the home page, rewrite `/page-2#work` → `/#work` and `/page-2#about` → `/#about` on the nav links (`y1cPqTM5m`, `DCltSniev`) and footer links (`Py5wFB4U0`, `KqLaV37YI`), including their tablet/phone compound ids.
- **Dummy assets to swap:** the "Made Alive with" logo ticker uses placeholder brand logos from the `Logos` vector set.
- **Unused styles:** `Ink Faint` token, `Body 2` and `Display XL` presets are defined but not referenced. Keep or prune deliberately.
- **Not published.** The page lives in the editor only. Publishing is Vimal's call — use `framer.agent.publish` with `{"action":"preview"}` first, and never publish unprompted.
- **Pre-existing pages untouched.** Any future work should stay scoped to `/page-2` unless asked otherwise.
