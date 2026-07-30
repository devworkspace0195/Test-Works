import type { ComponentType } from "react"
import { forwardRef, useEffect, useRef } from "react"
import { useIsStaticRenderer } from "framer"

/**
 * withThemeText — carries a section's type across the light -> dark resolve.
 *
 * The empty gap between Selected Works and About is narrower than one
 * viewport, so the last work card is unavoidably still on screen while the
 * background dims underneath it. Rather than chase more spacing, this keeps
 * that card's type legible the whole way through.
 *
 * Applied to the section's inner container, not to a specific card: the cards
 * get reordered, and anything pinned to "the last one" would quietly stop
 * working. Cards further up are off-screen while the fade runs, so the wider
 * scope costs nothing.
 *
 * Progress comes from `--page-dark`, which ThemeFade publishes — one source of
 * truth, nothing to desync. Read off `documentElement.style` (the inline value)
 * rather than getComputedStyle, to keep the per-frame cost near zero.
 *
 * Original colours are captured from the live DOM on mount, before the first
 * write. That is deliberate: this section's text carries no per-node colour on
 * the canvas at all — it comes from text style presets (Display M inherits,
 * Body is #666, Body 2 is Ink Muted) — so there is no single canvas attribute
 * to key off. Capturing computed values handles every case uniformly, and
 * because Framer always emits the light-mode colour inline, the captured value
 * is correct even if this mounts with the page already scrolled.
 *
 * Ref is forwarded — CLAUDE.md §8 records the override that swallowed its ref.
 */

type RGBA = [number, number, number, number]

const INDIGO: RGBA = [79, 70, 229, 1]
const INDIGO_LIGHT: RGBA = [139, 147, 248, 1]

const clamp = (n: number, lo: number, hi: number) =>
    n < lo ? lo : n > hi ? hi : n

export const parseColor = (input: string): RGBA | null => {
    const m = String(input || "")
        .trim()
        .match(/^rgba?\(([^)]+)\)$/i)
    if (!m) return null
    const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number)
    if (parts.length < 3 || parts.slice(0, 3).some((n) => !Number.isFinite(n)))
        return null
    const a = parts.length > 3 && Number.isFinite(parts[3]) ? parts[3] : 1
    return [parts[0], parts[1], parts[2], a]
}

// Perceived luminance, 0 (black) to 1 (white).
export const luminance = ([r, g, b]: RGBA) =>
    (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255

/**
 * Where a light-mode colour should land once the page is fully dark.
 *
 * Indigo gets an explicit lift: rgb(79,70,229) fails contrast on near-black.
 * Everything else becomes white, with alpha falling out of the original's
 * luminance so hierarchy survives instead of flattening — near-black Ink lands
 * at essentially opaque white, while the Body preset's #666 lands around 62%,
 * the same relationship it has in light mode.
 */
export const darkTargetFor = (c: RGBA): RGBA => {
    const near = (x: number, y: number) => Math.abs(x - y) <= 12
    if (near(c[0], INDIGO[0]) && near(c[1], INDIGO[1]) && near(c[2], INDIGO[2]))
        return [INDIGO_LIGHT[0], INDIGO_LIGHT[1], INDIGO_LIGHT[2], c[3]]
    return [255, 255, 255, clamp(1 - luminance(c) * 0.8, 0.55, 1) * c[3]]
}

export const mix = (a: RGBA, b: RGBA, t: number): string => {
    const ch = (i: number) => Math.round(a[i] + (b[i] - a[i]) * t)
    const alpha = a[3] + (b[3] - a[3]) * t
    return `rgba(${ch(0)}, ${ch(1)}, ${ch(2)}, ${Number(alpha.toFixed(3))})`
}

export function withThemeText(
    Component: ComponentType<any>
): ComponentType<any> {
    return forwardRef(function ThemeText(props: any, forwardedRef) {
        const local = useRef<HTMLElement | null>(null)
        const isStatic = useIsStaticRenderer()

        const setRefs = (node: HTMLElement | null) => {
            local.current = node
            if (typeof forwardedRef === "function") forwardedRef(node)
            else if (forwardedRef)
                (forwardedRef as { current: HTMLElement | null }).current = node
        }

        useEffect(() => {
            if (isStatic) return
            let frame = 0
            let last = -1
            let captured: { el: HTMLElement; from: RGBA; to: RGBA }[] | null =
                null

            // Capture must happen before the first write, or we would record
            // our own output as the "original".
            const capture = (root: HTMLElement) => {
                const out: { el: HTMLElement; from: RGBA; to: RGBA }[] = []
                const walk = (el: HTMLElement) => {
                    const hasOwnText = Array.from(el.childNodes).some(
                        (n) =>
                            n.nodeType === 3 && (n.textContent || "").trim()
                    )
                    if (hasOwnText) {
                        const from = parseColor(getComputedStyle(el).color)
                        if (from) out.push({ el, from, to: darkTargetFor(from) })
                    }
                    for (const child of Array.from(el.children))
                        walk(child as HTMLElement)
                }
                walk(root)
                return out
            }

            const tick = () => {
                const node = local.current
                if (node) {
                    if (!captured || captured.length === 0)
                        captured = capture(node)
                    const raw =
                        document.documentElement.style.getPropertyValue(
                            "--page-dark"
                        )
                    const parsed = parseFloat(raw)
                    const p = Number.isFinite(parsed) ? clamp(parsed, 0, 1) : 0
                    if (p !== last) {
                        last = p
                        for (const { el, from, to } of captured) {
                            el.style.color = mix(from, to, p)
                        }
                    }
                }
                frame = requestAnimationFrame(tick)
            }

            frame = requestAnimationFrame(tick)
            return () => {
                cancelAnimationFrame(frame)
                if (captured)
                    for (const { el } of captured) el.style.removeProperty("color")
            }
        }, [isStatic])

        return <Component {...props} ref={setRefs} />
    })
}
