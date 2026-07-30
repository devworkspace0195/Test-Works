import { useEffect, useMemo, useRef, useState, startTransition } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { useScroll, useMotionValueEvent } from "framer-motion"

interface WordRevealProps {
    text: string
    dimColor: string
    inkColor: string
    dimColorDark: string
    inkColorDark: string
    size: number
    lineHeight: number
    lineGap: number
    readingLine: number
    font: React.CSSProperties
    style?: React.CSSProperties
}

const DEFAULT_TEXT =
    "I'm Vimal, a highly collaborative product designer with a multi-domain exposure and a strong track record."

/**
 * The theme swap happens as a step at the midpoint, not as a colour lerp.
 *
 * That is not a shortcut — a lerp is actively wrong here. The copy travels
 * dark -> light while the backdrop travels light -> dark, so it starts darker
 * than its background and ends lighter, which means the two *must* cross. At
 * the crossing they land on nearly the same grey and the copy disappears; a
 * simulation put them 6/765 apart at p=0.49. No easing curve avoids it,
 * because it is a property of two monotonic ramps moving in opposite
 * directions.
 *
 * Stepping instead means the copy is only ever at one extreme or the other,
 * and 0.5 is the point of maximum worst-case contrast against the backdrop
 * (~118/255 per channel either side of the step). The CSS transition on the
 * spans smooths the swap, with an easing that rushes the ambiguous middle.
 *
 * A useful side effect: values are passed through untouched, so `var(--token-…)`
 * design tokens work with no parsing or resolution machinery at all.
 */
const SWAP_AT = 0.5
const COLOR_TRANSITION =
    "color 0.25s cubic-bezier(0.85, 0, 0.15, 1), opacity 0.18s linear"

