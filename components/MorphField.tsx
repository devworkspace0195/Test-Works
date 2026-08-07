import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface MorphFieldProps {
    dotColor: string
    iconColor: string
    density: number
    dotSize: number
    ambient: number
    scale: number
    spread: number
    offsetY: number
    form: number
    hold: number
    disperse: number
    drift: number
    crisp: boolean
    band: number
    fade: number
    burst: number
    interactive: boolean
    style?: React.CSSProperties
}

interface Particle {
    /** base position in CSS px, before the cursor offset */
    x: number
    y: number
    /** eased cursor displacement, never a velocity — see note on bounce below */
    ox: number
    oy: number
    /** entrance stagger, 0..~0.4 of the phase */
    delay: number
    /** idle float */
    phase: number
    freq: number
    amp: number
    alpha: number
    /** band depth this dot falls back to whenever it is not forming an icon */
    bg: number
    shape: boolean
}

interface Icon {
    paths: string[]
    /** full band width in 24-box units; overrides BAND_UNITS for this icon */
    band?: number
}

/**
 * Full band width, in 24-box units, that icon dots scatter across. At the
 * shipped scale this lands ~31px wide on a desktop hero, matching the
 * reference. The `spread` control multiplies it.
 */
const BAND_UNITS = 1.3

/**
 * The seven icons the field cycles through, as SVG subpaths in a 24×24 box.
 * Dots do not sit *on* these paths — they scatter in a gaussian band either
 * side of them (see sampleIcon), which is what gives each glyph width and a
 * dense core rather than reading as a drawn hairline.
 */
const ICONS: Icon[] = [
    // four-point sparkle
    {
        paths: [
            "M 12 1.2 Q 13.15 9.05 21.6 12 Q 13.15 14.95 12 22.8 Q 10.85 14.95 2.4 12 Q 10.85 9.05 12 1.2 Z",
        ],
    },
    // cursor / pointer arrow
    { paths: ["M 21.2 3.0 L 2.2 9.6 L 9.9 13.3 L 13.7 21.6 Z"] },
    // </>
    {
        paths: [
            "M 9.4 5.0 L 2.0 12 L 9.4 19.0",
            "M 14.6 4.2 L 10.2 19.8",
            "M 15.4 5.0 L 22.8 12 L 15.4 19.0",
        ],
    },
    // heart
    {
        paths: [
            "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
        ],
    },
    // curly braces
    {
        paths: [
            "M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1",
            "M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1",
        ],
    },
    // cloud
    { paths: ["M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"] },
    // layers — diamond plate over a chevron
    {
        paths: [
            "M12.41 2.13a2 2 0 0 0-.82 0L3.09 7a1 1 0 0 0 0 1.74l8.5 4.87a2 2 0 0 0 .82 0l8.5-4.87a1 1 0 0 0 0-1.74z",
            "m16.02 12 5.48 3.13a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74L7.98 12",
        ],
    },
]

function parseColor(color: string): [number, number, number] {
    if (color.startsWith("#")) {
        const hex = color.slice(1)
        const full =
            hex.length === 3
                ? hex
                      .split("")
                      .map((c) => c + c)
                      .join("")
                : hex
        return [
            parseInt(full.slice(0, 2), 16),
            parseInt(full.slice(2, 4), 16),
            parseInt(full.slice(4, 6), 16),
        ]
    }
    const m = color.match(/(\d+(?:\.\d+)?)/g)
    if (m && m.length >= 3)
        return [parseFloat(m[0]), parseFloat(m[1]), parseFloat(m[2])]
    return [0, 0, 0]
}

