import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface MorphFieldProps {
    dotColor: string
    accentColor: string
    density: number
    interactive: boolean
    style?: React.CSSProperties
}

interface Particle {
    x: number
    y: number
    vx: number
    vy: number
    size: number
    accent: boolean
    stagger: number
}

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
    return [14, 14, 18]
}

/** Shape generators return `count` normalized points in [0..1] space. */
function shapeRibbon(count: number): [number, number][] {
    // Flowing fabric ribbons — the fashion runway
    const pts: [number, number][] = []
    for (let i = 0; i < count; i++) {
        const strand = i % 3
        const t = ((i * 7919 + strand * 37) % count) / count
        const x = t
        const y =
            0.5 +
            Math.sin(t * Math.PI * 2 + strand * 1.7) * (0.16 + strand * 0.05) +
            (strand - 1) * 0.1
        pts.push([x, y + (Math.random() - 0.5) * 0.03])
    }
    return pts
}

function shapeGrid(count: number): [number, number][] {
    // Plot lattice — the land marketplace
    const pts: [number, number][] = []
    const cols = Math.ceil(Math.sqrt(count * 1.5))
    const rows = Math.ceil(count / cols)
    let i = 0
    for (let r = 0; r < rows && i < count; r++) {
        for (let c = 0; c < cols && i < count; c++) {
            const x = 0.08 + (c / (cols - 1)) * 0.84
            const y = 0.12 + (r / (rows - 1)) * 0.76
            pts.push([
                x + (Math.random() - 0.5) * 0.008,
                y + (Math.random() - 0.5) * 0.008,
            ])
            i++
        }
    }
    while (pts.length < count) pts.push([Math.random(), Math.random()])
    return pts
}

function shapeDocument(count: number): [number, number][] {
    // Rounded document with field lines — the banking application
    const pts: [number, number][] = []
    const left = 0.3
    const right = 0.7
    const top = 0.06
    const bottom = 0.94
    const outline = Math.floor(count * 0.55)
    const perim = 2 * (right - left) + 2 * (bottom - top)
    for (let i = 0; i < outline; i++) {
        const d = (i / outline) * perim
        let x: number, y: number
        if (d < right - left) {
            x = left + d
            y = top
        } else if (d < right - left + (bottom - top)) {
            x = right
            y = top + (d - (right - left))
        } else if (d < 2 * (right - left) + (bottom - top)) {
            x = right - (d - (right - left) - (bottom - top))
            y = bottom
        } else {
            x = left
            y = bottom - (d - 2 * (right - left) - (bottom - top))
        }
        pts.push([x, y])
    }
    const lines = 5
    const rest = count - outline
    for (let i = 0; i < rest; i++) {
        const line = i % lines
        const t = Math.floor(i / lines) / Math.max(1, Math.floor(rest / lines))
        pts.push([
            left + 0.08 + t * (right - left - 0.16),
            top + 0.16 + line * 0.14,
        ])
    }
    return pts
}

function shapeRain(count: number): [number, number][] {
    // Falling drizzle — the rainfall tracker
    const pts: [number, number][] = []
    const streaks = 36
    for (let i = 0; i < count; i++) {
        const s = i % streaks
        const sx = 0.05 + (s / (streaks - 1)) * 0.9 + ((s * 7919) % 13) * 0.004
        const len = 0.24 + ((s * 104729) % 10) / 22
        const t = Math.floor(i / streaks) / Math.max(1, Math.floor(count / streaks))
        pts.push([sx + t * 0.06, 0.06 + t * len])
    }
    return pts
}

const SHAPES = [shapeRibbon, shapeGrid, shapeDocument, shapeRain]
const HOLD = 3.0
const MORPH = 1.7

