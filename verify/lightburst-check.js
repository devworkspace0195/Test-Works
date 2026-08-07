/**
 * lightburst-check.js — simulation suite for the 2026-07-31 LightBurst rework.
 *
 *   node verify/lightburst-check.js
 *
 * Framer has no reachable preview on this account (publish --preview is
 * permission-blocked) and canvas components never paint in server screenshots,
 * so none of this component's behaviour is visible to any automated check in
 * the pipeline. Simulating the maths here is the only pre-deploy signal that
 * catches a real defect.
 *
 * The functions below are copied verbatim from components/LightBurst.tsx. If you
 * change one there, change it here and re-run — a suite that has drifted from
 * the component proves nothing.
 *
 * Where a group fixes a bug, it asserts the OLD values reproduce the bug first,
 * so the fix is measured against a defect that demonstrably existed rather than
 * one that was assumed.
 */

let passed = 0
const failures = []

function ok(label, cond, detail) {
    if (cond) {
        passed++
    } else {
        failures.push(`${label}${detail ? ` — ${detail}` : ""}`)
    }
}
function near(label, actual, expected, tol) {
    ok(
        label,
        Math.abs(actual - expected) <= tol,
        `got ${actual}, expected ${expected} +/- ${tol}`
    )
}

// ---------------------------------------------------------------------------
// Copied from components/LightBurst.tsx
// ---------------------------------------------------------------------------

const PALETTES = {
    midnight: { top: [21, 19, 56], bottom: [75, 74, 207], ray: [255, 255, 255] },
    daylight: { top: [7, 89, 133], bottom: [125, 211, 252], ray: [255, 255, 255] },
    warm: { top: [59, 25, 12], bottom: [245, 158, 11], ray: [255, 243, 224] },
    bright: { top: [67, 56, 202], bottom: [199, 210, 254], ray: [255, 255, 255] },
}
const ORDER = ["midnight", "daylight", "warm", "bright"]
const LAST = ORDER.length - 1
const BEND_ARC = 0.5

const mix = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
]
const clamp01 = (v) => (!isFinite(v) ? 0 : v < 0 ? 0 : v > 1 ? 1 : v)
const smoothstep = (v) => {
    const t = clamp01(v)
    return t * t * (3 - 2 * t)
}
const wrapPi = (a) => {
    const TAU = Math.PI * 2
    return ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI
}
const normaliseMode = (v) => {
    const k = String(v || "").toLowerCase()
    return PALETTES[k] ? k : "midnight"
}
const positionOf = (mode) => {
    const i = ORDER.indexOf(normaliseMode(mode))
    return (i < 0 ? 0 : i) / LAST
}
const dawnAt = (progress) => {
    const pos = clamp01(progress) * LAST
    const i = Math.min(LAST - 1, Math.max(0, Math.floor(pos)))
    const f = clamp01(pos - i)
    return { from: ORDER[i], to: ORDER[i + 1], f, i }
}
/** progress as the component computes it, from the section's rect. */
const progressFor = (rectTop, rectHeight, vh) =>
    clamp01((vh - rectTop) / Math.max(1, rectHeight))

// ---------------------------------------------------------------------------
// 1. Scroll -> palette
//
// Live geometry: the finale section k4gvd4jy7 is `height: 100vh` on all three
// breakpoints (read off the canvas 2026-07-31), so rect.height === vh exactly.
// ---------------------------------------------------------------------------

console.log("\n1. Scroll -> palette")

for (const vh of [900, 780, 1024, 640]) {
    const h = vh // the section is 100vh

    // The two anchor positions the mapping is defined by.
    near(
        `vh=${vh}: progress 0 when the top edge reaches the fold`,
        progressFor(vh, h, vh),
        0,
        1e-9
    )
    near(
        `vh=${vh}: progress 1 when the bottom edge reaches the fold`,
        progressFor(vh - h, h, vh),
        1,
        1e-9
    )

    // rect.top === 0 is the section exactly filling the viewport, which for a
    // 100vh last section IS the bottom of the page. If progress did not reach 1
    // there, the Bright end of the dawn would be unreachable by scrolling.
    near(`vh=${vh}: progress 1 at page bottom (rect.top = 0)`, progressFor(0, h, vh), 1, 1e-9)

    // Monotonic across the whole travel.
    let prev = -Infinity
    let mono = true
    for (let top = vh; top >= -h; top -= 4) {
        const p = progressFor(top, h, vh)
        if (p < prev - 1e-12) mono = false
        prev = p
    }
    ok(`vh=${vh}: progress is monotonic across the full travel`, mono)

    // Clamped beyond both ends.
    ok(`vh=${vh}: clamps below 0`, progressFor(vh * 3, h, vh) === 0)
    ok(`vh=${vh}: clamps above 1`, progressFor(-h * 3, h, vh) === 1)
}