/** Deterministic PRNG so the scatter clouds are stable across rebuilds. */
function makeRandom(seed: number) {
    let s = seed
    return () => {
        s |= 0
        s = (s + 0x6d2b79f5) | 0
        let t = Math.imul(s ^ (s >>> 15), 1 | s)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/**
 * Spread `count` dots through a soft band around an icon's subpaths.
 *
 * Points are walked by arc length (allocated to each subpath in proportion to
 * its length so density stays even across a multi-stroke glyph like `</>`),
 * jittered along the path so they never land on a lattice, then pushed off the
 * path along its normal by a roughly-gaussian amount. Returns normalised
 * 0..1 coordinates plus a 0..1 band depth: 1 on the outline, 0 at the band's
 * edge. Depth drives dot size and alpha, which is what gives the glyph volume.
 *
 * Measuring with a real SVGPathElement means no hand-rolled point maths — the
 * failure mode that put two thirds of the old ribbon's particles off-canvas.
 */
function sampleIcon(
    paths: string[],
    count: number,
    band: number,
    seed: number
): [number, number, number][] {
    if (typeof document === "undefined" || count <= 0) return []
    const NS = "http://www.w3.org/2000/svg"
    const svg = document.createElementNS(NS, "svg")
    svg.setAttribute(
        "style",
        "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none"
    )
    const els: SVGPathElement[] = paths.map((d) => {
        const p = document.createElementNS(NS, "path") as SVGPathElement
        p.setAttribute("d", d)
        svg.appendChild(p)
        return p
    })
    document.body.appendChild(svg)

    const rnd = makeRandom(seed)
    /**
     * Signed offset across the band, in [-1, 1]. A gaussian (the trick the
     * scatter clouds use) leaves the outer band almost empty — measured, only
     * ~4% of dots got past 0.65 — so the added width never reads. Raising a
     * uniform to a power keeps a bias toward the outline while still giving
     * the band edge real population: ~42% core, ~26% edge.
     */
    const offset = () => (rnd() < 0.5 ? -1 : 1) * Math.pow(rnd(), 1.4)
    let pts: [number, number, number][] = []
    try {
        const lens = els.map((p) => p.getTotalLength())
        const total = lens.reduce((a, b) => a + b, 0)
        // a malformed `d` parses to a near-zero-length path; fall through to
        // the scatter fallback rather than emitting a pile of dots at 0,0
        if (total > 20) {
            const sigma = band / 2
            for (let s = 0; s < els.length; s++) {
                const len = lens[s]
                if (len <= 0) continue
                const share = Math.max(1, Math.round((len / total) * count))
                for (let i = 0; i < share; i++) {
                    const l = ((i + rnd()) / share) * len
                    const pt = els[s].getPointAtLength(l)
                    const a = els[s].getPointAtLength(Math.max(0, l - 0.35))
                    const b = els[s].getPointAtLength(Math.min(len, l + 0.35))
                    let tx = b.x - a.x
                    let ty = b.y - a.y
                    const tl = Math.sqrt(tx * tx + ty * ty) || 1
                    tx /= tl
                    ty /= tl
                    const o = offset()
                    pts.push([
                        clamp01((pt.x - ty * o * sigma) / 24),
                        clamp01((pt.y + tx * o * sigma) / 24),
                        clamp01(1 - Math.abs(o)),
                    ])
                }
            }
        }
    } catch {
        pts = []
    } finally {
        svg.remove()
    }

    if (!pts.length) return []
    // even out to exactly `count`
    while (pts.length > count) pts.splice(pts.length >> 1, 1)
    for (let i = 0; pts.length < count; i++) pts.push(pts[i % pts.length])
    return pts
}

/**
 * MorphField — the hero signature. A field of small, sharp dots that gathers
 * into one of seven icons, disperses into a drifting cloud, then forms the
 * next, looping through all seven.
 *
 * Icon dots scatter through a band either side of the glyph's outline rather
 * than sitting on it, and each dot's size and alpha track how deep in that
 * band it fell — that is where the sense of width and volume comes from. A
 * hairline version of this shipped once and read as a solid drawn line.
 *
 * Motion is a direct eased lerp between anchor positions. It deliberately has
 * no velocity accumulator anywhere: a damped spring (`v += (target - p) * k;
 * v *= d`) is underdamped and reads as bouncy, which is what this replaced.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function MorphField(props: MorphFieldProps) {
    const {
        dotColor = "#000000",
        iconColor = "#000000",
        density = 4200,
        dotSize = 1.5,
        ambient = 0.5,
        scale = 0.7,
        spread = 1,
        offsetY = -92,
        form = 1.3,
        hold = 1.6,
        disperse = 1.1,
        drift = 0.5,
        crisp = true,
        band = 0.2,
        fade = 0.2,
        burst = 1,
        interactive = true,
    } = props
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const isStatic = useIsStaticRenderer()

    useEffect(() => {
        if (typeof window === "undefined") return
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const ink = parseColor(dotColor)
        const inkCss = `rgb(${ink[0]}, ${ink[1]}, ${ink[2]})`
        const acc = parseColor(iconColor)
        const accCss = `rgb(${acc[0]}, ${acc[1]}, ${acc[2]})`
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        let width = 0
        let height = 0
        let raf = 0
        let running = true
        let visible = true
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches

        const formS = Math.max(0.2, form)
        const holdS = Math.max(0, hold)
        const disperseS = Math.max(0.2, disperse)
        const driftS = Math.max(0, drift)
        const cycle = formS + holdS + disperseS + driftS
        const totalCycle = ICONS.length * cycle

        let count = 0
        let shapeCount = 0
        let particles: Particle[] = []
        /** normalised 0..1 points + band depth inside the icon's box, per icon */
        let iconPts: [number, number, number][][] = []
        /** normalised 0..1 points across the whole canvas, per icon */
        let scatterPts: [number, number][][] = []
        /** tighter cloud the never-forming ambient dots drift through */
        let ambientPts: [number, number][][] = []

        function rebuild() {
            const area = Math.max(1, width * height)
            const base = Math.max(420, Math.min(1600, Math.round(area / 1180)))
            const next = Math.max(
                180,
                Math.min(3000, Math.round((base * density) / 4200))
            )
            if (next === count) return
            count = next
            shapeCount = Math.max(
                60,
                Math.round(count * (1 - Math.min(0.7, Math.max(0, ambient))))
            )

            const bandW = Math.max(0.05, BAND_UNITS * Math.max(0, spread))
            iconPts = ICONS.map((ic, k) =>
                sampleIcon(
                    ic.paths,
                    shapeCount,
                    ic.band ?? bandW,
                    9173 + k * 617
                )
            )
            // if path sampling is unavailable, fall back to scatter so the
            // field still animates instead of throwing
            if (iconPts.some((p) => p.length < shapeCount)) {
                const r = makeRandom(7)
                iconPts = ICONS.map(() =>
                    Array.from(
                        { length: shapeCount },
                        () => [r(), r(), r()] as [number, number, number]
                    )
                )
            }

            // Two clouds. Shape dots disperse into a centre-weighted cloud, so
            // the dispersed state still has a core. Ambient dots spread evenly
            // across the whole canvas — a centre-weighted ambient cloud packs
            // itself into the icon's negative space and muddies the glyph.
            const cloud = (seed: number, spr: number, centred: boolean) => {
                const r = makeRandom(seed)
                const bell = () => (r() + r() + r() - 1.5) / 1.5
                const axis = () => (centred ? bell() * spr : (r() - 0.5) * spr)
                return Array.from({ length: count }, () => {
                    const x = 0.5 + axis()
                    const y = 0.5 + axis()
                    return [
                        Math.min(0.99, Math.max(0.01, x)),
                        Math.min(0.99, Math.max(0.01, y)),
                    ] as [number, number]
                })
            }
            scatterPts = ICONS.map((_, k) => cloud(1013 + k * 977, 0.44, true))
            ambientPts = ICONS.map((_, k) => cloud(6151 + k * 613, 0.96, false))

            const pr = makeRandom(4241)
            const old = particles
            particles = []
            for (let i = 0; i < count; i++) {
                particles.push(
                    old[i] ?? {
                        x: pr() * width,
                        y: pr() * height,
                        ox: 0,
                        oy: 0,
                        delay: pr() * 0.4,
                        phase: pr() * Math.PI * 2,
                        freq: 0.18 + pr() * 0.24,
                        amp: 1.6 + pr() * 2.4,
                        alpha: 0.85 + pr() * 0.15,
                        bg: 0.05 + pr() * 0.4,
                        shape: i < shapeCount,
                    }
                )
                particles[i].shape = i < shapeCount
            }
        }

        const mouse = { x: -9999, y: -9999, active: false }

        function resize() {
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            width = rect.width
            height = rect.height
            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            rebuild()
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(canvas)

        const io = new IntersectionObserver(
            (entries) => {
                visible = entries[0]?.isIntersecting ?? true
                if (visible && running && !reduced && !isStatic && !raf) {
                    raf = requestAnimationFrame(frame)
                }
            },
            { rootMargin: "200px" }
        )
        io.observe(canvas)

        function onMove(e: MouseEvent) {
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            mouse.x = e.clientX - rect.left
            mouse.y = e.clientY - rect.top
            mouse.active = true
        }
        function onLeave() {
            mouse.active = false
            mouse.x = -9999
            mouse.y = -9999
        }
        if (interactive && !isStatic) {
            window.addEventListener("mousemove", onMove, { passive: true })
            window.addEventListener("mouseleave", onLeave)
        }

        /**
         * The hero stack centres its content, but Hero Content carries 183px of
         * bottom padding, so the headline actually sits 91.5px above the canvas
         * centre. `offsetY` is in px, not a fraction, because that gap is a
         * fixed px value and does not scale with viewport height.
         */
        function centreY(): number {
            return height / 2 + offsetY
        }

        /** icon-box coords -> canvas px; the box is always square */
        function projectIcon(p: [number, number, number]): [number, number] {
            const s = Math.min(width, height) * scale
            return [
                width / 2 + (p[0] - 0.5) * s,
                centreY() + (p[1] - 0.5) * s,
            ]
        }
        function projectScatter(p: [number, number]): [number, number] {
            return [p[0] * width, p[1] * height]
        }

        /**
         * Dots fade across the headline band so the type never loses contrast.
         * Centred on the same point as the icon — if only the icon moved, the
         * fade would sit in the wrong place. Smoothstep, so there is no edge.
         */
        function bandAlpha(y: number): number {
            if (band <= 0 || fade <= 0) return 1
            const d = Math.abs(y - centreY()) / (band * height)
            if (d >= 1) return 1
            const s = d * d * (3 - 2 * d)
            const floor = Math.max(0, 1 - fade)
            return floor + (1 - floor) * s
        }

        const start = performance.now()

        function frame(now: number) {
            raf = 0
            if (!running || !ctx || !visible) return
            if (!count || !iconPts.length || !scatterPts.length) return
            try {
                draw(now)
            } finally {
                if (running && visible && !reduced && !isStatic) {
                    raf = requestAnimationFrame(frame)
                }
            }
        }

        function draw(now: number) {
            // `canvas` is narrowed above, but draw() is a hoisted declaration
            // so TS re-widens it here; re-guard rather than assert
            if (!ctx || !canvas) return
            // A rAF callback is handed its frame's start time, which can precede
            // the `performance.now()` captured when it was scheduled. Left
            // unclamped this made the icon index -1 and killed the loop.
            const t = Math.max(0, (now - start) / 1000)
            const local = t % totalCycle
            const idx =
                ((Math.floor(local / cycle) % ICONS.length) + ICONS.length) %
                ICONS.length
            const prev = (idx - 1 + ICONS.length) % ICONS.length
            const u = local - idx * cycle

            // phase, and how much idle float it carries
            let phaseName: "form" | "hold" | "disperse" | "drift"
            let raw = 0
            if (u < formS) {
                phaseName = "form"
                raw = u / formS
            } else if (u < formS + holdS) {
                phaseName = "hold"
                raw = holdS > 0 ? (u - formS) / holdS : 1
            } else if (u < formS + holdS + disperseS) {
                phaseName = "disperse"
                raw = (u - formS - holdS) / disperseS
            } else {
                phaseName = "drift"
                raw = driftS > 0 ? (u - formS - holdS - disperseS) / driftS : 1
            }

            // float amplitude: tight while the icon is held, loose while adrift
            const floatScale =
                phaseName === "hold"
                    ? 1
                    : phaseName === "drift"
                      ? 3
                      : phaseName === "form"
                        ? 3 - 2 * easeOut(raw)
                        : 1 + 2 * easeInOut(raw)

            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            let curFill = ""

            const cycleRaw = u / cycle
            const radius = Math.min(width, height) * 0.26
            const peak = 72 * Math.max(0, burst)

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i]
                let ax: number, ay: number
                // 0..1 band depth: 1 on the glyph outline, 0 at the band edge.
                // Dots that are not currently forming an icon fall back to
                // their own `bg` so the dispersed cloud keeps the same texture.
                let d = p.bg

                if (!p.shape) {
                    // ambient dots never join the icon; they drift across the
                    // whole cycle from one cloud to the next
                    const a = projectScatter(ambientPts[prev][i])
                    const b = projectScatter(ambientPts[idx][i])
                    const m = easeInOut(clamp01(cycleRaw))
                    ax = a[0] + (b[0] - a[0]) * m
                    ay = a[1] + (b[1] - a[1]) * m
                } else if (phaseName === "form") {
                    const ip = iconPts[idx][i]
                    const a = projectScatter(scatterPts[prev][i])
                    const b = projectIcon(ip)
                    const m = easeOut(clamp01((raw - p.delay) / (1 - p.delay)))
                    ax = a[0] + (b[0] - a[0]) * m
                    ay = a[1] + (b[1] - a[1]) * m
                    d = p.bg + (ip[2] - p.bg) * m
                } else if (phaseName === "hold") {
                    const ip = iconPts[idx][i]
                    const b = projectIcon(ip)
                    ax = b[0]
                    ay = b[1]
                    d = ip[2]
                } else if (phaseName === "disperse") {
                    const ip = iconPts[idx][i]
                    const a = projectIcon(ip)
                    const b = projectScatter(scatterPts[idx][i])
                    const m = easeInOut(clamp01((raw - p.delay) / (1 - p.delay)))
                    ax = a[0] + (b[0] - a[0]) * m
                    ay = a[1] + (b[1] - a[1]) * m
                    d = p.bg + (ip[2] - p.bg) * (1 - m)
                } else {
                    const b = projectScatter(scatterPts[idx][i])
                    ax = b[0]
                    ay = b[1]
                }

                // idle float — keeps the field alive without any spring
                const fl = p.amp * floatScale
                ax += Math.sin(t * p.freq * Math.PI * 2 + p.phase) * fl
                ay += Math.cos(t * p.freq * Math.PI * 1.7 + p.phase) * fl * 0.8

                p.x = ax
                p.y = ay

                // cursor: an eased displacement that approaches its target
                // monotonically, so it can never overshoot or spring back.
                // Attack is faster than release, which reads as a burst that
                // settles gently — still monotonic in both directions.
                let tox = 0
                let toy = 0
                let bw = 0
                if (mouse.active) {
                    const dx = ax - mouse.x
                    const dy = ay - mouse.y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    if (dist < radius && dist > 0.01) {
                        bw = Math.min(1, (1 - dist / radius) * 1.25)
                        const f = bw * peak
                        tox = (dx / dist) * f
                        toy = (dy / dist) * f
                    }
                }
                const rate =
                    tox * tox + toy * toy > p.ox * p.ox + p.oy * p.oy
                        ? 0.2
                        : 0.055
                p.ox += (tox - p.ox) * rate
                p.oy += (toy - p.oy) * rate

                const px = ax + p.ox
                const py = ay + p.oy
                const alpha = Math.min(
                    1,
                    p.alpha * (0.62 + 0.38 * d) * (1 + 0.55 * bw)
                ) * bandAlpha(py)
                if (alpha <= 0.015) continue

                const size = Math.max(
                    1,
                    Math.round(dotSize * (0.78 + 0.44 * d) * (1 + 0.45 * bw) * dpr)
                )
                const wantFill = p.shape ? accCss : inkCss
                if (wantFill !== curFill) {
                    ctx.fillStyle = wantFill
                    curFill = wantFill
                }
                ctx.globalAlpha = alpha
                if (crisp) {
                    ctx.fillRect(
                        Math.round(px * dpr),
                        Math.round(py * dpr),
                        size,
                        size
                    )
                } else {
                    ctx.fillRect(px * dpr, py * dpr, size, size)
                }
            }
            ctx.globalAlpha = 1
        }

        if (isStatic || reduced) {
            // settle on the first icon
            frame(start + formS * 1000 + holdS * 500)
        } else {
            raf = requestAnimationFrame(frame)
        }

        return () => {
            running = false
            cancelAnimationFrame(raf)
            io.disconnect()
            ro.disconnect()
            if (interactive && !isStatic) {
                window.removeEventListener("mousemove", onMove)
                window.removeEventListener("mouseleave", onLeave)
            }
        }
    }, [
        dotColor,
        iconColor,
        density,
        dotSize,
        ambient,
        scale,
        spread,
        offsetY,
        form,
        hold,
        disperse,
        drift,
        crisp,
        band,
        fade,
        burst,
        interactive,
        isStatic,
    ])

    return (
        <div
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                ...props.style,
            }}
            aria-hidden="true"
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                }}
            />
        </div>
    )
}