/**
 * WordReveal — words brighten one by one as the block scrolls through the
 * viewport (scroll-scrubbed reading reveal).
 *
 * Hard line breaks in `text` are honoured: the copy is split on newlines first
 * and each line renders as its own block, but the reveal counter runs on a
 * single global word index so the scrub carries on unbroken across the break.
 *
 * **Theme-aware.** Two colour pairs are supplied — one for the light page, one
 * for the dark — and the component follows `--page-dark`, the value ThemeFade
 * publishes. Without this the copy would have to be committed to one theme:
 * set light and it disappears once the page goes dark; set dark (as it was)
 * and it disappears whenever the page is still light, which on a fast scroll
 * it briefly is. This is what lets the theme switch fire at the section
 * boundary instead of far enough ahead to hide the problem.
 *
 * The active pair is written to `--wr-dim` / `--wr-ink` custom properties on
 * the root and the word spans reference those. See SWAP_AT for why it steps
 * rather than blends.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function WordReveal(props: WordRevealProps) {
    const {
        text = DEFAULT_TEXT,
        dimColor = "rgba(14, 14, 18, 0.16)",
        inkColor = "#0E0E12",
        dimColorDark = "rgba(255, 255, 255, 0.16)",
        inkColorDark = "#FFFFFF",
        size = 28,
        lineHeight = 1.45,
        lineGap = 0,
        readingLine = 0.75,
        font,
    } = props
    const ref = useRef<HTMLDivElement>(null)
    const isStatic = useIsStaticRenderer()
    const [progress, setProgress] = useState(0)

    // Both edges are referenced to the SAME viewport line. That is what makes
    // the reveal sequential: progress is 0 when this block's top crosses the
    // line and 1 when its bottom does, so the next block cannot start until
    // this one has finished passing.
    //
    // The previous offset pinned both ends to the block's *start* edge
    // (`["start 0.92", "start 0.38"]`), which gave every block the same fixed
    // 0.54-viewport window no matter how tall it was. Adjacent paragraphs sit
    // far closer together than that, so their windows overlapped ~60% and
    // several paragraphs brightened at once.
    //
    // Tying the window to the block's own height also makes the reveal rate
    // proportional to its length, which is what reads as line-by-line.
    // Memoised because useScroll re-subscribes when the offset identity
    // changes, and a fresh array every render would churn that subscription.
    const offset = useMemo(
        () => [`start ${readingLine}`, `end ${readingLine}`] as const,
        [readingLine]
    )
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: offset as unknown as any,
    })
    useMotionValueEvent(scrollYProgress, "change", (v) => {
        startTransition(() => setProgress(v))
    })

    // Follow the page theme: swap the colour pair as --page-dark crosses the
    // midpoint. Writes custom properties rather than React state, because a
    // per-frame setState would re-render every word on every frame.
    useEffect(() => {
        if (isStatic) return
        const root = ref.current
        if (!root) return

        let frame = 0
        let lastDark: boolean | null = null
        const tick = () => {
            const raw =
                document.documentElement.style.getPropertyValue("--page-dark")
            const parsed = parseFloat(raw)
            const p = Number.isFinite(parsed) ? parsed : 0
            const dark = p >= SWAP_AT
            if (dark !== lastDark) {
                lastDark = dark
                root.style.setProperty("--wr-dim", dark ? dimColorDark : dimColor)
                root.style.setProperty("--wr-ink", dark ? inkColorDark : inkColor)
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [isStatic, dimColor, inkColor, dimColorDark, inkColorDark])

    // Split on hard newlines first, then words within each line. `start` is the
    // running global word index, which is what keeps the reveal continuous.
    let cursor = 0
    const lines = String(text ?? "")
        .split(/\r?\n/)
        .map((line) => {
            const words = line.split(/\s+/).filter(Boolean)
            const start = cursor
            cursor += words.length
            return { words, start }
        })
    const totalWords = cursor

    const litCount = isStatic
        ? totalWords
        : Math.floor(progress * totalWords + 0.0001)
    const partial = isStatic ? 0 : progress * totalWords - litCount

    // `font` may still carry fontSize/lineHeight/letterSpacing from when this
    // control was `extended`. Strip them so the explicit props below are the
    // only source of truth for size — otherwise the spread would win and the
    // Size control would silently do nothing.
    const {
        fontSize: _ignoredSize,
        lineHeight: _ignoredLeading,
        ...fontRest
    } = (font || {}) as React.CSSProperties

    return (
        <div
            ref={ref}
            style={
                {
                    position: "relative",
                    width: "100%",
                    fontFamily: "'Archivo', sans-serif",
                    fontWeight: 400,
                    letterSpacing: "0em",
                    // Seed the vars with the light pair. This is what the
                    // Framer canvas renders, and it is also the correct value
                    // before the blend loop's first frame.
                    "--wr-dim": dimColor,
                    "--wr-ink": inkColor,
                    ...fontRest,
                    ...props.style,
                    fontSize: size,
                    lineHeight,
                } as React.CSSProperties
            }
        >
            {lines.map(({ words, start }, lineIndex) => {
                // A blank line is a deliberate stanza space.
                if (words.length === 0) {
                    return (
                        <div
                            key={`blank-${lineIndex}`}
                            style={{ height: size * lineHeight }}
                            aria-hidden
                        />
                    )
                }
                return (
                    <div
                        key={`line-${lineIndex}`}
                        style={{
                            marginTop: lineIndex === 0 ? 0 : lineGap,
                        }}
                    >
                        {words.map((word, wordIndex) => {
                            const i = start + wordIndex
                            const lit = i < litCount
                            const current = i === litCount
                            return (
                                <span
                                    key={`${word}-${i}`}
                                    style={{
                                        color:
                                            lit || current
                                                ? "var(--wr-ink)"
                                                : "var(--wr-dim)",
                                        opacity: current
                                            ? 0.16 + partial * 0.84
                                            : 1,
                                        transition: COLOR_TRANSITION,
                                    }}
                                >
                                    {word}
                                    {wordIndex < words.length - 1 ? " " : ""}
                                </span>
                            )
                        })}
                    </div>
                )
            })}
        </div>
    )
}

addPropertyControls(WordReveal, {
    text: {
        type: ControlType.String,
        title: "Text",
        displayTextArea: true,
        description:
            "Press Enter for a hard line break. Leave a blank line for a stanza space.",
        defaultValue: DEFAULT_TEXT,
    },
    size: {
        type: ControlType.Number,
        title: "Size",
        min: 12,
        max: 96,
        step: 1,
        unit: "px",
        displayStepper: true,
        defaultValue: 28,
    },
    lineHeight: {
        type: ControlType.Number,
        title: "Leading",
        min: 1,
        max: 2.2,
        step: 0.05,
        defaultValue: 1.45,
    },
    lineGap: {
        type: ControlType.Number,
        title: "Line Gap",
        min: 0,
        max: 48,
        step: 2,
        unit: "px",
        defaultValue: 0,
        description: "Extra space between hard line breaks only.",
    },
    readingLine: {
        type: ControlType.Number,
        title: "Reading Line",
        min: 0.4,
        max: 0.95,
        step: 0.01,
        defaultValue: 0.75,
        description:
            "Height on screen where words brighten as they pass, as a share of screen height. 0.75 is the lower third. Lower makes the effect more pronounced; higher brightens text sooner after it appears.",
    },
    dimColor: {
        type: ControlType.Color,
        title: "Dim",
        defaultValue: "rgba(14, 14, 18, 0.16)",
        description: "Unread words while the page is light.",
    },
    inkColor: {
        type: ControlType.Color,
        title: "Ink",
        defaultValue: "#0E0E12",
        description: "Read words while the page is light.",
    },
    dimColorDark: {
        type: ControlType.Color,
        title: "Dim Dark",
        defaultValue: "rgba(255, 255, 255, 0.16)",
        description: "Unread words once the page has switched to dark.",
    },
    inkColorDark: {
        type: ControlType.Color,
        title: "Ink Dark",
        defaultValue: "#FFFFFF",
        description: "Read words once the page has switched to dark.",
    },
    font: {
        type: ControlType.Font,
        title: "Font",
        controls: "basic",
        defaultFontType: "sans-serif",
    },
})
