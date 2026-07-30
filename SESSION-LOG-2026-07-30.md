# Session log — 2026-07-30 (Windows, `d:\Work Landing Page`)

**Temporary file.** The authoritative `CLAUDE.md` lives on Vimal's personal laptop and will be
brought over tonight (2026-07-30). `CLAUDE.md` in this repo is deliberately **left untouched**
today so the incoming copy merges without conflict. Fold this log into the real `CLAUDE.md`,
then delete this file.

> **Reading this on the personal laptop?** This file is chronological — it records the day as it
> happened, and several passes supersede earlier ones (About's fill, the padding, the ThemeFade
> thresholds, the WordReveal instance count all changed two or three times). **Do not transcribe
> from Parts 1–2 directly.** Take the end state from **Part 3 — Final state**, and use the
> narrative above it only for the *reasoning*, which is the part worth carrying into `CLAUDE.md`.
> Part 4 maps this log onto the `CLAUDE.md` sections that need rewriting.

This log travels with the code: the five files it describes (`components/ThemeFade.tsx`,
`ThemeNav.tsx`, `ThemeText.tsx`, `ThemeSurface.tsx` and the rewritten `WordReveal.tsx`) are in the
same push, so nothing has to be moved by hand. What does **not** travel are the Node verification
scripts — see Part 3.

Framer session for this machine: `4` (per-machine, expires — re-run `session new`).

---

## Part 1 — Drift found between committed `CLAUDE.md` and the live Framer project

`CLAUDE.md` in this repo is at commit `5c187eb` and describes the project as of **2026-07-29**.
Vimal edited the Framer project after that without updating the doc. Reconciled against the live
project on 2026-07-30 by serializing `/page-2` (493 nodes) and digesting it.

### Still accurate

- Page `/page-2` = `CSLNZpKz6`. Breakpoints unchanged: Desktop `wMBMlV0N7` (≥1200),
  Tablet `Vf9p1B2zF` (810–1199.98), Phone `JbirBYGhO` (≤809.98).
- **All 7 code files intact with identical ids** — `MorphField JHj6xm3`, `LightBurst xwyZo9J`,
  `MagneticPill Zbj0zEu`, `WordReveal kwd9p1G`, `DotField L8MT2SC`, `OrbitAlive W8Cervt`,
  `withHorizontalRail zDL7imp`.
- Section ids that survive: Nav `h2ZGLURYO`, Hero `ljjW8gm6A`, Selected Works `JO07rhu9f`,
  About `M0WIbY7BI`, Made Alive with `L4AbTkvyx`, What Sets Me Apart `UUizeXhkt`,
  Lets Talk `k4gvd4jy7`.
- Child ids spot-checked and still valid: rail track `OOfgK5w5q`, DotField `KBlwkWGas`,
  MorphField instance `EnkcjJvvY`, OrbitAlive instance `YCU3G_zxK`, LightBurst `fU0CA0JxP`.

### Changed — `CLAUDE.md` §4 is out of date

| What | Committed doc says | Live project |
|---|---|---|
| Section count | 9 | **7** |
| Section 5, Experience `qNFDIHUkJ` | present | **deleted** — absent from all 493 nodes, not merely unparented. ✅ deliberate, confirmed by Vimal 2026-07-30 |
| Section 8, Pet Project `zZDNrIk2Z` | present, in-page | **parked off-page** — now a ground node directly under `/page-2`, not a child of any breakpoint. Still exists, no longer renders. ✅ deliberate, confirmed by Vimal 2026-07-30 |
| Order of 6 / 7 | What Sets Me Apart → Made Alive with | **swapped** — Made Alive with now precedes What Sets Me Apart |
| MorphField `density` | clamp 260–1000, multiplier of `density/520` | instance control now `4200` — Vimal retuned it |

Live order, identical across all three breakpoints:
`Nav → Hero → Selected Works → About → Made Alive with → What Sets Me Apart → Lets Talk`

**Both removals are intentional — do not "restore" either one.**

- **Experience** is cut from the page for good.
- **Pet Project** is parked on purpose. Vimal intends to reintroduce the rainfall-tracker content
  *inside Selected Works* at some later point, in a form not yet decided. Leave the parked frame
  `zZDNrIk2Z` where it is; it is a holding pen, not debris. This supersedes the `CLAUDE.md` §9
  note suggesting Pet Project could be darkened to fix page rhythm — there is no Pet Project
  section on the page to darken.

### Component instance census (41 instances; 3 per item = one per breakpoint)

> ⚠️ **Start-of-day snapshot — superseded.** This was taken *before* Part 2's work. By end of day
> `WordReveal` is at **12** (a fourth About paragraph, `mzUxlI7j_`, was added mid-session — see §H)
> and `ThemeFade` adds **3** more. Use Part 3's counts, not these.

| Component | Count | Where |
|---|---|---|
| `DotField` | 12 | What Sets Me Apart (4 cards × 3 breakpoints) |
| `WordReveal` | 9 | About (3 paragraphs × 3) |
| `MagneticPill` | 8 | Lets Talk ×3 · **[parked] Hero Content ×4** · **[parked] Pet Project ×1** |
| `LightBurst` | 3 | Lets Talk |
| `MorphField` | 3 | Hero |
| `OrbitAlive` | 3 | Made Alive with |
| `Video` (external) | 3 | Selected Works (card 01) |

✅ **Hero tag pills removed deliberately** (confirmed by Vimal 2026-07-30). The 4 `MagneticPill`
instances that `CLAUDE.md` §4 lists as hero tags now sit in a **parked** frame
`PUZdcW13_ "Hero Content"`, off the live Hero `ljjW8gm6A`. Same status as Pet Project — parked,
not deleted, and intentional. **The hero has no tag pills and should not get them back.** Do not
"fix" this, and do not spend reads investigating the hero's tag area.

