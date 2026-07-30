import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

interface ThemeFadeProps {
    anchorId: string
    lightColor: string
    darkColor: string
    enterAt: number
    band: number
    duration: number
    style?: React.CSSProperties
}

const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/**
 * ThemeFade — the page's light -> dark switch.
 *
 * A fixed, full-viewport, non-interactive backdrop that sits above the page
 * frame's own fill and below every section.
 *
 * **This is a trigger, not a scrub.** An earlier version mapped scroll
 * position straight onto the fade, which meant the value was a pure function
 * of where the page sat — so stopping mid-scroll parked the page on a grey
 * intermediate. Here, crossing the threshold sets a target and the switch runs
 * on its own clock. Stop scrolling and it still completes. Every resting state
 * is fully light or fully dark; there is no way to hold it in between.
 *
 * **Only this element may carry the page colour.** Because the switch is timed
 * rather than scroll-locked, a fast flick can outrun it — the anchor's top edge
 * can arrive while the backdrop is still mid-transition. If the anchor also
 * painted its own opaque fill it would show up as a hard block against a
 * half-transitioned backdrop, which is exactly the bug this arrangement is
 * designed to make impossible. `withThemeSurface` clears the About section's
 * background at runtime so this backdrop is the sole source of colour, and a
 * seam cannot occur at any scroll speed.
 *
 * Built as two stacked layers — a solid light base with a dark sheet fading in
 * over it — rather than by mixing the two colours in JS, because the colour
 * props are usually design tokens arriving as `var(--token-…)` strings that no
 * JS colour parser can read.
 *
 * Progress is measured off the anchor's bounding rect on a
 * requestAnimationFrame loop. It is deliberately NOT a scroll listener:
 * Framer's published pages scroll inside a container and `scroll` does not
 * bubble to `window`, which is what broke withHorizontalRail. A bounding rect
 * is viewport-relative and correct no matter which element scrolls.
 *
 * Publishes the eased value as `--page-dark` on the document element, so
 * `withThemeNav` and `withThemeText` follow this one clock automatically and
 * cannot desync from it.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function ThemeFade(props: ThemeFadeProps) {
    const {
        anchorId = "about",
        lightColor = "#FFFFFF",
        darkColor = "#08080C",
        enterAt = 0.55,
        band = 0.02,
        duration = 700,
    } = props
    const isStatic = useIsStaticRenderer()
    const darkRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (isStatic) return
        const node = darkRef.current
        if (!node) return

        const reduced =
            typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches

        let frame = 0
        let target = 0 // where we're heading: 0 or 1, never anything else
        let value = 0 // current eased output
        let tweenFrom = 0
        let tweenStart = 0
        let started = false
        let written = -1

        // Every breakpoint emits the same elementId, so the document holds
        // three nodes with this id and getElementById would happily return a
        // hidden one. Pick whichever is actually laid out.
        const findAnchor = (): HTMLElement | null => {
            const all = document.querySelectorAll<HTMLElement>(
                `[id="${anchorId}"]`
            )
            for (const el of Array.from(all)) {
                const r = el.getBoundingClientRect()
                if (r.width > 0 && r.height > 0) return el
            }
            return null
        }

        const tick = (now: number) => {
            const anchor = findAnchor()
            if (anchor) {
                const top = anchor.getBoundingClientRect().top
                const vh = window.innerHeight || 1
                // Thresholds are fractions of viewport height, not pixels.
                // Fixed pixels cannot behave consistently across viewports:
                // 300px is a third of a desktop screen but nearly half a
                // phone's, and on phone it exceeded the entire gap between the
                // previous section and this one — so the switch fired before
                // the last card had finished arriving. Ratios make the phone
                // and desktop behave identically in proportional terms.
                const enter = vh * enterAt
                // `band` is the hysteresis: how much further the anchor must
                // travel back before the theme returns to light. Without it,
                // resting on the boundary flaps the switch on and off.
                const exit = vh * (enterAt + Math.max(0, band))
                const next = target === 1 ? (top > exit ? 0 : 1) : top <= enter ? 1 : 0

                if (!started) {
                    // Land on the correct state at mount without animating —
                    // a deep link into the middle of the page must not play
                    // the switch on arrival.
                    started = true
                    target = next
                    value = next
                    tweenFrom = next
                    tweenStart = now
                } else if (next !== target) {
                    // Reverse from wherever the tween actually is, not from 0
                    // or 1, or the page visibly jumps mid-switch.
                    tweenFrom = value
                    tweenStart = now
                    target = next
                }
            }

            const d = reduced ? 0 : duration
            if (d <= 0) {
                value = target
            } else {
                const elapsed = now - tweenStart
                const t = elapsed >= d ? 1 : elapsed <= 0 ? 0 : elapsed / d
                // At t=1 this lands exactly on target, so the resting value is
                // always precisely 0 or 1.
                value = tweenFrom + (target - tweenFrom) * easeInOutCubic(t)
            }

            if (value !== written) {
                written = value
                node.style.opacity = String(value)
                document.documentElement.style.setProperty(
                    "--page-dark",
                    String(value)
                )
            }
            frame = requestAnimationFrame(tick)
        }

        frame = requestAnimationFrame(tick)
        return () => {
            cancelAnimationFrame(frame)
            document.documentElement.style.removeProperty("--page-dark")
        }
    }, [isStatic, anchorId, enterAt, band, duration])

    // On the Framer canvas this would otherwise paint a full-viewport sheet
    // over the editor, so render nothing there.
    if (isStatic) {
        return <div style={{ ...props.style, pointerEvents: "none" }} />
    }

    const layer: React.CSSProperties = {
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
    }

    return (
        <div style={{ ...props.style, pointerEvents: "none" }}>
            <div style={{ ...layer, background: lightColor }} />
            <div
                ref={darkRef}
                style={{ ...layer, background: darkColor, opacity: 0 }}
            />
        </div>
    )
}

addPropertyControls(ThemeFade, {
    anchorId: {
        type: ControlType.String,
        title: "Anchor",
        defaultValue: "about",
        description:
            "elementId of the section that triggers the switch to dark.",
    },
    lightColor: {
        type: ControlType.Color,
        title: "Light",
        defaultValue: "#FFFFFF",
    },
    darkColor: {
        type: ControlType.Color,
        title: "Dark",
        defaultValue: "#08080C",
    },
    enterAt: {
        type: ControlType.Number,
        title: "Fire At",
        min: 0.2,
        max: 2,
        step: 0.05,
        defaultValue: 0.55,
        description:
            "Where the anchor's top edge is when the switch fires, as a share of screen height. 1 = the bottom of the screen; 0.55 is just past halfway up. Higher fires earlier. Scales with the viewport, so phone and desktop match.",
    },
    band: {
        type: ControlType.Number,
        title: "Band",
        min: 0,
        max: 0.5,
        step: 0.01,
        defaultValue: 0.02,
        description:
            "How much further back the anchor must travel before the theme returns to light, as a share of screen height. Kept just off zero so a resting finger jittering a pixel can't flip the theme back and forth; raise it if it ever feels twitchy.",
    },
    duration: {
        type: ControlType.Number,
        title: "Duration",
        min: 0,
        max: 3000,
        step: 50,
        unit: "ms",
        defaultValue: 700,
        description:
            "How long the switch takes. Runs on its own clock — scrolling cannot speed it up, slow it down, or hold it partway.",
    },
})