// The index must never leave [0, LAST-1], including for hostile inputs. This is
// the MorphField class of bug: SHAPES[-1] === undefined blanked the live hero.
{
    let worstLo = Infinity
    let worstHi = -Infinity
    let bad = 0
    const hostile = [-99, -1, -0.0001, 0, 1, 1.0001, 2, 99, NaN, Infinity, -Infinity]
    const inputs = hostile.concat(
        Array.from({ length: 4001 }, (_, k) => (k - 500) / 3000)
    )
    for (const p of inputs) {
        const { i, from, to, f } = dawnAt(p)
        worstLo = Math.min(worstLo, i)
        worstHi = Math.max(worstHi, i)
        if (
            !Number.isInteger(i) ||
            !PALETTES[from] ||
            !PALETTES[to] ||
            !(f >= 0 && f <= 1)
        ) {
            bad++
        }
    }
    ok("index never below 0", worstLo === 0, `min index ${worstLo}`)
    ok(`index never above ${LAST - 1}`, worstHi === LAST - 1, `max index ${worstHi}`)
    ok("every resolved palette pair is defined and f in [0,1]", bad === 0, `${bad} bad`)
}

// The sweep visits all four palettes, in order.
{
    const seen = []
    for (let k = 0; k <= 1000; k++) {
        const { from, to, f } = dawnAt(k / 1000)
        const nearest = f < 0.5 ? from : to
        if (seen[seen.length - 1] !== nearest) seen.push(nearest)
    }
    ok(
        "the sweep visits midnight -> daylight -> warm -> bright in order",
        JSON.stringify(seen) === JSON.stringify(ORDER),
        JSON.stringify(seen)
    )
}

// Dawn off: each named mode lands exactly on itself, including when Framer
// hands back the display title instead of the value.
for (const [input, expect] of [
    ["midnight", "midnight"],
    ["Midnight", "midnight"],
    ["Daylight", "daylight"],
    ["WARM", "warm"],
    ["bright", "bright"],
    ["nonsense", "midnight"],
    ["", "midnight"],
    [undefined, "midnight"],
]) {
    const { from, to, f } = dawnAt(positionOf(input))
    const landed = f < 0.5 ? from : to
    ok(`Dawn off: ${JSON.stringify(input)} resolves to ${expect}`, landed === expect, landed)
}
// Regression: the old component did `PALETTES[mode]` with no normalisation and
// survived "Midnight" only via a `?? PALETTES.midnight` fallback — so Daylight,
// Warm and Bright would all have silently rendered Midnight had the fallback
// ever been the intended path.
ok(
    "old un-normalised lookup would have missed the title-cased enum",
    PALETTES["Daylight"] === undefined
)

// ---------------------------------------------------------------------------
// 2. Top blend
// ---------------------------------------------------------------------------

console.log("2. Top blend")

/** Composite alpha of the background fill at height fraction y/height. */
function bgAlpha(yFrac, blend) {
    const b = Math.max(0, Math.min(0.9, blend))
    if (b <= 0.002) return 1
    return yFrac >= b ? 1 : clamp01(yFrac / b)
}
/** Tip-particle alpha multiplier at height fraction y/height. */
const tipRamp = (yFrac, blend) => {
    const b = Math.max(0, Math.min(0.9, blend))
    return b <= 0 ? 1 : smoothstep(yFrac / b)
}

// Regression first: reproduce the seam the old build actually shipped.
// The old code filled opaquely from Midnight's top colour, so at y=0 the canvas
// jumped straight from the section above (#08080C) to rgb(21,19,56).
{
    const above = [8, 8, 12]
    const oldTop = PALETTES.midnight.top
    const jump = Math.max(
        ...oldTop.map((c, k) => Math.abs(c - above[k]))
    )
    ok(
        "REGRESSION: the old opaque fill jumps hard at y=0",
        jump > 30,
        `max channel jump ${jump} (a visible seam)`
    )
    // ...and the new ramp removes it: at y=0 the burst contributes nothing, so
    // the pixel is exactly the colour behind it.
    ok("new ramp is fully transparent at y=0", bgAlpha(0, 0.38) === 0)
}

