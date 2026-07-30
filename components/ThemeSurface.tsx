import type { ComponentType } from "react"
import { forwardRef, useEffect, useRef } from "react"
import { useIsStaticRenderer } from "framer"

/**
 * withThemeSurface — hands a section's background over to ThemeFade.
 *
 * Applied to the About section. At runtime it clears the element's own
 * background so the fixed backdrop shows through and is the **only** thing on
 * the page carrying the light/dark colour.
 *
 * That single-source rule is what makes the switch safe. ThemeFade runs on a
 * timer rather than on scroll position, so a fast flick can outrun it and put
 * this section's top edge on screen while the backdrop is still transitioning.
 * If the section painted its own opaque dark fill it would appear as a hard
 * black block against a half-transitioned backdrop — the exact defect this
 * arrangement removes. With nothing but the backdrop painting, a seam cannot
 * occur at any scroll speed.
 *
 * Done as an override rather than by setting fill="null" on the canvas for one
 * reason: `useIsStaticRenderer()` makes it a no-op in the Framer editor, so the
 * section keeps its Surface Dark fill there and stays visible and editable.
 * Clearing the fill outright would leave white type on the white page frame.
 *
 * Scrolling back up is safe without any extra handling: the switch returns to
 * light only once this section's top edge is back below the fold, so its
 * light-coloured type is never stranded on a lightening background.
 *
 * Ref is forwarded — CLAUDE.md §8 records the override that swallowed its ref.
 */
export function withThemeSurface(
    Component: ComponentType<any>
): ComponentType<any> {
    return forwardRef(function ThemeSurface(props: any, forwardedRef) {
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
            const node = local.current
            if (!node) return

            // Framer re-applies the canvas fill on its own re-renders, so this
            // is held open on a rAF loop rather than set once on mount.
            let frame = 0
            const tick = () => {
                const el = local.current
                if (el && el.style.backgroundColor !== "transparent") {
                    el.style.backgroundColor = "transparent"
                }
                frame = requestAnimationFrame(tick)
            }
            frame = requestAnimationFrame(tick)
            return () => {
                cancelAnimationFrame(frame)
                if (local.current)
                    local.current.style.removeProperty("background-color")
            }
        }, [isStatic])

        return <Component {...props} ref={setRefs} />
    })
}
