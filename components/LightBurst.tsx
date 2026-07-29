import { useEffect, useRef, useState, startTransition } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface LightBurstProps {
    defaultMode: "midnight" | "daylight" | "warm" | "bright"
    showToggle: boolean
    rayCount: number
    style?: React.CSSProperties
}

interface Ray {
    angle: number
    len: number
    phase: number
    speed: number
    weight: number
}

type RGB = [number, number, number]

interface Palette {
    label: string
    top: RGB
    bottom: RGB
    ray: RGB
    glyph: string
}

const PALETTES: Record<string, Palette> = {
    midnight: {
        label: "Midnight",
        top: [21, 19, 56],
        bottom: [75, 74, 207],
        ray: [255, 255, 255],
        glyph: "M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z",
    },
    daylight: {
        label: "Daylight",
        top: [7, 89, 133],
        bottom: [125, 211, 252],
        ray: [255, 255, 255],
        glyph: "M12 5V3M12 21v-2M5 12H3m18 0h-2M6.3 6.3 4.9 4.9m14.2 14.2-1.4-1.4m0-11.4 1.4-1.4M4.9 19.1l1.4-1.4M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
    },
    warm: {
        label: "Warm",
        top: [59, 25, 12],
        bottom: [245, 158, 11],
        ray: [255, 243, 224],
        glyph: "M12 3c1 4-3 5-3 9a3 3 0 0 0 6 0c0-2-1-3-1-5 3 2 4 4 4 6a6 6 0 0 1-12 0c0-5 5-6 6-10z",
    },
    bright: {
        label: "Bright",
        top: [67, 56, 202],
        bottom: [199, 210, 254],
        ray: [255, 255, 255],
        glyph: "M12 3l2.2 6.8H21l-5.4 4 2 6.9-5.6-4.2-5.6 4.2 2-6.9-5.4-4h6.8z",
    },
}

const ORDER = ["midnight", "daylight", "warm", "bright"]

function mix(a: RGB, b: RGB, t: number): RGB {
    return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}