/**
 * MorphField — particle field morphing between abstract shapes drawn from
 * case-study domains (fashion ribbon, land grid, banking document, rain),
 * with cursor spring physics. Particle count scales with canvas area so the
 * field stays dense on large screens.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function MorphField(props: MorphFieldProps) {
    const {
        dotColor = "#0E0E12",
        accentColor = "#4F46E5",
        density = 520,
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
        const acc = parseColor(accentColor)
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        let width = 0
        let height = 0
        let raf = 0
        let running = true
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches

        let count = 0
        let shapePoints: [number, number][][] = []
        let particles: Particle[] = []

        function rebuild() {
            // Density control acts as a multiplier around its default (520)
            const area = Math.max(1, width * height)
            const base = Math.max(260, Math.min(1000, Math.round(area / 1700)))
            const next = Math.max(
                140,
                Math.min(1200, Math.round((base * density) / 520))
            )
            if (next === count) return
            const old = particles
            count = next
            shapePoints = SHAPES.map((fn) => fn(count))
            particles = []
            for (let i = 0; i < count; i++) {
                particles.push(
                    old[i] ?? {
                        x: Math.random() * width,
                        y: Math.random() * height,
                        vx: 0,
                        vy: 0,
                        size: 1.1 + Math.random() * 1.7,
                        accent: i % 9 === 0,
                        stagger: Math.random() * 0.35,
                    }
                )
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

        function project(p: [number, number]): [number, number] {
            const margin = 0.06
            return [
                (margin + p[0] * (1 - margin * 2)) * width,
                (margin + p[1] * (1 - margin * 2)) * height,
            ]
        }

        const easeInOut = (t: number) =>
            t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

        const start = performance.now()

        function frame(now: number) {
            if (!running || !ctx) return
            const t = (now - start) / 1000
            const cycle = HOLD + MORPH
            const total = SHAPES.length * cycle
            const local = t % total
            const idx = Math.floor(local / cycle)
            const inCycle = local - idx * cycle
            const from = idx
            const to = (idx + 1) % SHAPES.length

            const sizeScale = Math.max(
                1,
                Math.min(1.5, Math.min(width, height) / 650)
            )

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, width, height)

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i]
                let mix = 0
                if (inCycle > HOLD) {
                    const raw = (inCycle - HOLD) / MORPH
                    const withStagger = Math.max(
                        0,
                        Math.min(1, (raw - p.stagger * raw) / (1 - p.stagger * 0.5))
                    )
                    mix = easeInOut(withStagger)
                }
                const a = project(shapePoints[from][i % count])
                const b = project(shapePoints[to][i % count])
                const tx = a[0] + (b[0] - a[0]) * mix
                const ty = a[1] + (b[1] - a[1]) * mix

                p.vx += (tx - p.x) * 0.055
                p.vy += (ty - p.y) * 0.055

                if (mouse.active) {
                    const dx = p.x - mouse.x
                    const dy = p.y - mouse.y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    const radius = Math.min(width, height) * 0.18
                    if (dist < radius && dist > 0.01) {
                        const f = ((radius - dist) / radius) * 2.2
                        p.vx += (dx / dist) * f
                        p.vy += (dy / dist) * f
                    }
                }

                p.vx *= 0.86
                p.vy *= 0.86
                p.x += p.vx
                p.y += p.vy

                const speed = Math.min(
                    1,
                    Math.sqrt(p.vx * p.vx + p.vy * p.vy) / 6
                )
                const c = p.accent ? acc : ink
                const alpha = p.accent
                    ? 0.8 + speed * 0.2
                    : 0.42 + speed * 0.4
                ctx.beginPath()
                ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`
                ctx.arc(
                    p.x,
                    p.y,
                    p.size * sizeScale * (1 + speed * 0.6),
                    0,
                    Math.PI * 2
                )
                ctx.fill()
            }

            if (!reduced && !isStatic) raf = requestAnimationFrame(frame)
        }

        if (isStatic || reduced) {
            // draw a settled static composition of the first shape
            for (let i = 0; i < particles.length; i++) {
                const pt = project(shapePoints[0][i % count])
                particles[i].x = pt[0]
                particles[i].y = pt[1]
            }
            frame(start + HOLD * 500)
        } else {
            raf = requestAnimationFrame(frame)
        }

        return () => {
            running = false
            cancelAnimationFrame(raf)
            ro.disconnect()
            if (interactive && !isStatic) {
                window.removeEventListener("mousemove", onMove)
                window.removeEventListener("mouseleave", onLeave)
            }
        }
    }, [dotColor, accentColor, density, interactive, isStatic])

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
        defaultValue: "#0E0E12",
    },
    accentColor: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#4F46E5",
    },
    density: {
        type: ControlType.Number,
        title: "Density",
        defaultValue: 520,
        min: 120,
        max: 900,
        step: 20,
    },
    interactive: {
        type: ControlType.Boolean,
        title: "Cursor",
        defaultValue: true,
        enabledTitle: "React",
        disabledTitle: "Ignore",
    },
})
