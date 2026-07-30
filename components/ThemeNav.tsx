import type { ComponentType } from "react"
import { forwardRef, useEffect, useRef } from "react"
import { useIsStaticRenderer } from "framer"

/**
 * withThemeNav — cross-fades the sticky nav as the page resolves to dark.
 *
 * The nav is the one element on screen for the whole transition, so unlike the
 * sections below it, it cannot simply *be* light-on-dark — it has to travel.
 *
 * It does not measure anything itself. ThemeFade publishes progress as
 * `--page-dark` on the document element and this reads it back, so there is a
 * single source of truth and no chance of the two desyncing. The read is off
 * `documentElement.style` (the inline value ThemeFade writes) rather than
 * getComputedStyle, which keeps the per-frame cost near zero.
 *
 * Text colour is applied through an injected stylesheet rather than through
 * the canvas nodes. Setting a node's textColor to `var(--nav-fg, …)` does not
 * work: Framer accepts the command silently and then normalises the custom
 * property away, resolving it to whatever the fallback evaluated to at parse
 * time. So the canvas nodes keep their real Ink / Ink Muted tokens — which is
 * also the correct light-mode appearance if this override never mounts — and
 * the rules below take over at runtime. `!important` in an author stylesheet
 * outranks the inline colour Framer emits on text, which is the only reason
 * this works; the descendant selectors are ordered so links beat plain text
 * and hover beats both.
 *
 * Ref is forwarded — every working override in Examples.tsx does, and the one
 * that swallowed its ref is on record in CLAUDE.md §8 as a bug.
 */

type RGBA = readonly [number, number, number, number]

const BG_LIGHT: RGBA = [255, 255, 255, 0.72]
const BG_DARK: RGBA = [8, 8, 12, 0.72]

const FG_LIGHT: RGBA = [14, 14, 18, 1] // Ink
const FG_DARK: RGBA = [255, 255, 255, 1]

const FG_MUTED_LIGHT: RGBA = [93, 93, 107, 1] // Ink Muted
const FG_MUTED_DARK: RGBA = [255, 255, 255, 0.62]

const STYLE_ID = "theme-nav-rules"
const NAV_ATTR = "data-theme-nav"

// Injected once per document. Framer writes colour inline on text nodes, so
// only `!important` can take it over.
const RULES = `
[${NAV_ATTR}="1"] p,
[${NAV_ATTR}="1"] span { color: var(--nav-fg) !important; }
[${NAV_ATTR}="1"] a,
[${NAV_ATTR}="1"] a p,
[${NAV_ATTR}="1"] a span { color: var(--nav-fg-muted) !important; }
[${NAV_ATTR}="1"] a:hover,
[${NAV_ATTR}="1"] a:hover p,
[${NAV_ATTR}="1"] a:hover span { color: var(--nav-fg) !important; }
`

const ensureStyles = () => {
    if (document.getElementById(STYLE_ID)) return
    const el = document.createElement("style")
    el.id = STYLE_ID
    el.textContent = RULES
    document.head.appendChild(el)
}

const mix = (a: RGBA, b: RGBA, t: number) => {
    const r = Math.round(a[0] + (b[0] - a[0]) * t)
    const g = Math.round(a[1] + (b[1] - a[1]) * t)
    const bl = Math.round(a[2] + (b[2] - a[2]) * t)
    const al = a[3] + (b[3] - a[3]) * t
    return `rgba(${r}, ${g}, ${bl}, ${al.toFixed(3)})`
}

export function withThemeNav(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef(function ThemeNav(props: any, forwardedRef) {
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
            ensureStyles()
            let frame = 0
            let last = -1

            const tick = () => {
                const node = local.current
                if (node) {
                    if (node.getAttribute(NAV_ATTR) !== "1") {
                        node.setAttribute(NAV_ATTR, "1")
                    }
                    const raw =
                        document.documentElement.style.getPropertyValue(
                            "--page-dark"
                        )
                    const parsed = parseFloat(raw)
                    const p = Number.isFinite(parsed)
                        ? Math.min(1, Math.max(0, parsed))
                        : 0
                    if (p !== last) {
                        last = p
                        node.style.backgroundColor = mix(BG_LIGHT, BG_DARK, p)
                        node.style.setProperty(
                            "--nav-fg",
                            mix(FG_LIGHT, FG_DARK, p)
                        )
                        node.style.setProperty(
                            "--nav-fg-muted",
                            mix(FG_MUTED_LIGHT, FG_MUTED_DARK, p)
                        )
                    }
                }
                frame = requestAnimationFrame(tick)
            }

            frame = requestAnimationFrame(tick)
            return () => cancelAnimationFrame(frame)
        }, [isStatic])

        return <Component {...props} ref={setRefs} />
    })
}