function css(c: RGB, a = 1): string {
    return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`
}

/**
 * LightBurst — radiating light rays from the bottom of the section with an
 * interactive mode toggle that recolors the whole scene.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function LightBurst(props: LightBurstProps) {
    const { defaultMode = "midnight", showToggle = true, rayCount = 220 } = props
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const isStatic = useIsStaticRenderer()
    const [mode, setMode] = useState<string>(defaultMode)
    const modeRef = useRef<string>(defaultMode)
    const blend = useRef({ from: defaultMode, to: defaultMode, t: 1 })

    useEffect(() => {
        modeRef.current = mode
    }, [mode])

    useEffect(() => {
        if (typeof window === "undefined") return
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const dpr = Math.min(2, window.devicePixelRatio || 1)
        let width = 0
        let height = 0
        let raf = 0
        let running = true
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches

        const count = Math.max(60, Math.min(400, rayCount))
        const rays: Ray[] = []
        for (let i = 0; i < count; i++) {
            const spread = Math.pow(Math.random() * 2 - 1, 3) // cluster to vertical
            rays.push({
                angle: -Math.PI / 2 + spread * (Math.PI / 2.15),
                len: 0.25 + Math.random() * 0.7,
                phase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.7,
                weight: 0.5 + Math.random() * 1.1,
            })
        }

        function resize() {
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            width = rect.width
            height = rect.height
            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(canvas)

        let lastMode = modeRef.current

        function frame(now: number) {
            if (!running || !ctx) return
            const t = now / 1000

            if (modeRef.current !== lastMode) {
                blend.current = { from: lastMode, to: modeRef.current, t: 0 }
                lastMode = modeRef.current
            }
            if (blend.current.t < 1) {
                blend.current.t = Math.min(1, blend.current.t + 0.025)
            }
            const bp = blend.current
            const ease = bp.t < 0.5 ? 2 * bp.t * bp.t : 1 - Math.pow(-2 * bp.t + 2, 2) / 2
            const pFrom = PALETTES[bp.from] ?? PALETTES.midnight
            const pTo = PALETTES[bp.to] ?? PALETTES.midnight
            const top = mix(pFrom.top, pTo.top, ease)
            const bottom = mix(pFrom.bottom, pTo.bottom, ease)
            const rayC = mix(pFrom.ray, pTo.ray, ease)

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            const grad = ctx.createLinearGradient(0, 0, 0, height)
            grad.addColorStop(0, css(top))
            grad.addColorStop(1, css(bottom))
            ctx.fillStyle = grad
            ctx.fillRect(0, 0, width, height)

            const ox = width / 2
            const oy = height * 1.08
            const maxLen = Math.sqrt(width * width + height * height) * 0.75

            for (let i = 0; i < rays.length; i++) {
                const r = rays[i]
                const shimmer = reduced
                    ? 1
                    : 0.9 + 0.1 * Math.sin(t * r.speed + r.phase)
                const L = r.len * maxLen * shimmer
                const ex = ox + Math.cos(r.angle) * L
                const ey = oy + Math.sin(r.angle) * L
                const alpha =
                    (0.05 + 0.3 * Math.pow(1 - Math.abs(r.angle + Math.PI / 2) / (Math.PI / 2), 1.6)) *
                    shimmer
                const lg = ctx.createLinearGradient(ox, oy, ex, ey)
                lg.addColorStop(0, css(rayC, alpha * 0.9))
                lg.addColorStop(0.75, css(rayC, alpha * 0.35))
                lg.addColorStop(1, css(rayC, 0))
                ctx.strokeStyle = lg
                ctx.lineWidth = r.weight
                ctx.beginPath()
                ctx.moveTo(ox, oy)
                ctx.lineTo(ex, ey)
                ctx.stroke()

                // particle tip
                const tipT = 0.82 + 0.13 * Math.sin(t * r.speed * 0.7 + r.phase)
                const tx = ox + Math.cos(r.angle) * L * tipT
                const ty = oy + Math.sin(r.angle) * L * tipT
                ctx.beginPath()
                ctx.fillStyle = css(rayC, Math.min(0.9, alpha * 2.4))
                ctx.arc(tx, ty, r.weight * 0.9, 0, Math.PI * 2)
                ctx.fill()
            }

            // core glow
            const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, height * 0.7)
            glow.addColorStop(0, css(rayC, 0.5))
            glow.addColorStop(0.35, css(rayC, 0.12))
            glow.addColorStop(1, css(rayC, 0))
            ctx.fillStyle = glow
            ctx.fillRect(0, 0, width, height)

            if (!isStatic && !reduced) {
                raf = requestAnimationFrame(frame)
            } else if (bp.t < 1) {
                raf = requestAnimationFrame(frame)
            }
        }

        raf = requestAnimationFrame(frame)

        return () => {
            running = false
            cancelAnimationFrame(raf)
            ro.disconnect()
        }
    }, [rayCount, isStatic])

    const palette = PALETTES[mode] ?? PALETTES.midnight

    function cycleMode() {
        const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length]
        startTransition(() => setMode(next))
    }

    return (
        <div
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                ...props.style,
            }}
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
                aria-hidden="true"
            />
            {showToggle && (
                <button
                    onClick={cycleMode}
                    aria-label={`Switch color mode, currently ${palette.label}`}
                    style={{
                        position: "absolute",
                        top: 28,
                        right: 28,
                        zIndex: 5,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "10px 16px",
                        borderRadius: 999,
                        border: "1px solid rgba(255,255,255,0.28)",
                        background: "rgba(255,255,255,0.10)",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        color: "#fff",
                        fontFamily: "'Archivo', sans-serif",
                        fontSize: 13,
                        fontWeight: 500,
                        letterSpacing: "0.06em",
                        cursor: "pointer",
                        transition: "background 0.3s ease, transform 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.22)"
                        e.currentTarget.style.transform = "scale(1.04)"
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.10)"
                        e.currentTarget.style.transform = "scale(1)"
                    }}
                >
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d={palette.glyph} />
                    </svg>
                    {palette.label}
                </button>
            )}
        </div>
    )
}

addPropertyControls(LightBurst, {
    defaultMode: {
        type: ControlType.Enum,
        title: "Mode",
        options: ["midnight", "daylight", "warm", "bright"],
        optionTitles: ["Midnight", "Daylight", "Warm", "Bright"],
        defaultValue: "midnight",
    },
    showToggle: {
        type: ControlType.Boolean,
        title: "Toggle",
        defaultValue: true,
        enabledTitle: "Show",
        disabledTitle: "Hide",
    },
    rayCount: {
        type: ControlType.Number,
        title: "Rays",
        defaultValue: 220,
        min: 60,
        max: 400,
        step: 10,
    },
})