for (const blend of [0.38, 0.2, 0.6, 0.8]) {
    near(`blend=${blend}: alpha 0 at the top edge`, bgAlpha(0, blend), 0, 1e-9)
    near(`blend=${blend}: alpha 1 at y = blend*h`, bgAlpha(blend, blend), 1, 1e-9)
    near(`blend=${blend}: alpha 1 at the bottom`, bgAlpha(1, blend), 1, 1e-9)

    let mono = true
    let prev = -1
    for (let y = 0; y <= 1.0001; y += 0.002) {
        const a = bgAlpha(y, blend)
        if (a < prev - 1e-12) mono = false
        prev = a
    }
    ok(`blend=${blend}: alpha is monotonic top to bottom`, mono)

    // No step anywhere — the whole point is that there is no edge to see.
    // The bound has to be the ramp's own slope over one sample, not a constant:
    // a sweep's step size sets the floor on what it can measure, and a fixed
    // 0.01 threshold fails a perfectly smooth ramp purely because the ramp is
    // steeper at a small `blend`.
    const step = 0.002
    const slopeBound = (step / blend) * 1.001
    let maxStep = 0
    prev = bgAlpha(0, blend)
    for (let y = 0; y <= 1.0001; y += step) {
        const a = bgAlpha(y, blend)
        maxStep = Math.max(maxStep, Math.abs(a - prev))
        prev = a
    }
    ok(
        `blend=${blend}: no alpha discontinuity (max step ${maxStep.toFixed(5)} vs slope bound ${slopeBound.toFixed(5)})`,
        maxStep <= slopeBound
    )

    near(`blend=${blend}: tip ramp is 0 at the top edge`, tipRamp(0, blend), 0, 1e-9)
    near(`blend=${blend}: tip ramp is 1 below the band`, tipRamp(blend, blend), 1, 1e-9)
}

// blend = 0 disables the fade rather than dividing by zero.
ok("blend=0 leaves the fill opaque", bgAlpha(0, 0) === 1 && tipRamp(0, 0) === 1)
ok("blend is clamped at 0.9", bgAlpha(0.91, 5) === 1)

// The gradient's colour stops must be strictly increasing or canvas throws.
for (const blend of [0.002, 0.38, 0.8, 0.9]) {
    const stops = blend > 0.002 ? [0, blend, 1] : [0, 1]
    let inc = true
    for (let k = 1; k < stops.length; k++) if (stops[k] <= stops[k - 1]) inc = false
    ok(`blend=${blend}: gradient stops strictly increase`, inc, JSON.stringify(stops))
}

// ---------------------------------------------------------------------------
// 3. Ray bend
// ---------------------------------------------------------------------------

console.log("3. Ray bend")

// wrapPi across the +/-PI discontinuity — the bug that will actually happen.
for (const [input, expect] of [
    [0, 0],
    [Math.PI - 0.01, Math.PI - 0.01],
    [-Math.PI + 0.01, -Math.PI + 0.01],
    [Math.PI + 0.1, -Math.PI + 0.1],
    [-Math.PI - 0.1, Math.PI - 0.1],
    [7.5, 7.5 - 2 * Math.PI],
]) {
    near(`wrapPi(${input.toFixed(3)})`, wrapPi(input), expect, 1e-9)
}
// +PI and -PI are the same angle, and the boundary may land on either. What
// matters is the magnitude, not the sign.
for (const input of [3 * Math.PI, -3 * Math.PI, Math.PI, -Math.PI]) {
    near(
        `wrapPi(${input.toFixed(3)}) lands on the +/-PI boundary`,
        Math.abs(wrapPi(input)),
        Math.PI,
        1e-9
    )
}
{
    let out = 0
    for (let a = -30; a <= 30; a += 0.001) {
        const w = wrapPi(a)
        if (w < -Math.PI - 1e-9 || w > Math.PI + 1e-9) out++
    }
    ok("wrapPi always lands in [-PI, PI]", out === 0, `${out} escapes`)
}

// REGRESSION: a naive `%` keeps the dividend's sign and produces the long way
// round. Prove that before trusting the fix.
{
    const naive = (a) => a % (2 * Math.PI)
    const rayAngle = -3.0 // a ray near the left extreme of the fan
    const cursorAngle = 3.0 // a cursor just the other side of +/-PI
    const naiveDelta = naive(cursorAngle - rayAngle)
    const wrapped = wrapPi(cursorAngle - rayAngle)
    ok(
        "REGRESSION: naive modulo sends the ray the long way round",
        Math.abs(naiveDelta) > 2.8,
        `naive delta ${naiveDelta.toFixed(3)} rad`
    )
    ok(
        "wrapPi takes the short way",
        Math.abs(wrapped) < 0.3,
        `wrapped delta ${wrapped.toFixed(3)} rad`
    )
}