addPropertyControls(MorphField, {
    dotColor: {
        type: ControlType.Color,
        title: "Dots",
        defaultValue: "#000000",
    },
    iconColor: {
        type: ControlType.Color,
        title: "Icon Dots",
        defaultValue: "#000000",
    },
    density: {
        type: ControlType.Number,
        title: "Density",
        defaultValue: 4200,
        min: 300,
        max: 7000,
        step: 50,
    },
    dotSize: {
        type: ControlType.Number,
        title: "Size",
        defaultValue: 1.5,
        min: 0.5,
        max: 4,
        step: 0.5,
    },
    ambient: {
        type: ControlType.Number,
        title: "Ambient",
        defaultValue: 0.5,
        min: 0,
        max: 0.7,
        step: 0.02,
    },
    scale: {
        type: ControlType.Number,
        title: "Scale",
        defaultValue: 0.7,
        min: 0.2,
        max: 1,
        step: 0.02,
    },
    spread: {
        type: ControlType.Number,
        title: "Spread",
        defaultValue: 1,
        min: 0.3,
        max: 3,
        step: 0.05,
    },
    offsetY: {
        type: ControlType.Number,
        title: "Offset Y",
        defaultValue: -92,
        min: -400,
        max: 400,
        step: 2,
    },
    form: {
        type: ControlType.Number,
        title: "Form",
        defaultValue: 1.3,
        min: 0.4,
        max: 6,
        step: 0.1,
    },
    hold: {
        type: ControlType.Number,
        title: "Hold",
        defaultValue: 1.6,
        min: 0,
        max: 8,
        step: 0.1,
    },
    disperse: {
        type: ControlType.Number,
        title: "Disperse",
        defaultValue: 1.1,
        min: 0.4,
        max: 6,
        step: 0.1,
    },
    drift: {
        type: ControlType.Number,
        title: "Drift",
        defaultValue: 0.5,
        min: 0,
        max: 6,
        step: 0.1,
    },
    band: {
        type: ControlType.Number,
        title: "Band",
        defaultValue: 0.2,
        min: 0,
        max: 0.5,
        step: 0.02,
    },
    fade: {
        type: ControlType.Number,
        title: "Fade",
        defaultValue: 0.2,
        min: 0,
        max: 1,
        step: 0.05,
    },
    burst: {
        type: ControlType.Number,
        title: "Burst",
        defaultValue: 1,
        min: 0,
        max: 2,
        step: 0.05,
    },
    crisp: {
        type: ControlType.Boolean,
        title: "Crisp",
        defaultValue: true,
        enabledTitle: "Snap",
        disabledTitle: "Smooth",
    },
    interactive: {
        type: ControlType.Boolean,
        title: "Cursor",
        defaultValue: true,
        enabledTitle: "React",
        disabledTitle: "Ignore",
    },
})