Net effect: on the live page `MagneticPill` is used **only** in Lets Talk (the email CTA).
`CLAUDE.md` §6 lists four uses — hero tags, "3 more experiences", pet-project link, email CTA —
and the first three are all now off-page.

### Resolved non-issue

`session new` regenerated `project-inventory.md`, which lists five code files `CLAUDE.md` never
mentions: `SiriEdgeGlow`, `ScrollColorField`, `FooterCTA`, `ExperienceAccordion`, `ScrollAnchor`
(plus `GlassNavBar`, `PageTransition`, `GlassBackButton`, `InnerPageNav`, `VideoWithLoader`).
**None of them are instanced on `/page-2`** — they belong to the pre-existing pages. Not drift.
`ExperienceAccordion` is unrelated to the deleted Experience section on this page.

### Method note — worth keeping

Two API signatures cost several failed probes; record them so the next session doesn't repeat it:

- `framer.agent.serialize({ id }, { pagePath })` — **first arg is a single object, not an array.**
  The typia error `invalid type on $input[0].id` means "parameter 0 needs a string `id`", which
  reads misleadingly like an array-index complaint.
- On a serialized node, `component` and `$componentDisplayName` are **top-level keys, not
  entries in `attributes`**. Scanning `node.attributes.component` silently finds zero component
  instances while still finding overrides (which *are* in `attributes.codeOverride`). This
  produced a false "no components on the page" reading on the first pass.
- The whole page serializes to ~164k chars. Never print it — digest inside the exec sandbox and
  `console.log` only a summary. The full object can be parked in `state` for reuse across calls.

---

## Part 2 — Changes made today

### A. `WordReveal` — property-panel editing

`WordReveal.tsx` (`codeFile/kwd9p1G`) rewritten. Mirror at `components/WordReveal.tsx` is current.

- **Hard line breaks now work.** Was `text.split(/\s+/)`, which collapsed newlines so typing a
  line break in the textarea did nothing. Now splits on `/\r?\n/` first, then words per line,
  with a **running global word index** so the scroll-scrubbed reveal carries on unbroken across a
  break. A blank line renders a stanza spacer of `size × lineHeight`.
- **New controls:** `Size` (12–96px), `Leading` (1–2.2), `Line Gap` (0–48px, between hard breaks
  only). `Font` changed from `controls: "extended"` to `"basic"` so size lives in exactly one
  place; the `...font` spread was reordered and `fontSize`/`lineHeight` destructured out of it,
  because the old spread order would have let `font.fontSize` silently beat the new Size control.
- `text` control gained a description explaining Enter / blank line.
- Size can differ per breakpoint for free — each breakpoint holds its own instance.

**Verified** by simulating the splitting maths in Node (`scratchpad/wordreveal-check.js`, 15
assertions, all pass): line counts, global indices contiguous with no gaps or repeats, reading
order, every word lighting exactly once, monotonic lighting across the break, and degenerate
inputs (empty, only-newlines, CRLF, null, padded whitespace). Same
assert-the-maths-before-trusting-it approach used for `DotField` in §7b.

> Framer's default is that double-clicking any code-component instance opens the code file. That
> is not changeable — the property panel is the editing surface. The `text` textarea already
> existed before this work.

### B. Scroll-driven dark mode (About → footer)

**New component `ThemeFade.tsx` — `codeFile/l7lW6mV:default`.** Fixed, full-viewport,
`pointerEvents: none` backdrop, placed as the first child of each breakpoint frame.

- Instances: `A7NIJE2k8` (Desktop) · `Vf9p1B2zFAYOidbNzH` (Tablet) · `JbirBYGhOmyb_7iWr3` (Phone).
  Note these are **independent nodes, not replicas** — a control change must be applied to all three.
- **Uniform fade, not a sweep.** Built as two stacked fixed layers — a solid light base with a
  dark sheet fading in over it — rather than mixing colours in JS. Colour props arrive as
  `var(--token-…)` strings when tokens are used, which no JS colour parser can read; cross-fading
  opacity sidesteps parsing entirely.
- **The window derives itself from the anchor's own `padding-top`**, not from hardcoded viewport
  multiples: it starts when the anchor's top edge is `lead` px below the fold and ends as the
  anchor's first content reaches the fold. Self-tunes per breakpoint, and adding top padding
  automatically buys more runway. `lead` is 250px on Desktop/Tablet, 90px on Phone.
- rAF loop measuring `getBoundingClientRect()`, never a scroll listener — §8's rule.
- Picks the anchor by rect, because **all three breakpoints emit `id="about"`** and
  `getElementById` would happily return a hidden one.
- Publishes progress as `--page-dark` on `document.documentElement`.
- Renders nothing under `useIsStaticRenderer()` so it can't sheet over the Framer canvas.

**New override `withThemeNav` — `codeFile/HezgMXn:withThemeNav`**, applied to `h2ZGLURYO`
(shared across breakpoints — Framer warns and applies to the primary variant, which is correct).
Reads `--page-dark` rather than measuring independently, lerps the nav background
`rgba(255,255,255,0.72) → rgba(8,8,12,0.72)`, and drives text colour through an **injected
stylesheet** keyed off a `data-theme-nav` attribute. Forwards its ref.

**New colour tokens**

| Name | Id | Value |
|---|---|---|
| Surface Dark | `6c0993a0-5b71-4156-9deb-78b4ea968aa8` | `#08080C` |
| Surface Raised | `ac55e4ac-5a2e-4862-bee6-1253098c34d6` | `rgba(255,255,255,0.05)` |
| Ink Inverse | `8e2f8ce8-1d22-4b4f-b96b-e7ee1a75278c` | `#FFFFFF` |
| Ink Inverse Muted | `9934d542-eb52-4ea4-9376-2c37c2688e5a` | `rgba(255,255,255,0.6)` |
| Indigo Light | `0322fa91-929d-49f3-84a2-bc0d50b96d0d` | `#8B93F8` |

