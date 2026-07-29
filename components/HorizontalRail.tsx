import { forwardRef, useEffect, useRef, useState } from "react"
import type { ComponentType } from "react"
import { useIsStaticRenderer } from "framer"

/**
 * withHorizontalRail — wraps a canvas frame whose children should scroll
 * sideways, Mercury-style. The wrapped node stays fully canvas-editable; this
 * override only supplies the pin-and-translate behaviour around it.
 *
 * Pinned mode uses CSS `position: sticky` plus a transform. It does NOT
 * intercept wheel events, so native scroll momentum, trackpad inertia,
 * keyboard paging and the scrollbar all keep working, and the pin releases
 * cleanly once the last card lands.
 *
 * On touch, reduced motion, or narrow viewports it degrades to a native
 * side-swipe rail with scroll snapping — pinning a touchscreen makes the page
 * feel broken.
 *
 * IMPORTANT — two things here are load-bearing, both learned the hard way:
 *
 * 1. Progress is read from a rAF loop, NOT a scroll listener. Framer's
 *    published pages scroll inside a container element, and `scroll` events do
 *    not bubble, so a `window`-level listener never fires. A viewport-relative
 *    `getBoundingClientRect()` is correct no matter which element scrolls.
 * 2. This returns `forwardRef` and passes `ref` through, matching every
 *    working override in `Examples.tsx`.
 */

const CONTENT_WIDTH = 1140
const PHONE_BREAKPOINT = 810
const SWIPE_BELOW = 1000
const RAIL_CLASS = "vm-rail-track"

function clamp(v: number, lo: number, hi: number): number {
    return v < lo ? lo : v > hi ? hi : v
}

/**
 * Left edge of the page's shared 1140px content column. Every other section
 * reaches it via 24px section padding (20px on phone) around a 1140px inner,
 * which resolves to this. Card 01 must land on the same edge as the heading.
 */
function contentPad(viewportWidth: number): number {
    const minPad = viewportWidth < PHONE_BREAKPOINT ? 20 : 24
    return Math.max(minPad, Math.round((viewportWidth - CONTENT_WIDTH) / 2))
}