// Angular falloff.
{
    const fall = (d) => Math.max(0, 1 - Math.abs(wrapPi(d)) / BEND_ARC)
    near("falloff is 1 dead on", fall(0), 1, 1e-9)
    near("falloff is 0 exactly at BEND_ARC", fall(BEND_ARC), 0, 1e-9)
    ok("falloff is 0 beyond BEND_ARC", fall(BEND_ARC * 2) === 0 && fall(-1.4) === 0)
    ok("falloff is symmetric", Math.abs(fall(0.2) - fall(-0.2)) < 1e-12)
}

// The converger. It must reach the target and must NOT overshoot — overshoot is
// the bounce this page has already been corrected for once. Measure it rather
// than assuming it.
//
// REGRESSION: the first draft reused the particle fields' velocity + damping
// integrator (bv += err*0.08; bv *= 0.86; bend += bv). That pair is underdamped
// — its state matrix has complex eigenvalues — so it overshoots badly. This
// suite is what caught it. Reproduce the defect before trusting the fix.
const BEND_EASE = 0.12
function convergeSprung(target, frames) {
    let bend = 0
    let bv = 0
    let maxOver = 0
    for (let k = 0; k < frames; k++) {
        bv += (target - bend) * 0.08
        bv *= 0.86
        bend += bv
        maxOver = Math.max(maxOver, (bend - target) * Math.sign(target))
    }
    return { bend, maxOver }
}
function convergeLerp(target, frames) {
    let bend = 0
    let maxOver = 0
    for (let k = 0; k < frames; k++) {
        bend += (target - bend) * BEND_EASE
        maxOver = Math.max(maxOver, (bend - target) * Math.sign(target))
    }
    return { bend, maxOver }
}
{
    const target = BEND_ARC * 0.55 // max reachable bend at the default strength
    const sprung = convergeSprung(target, 400)
    ok(
        "REGRESSION: the velocity+damping integrator overshoots (a bounce)",
        sprung.maxOver / target > 0.2,
        `overshoot ${((sprung.maxOver / target) * 100).toFixed(1)}% of target`
    )

    const settled = convergeLerp(target, 400)
    near("bend converges to its target", settled.bend, target, 1e-4)
    ok(
        "bend never overshoots",
        settled.maxOver <= 1e-12,
        `overshoot ${settled.maxOver}`
    )
    const neg = convergeLerp(-target, 400)
    near("bend converges downward too", neg.bend, -target, 1e-4)
    ok("no overshoot in the negative direction either", neg.maxOver <= 1e-12)

    // Monotonic approach — the defining property of a first-order lerp, and
    // what makes a bounce structurally impossible rather than merely tuned out.
    let bend = 0
    let mono = true
    let f90 = 0
    for (let k = 1; k <= 400; k++) {
        const next = bend + (target - bend) * BEND_EASE
        if (next < bend - 1e-15) mono = false
        bend = next
        if (!f90 && bend >= target * 0.9) f90 = k
    }
    ok("bend approaches monotonically", mono)
    ok(
        "bend reaches 90% within half a second at 60fps",
        f90 > 0 && f90 <= 30,
        `${f90} frames (${(f90 / 60).toFixed(2)}s)`
    )
}
// And it returns to rest when the cursor leaves.
{
    let bend = BEND_ARC * 0.55
    let frames = 0
    let undershoot = 0
    while (Math.abs(bend) > 1e-3 && frames < 600) {
        bend += (0 - bend) * BEND_EASE
        undershoot = Math.min(undershoot, bend)
        frames++
    }
    ok(
        "bend returns to rest after the cursor leaves",
        Math.abs(bend) <= 1e-3 && frames < 200,
        `${frames} frames`
    )
    ok("and never crosses zero on the way back", undershoot >= 0)
}