**Canvas edits**, applied across all three breakpoints:

- About `M0WIbY7BI` and What Sets Me Apart `UUizeXhkt` → `fill = Surface Dark`.
- WordReveal ×3 (`YwhKbRDQe`, `v6KQoyGHr`, `jqN3yVi_u`) → `dim = rgba(255,255,255,0.16)`,
  `ink = Ink Inverse`.
- WSMA heading `CW7ZOrOZD` → Ink Inverse (it previously had **no** explicit colour, so it was
  inheriting dark-on-dark against the black fill).
- Tiles `z2yfdDlxM`/`NvVNr4GPL`/`tvgBrtnfV`/`r9J7EvTVh` → `Surface Raised` (was `rgb(246,246,249)`).
- Tile titles `a4kAiwgNo`/`UZG9pa3Uy`/`ZXJtBfb2l`/`YOI1uuI4O` → Ink Inverse.
- Tile labels `K4vgCQVgv`/`QUxQP8PoK`/`CpZvcVjCb`/`bqKejGwKv` → Indigo Light (plain Indigo
  `rgb(79,70,229)` fails contrast on near-black).
- DotFields `KBlwkWGas`/`pt_hjj3R8`/`wgULGefZ0`/`fANVNmdWQ` → `dots = rgba(255,255,255,0.35)`,
  `accent = Indigo Light`. Tile 01's dots were `rgb(0,0,0)` — invisible on black.

