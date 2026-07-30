import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface MorphFieldProps {
    dotColor: string
    density: number
    dotSize: number
    ambient: number
    scale: number
    form: number
    hold: number
    disperse: number
    drift: number
    crisp: boolean
    band: number
    fade: number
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
    shape: boolean
}

/**
 * The four designer-tool icons the field cycles through, as SVG subpaths in a
 * 24×24 box. These are outline icons, so the dots sit on the outline itself.
 */
const ICONS: string[][] = [
    // four-point sparkle
    [
        "M 12 1.2 Q 13.15 9.05 21.6 12 Q 13.15 14.95 12 22.8 Q 10.85 14.95 2.4 12 Q 10.85 9.05 12 1.2 Z",
    ],
    // cursor / pointer arrow
    ["M 21.2 3.0 L 2.2 9.6 L 9.9 13.3 L 13.7 21.6 Z"],
    // </>
    [
        "M 9.4 5.0 L 2.0 12 L 9.4 19.0",
        "M 14.6 4.2 L 10.2 19.8",
        "M 15.4 5.0 L 22.8 12 L 15.4 19.0",
    ],
    // comment bubble with a needle and hub
    [
        "M 19.78 17.45 A 9.5 9.5 0 1 0 16.31 20.46 L 22.7 22.7 Z",
        "M 5.6 5.6 L 10.8 10.8",
        "M 13.25 12 A 1.25 1.25 0 1 1 10.75 12 A 1.25 1.25 0 1 1 13.25 12 Z",
    ],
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

/**
 * Sample `count` points spread evenly by arc length across an icon's subpaths,
 * allocating to each subpath in proportion to its length so density stays even
 * across a multi-stroke glyph like `</>`. Returns normalised 0..1 coordinates.
 *
 * Measuring with a real SVGPathElement means no hand-rolled point maths — the
 * failure mode that put two thirds of the old ribbon's particles off-canvas.
 */
function sampleIcon(paths: string[], count: number): [number, number][] {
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

    let pts: [number, number][] = []
    try {
        const lens = els.map((p) => p.getTotalLength())
        const total = lens.reduce((a, b) => a + b, 0)
        if (total > 0) {
            for (let s = 0; s < els.length; s++) {
                const share = Math.max(1, Math.round((lens[s] / total) * count))
                for (let i = 0; i < share; i++) {
                    const pt = els[s].getPointAtLength((i / share) * lens[s])
                    pts.push([pt.x / 24, pt.y / 24])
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

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/**
 * MorphField — the hero signature. A field of small, sharp black dots that
 * forms one of four designer-tool icons, disperses into a drifting cloud, then
 * forms the next, looping through all four.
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
        density = 4200,
        dotSize = 1.5,
        ambient = 0.45,
        scale = 0.7,
        form = 1.8,
        hold = 2.2,
        disperse = 1.6,
        drift = 1,
        crisp = true,
        band = 0.2,
        fade = 0.2,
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
        /** normalised 0..1 points inside the icon's square box, per icon */
        let iconPts: [number, number][][] = []
        /** normalised 0..1 points across the whole canvas, per icon */
        let scatterPts: [number, number][][] = []
        /** tighter cloud the never-forming ambient dots drift through */
        let ambientPts: [number, number][][] = []

        function rebuild() {
            const area = Math.max(1, width * height)
            const base = Math.max(900, Math.min(6000, Math.round(area / 300)))
            const next = Math.max(
                260,
                Math.min(7000, Math.round((base * density) / 4200))
            )
            if (next === count) return
            count = next
            shapeCount = Math.max(
                60,
                Math.round(count * (1 - Math.min(0.7, Math.max(0, ambient))))
            )

            iconPts = ICONS.map((paths) => sampleIcon(paths, shapeCount))
            // if path sampling is unavailable, fall back to scatter so the
            // field still animates instead of throwing
            if (iconPts.some((p) => p.length < shapeCount)) {
                const r = makeRandom(7)
                iconPts = ICONS.map(() =>
                    Array.from(
                        { length: shapeCount },
                        () => [r(), r()] as [number, number]
                    )
                )
            }

            // Two clouds. Shape dots disperse into a centre-weighted cloud, so
            // the dispersed state still has a core. Ambient dots spread evenly
            // across the whole canvas — a centre-weighted ambient cloud packs
            // itself into the icon's negative space and muddies the glyph.
            const cloud = (seed: number, spread: number, centred: boolean) => {
                const r = makeRandom(seed)
                const bell = () => (r() + r() + r() - 1.5) / 1.5
                const axis = () =>
                    centred ? bell() * spread : (r() - 0.5) * spread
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

        /** icon-box coords -> canvas px; the box is always square and centred */
        function projectIcon(p: [number, number]): [number, number] {
            const s = Math.min(width, height) * scale
            return [
                width / 2 + (p[0] - 0.5) * s,
                height / 2 + (p[1] - 0.5) * s,
            ]
        }
        function projectScatter(p: [number, number]): [number, number] {
            return [p[0] * width, p[1] * height]
        }

        /**
         * Dots fade across the headline band so black-on-black never costs the
         * type its contrast. Smoothstep, so there is no visible edge.
         */
        function bandAlpha(y: number): number {
            if (band <= 0 || fade <= 0) return 1
            const d = Math.abs(y - height / 2) / (band * height)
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
            if (!ctx) return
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

            const size = Math.max(1, Math.round(dotSize * dpr))
            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            ctx.fillStyle = inkCss

            const cycleRaw = u / cycle

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i]
                let ax: number, ay: number

                if (!p.shape) {
                    // ambient dots never join the icon; they drift across the
                    // whole cycle from one cloud to the next
                    const a = projectScatter(ambientPts[prev][i])
                    const b = projectScatter(ambientPts[idx][i])
                    const m = easeInOut(clamp01(cycleRaw))
                    ax = a[0] + (b[0] - a[0]) * m
                    ay = a[1] + (b[1] - a[1]) * m
                } else if (phaseName === "form") {
                    const a = projectScatter(scatterPts[prev][i])
                    const b = projectIcon(iconPts[idx][i])
                    const m = easeOut(clamp01((raw - p.delay) / (1 - p.delay)))
                    ax = a[0] + (b[0] - a[0]) * m
                    ay = a[1] + (b[1] - a[1]) * m
                } else if (phaseName === "hold") {
                    const b = projectIcon(iconPts[idx][i])
                    ax = b[0]
                    ay = b[1]
                } else if (phaseName === "disperse") {
                    const a = projectIcon(iconPts[idx][i])
                    const b = projectScatter(scatterPts[idx][i])
                    const m = easeInOut(
                        clamp01((raw - p.delay) / (1 - p.delay))
                    )
                    ax = a[0] + (b[0] - a[0]) * m
                    ay = a[1] + (b[1] - a[1]) * m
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
                // monotonically, so it can never overshoot or spring back
                let tox = 0
                let toy = 0
                if (mouse.active) {
                    const dx = ax - mouse.x
                    const dy = ay - mouse.y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    const radius = Math.min(width, height) * 0.16
                    if (dist < radius && dist > 0.01) {
                        const f = (1 - dist / radius) * 26
                        tox = (dx / dist) * f
                        toy = (dy / dist) * f
                    }
                }
                p.ox += (tox - p.ox) * 0.08
                p.oy += (toy - p.oy) * 0.08

                const px = ax + p.ox
                const py = ay + p.oy
                const alpha = p.alpha * bandAlpha(py)
                if (alpha <= 0.015) continue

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
        density,
        dotSize,
        ambient,
        scale,
        form,
        hold,
        disperse,
        drift,
        crisp,
        band,
        fade,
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
        defaultValue: 0.45,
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
    form: {
        type: ControlType.Number,
        title: "Form",
        defaultValue: 1.8,
        min: 0.4,
        max: 6,
        step: 0.1,
    },
    hold: {
        type: ControlType.Number,
        title: "Hold",
        defaultValue: 2.2,
        min: 0,
        max: 8,
        step: 0.1,
    },
    disperse: {
        type: ControlType.Number,
        title: "Disperse",
        defaultValue: 1.6,
        min: 0.4,
        max: 6,
        step: 0.1,
    },
    drift: {
        type: ControlType.Number,
        title: "Drift",
        defaultValue: 1,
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