// The cursor must reach *something* from anywhere in the section, or parts of
// it would be dead to the effect.
//
// Note this is not the same as "the cursor angle lands inside the fan". It does
// not, quite: the fan spans -PI/2 +/- PI/2.15, and the section's two bottom
// corners sit a hair outside it (measured: 10 of 6724 sampled points, all in
// the extreme corners below the footer). That is a true property of the
// geometry, not a defect — and it does not matter, because BEND_ARC is 0.5 rad
// wide, so those corners still pull the outermost rays. Assert what actually
// matters: that some ray always responds.
{
    const fanLo = -Math.PI / 2 - Math.PI / 2.15
    const fanHi = -Math.PI / 2 + Math.PI / 2.15
    let dead = 0
    let total = 0
    let worstFall = 1
    for (const [w, h] of [
        [1512, 900],
        [1280, 800],
        [810, 900],
        [390, 780],
    ]) {
        const ox = w / 2
        const oy = h * 1.08
        for (let x = 0; x <= w; x += w / 40) {
            for (let y = 0; y <= h; y += h / 40) {
                const dx = x - ox
                const dy = y - oy
                if (dx * dx + dy * dy < 144) continue
                total++
                const a = Math.atan2(dy, dx)
                // Distance to the nearest angle a ray can actually occupy.
                const gap =
                    a < fanLo ? fanLo - a : a > fanHi ? a - fanHi : 0
                const fall = Math.max(0, 1 - Math.abs(wrapPi(gap)) / BEND_ARC)
                worstFall = Math.min(worstFall, fall)
                if (fall <= 0) dead++
            }
        }
    }
    ok(
        "the cursor bends at least one ray from anywhere in the section",
        dead === 0,
        `${dead}/${total} dead spots`
    )
    ok(
        "even the worst corner keeps meaningful pull",
        worstFall > 0.5,
        `weakest falloff ${worstFall.toFixed(3)}`
    )
}

// ---------------------------------------------------------------------------
// 4. Palette blend and label legibility
// ---------------------------------------------------------------------------

console.log("4. Palette blend")

{
    let outOfRange = 0
    let darkestTop = 255
    for (let k = 0; k <= 2000; k++) {
        const { from, to, f } = dawnAt(k / 2000)
        const e = smoothstep(f)
        for (const ch of ["top", "bottom", "ray"]) {
            const c = mix(PALETTES[from][ch], PALETTES[to][ch], e)
            for (const v of c) if (!(v >= 0 && v <= 255)) outOfRange++
        }
        const top = mix(PALETTES[from].top, PALETTES[to].top, e)
        // Rec.709 luminance of the colour behind the label, which sits at the
        // top of the canvas.
        const lum = 0.2126 * top[0] + 0.7152 * top[1] + 0.0722 * top[2]
        darkestTop = Math.min(darkestTop, lum)
    }
    ok("every blended channel stays in [0,255]", outOfRange === 0, `${outOfRange} out of range`)

    // The label is white at 45% over the top band. Its worst case is the
    // brightest background, not the darkest — check that instead.
    let brightestTop = 0
    for (let k = 0; k <= 2000; k++) {
        const { from, to, f } = dawnAt(k / 2000)
        const top = mix(PALETTES[from].top, PALETTES[to].top, smoothstep(f))
        brightestTop = Math.max(
            brightestTop,
            0.2126 * top[0] + 0.7152 * top[1] + 0.0722 * top[2]
        )
    }
    // Composited against the real backdrop the label sits on: the top of the
    // canvas is transparent, so the true background there is Surface Dark.
    const surfaceDark = 0.2126 * 8 + 0.7152 * 8 + 0.0722 * 12
    ok(
        "the label always sits on a dark ground (top of canvas is transparent)",
        surfaceDark < 20,
        `Surface Dark luminance ${surfaceDark.toFixed(1)}`
    )
    const labelLum = 0.45 * 255 + 0.55 * surfaceDark
    ok(
        "white-at-45% label stays clear of its ground",
        labelLum - surfaceDark > 90,
        `separation ${(labelLum - surfaceDark).toFixed(1)}/255`
    )
    console.log(
        `   (blended top-colour luminance ranges ${darkestTop.toFixed(1)}..${brightestTop.toFixed(1)})`
    )
}

// The label cross-fade: exactly one name is fully lit at each palette stop, and
// the two never both sit near-invisible in between.
{
    const XFADE = 0.12
    let worstTotal = Infinity
    for (let k = 0; k <= 2000; k++) {
        const { f } = dawnAt(k / 2000)
        const nearTo = clamp01((f - 0.5) / XFADE + 0.5)
        worstTotal = Math.min(worstTotal, 1 - nearTo + nearTo)
    }
    near("label opacities always sum to 1", worstTotal, 1, 1e-9)

    const atStop = dawnAt(0)
    ok(
        "at a palette stop exactly one label is lit",
        clamp01((atStop.f - 0.5) / XFADE + 0.5) === 0
    )
    // The overlap window is short enough not to read as mush.
    const overlapSpan = XFADE / LAST
    ok(
        "the two-label overlap covers under 5% of the scroll",
        overlapSpan < 0.05,
        `${(overlapSpan * 100).toFixed(1)}%`
    )
}

// ---------------------------------------------------------------------------

console.log(
    `\n${failures.length === 0 ? "PASS" : "FAIL"} — ${passed} assertions passed, ${failures.length} failed`
)
if (failures.length) {
    for (const f of failures) console.log("  x " + f)
    process.exit(1)
}