> **Why the dark sections keep a solid fill instead of going transparent.** Transparent was the
> first attempt. It works at runtime but makes the sections invisible **on the Framer canvas**
> (white text over the page frame's white Canvas fill), and it produced 20 linter contrast
> warnings. A solid Surface Dark fill is identical at runtime — the backdrop is that exact colour
> by then — and keeps the sections editable.

### C. Decisions taken today

- Fade **completes before** About's content clears the fold, so nothing needs colour-syncing.
- Tiles read as a dark raised surface; nav cross-fades; Inter on `WordReveal` is deliberate.
- **Uniform fade, not a rising edge.** The first build swept dark upward from the bottom of the
  viewport, to keep copy at the top legible while black filled in below. Rejected on sight —
  "the screen should go dark and fade in to black". The `softness` control was removed with it.
- Vimal raised Selected Works' bottom padding `150px → 250px` himself to give the fade runway.

### D. Traps hit — worth carrying into `CLAUDE.md` §8

- **`$control__<name>` keys off the control's display *title*, not the prop name.** `WordReveal`'s
  props are `dimColor`/`inkColor` but the canvas attributes are `$control__dim`/`$control__ink`,
  because the titles are "Dim"/"Ink". This briefly looked like the local mirror being stale — it
  wasn't. Same title-not-value trap already recorded for enums.
- **`framer.agent.serialize({ id }, { pagePath })` takes a single object, not an array.** The
  typia error `invalid type on $input[0].id` means "parameter 0 needs a string id", which reads
  misleadingly like an array-index complaint.
- **`component` and `$componentDisplayName` are top-level keys on a serialized node, not entries
  in `attributes`.** Scanning `node.attributes.component` finds zero component instances while
  still finding overrides (which *are* in `attributes.codeOverride`), producing a convincing
  false "no components on this page" reading.
- ⚠️ **Framer silently normalises a non-token `var()` in `textColor`.** Setting
  `textColor="var(--nav-fg, rgb(14,14,18))"` returned **no error**, then stored `rgb(0, 0, 0)` —
  the custom property was discarded and the value resolved at parse time. This is worse than a
  rejection: it looks applied and quietly regresses the colour. It also wiped the nav's Ink /
  Ink Muted tokens, which had to be restored. **Never drive canvas colour from a runtime CSS
  custom property** — use an injected stylesheet with `!important` from an override instead
  (`!important` in an author stylesheet outranks the inline colour Framer emits on text).
- **`framer.agent.publish {"action":"preview"}` now fails with "You do not have permission to
  publish this site."** The 0-errors/0-warnings compile check recorded in §6 is no longer
  available on this account. Export presence after `setFileContent` is the remaining cheap signal.
- **The agent CLI auto-upgrading mid-session invalidates the session.** 0.0.40 → 0.0.41 restarted
  the relay and killed session 4; `session new` was required and `state` was lost.
- **The About Label `xC7jSxY5m` no longer exists.** Removed by Vimal during the session; a `SET`
  against it failed with "target does not exist". About now holds only the three paragraphs.

### E. Second pass — fixing the transition itself

Framer Preview surfaced two defects in the fade. Both fixed.

**Defect 1 — a hard black block mid-fade.** The window ended when About's *first content* reached
the fold, so About's **top edge** became visible around `p ≈ 0.53` — a fully-black section butting
against a still-grey backdrop. The rising-gradient edge had masked this in the first build;
switching to the uniform fade exposed it.

Fix in `ThemeFade.tsx`: the window now ends at the anchor's **top edge** reaching the fold
(`to = vh`), not its first line (`to = vh - padTop`). At `p = 1` the backdrop is already solid
`#08080C` and About's edge arrives carrying the identical `Surface Dark` fill, so there is no
boundary to see. The `getComputedStyle(anchor).paddingTop` derivation is gone; the window is now
exactly `lead` px of scroll.

> Considered and rejected: making About transparent at runtime via an override. It would have
> worked, but cost canvas editability (white text on the white page frame) for no visual gain,
> since matching the backdrop colour achieves the same thing.

`lead` should equal the **bottom padding of the section above**, so the fade fills exactly the
empty run-up. Now 320 / 320 / 90 (Desktop / Tablet / Phone), matching Selected Works.

**Defect 2 — the last work card darkens under its own dark type.** The gap is narrower than one
viewport, so this is geometric, not a timing bug. Vimal's call was to make the card cope rather
than chase more spacing.

**New override `withThemeText` — `codeFile/b08KSVB:withThemeText`**, applied to **`qjTshNU_k`
("Works Inner")**, *not* to a specific card — see below. Reads `--page-dark` from ThemeFade,
captures each text element's original computed colour on mount (before its first write), and
lerps toward a light target each frame.

| Original | Target at full dark |
|---|---|
| Indigo `rgb(79,70,229)` | Indigo Light `#8B93F8` |
| anything else | white, alpha = `clamp(1 - luminance × 0.8, 0.55, 1)` |

The luminance rule preserves hierarchy instead of flattening to white: Ink → 0.955, Ink Muted →
0.705, the `Body` preset's `#666` → 0.680 — the same ordering they have in light mode.

**Why computed colour rather than a canvas attribute:** the work-card text carries **no per-node
`textColor`** at all. It comes from presets (`Display M` has no colour and inherits, `Body` is
`#666`, `Body 2` is Ink Muted), so there is nothing to key off in the DSL. Reading the live
computed value handles every case, and is safe because Framer always emits the light-mode colour
inline, so the captured value is right even if the override mounts with the page already scrolled.

**Verified** by simulating the colour maths in Node (`scratchpad/themetext-check.js`, 26
assertions, all pass): parsing of every colour form Framer emits (including `rgb(r g b / a)`),
`p = 0` reproducing the original exactly with no drift at rest, the indigo lift, hierarchy
ordering, alpha staying inside `[0.55, 1]` across 140k sampled colours, monotonic sweep, exact
landing at `p = 1`, no NaN, and source alpha being respected.

**Two layout changes Vimal made that this pass had to absorb:**

- **The cards were reordered** — DOM order is now `CDb0GB3sQ` (01), `zIs0iv6n1` (02),
  `cTBiOeEJ9` (04), `M1i7m2Uzt` (03), so the visually last card is *Work Card 03*. This is exactly
  why the override is attached to the container and not to "the last card": that would have
  silently stopped working on the next reorder. **Keep it on `qjTshNU_k`.**
- **Selected Works' bottom padding went 150 → 250 → 320px** over the course of the day. Re-read
  it before touching `lead`; do not trust a number written down earlier.

**Decision:** text only. The light-grey / indigo-soft panels behind the case-study images keep
their fills, and the imagery is not dimmed.

Checked before applying: `qjTshNU_k` had no existing `codeOverride` (a node can only hold one),
and the only hover effects anywhere on the page are image `scale` transforms — no hover *colours*
for the inline `color` writes to fight with.

> `createCodeFile` returns a **bare** id (`b08KSVB`). The `codeOverride` attribute needs the
> full `codeFile/<id>:<exportName>` form; passing the bare id fails with "No code override exists
> with id …".

### F. Third pass — the switch became a trigger, not a scrub

Vimal, with mercury.com as the reference: *"I can stop at a place where it is slowly switching to
black, so it's like gray. I don't want that way — the theme switch happens in fade, but the user
cannot stop in between."*

**Root cause.** `--page-dark` was computed directly from scroll position every frame. That is a
scrub: the value is a pure function of where the page sits, so stopping mid-scroll *necessarily*
parks the page on a grey intermediate. No amount of tuning fixes it; the coupling itself is the
problem.

**`ThemeFade.tsx` rewritten as a threshold trigger driving a timed tween.** The rAF loop stays
(still never a scroll listener), but it now:

1. Resolves a target of exactly `0` or `1` from the anchor's rect, with **160px of hysteresis** —
   dark at `top <= vh + trigger`, light again only past `vh + trigger + 160`. Without it, resting
   on the boundary flaps the switch.
2. Eases toward that target over `duration` ms with cubic ease-in-out, on its own clock.
3. On reversal, restarts the tween **from the current eased value**, not from 0 or 1 — otherwise
   the page visibly jumps mid-switch.
4. Lands on the correct state without animating at mount, so a deep link into the page doesn't
   play the switch on arrival.
5. `prefers-reduced-motion` → duration 0, an instant state change rather than a long animation.

Controls: `lead` (px) replaced by **`trigger`** (px below the fold, default 300 / 200 on phone)
and **`duration`** (ms, default 700). Both tunable in Framer without a round trip.

`withThemeNav` and `withThemeText` needed **no changes** — both already read `--page-dark`, so
they follow the new clock automatically. Keeping that variable as the single channel is what made
this a one-file change.

**New override `withThemeSurface` — `codeFile/GzFW1cR:withThemeSurface`**, applied to About
(`M0WIbY7BI`). Clears the section's background at runtime so the fixed backdrop is the **only**
element on the page carrying the light/dark colour.

> **Why this became mandatory here.** A timed switch can be outrun — a fast flick scrolls further
> in 700ms than any trigger offset covers, so About's top edge can arrive while the backdrop is
> mid-transition. With About painting its own opaque `Surface Dark` fill that reappears as the
> black block from §E. Timing can no longer be used to dodge it, because timing is deliberately
> decoupled from scroll. One element carrying the colour makes the seam **structurally**
> impossible at any scroll speed. This is the part of the Mercury approach that actually matters.

Done as an override rather than `fill="null"` so `useIsStaticRenderer()` can make it a no-op in
the editor: About keeps its Surface Dark fill on the canvas and stays editable. It holds the
background open on a rAF loop rather than setting it once, because Framer re-applies the canvas
fill on its own re-renders.

Scroll-up needs no special handling: the switch returns to light only once About's top edge is
back below the fold, so its light type is never stranded on a lightening background.

**Padding.** Selected Works' bottom padding `320px → 150px` on Desktop and Tablet, restoring
symmetry with its own 150px top padding. Phone unchanged at 90px. The switch no longer needs
scroll runway, and Vimal is content for the section above to be visible while it runs.

**Verified** by simulating the state machine in Node (`scratchpad/themefade-check.js`, 19
assertions, all pass). The two that matter most:

- **60 different stopping points all settle on exactly 0 or 1** — never grey. This is the
  requirement, asserted directly.
- **Duration is identical (700ms) across a 10×–80× range of scroll speeds** — proof the clock is
  genuinely independent of scrolling.

Plus: completes with zero further scroll input, monotonic in both directions, passes through
~37 frames of intermediate values (so it is still a fade, not a cut), no jump on reversal
(0.432 → 0.432), jitter at the boundary causes zero flips, mounting deep in the page does not
animate, and reduced-motion resolves in one frame.

### G. Fourth pass — thresholds became viewport-relative

Reported: *"the switch to dark theme is coming early, like way early… when the user scrolls up,
the switch to white theme is happening even delayed. both of it is worse in phone."*

**Root cause: the thresholds were absolute pixels.** `trigger` was 300px, so the switch fired
while About's top edge was still 300px *below the fold* — the last work card fully on screen with
room to spare. Scroll-up compounded it: the 160px hysteresis stacked on top, pushing the return
to light out to 460px below the fold.

Phone was worst for a concrete reason: 300px is a third of a 900px desktop screen but nearly half
a 780px phone, **and phone's entire gap between the last work card and About's copy is only 190px
— smaller than the trigger offset itself**, so the switch fired before the last card had finished
arriving. Fixed pixels cannot behave consistently across viewports.

**Fix:** `trigger` (px) → **`enterAt`** (fraction of viewport height, default `1.0` at this point —
exactly the moment About's top edge reaches the fold), and the hardcoded `HYSTERESIS = 160` →
**`band`** (fraction of viewport height, default `0.12` at this point). Both scale with the
viewport. ⚠️ Both defaults moved again in §I — the shipped values are `0.55` / `0.02`.

Measured in simulation: fires at **1.000 × screen height on desktop, tablet and phone alike**, and
returns to light at **1.121 ×** on all three. Scroll-up lag dropped from **460px → 109px**.

> Control keys derive from the **title**, so `enterAt` is addressed on canvas as
> `$control__fireAt` ("Fire At") and `band` as `$control__band`. Same title-not-prop-name
> convention as `$control__dim` / `$control__ink`.

### H. The blocking prerequisite — `WordReveal` had to become theme-aware

About's paragraphs were set to white ink over a white-based dim: they only work once the backdrop
is dark. **That was already a latent bug** — on a fast scroll the copy appeared against a
still-light backdrop and went briefly invisible. The early trigger was hiding it. Moving the
trigger to the boundary would have made it happen every time, worst on phone where only 100px of
top padding separates About's edge from its first line.

`WordReveal` now takes **two colour pairs** — `Dim`/`Ink` for the light page, `Dim Dark`/`Ink Dark`
for the dark — and follows `--page-dark`. All 12 instances were updated in the same pass
(a fourth paragraph, `mzUxlI7j_`, had been added since the previous pass — instances are now
**enumerated from a live read** rather than from a recorded list).

> ⚠️ **The first implementation was wrong, and the Node check caught it before deploying.**
> Blending the copy dark→light while the backdrop goes light→dark means the two *must* cross:
> the copy starts darker than its background and ends lighter. At the crossing they landed
> **6/765 apart** — effectively invisible copy for a few hundred milliseconds mid-switch. No
> easing curve avoids this; it is a property of two monotonic ramps moving in opposite
> directions.
>
> **Fix: step the colour at the midpoint instead of blending it**, with a CSS transition
> (`cubic-bezier(0.85, 0, 0.15, 1)`, which rushes the ambiguous middle) doing a fast cross-fade.
> Worst-case separation went **6 → 352 of 765**, and simulation confirms 0.5 is within 0.016 of
> the mathematically optimal step point.
>
> Useful side effect: stepping passes colour values through untouched, so `var(--token-…)`
> references work with **no parsing or resolution machinery at all**. The planned probe-based
> token resolver was deleted rather than written.

**Canvas:** About (`M0WIbY7BI`) fill `Surface Dark` → **null**, and its `withThemeSurface`
override **removed** — the override existed only to force runtime transparency, which a null fill
gives for free. With the copy now sitting at light-mode colours at rest, a transparent About over
the white page frame is both correct at runtime and legible on the canvas.
**`components/ThemeSurface.tsx` is now deployed but unused** — a candidate for cleanup.

**Verified** by simulation before deploying — `scratchpad/themefade-check.js` (24 assertions) and
`scratchpad/wordreveal-colour-check.js` (16 assertions), all passing. The two new suites cover
proportional firing across three viewport sizes, that the hysteresis band can never invert
(185 combinations including a negative band), bounded scroll-up lag, and the copy-vs-backdrop
separation that caught the blend bug.

### I. Fifth pass — tuning the switch point

Reported: dark still fires early, and scrolling up requires going back a full card before it
reverts. Both screenshots matched the configured thresholds exactly — no logic problem, just the
two numbers.

- `Fire At` **1.0 → 0.55**. At 1.0 the switch fired the instant About's top edge reached the fold,
  which — given Selected Works' 150px bottom padding — is while the last work card is still fully
  on screen. At 0.55 the card is roughly half scrolled off first.
- `Band` **0.12 → 0.02**. The exit threshold was 108px below the fold; scroll-up lag is now
  **19px**, down from 109px (and from 460px before the thresholds became viewport-relative).
  Deliberately not zero: with identical enter and exit thresholds a resting finger jittering a
  pixel flips the theme back and forth.

**Both numbers were changed in two places, not one:** the canvas control values *and* the
`defaultValue` in `ThemeFade.tsx`, so the code default and the live value agree and a fresh
instance dropped on the canvas behaves like the existing three. The control descriptions were
rewritten to match ("0.55 is just past halfway up"). `ThemeFade.tsx` on disk is therefore the
shipped configuration — read the defaults there, not from §F/§G's narrative.

**Accepted tradeoff, chosen by Vimal with the consequence stated:** at 0.55, About's first
paragraph is on screen while the switch runs (desktop: About's edge ~495px, its copy 250px later
at ~745px), so its type visibly changes colour mid-transition. Legibility is not at risk —
`WordReveal` steps at the midpoint and holds ≥352/765 separation — and most of those words are
still dim from the reveal at that moment. If it reads badly, raising `Fire At` toward 0.70 moves
the switch back above About's first line with no code change.

> ⚠️ **`applyChanges` silently ignores an unknown `$control__` key — no error, no warning.**
> The previous pass set `$control__enterAt` (the *prop* name); the live key is `$control__fireAt`
> (from the control's *title*, "Fire At"). That write was a no-op, and the values that read back
> were the code defaults, which happened to be exactly what was intended — so it looked like it
> had worked. **To prove a control write landed, set a value that differs from the default and
> read it back.** That is how this was finally pinned down: `0.55` against a default of `1`.
>
> ⚠️ **That detection no longer works on these two controls.** Now that the code defaults are also
> `0.55` / `0.02`, a read-back matches whether or not the write landed. If `Fire At` or `Band` ever
> needs re-verifying, write a deliberately wrong value first (e.g. `0.9`), confirm *that* reads
> back, then write the real one.

**Robustness, in answer to "what if I add another card?"** Nothing is anchored to scroll
position, page height, or card count. Each frame the component reads the anchor's
`getBoundingClientRect()` against the current viewport height, so more content just means more
scrolling to reach the same *visual* trigger point. The 700ms is the animation's own duration,
deliberately decoupled from scroll — nothing is synchronised to it, so nothing can fall out of
sync with it. What *does* shift the framing is the padding either side of the boundary
(Selected Works bottom / About top), not the number of cards.

> **The switch has exactly one hard dependency: About must keep `elementId="about"`.** The
> component locates its anchor via `[id="about"]`; if that id is renamed or cleared it finds
> nothing and the page silently stays light. Verified present on all three breakpoints.

`scratchpad/themefade-check.js` was rewritten so every test position derives from the threshold
constants instead of being hand-typed — the hand-typed positions had silently stopped exercising
the trigger once the defaults moved. 24 assertions, all passing.

### J. Sixth pass — the About reveal now sweeps instead of firing in parallel

Reported: several paragraphs brighten at once rather than the reveal travelling down the block
line by line.

**Root cause — both scroll offsets referenced the element's *start* edge:**

```
offset: ["start 0.92", "start 0.38"]
```

That gives every block the same fixed window of `0.54 × viewport` — **486px at a 900px
viewport — no matter how tall the block is**, anchored only to where it begins. Adjacent
paragraphs sit far closer together than 486px (paragraph 3's top is ~194px below paragraph 2's),
so their windows overlapped ~60%. Simultaneous reveals were the guaranteed outcome of that
geometry. Simulation of the real block reproduced it at **3 paragraphs mid-reveal at once**.

**Fix — reference the *end* edge for the second offset, at the same viewport line:**

```
offset: ["start 0.75", "end 0.75"]
```

Progress is 0 when the block's top crosses the line and 1 when its bottom crosses it. Two
properties fall out, and both are structural rather than tuned:

- **The window equals the block's own height**, so the reveal rate is proportional to length —
  which is what reads as line by line. Measured: 108 / 164 / 120 / 80px windows against heights
  110 / 162 / 122 / 81. Previously all four were ~486px despite heights differing by 81px.
- **Consecutive blocks cannot overlap.** Block N+1 cannot start until its top reaches the line,
  which is after block N's bottom has passed it — separated by exactly the container's 44px gap.
  Simulation confirms a 44px pause between each.

New **`Reading Line`** control (0.4–0.95, default 0.75) exposes the height, memoised with
`useMemo` because `useScroll` re-subscribes whenever the offset array identity changes.

> **Considered and rejected: merging the paragraphs into one instance.** `WordReveal` supports
> blank-line stanza spacing, so paragraphs 2–4 could be one instance and would sweep perfectly
> continuously. But `mzUxlI7j_` ("I'm Vimal", size 72 serif) uses different typography and cannot
> merge anyway, and merging would give up per-paragraph editing and the container's gap. The
> offset fix achieves the same sequencing with no canvas restructuring — and no canvas pass at
> all, since the new control has a default.

**Verified** by `scratchpad/wordreveal-sequence-check.js` (18 assertions). The suite is built to
**fail against the old offsets first** — it asserts the old values *do* produce simultaneous
reveals, so the fix is measured against a reproduced bug rather than an assumed one. It also
covers monotonic progress, exact 0 and 1 endpoints, top-to-bottom completion order, the gap-sized
pause, a phone viewport where the same copy wraps taller and so reveals over proportionally more
scroll, and that sequencing holds at reading lines of 0.5 / 0.75 / 0.9.

> One assertion initially failed at 484 vs 488px — that was the harness's own 4px sampling step,
> not a real difference. Fixed in the test, not the component. Worth remembering that a sweep's
> step size sets the floor on what it can measure.

### K. Outstanding

- **The gap no longer matters** and is back to 150px. Since §F the switch is time-driven rather
  than scroll-driven, so it needs no runway at all; the section above being on screen while it
  runs is accepted by design, and `withThemeText` keeps that card's type legible throughout.
- **Three overrides now read `--page-dark`** (`withThemeNav`, `withThemeText`, and — indirectly —
  the backdrop itself). That variable is load-bearing: anything that changes how `ThemeFade`
  publishes it changes all of them at once. That is the intended design, but it means the write
  in `ThemeFade` should be treated as a public contract.
- **Three nodes carry code overrides** — `h2ZGLURYO` (nav), `qjTshNU_k` (Works Inner),
  `OOfgK5w5q` (rail). A node can hold only **one**, so check before adding. About's slot was
  freed in §H.
- **`components/ThemeSurface.tsx` is deployed but no longer used by anything.** Delete it, or
  keep it as the documented way to hand a section's background to the backdrop if another
  section ever needs the same treatment.
- **Every colour that has to survive the theme switch needs a light *and* a dark value.** The
  pattern is now established in three places — `WordReveal`'s two pairs, `withThemeNav`'s
  constants, `withThemeText`'s luminance mapping. Anything added below Selected Works should
  follow one of them rather than committing to a single theme.
- **Nothing here has been driven in a browser by Claude.** `publish --preview` is now permission
  blocked and the ESM harness was set aside once Vimal began checking in Framer Preview directly.
  The `WordReveal` split and the `withThemeText` colour maths are verified by simulation; the
  fade, the nav cross-fade, the injected stylesheet and the text cross-fade are verified only by
  Vimal's Preview passes.
- **The `Black` token (`c968141f…`, `rgb(0,0,0)`) may now be unused** — What Sets Me Apart moved
  to Surface Dark. Worth checking before pruning.
- `CLAUDE.md` §5's "Archivo 400/500 — all body" is out of date; `WordReveal` is deliberately Inter.
- ⚠️ **Two docstrings still describe `withThemeSurface` as live, and it isn't.**
  `ThemeFade.tsx`'s header block states that "`withThemeSurface` clears the About section's
  background at runtime so this backdrop is the sole source of colour", and `ThemeSurface.tsx`
  opens with "Applied to the About section." §H removed the override and set About's fill to
  `null` instead. **The single-source-of-colour rule they describe is still correct and still
  load-bearing — only the mechanism changed.** Left unfixed deliberately: `components/` is a
  *mirror*, Framer is the source of truth (`CLAUDE.md` §6), so editing the local file would put the
  mirror out of step with what is actually deployed. Fix it in Framer via `setFileContent`, then
  re-mirror.
- **The Node verification suites do not travel with this repo.** All five live in the office
  machine's session scratchpad, not in `components/` or any tracked folder, so they will not
  appear after a pull. Their results are recorded in Part 3; if they are wanted permanently they
  have to be copied into the repo before that scratchpad is cleaned. They were all re-run at the
  end of the session and all pass.

---

## Part 3 — Final state (transcribe from here)

Everything below is **end of day 2026-07-30**, after all six passes. Where Parts 1–2 disagree with
this section, this section wins.

Values marked ✔ were read straight out of the files in `components/` and are exact. Everything
else is as recorded during the session against the live Framer project and was **not** re-read at
close — treat those as reliable but re-checkable.

### Page structure

Seven sections, identical order on all three breakpoints:

`Nav h2ZGLURYO → Hero ljjW8gm6A → Selected Works JO07rhu9f → About M0WIbY7BI →
Made Alive with L4AbTkvyx → What Sets Me Apart UUizeXhkt → Lets Talk k4gvd4jy7`

Experience `qNFDIHUkJ` is **deleted**. Pet Project `zZDNrIk2Z` and Hero Content `PUZdcW13_`
(the four hero tag pills) are **parked off-page** as ground nodes — intentional holding pens, not
debris. None of the three should be restored. See Part 1.

The page now reads **light → dark from About onward**: About is where the switch fires, and
everything after it was already dark or was made dark today, so the back half is one continuous
dark run into the indigo finale.

### Code files

| File | Framer id | Status |
|---|---|---|
| `MorphField.tsx` | `codeFile/JHj6xm3` | unchanged today |
| `LightBurst.tsx` | `codeFile/xwyZo9J` | unchanged today |
| `MagneticPill.tsx` | `codeFile/Zbj0zEu` | unchanged today; on the live page only Lets Talk uses it |
| `DotField.tsx` | `codeFile/L8MT2SC` | unchanged today |
| `OrbitAlive.tsx` | `codeFile/W8Cervt` | unchanged today |
| `WordReveal.tsx` | `codeFile/kwd9p1G` | **rewritten** — line breaks, sizing controls, theme-aware pairs, sequential reveal |
| `ThemeFade.tsx` | `codeFile/l7lW6mV:default` | **new** — the light/dark switch |
| `withHorizontalRail` | `codeFile/zDL7imp:withHorizontalRail` | unchanged today |
| `withThemeNav` | `codeFile/HezgMXn:withThemeNav` | **new** |
| `withThemeText` | `codeFile/b08KSVB:withThemeText` | **new** |
| `withThemeSurface` | `codeFile/GzFW1cR:withThemeSurface` | **new, deployed, and no longer applied to anything** |

Seven components + four overrides, one of which is unused. `CLAUDE.md` §6 currently says "six
components and one code override".

**Nodes carrying a code override** — `h2ZGLURYO` (nav → `withThemeNav`), `qjTshNU_k` (Works Inner
→ `withThemeText`), `OOfgK5w5q` (rail track → `withHorizontalRail`). A node holds **one** override
only. About's slot is free.

`ThemeFade` instances are **independent nodes, not replicas** — `A7NIJE2k8` (Desktop),
`Vf9p1B2zFAYOidbNzH` (Tablet), `JbirBYGhOmyb_7iWr3` (Phone). A control change has to be applied to
all three.

### Shipped control values

`ThemeFade` ✔ (code defaults and canvas values now agree):

| Control | Canvas key | Value |
|---|---|---|
| Anchor | `$control__anchorId` | `about` |
| Light | `$control__lightColor` | `#FFFFFF` |
| Dark | `$control__darkColor` | `#08080C` |
| Fire At | `$control__fireAt` | `0.55` (share of viewport height) |
| Band | `$control__band` | `0.02` (share of viewport height) |
| Duration | `$control__duration` | `700` ms |

`WordReveal` defaults ✔ — Size `28`, Leading `1.45`, Line Gap `0`, Reading Line `0.75`,
Dim `rgba(14,14,18,0.16)`, Ink `#0E0E12`, Dim Dark `rgba(255,255,255,0.16)`, Ink Dark `#FFFFFF`,
Font control `basic`. Twelve instances (4 About paragraphs × 3 breakpoints); the fourth paragraph
is `mzUxlI7j_`. Per-breakpoint size is free, since each breakpoint holds its own instance.

> Control keys derive from the control's **title**, not the prop name — `$control__fireAt` for
> `enterAt`, `$control__dim`/`$control__ink` for `dimColor`/`inkColor`. An unknown key is silently
> ignored by `applyChanges`.

### Canvas colour end state

- About `M0WIbY7BI` — fill **null**, **no override**. It is transparent so the fixed backdrop is
  the only element carrying the page colour, which is what makes a seam impossible at any scroll
  speed. (§B set it to Surface Dark and §F gave it `withThemeSurface`; §H replaced both with the
  null fill. Do not re-add either.)
- What Sets Me Apart `UUizeXhkt` — fill **Surface Dark**, heading `CW7ZOrOZD` Ink Inverse.
- Rail tiles `z2yfdDlxM`/`NvVNr4GPL`/`tvgBrtnfV`/`r9J7EvTVh` — Surface Raised; titles Ink Inverse;
  labels Indigo Light (plain Indigo fails contrast on near-black).
- DotFields `KBlwkWGas`/`pt_hjj3R8`/`wgULGefZ0`/`fANVNmdWQ` — dots `rgba(255,255,255,0.35)`,
  accent Indigo Light.
- Selected Works keeps its light fills; only its **text** is carried across, by `withThemeText`.
  Panels and imagery are untouched by design.
- Selected Works bottom padding — **150 / 150 / 90** (Desktop / Tablet / Phone). It went
  150 → 250 → 320 → 150 during the day; the switch is time-driven and needs no runway.

New colour tokens: Surface Dark `6c0993a0-5b71-4156-9deb-78b4ea968aa8` `#08080C` · Surface Raised
`ac55e4ac-5a2e-4862-bee6-1253098c34d6` `rgba(255,255,255,0.05)` · Ink Inverse
`8e2f8ce8-1d22-4b4f-b96b-e7ee1a75278c` `#FFFFFF` · Ink Inverse Muted
`9934d542-eb52-4ea4-9376-2c37c2688e5a` `rgba(255,255,255,0.6)` · Indigo Light
`0322fa91-929d-49f3-84a2-bc0d50b96d0d` `#8B93F8`.

### The one hard dependency

**About must keep `elementId="about"`.** `ThemeFade` finds its anchor with `[id="about"]` and picks
whichever match is actually laid out (all three breakpoints emit the same id). Rename or clear it
and the page silently stays light, with no error anywhere.

Secondary: `--page-dark` on `document.documentElement` is a **public contract**. `withThemeNav`,
`withThemeText` and `WordReveal` all read it and none of them measure anything themselves. Changing
how `ThemeFade` publishes it changes all three at once.

### Verification status

| Verified by | What |
|---|---|
| Node simulation, all passing ✔ | `WordReveal` line splitting (15 assertions) · `withThemeText` colour maths (26) · `ThemeFade` state machine (24) · `WordReveal` theme-swap separation (16) · `WordReveal` reveal sequencing (18) |
| Vimal, in Framer Preview | the fade itself, the nav cross-fade, the injected stylesheet, the work-card text cross-fade |
| Nothing | anything driven in a browser by Claude — `publish --preview` is now permission-blocked on this account, and the ESM harness of `CLAUDE.md` §6 was set aside once Vimal began checking Preview directly |

The five suites were re-run at end of session and all still pass. **They are not in the repo** —
they live in the office machine's session scratchpad only.

Worth doing on the personal laptop, cheaply: `getCodeFile(...).content` for the five changed files
and diff against `components/` to confirm the mirrors match what is actually deployed. Nothing this
session read the deployed source back out to check.

---

## Part 4 — Folding this into `CLAUDE.md`

Section by section, what needs to change:

| `CLAUDE.md` section | Change | Source |
|---|---|---|
| §1 Project at a glance | Path table: add the Windows office machine. Status: still **not published**, and note `publish --preview` is now permission-blocked | Part 1, §D |
| §2 How to reconnect | Add the trap: the agent CLI **auto-upgrading mid-session invalidates the session** and loses `state` | §D |
| §4 What's on the page | Rewrite the section table — **7 sections, not 9**; drop Experience; mark Pet Project and Hero Content as parked ground nodes; swap the order of Made Alive with / What Sets Me Apart; add the theme switch | Part 3 |
| §5 Colour tokens | Add the five new tokens. Flag `Black` `c968141f…` as possibly unused now | Part 3 |
| §5 Type | Correct "Archivo 400/500 — all body" — `WordReveal` is deliberately Inter | §K |
| §6 Code components | "Six components and one code override" → **seven and four** (one unused). Add `ThemeFade`, `withThemeNav`, `withThemeText`, `withThemeSurface` | Part 3 |
| §6 Verifying motion | Rewrite: the `publish --preview` compile check is gone. The remaining signals are export presence after `setFileContent`, Node simulation of the maths, and Vimal's Preview passes | §D |
| §8 Bugs and fixes | Add today's traps as new rows — the `var()` normalisation in `textColor`, `$control__` keying off the title, silently-ignored unknown control keys, `serialize`'s single-object signature, `component` being a top-level key on a serialized node | §D, §I |
| §9 Known follow-ups | Replace wholesale with §K. Note that §9's "darken Pet Project to fix page rhythm" is void — there is no Pet Project section on the page | §K, Part 1 |

**New section worth adding to `CLAUDE.md`:** the theme switch has no home in the current structure.
It spans one component, three overrides, a CSS custom property and a canvas colour convention, and
the rule that every colour below Selected Works needs a light *and* a dark value is the kind of
thing a future session will break without being told. Part 3's "Canvas colour end state" and "The
one hard dependency" are the two blocks that matter.

Then delete this file.
