import { useRef, useState, startTransition } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { useScroll, useMotionValueEvent } from "framer-motion"

interface WordRevealProps {
    text: string
    dimColor: string
    inkColor: string
    font: React.CSSProperties
    style?: React.CSSProperties
}

/**
 * WordReveal — words brighten one by one as the block scrolls through the
 * viewport (scroll-scrubbed reading reveal).
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function WordReveal(props: WordRevealProps) {
    const {
        text = "I'm Vimal, a highly collaborative product designer with a multi-domain exposure and a strong track record.",
        dimColor = "rgba(14, 14, 18, 0.16)",
        inkColor = "#0E0E12",
        font,
    } = props
    const ref = useRef<HTMLDivElement>(null)
    const isStatic = useIsStaticRenderer()
    const [progress, setProgress] = useState(0)

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start 0.92", "start 0.38"],
    })
    useMotionValueEvent(scrollYProgress, "change", (v) => {
        startTransition(() => setProgress(v))
    })

    const words = text.split(/\s+/).filter(Boolean)
    const litCount = isStatic
        ? words.length
        : Math.floor(progress * words.length + 0.0001)
    const partial = isStatic ? 0 : progress * words.length - litCount

    return (
        <div
            ref={ref}
            style={{
                position: "relative",
                width: "100%",
                fontFamily: "'Archivo', sans-serif",
                fontSize: 28,
                fontWeight: 400,
                lineHeight: 1.45,
                letterSpacing: "0em",
                ...font,
                ...props.style,
            }}
        >
            {words.map((word, i) => {
                let color = dimColor
                let opacityBoost = 0
                if (i < litCount) {
                    color = inkColor
                } else if (i === litCount) {
                    opacityBoost = partial
                }
                return (
                    <span
                        key={`${word}-${i}`}
                        style={{
                            color: i === litCount ? inkColor : color,
                            opacity: i === litCount ? 0.16 + opacityBoost * 0.84 : 1,
                            transition: "color 0.18s linear, opacity 0.18s linear",
                        }}
                    >
                        {word}
                        {i < words.length - 1 ? " " : ""}
                    </span>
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
        defaultValue:
            "I'm Vimal, a highly collaborative product designer with a multi-domain exposure and a strong track record.",
    },
    dimColor: {
        type: ControlType.Color,
        title: "Dim",
        defaultValue: "rgba(14, 14, 18, 0.16)",
    },
    inkColor: {
        type: ControlType.Color,
        title: "Ink",
        defaultValue: "#0E0E12",
    },
    font: {
        type: ControlType.Font,
        title: "Font",
        controls: "extended",
        defaultFontType: "sans-serif",
        defaultValue: {
            fontSize: "28px",
            variant: "Regular",
            letterSpacing: "0em",
            lineHeight: "1.45em",
        },
    },
})
