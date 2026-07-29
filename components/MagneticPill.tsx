import { useRef } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { motion, useSpring } from "framer-motion"

interface MagneticPillProps {
    label: string
    href: string
    openInNewTab: boolean
    variant: "outline" | "fill" | "glass"
    showArrow: boolean
    font: React.CSSProperties
    textColor: string
    fillColor: string
    lineColor: string
    style?: React.CSSProperties
}

/**
 * MagneticPill — a pill label / button that is magnetically pulled toward the
 * cursor and springs back on leave.
 *
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function MagneticPill(props: MagneticPillProps) {
    const {
        label = "B2B",
        href = "",
        openInNewTab = true,
        variant = "outline",
        showArrow = false,
        font,
        textColor = "#0E0E12",
        fillColor = "#4F46E5",
        lineColor = "rgba(14, 14, 18, 0.18)",
    } = props
    const ref = useRef<HTMLDivElement>(null)
    const isStatic = useIsStaticRenderer()
    const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.6 })
    const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.6 })
    const scale = useSpring(1, { stiffness: 320, damping: 22 })

    function onMove(e: React.MouseEvent) {
        if (isStatic || !ref.current) return
        const rect = ref.current.getBoundingClientRect()
        const dx = e.clientX - (rect.left + rect.width / 2)
        const dy = e.clientY - (rect.top + rect.height / 2)
        x.set(dx * 0.34)
        y.set(dy * 0.42)
        scale.set(1.05)
    }
    function onLeave() {
        x.set(0)
        y.set(0)
        scale.set(1)
    }

    const isFill = variant === "fill"
    const isGlass = variant === "glass"

    const inner = (
        <motion.div
            ref={ref}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            style={{
                x,
                y,
                scale,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                whiteSpace: "nowrap",
                width: "max-content",
                padding: "12px 22px",
                borderRadius: 999,
                cursor: href ? "pointer" : "default",
                userSelect: "none",
                background: isFill
                    ? fillColor
                    : isGlass
                      ? "rgba(255,255,255,0.12)"
                      : "transparent",
                border: `1px solid ${
                    isFill ? "transparent" : isGlass ? "rgba(255,255,255,0.3)" : lineColor
                }`,
                backdropFilter: isGlass ? "blur(10px)" : undefined,
                WebkitBackdropFilter: isGlass ? "blur(10px)" : undefined,
                color: isFill ? "#FFFFFF" : textColor,
                fontFamily: "'Archivo', sans-serif",
                fontSize: 15,
                fontWeight: 500,
                letterSpacing: "0.01em",
                lineHeight: "1em",
                ...font,
            }}
        >
            {label}
            {showArrow && (
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M7 17L17 7M8 7h9v9" />
                </svg>
            )}
        </motion.div>
    )

    return (
        <div style={{ position: "relative", width: "max-content", ...props.style }}>
            {href ? (
                <a
                    href={href}
                    target={openInNewTab ? "_blank" : undefined}
                    rel={openInNewTab ? "noreferrer" : undefined}
                    style={{ textDecoration: "none", display: "inline-block" }}
                >
                    {inner}
                </a>
            ) : (
                inner
            )}
        </div>
    )
}

addPropertyControls(MagneticPill, {
    label: {
        type: ControlType.String,
        title: "Label",
        defaultValue: "B2B",
    },
    href: {
        type: ControlType.Link,
        title: "Link",
    },
    openInNewTab: {
        type: ControlType.Boolean,
        title: "New Tab",
        defaultValue: true,
        hidden: (p) => !p.href,
    },
    variant: {
        type: ControlType.Enum,
        title: "Variant",
        options: ["outline", "fill", "glass"],
        optionTitles: ["Outline", "Fill", "Glass"],
        defaultValue: "outline",
        displaySegmentedControl: true,
    },
    showArrow: {
        type: ControlType.Boolean,
        title: "Arrow",
        defaultValue: false,
    },
    font: {
        type: ControlType.Font,
        title: "Font",
        controls: "extended",
        defaultFontType: "sans-serif",
        defaultValue: {
            fontSize: "15px",
            variant: "Medium",
            letterSpacing: "0.01em",
            lineHeight: "1em",
        },
    },
    textColor: {
        type: ControlType.Color,
        title: "Text",
        defaultValue: "#0E0E12",
    },
    fillColor: {
        type: ControlType.Color,
        title: "Fill",
        defaultValue: "#4F46E5",
        hidden: (p) => p.variant !== "fill",
    },
    lineColor: {
        type: ControlType.Color,
        title: "Border",
        defaultValue: "rgba(14, 14, 18, 0.18)",
        hidden: (p) => p.variant !== "outline",
    },
})