export function withHorizontalRail(Component: ComponentType): ComponentType {
    return forwardRef(function HorizontalRail(props: any, ref) {
        const outerRef = useRef<HTMLDivElement>(null)
        const trackRef = useRef<HTMLDivElement>(null)

        const isStatic = useIsStaticRenderer()
        const [pinned, setPinned] = useState(false)
        const [pad, setPad] = useState(24)
        const [scrollable, setScrollable] = useState(0)
        const [viewportH, setViewportH] = useState(0)
        const [progress, setProgress] = useState(0)

        // ── Measure: mode, content padding, and how far the rail must travel.
        useEffect(() => {
            if (typeof window === "undefined" || isStatic) return

            let timer = 0
            let frame = 0

            function measure() {
                const vw = window.innerWidth
                const coarse = window.matchMedia("(pointer: coarse)").matches
                const reduced = window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches

                // Measure the Framer node itself. `track.scrollWidth` reads 0
                // if it is sampled before the node has laid out, which silently
                // drops the rail into swipe mode forever.
                const inner = trackRef.current
                    ? (trackRef.current.firstElementChild as HTMLElement | null)
                    : null
                const contentW = inner
                    ? inner.getBoundingClientRect().width
                    : 0
                const p = contentPad(vw)

                setPad(p)
                setViewportH(window.innerHeight)
                setPinned(!coarse && !reduced && vw >= SWIPE_BELOW)
                setScrollable(
                    Math.max(0, Math.round(contentW + p * 2 - vw))
                )
            }

            measure()
            // Re-measure after layout/fonts settle so `scrollable` can't stick at 0.
            frame = requestAnimationFrame(measure)
            timer = window.setTimeout(measure, 400)

            window.addEventListener("resize", measure)
            const ro = new ResizeObserver(measure)
            const inner = trackRef.current
                ? (trackRef.current.firstElementChild as HTMLElement | null)
                : null
            if (inner) ro.observe(inner)

            return () => {
                window.removeEventListener("resize", measure)
                ro.disconnect()
                if (frame) cancelAnimationFrame(frame)
                if (timer) clearTimeout(timer)
            }
        }, [isStatic])

        const usePin = pinned && scrollable > 0 && !isStatic

        // ── Drive the rail from a rAF loop while the section is on screen.
        // Deliberately not a scroll listener: see the note at the top.
        useEffect(() => {
            if (typeof window === "undefined" || !usePin) {
                setProgress(0)
                return
            }

            let alive = true
            let inView = false
            let frame = 0

            function tick() {
                frame = 0
                if (!alive) return
                const outer = outerRef.current
                if (outer && scrollable > 0) {
                    const rect = outer.getBoundingClientRect()
                    setProgress(clamp(-rect.top / scrollable, 0, 1))
                }
                if (inView) frame = requestAnimationFrame(tick)
            }

            function start() {
                if (inView && !frame) frame = requestAnimationFrame(tick)
            }

            const io = new IntersectionObserver(
                (entries) => {
                    inView = entries[0] ? entries[0].isIntersecting : false
                    start()
                },
                { rootMargin: "150px" }
            )
            if (outerRef.current) io.observe(outerRef.current)

            // Restart nudge, capture-phase so it fires for container scrolling
            // too — the convention every working override here uses.
            document.addEventListener("scroll", start, {
                passive: true,
                capture: true,
            })

            tick()

            return () => {
                alive = false
                io.disconnect()
                document.removeEventListener("scroll", start, {
                    capture: true,
                } as any)
                if (frame) cancelAnimationFrame(frame)
            }
        }, [usePin, scrollable])

        const activeIndex = Math.min(3, Math.round(progress * 3))

        const track = (
            <div
                ref={trackRef}
                className={RAIL_CLASS}
                style={{
                    display: "flex",
                    width: "max-content",
                    paddingLeft: pad,
                    paddingRight: pad,
                    transform: usePin
                        ? `translate3d(${-progress * scrollable}px, 0, 0)`
                        : undefined,
                    willChange: usePin ? "transform" : undefined,
                }}
            >
                <Component ref={ref} {...props} />
            </div>
        )

        // `start`, not `center`: with mandatory snapping the browser cannot
        // centre the first card (it sits at the scroll origin) and snaps past
        // it, so the rail would open on card 02. `scroll-padding-left` keeps
        // the content-column inset visible when snapped.
        const snapCSS = `.${RAIL_CLASS} > * > * { scroll-snap-align: start; }`

        // Touch / reduced motion / narrow / canvas: a plain side-swipeable
        // rail. The page never pins.
        if (!usePin) {
            return (
                <div ref={outerRef} style={{ position: "relative", width: "100%" }}>
                    <style>{snapCSS}</style>
                    <div
                        style={{
                            width: "100%",
                            overflowX: "auto",
                            overflowY: "hidden",
                            scrollSnapType: "x mandatory",
                            scrollPaddingLeft: pad,
                            WebkitOverflowScrolling: "touch",
                        }}
                    >
                        {track}
                    </div>
                </div>
            )
        }

        return (
            <div
                ref={outerRef}
                style={{
                    position: "relative",
                    width: "100%",
                    height: viewportH + scrollable,
                }}
            >
                <style>{snapCSS}</style>
                <div
                    style={{
                        position: "sticky",
                        top: 0,
                        height: "100vh",
                        width: "100%",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        gap: 40,
                    }}
                >
                    {track}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 20,
                            paddingLeft: pad,
                            paddingRight: pad,
                        }}
                    >
                        <span
                            style={{
                                fontFamily: "Archivo, sans-serif",
                                fontWeight: 500,
                                fontSize: 13,
                                letterSpacing: "0.14em",
                                textTransform: "uppercase",
                                color: "rgb(93, 93, 107)",
                                fontVariantNumeric: "tabular-nums",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {String(activeIndex + 1).padStart(2, "0")} / 04
                        </span>
                        <span
                            style={{
                                position: "relative",
                                flex: 1,
                                maxWidth: 240,
                                height: 2,
                                borderRadius: 2,
                                background: "rgba(14, 14, 18, 0.1)",
                                overflow: "hidden",
                            }}
                        >
                            <span
                                style={{
                                    position: "absolute",
                                    inset: 0,
                                    transformOrigin: "left center",
                                    transform: `scaleX(${Math.max(0.02, progress)})`,
                                    background: "rgb(79, 70, 229)",
                                }}
                            />
                        </span>
                    </div>
                </div>
            </div>
        )
    }) as unknown as ComponentType
}
