import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface DotFieldProps {
    shape: string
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

/**
 * Every generator MUST return normalised points inside [0,1]. The hero's
 * MorphField once shipped a shape that placed ~66% of its particles outside
 * that range, which read as "the dots don't work on desktop". clamp01 is the
 * guard — do not remove it.
 */
function clamp01(v: number): number {
    if (!isFinite(v)) return 0.5
    if (v < 0.02) return 0.02
    if (v > 0.98) return 0.98
    return v
}

function finish(pts: [number, number][]): [number, number][] {
    return pts.map((p) => [clamp01(p[0]), clamp01(p[1])] as [number, number])
}

/** Converging nodes and signal paths — AI assisted workflows. */
function shapeNeural(count: number): [number, number][] {
    const pts: [number, number][] = []
    const cols = [0.12, 0.37, 0.63, 0.88]
    const perCol = 5
    const nodes: [number, number][] = []
    for (let c = 0; c < cols.length; c++) {
        for (let n = 0; n < perCol; n++) {
            nodes.push([cols[c], 0.16 + (n / (perCol - 1)) * 0.68])
        }
    }
    const linkCount = Math.floor(count * 0.62)
    for (let i = 0; i < linkCount; i++) {
        const c = i % (cols.length - 1)
        const a = nodes[c * perCol + ((i * 7) % perCol)]
        const b = nodes[(c + 1) * perCol + ((i * 11) % perCol)]
        const t = ((i * 7919) % 101) / 100
        pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
    for (let i = pts.length; i < count; i++) {
        const nd = nodes[i % nodes.length]
        const ang = i * 2.399
        const r = 0.008 * (1 + (i % 3))
        pts.push([nd[0] + Math.cos(ang) * r, nd[1] + Math.sin(ang) * r])
    }
    return finish(pts)
}

/** Wireframe blocks — Hi Fidelity rapid prototyping. */
function shapeLattice(count: number): [number, number][] {
    const pts: [number, number][] = []
    const rects: [number, number, number, number][] = [
        [0.08, 0.12, 0.42, 0.44],
        [0.5, 0.12, 0.92, 0.26],
        [0.5, 0.32, 0.92, 0.44],
        [0.08, 0.54, 0.5, 0.88],
        [0.58, 0.54, 0.92, 0.88],
    ]
    const per = Math.max(1, Math.floor(count / rects.length))
    for (let r = 0; r < rects.length; r++) {
        const x0 = rects[r][0]
        const y0 = rects[r][1]
        const x1 = rects[r][2]
        const y1 = rects[r][3]
        const w = x1 - x0
        const h = y1 - y0
        const perim = 2 * (w + h)
        for (let i = 0; i < per; i++) {
            const d = (i / per) * perim
            let x: number
            let y: number
            if (d < w) {
                x = x0 + d
                y = y0
            } else if (d < w + h) {
                x = x1
                y = y0 + (d - w)
            } else if (d < 2 * w + h) {
                x = x1 - (d - w - h)
                y = y1
            } else {
                x = x0
                y = y1 - (d - 2 * w - h)
            }
            pts.push([x, y])
        }
    }
    let k = 0
    while (pts.length < count) {
        const r = rects[k % rects.length]
        const t = ((k * 7919) % 101) / 100
        pts.push([r[0] + (r[2] - r[0]) * t, r[1] + (r[3] - r[1]) * 0.5])
        k++
    }
    return finish(pts)
}

/** Concentric arcs radiating from an off-centre origin — Product design + strategy. */
function shapeCompass(count: number): [number, number][] {
    const pts: [number, number][] = []
    const cx = 0.3
    const cy = 0.74
    const rings = 5
    const perRing = Math.max(1, Math.floor(count / rings))
    for (let i = 0; i < count; i++) {
        const ring = i % rings
        const r = 0.15 + ring * 0.125
        const step = Math.floor(i / rings) / perRing
        const a = -Math.PI * 0.5 + step * Math.PI * 0.58
        pts.push([cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r])
    }
    return finish(pts)
}

/** Linked hubs — MCP Integrated Design. */
function shapeConstellation(count: number): [number, number][] {
    const hubs: [number, number][] = [
        [0.16, 0.26],
        [0.44, 0.14],
        [0.72, 0.3],
        [0.88, 0.64],
        [0.58, 0.8],
        [0.22, 0.68],
    ]
    const links: [number, number][] = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 0],
        [1, 4],
        [2, 5],
    ]
    const pts: [number, number][] = []
    const linkCount = Math.floor(count * 0.62)
    for (let i = 0; i < linkCount; i++) {
        const l = links[i % links.length]
        const a = hubs[l[0]]
        const b = hubs[l[1]]
        const t = ((i * 7919) % 101) / 100
        pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
    for (let i = pts.length; i < count; i++) {
        const h = hubs[i % hubs.length]
        const ang = i * 2.399
        const r = 0.008 * (1 + (i % 4))
        pts.push([h[0] + Math.cos(ang) * r, h[1] + Math.sin(ang) * r])
    }
    return finish(pts)
}

const SHAPES: Record<string, (count: number) => [number, number][]> = {
    neural: shapeNeural,
    lattice: shapeLattice,
    compass: shapeCompass,
    constellation: shapeConstellation,
}

/**
 * DotField — a settled particle field with cursor spring physics, sized to its
 * container. Shares the hero MorphField's visual language but holds one shape
 * instead of cycling, so the hero keeps its morph as the page's signature.
 *
 * Particle count scales with canvas area; never make it a fixed number.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function DotField(props: DotFieldProps) {
    const {
        shape = "neural",
        dotColor = "#A0A0B6",
        accentColor = "#4F46E5",
        density = 420,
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
        // Framer may hand back the enum's display title ("Neural") rather than
        // its value ("neural"). Normalise, or every card silently renders the
        // same shape.
        const generator = SHAPES[String(shape || "").toLowerCase()] || shapeNeural
        let width = 0
        let height = 0
        let raf = 0
        let running = true
        let visible = true
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches

        let count = 0
        let target: [number, number][] = []
        let particles: Particle[] = []

        function rebuild() {
            const area = Math.max(1, width * height)
            const base = Math.max(200, Math.min(700, Math.round(area / 1700)))
            const next = Math.max(
                120,
                Math.min(900, Math.round((base * density) / 420))
            )
            if (next === count) return
            const old = particles
            count = next
            target = generator(count)
            particles = []
            for (let i = 0; i < count; i++) {
                particles.push(
                    old[i] ?? {
                        x: Math.random() * width,
                        y: Math.random() * height,
                        vx: 0,
                        vy: 0,
                        size: 1 + Math.random() * 1.5,
                        accent: i % 9 === 0,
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

        function project(p: [number, number]): [number, number] {
            const margin = 0.07
            return [
                (margin + p[0] * (1 - margin * 2)) * width,
                (margin + p[1] * (1 - margin * 2)) * height,
            ]
        }

        function frame() {
            raf = 0
            if (!running || !ctx) return
            if (!visible) return

            const sizeScale = Math.max(
                1,
                Math.min(1.5, Math.min(width, height) / 620)
            )

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, width, height)

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i]
                const t = project(target[i % count])

                p.vx += (t[0] - p.x) * 0.055
                p.vy += (t[1] - p.y) * 0.055

                if (mouse.active) {
                    const dx = p.x - mouse.x
                    const dy = p.y - mouse.y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    const radius = Math.min(width, height) * 0.22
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
                const alpha = p.accent ? 0.8 + speed * 0.2 : 0.42 + speed * 0.4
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
            for (let i = 0; i < particles.length; i++) {
                const pt = project(target[i % count])
                particles[i].x = pt[0]
                particles[i].y = pt[1]
            }
            frame()
        } else {
            raf = requestAnimationFrame(frame)
        }

        return () => {
            running = false
            if (raf) cancelAnimationFrame(raf)
            ro.disconnect()
            io.disconnect()
            if (interactive && !isStatic) {
                window.removeEventListener("mousemove", onMove)
                window.removeEventListener("mouseleave", onLeave)
            }
        }
    }, [shape, dotColor, accentColor, density, interactive, isStatic])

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

addPropertyControls(DotField, {
    shape: {
        type: ControlType.Enum,
        title: "Shape",
        defaultValue: "neural",
        options: ["neural", "lattice", "compass", "constellation"],
        optionTitles: ["Neural", "Lattice", "Compass", "Constellation"],
    },
    dotColor: {
        type: ControlType.Color,
        title: "Dots",
        defaultValue: "#A0A0B6",
    },
    accentColor: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#4F46E5",
    },
    density: {
        type: ControlType.Number,
        title: "Density",
        defaultValue: 420,
        min: 120,
        max: 900,
        step: 20,
    },
    interactive: {
        type: ControlType.Boolean,
        title: "Cursor",
        defaultValue: true,
    },
})
