import { useEffect, useMemo, useRef, useState } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import {
    motion,
    useAnimationFrame,
    useMotionValue,
    useScroll,
    useTransform,
} from "framer-motion"

/* ------------------------------------------------------------------ *
 * Logo glyphs — real brand marks, in colour.
 *
 * Each path carries its own `fill`, so multi-colour marks (Figma, Notion,
 * After Effects) render properly instead of collapsing to a silhouette.
 * Where a brand publishes a dark-background variant, that is the one used:
 * the stage is near-black, and the light variants are invisible on it.
 *
 * Cursor and OpenAI are officially monochrome — their true mark on a dark
 * field IS white. Rather than invent a colour for them, every chip's glass
 * is tinted with the tool's brand hue (see `tint`), so all eight read as
 * branded without falsifying two logos.
 *
 * Inlined deliberately — no runtime network dependency.
 *   figma, framer_dark, claude-ai-icon, cursor_dark,
 *   openai_dark, notion, after-effects   ← svgl.app
 *   miro                                 ← cdn.simpleicons.org
 *     (openai, cursor, miro and all adobe slugs are 404 on simpleicons —
 *      trademark removals. Don't retry them, use svgl.)
 * ------------------------------------------------------------------ */

interface Glyph {
    viewBox: string
    paths: { d: string; fill: string }[]
}

const LOGOS: Record<string, Glyph> = {
    figma: {
        viewBox: "0 0 54 80",
        paths: [
            {
                fill: "#0ACF83",
                d: "M13.3333 80.0002C20.6933 80.0002 26.6667 74.0268 26.6667 66.6668V53.3335H13.3333C5.97333 53.3335 0 59.3068 0 66.6668C0 74.0268 5.97333 80.0002 13.3333 80.0002Z",
            },
            {
                fill: "#A259FF",
                d: "M0 39.9998C0 32.6398 5.97333 26.6665 13.3333 26.6665H26.6667V53.3332H13.3333C5.97333 53.3332 0 47.3598 0 39.9998Z",
            },
            {
                fill: "#F24E1E",
                d: "M0 13.3333C0 5.97333 5.97333 0 13.3333 0H26.6667V26.6667H13.3333C5.97333 26.6667 0 20.6933 0 13.3333Z",
            },
            {
                fill: "#FF7262",
                d: "M26.6667 0H40.0001C47.3601 0 53.3334 5.97333 53.3334 13.3333C53.3334 20.6933 47.3601 26.6667 40.0001 26.6667H26.6667V0Z",
            },
            {
                fill: "#1ABCFE",
                d: "M53.3334 39.9998C53.3334 47.3598 47.3601 53.3332 40.0001 53.3332C32.6401 53.3332 26.6667 47.3598 26.6667 39.9998C26.6667 32.6398 32.6401 26.6665 40.0001 26.6665C47.3601 26.6665 53.3334 32.6398 53.3334 39.9998Z",
            },
        ],
    },
    framer: {
        viewBox: "0 0 256 384",
        paths: [
            {
                fill: "#FFFFFF",
                d: "M0 0h256v128H128L0 0Zm0 128h128l128 128H128v128L0 256V128Z",
            },
        ],
    },
    claude: {
        viewBox: "0 0 256 257",
        paths: [
            {
                fill: "#D97757",
                d: "m50.228 170.321 50.357-28.257.843-2.463-.843-1.361h-2.462l-8.426-.518-28.775-.778-24.952-1.037-24.175-1.296-6.092-1.297L0 125.796l.583-3.759 5.12-3.434 7.324.648 16.202 1.101 24.304 1.685 17.629 1.037 26.118 2.722h4.148l.583-1.685-1.426-1.037-1.101-1.037-25.147-17.045-27.22-18.017-14.258-10.37-7.713-5.25-3.888-4.925-1.685-10.758 7-7.713 9.397.649 2.398.648 9.527 7.323 20.35 15.75L94.817 91.9l3.889 3.24 1.555-1.102.195-.777-1.75-2.917-14.453-26.118-15.425-26.572-6.87-11.018-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0 82.05 1.426l4.472 3.888 6.61 15.101 10.694 23.786 16.591 32.34 4.861 9.592 2.592 8.879.973 2.722h1.685v-1.556l1.36-18.211 2.528-22.36 2.463-28.776.843-8.1 4.018-9.722 7.971-5.25 6.222 2.981 5.12 7.324-.713 4.73-3.046 19.768-5.962 30.98-3.889 20.739h2.268l2.593-2.593 10.499-13.934 17.628-22.036 7.778-8.749 9.073-9.657 5.833-4.601h11.018l8.1 12.055-3.628 12.443-11.342 14.388-9.398 12.184-13.48 18.147-8.426 14.518.778 1.166 2.01-.194 30.46-6.481 16.462-2.982 19.637-3.37 8.88 4.148.971 4.213-3.5 8.62-20.998 5.184-24.628 4.926-36.682 8.685-.454.324.519.648 16.526 1.555 7.065.389h17.304l32.21 2.398 8.426 5.574 5.055 6.805-.843 5.184-12.962 6.611-17.498-4.148-40.83-9.721-14-3.5h-1.944v1.167l11.666 11.406 21.387 19.314 26.767 24.887 1.36 6.157-3.434 4.86-3.63-.518-23.526-17.693-9.073-7.972-20.545-17.304h-1.36v1.814l4.73 6.935 25.017 37.59 1.296 11.536-1.814 3.76-6.481 2.268-7.13-1.297-14.647-20.544-15.1-23.138-12.185-20.739-1.49.843-7.194 77.448-3.37 3.953-7.778 2.981-6.48-4.925-3.436-7.972 3.435-15.749 4.148-20.544 3.37-16.333 3.046-20.285 1.815-6.74-.13-.454-1.49.194-15.295 20.999-23.267 31.433-18.406 19.702-4.407 1.75-7.648-3.954.713-7.064 4.277-6.286 25.47-32.405 15.36-20.092 9.917-11.6-.065-1.686h-.583L44.07 198.125l-12.055 1.555-5.185-4.86.648-7.972 2.463-2.593 20.35-13.999-.064.065Z",
            },
        ],
    },
    cursor: {
        viewBox: "0 0 466.73 532.09",
        paths: [
            {
                fill: "#EDECEC",
                d: "M457.43,125.94L244.42,2.96c-6.84-3.95-15.28-3.95-22.12,0L9.3,125.94c-5.75,3.32-9.3,9.46-9.3,16.11v247.99c0,6.65,3.55,12.79,9.3,16.11l213.01,122.98c6.84,3.95,15.28,3.95,22.12,0l213.01-122.98c5.75-3.32,9.3-9.46,9.3-16.11v-247.99c0-6.65-3.55-12.79-9.3-16.11h-.01ZM444.05,151.99l-205.63,356.16c-1.39,2.4-5.06,1.42-5.06-1.36v-233.21c0-4.66-2.49-8.97-6.53-11.31L24.87,145.67c-2.4-1.39-1.42-5.06,1.36-5.06h411.26c5.84,0,9.49,6.33,6.57,11.39h-.01Z",
            },
        ],
    },
    openai: {
        viewBox: "0 0 256 260",
        paths: [
            {
                fill: "#FFFFFF",
                d: "M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z",
            },
        ],
    },
    notion: {
        viewBox: "0 0 256 268",
        paths: [
            {
                fill: "#FFFFFF",
                d: "M16.092 11.538 164.09.608c18.179-1.56 22.85-.508 34.28 7.801l47.243 33.282C253.406 47.414 256 48.975 256 55.207v182.527c0 11.439-4.155 18.205-18.696 19.24L65.44 267.378c-10.913.517-16.11-1.043-21.825-8.327L8.826 213.814C2.586 205.487 0 199.254 0 191.97V29.726c0-9.352 4.155-17.153 16.092-18.188Z",
            },
            {
                fill: "#000000",
                d: "M164.09.608 16.092 11.538C4.155 12.573 0 20.374 0 29.726v162.245c0 7.284 2.585 13.516 8.826 21.843l34.789 45.237c5.715 7.284 10.912 8.844 21.825 8.327l171.864-10.404c14.532-1.035 18.696-7.801 18.696-19.24V55.207c0-5.911-2.336-7.614-9.21-12.66l-1.185-.856L198.37 8.409C186.94.1 182.27-.952 164.09.608ZM69.327 52.22c-14.033.945-17.216 1.159-25.186-5.323L23.876 30.778c-2.06-2.086-1.026-4.69 4.163-5.207l142.274-10.395c11.947-1.043 18.17 3.12 22.842 6.758l24.401 17.68c1.043.525 3.638 3.637.517 3.637L71.146 52.095l-1.819.125Zm-16.36 183.954V81.222c0-6.767 2.077-9.887 8.3-10.413L230.02 60.93c5.724-.517 8.31 3.12 8.31 9.879v153.917c0 6.767-1.044 12.49-10.387 13.008l-161.487 9.361c-9.343.517-13.489-2.594-13.489-10.921ZM212.377 89.53c1.034 4.681 0 9.362-4.681 9.897l-7.783 1.542v114.404c-6.758 3.637-12.981 5.715-18.18 5.715-8.308 0-10.386-2.604-16.609-10.396l-50.898-80.079v77.476l16.1 3.646s0 9.362-12.989 9.362l-35.814 2.077c-1.043-2.086 0-7.284 3.63-8.318l9.351-2.595V109.823l-12.98-1.052c-1.044-4.68 1.55-11.439 8.826-11.965l38.426-2.585 52.958 81.113v-71.76l-13.498-1.552c-1.043-5.733 3.111-9.896 8.3-10.404l35.84-2.087Z",
            },
        ],
    },
    miro: {
        viewBox: "0 0 24 24",
        paths: [
            {
                fill: "#FFD02F",
                d: "M17.392 0H13.9L17 4.808 10.444 0H6.949l3.102 6.3L3.494 0H0l3.05 8.131L0 24h3.494L10.05 6.985 6.949 24h3.494L17 5.494 13.899 24h3.493L24 3.672 17.392 0z",
            },
        ],
    },
    aftereffects: {
        viewBox: "0 0 83 80",
        paths: [
            {
                fill: "#00005B",
                d: "M67.5214 0H14.5299C6.50526 0 0 6.50526 0 14.5299V65.4701C0 73.4947 6.50526 80 14.5299 80H67.5214C75.546 80 82.0513 73.4947 82.0513 65.4701V14.5299C82.0513 6.50526 75.546 0 67.5214 0Z",
            },
            {
                fill: "#9999FF",
                d: "M32.9624 47.8634H20.2474L17.6604 55.915C17.6252 56.0616 17.54 56.1913 17.4194 56.2817C17.2988 56.3721 17.1504 56.4177 16.9999 56.4104H10.5599C10.1927 56.4104 10.0642 56.2086 10.1746 55.805L21.1832 24.2314C21.2932 23.9012 21.4034 23.5783 21.5134 23.156C21.6576 22.4216 21.7313 21.6752 21.7336 20.9268C21.7261 20.8745 21.731 20.8212 21.7477 20.771C21.7644 20.7209 21.7926 20.6753 21.83 20.6379C21.8674 20.6005 21.9129 20.5723 21.9631 20.5556C22.0132 20.5389 22.0666 20.534 22.1189 20.5415H30.8708C31.127 20.5415 31.2738 20.6332 31.3111 20.8168L43.8058 55.86C43.9158 56.2272 43.8057 56.4107 43.4756 56.4104H36.32C36.1971 56.4241 36.0734 56.3925 35.9721 56.3216C35.8708 56.2507 35.7988 56.1453 35.7696 56.0251L32.9624 47.8634ZM22.2291 41.0745H30.9258C30.7056 40.3409 30.4487 39.5152 30.1551 38.5975C29.861 37.6807 29.5491 36.6991 29.2194 35.6527C28.8892 34.607 28.559 33.5611 28.2287 32.5153C27.8985 31.4695 27.5957 30.4604 27.3204 29.4879C27.0453 28.5161 26.7976 27.6263 26.5774 26.8184H26.5223C26.2126 28.305 25.8268 29.7747 25.3664 31.2218C24.8521 32.8731 24.3292 34.5611 23.7977 36.2857C23.2654 38.011 22.7425 39.6072 22.2291 41.0745Z",
            },
            {
                fill: "#9999FF",
                d: "M64.0619 44.7295H53.2185C53.3513 45.8024 53.7076 46.8355 54.2644 47.7622C54.8799 48.6798 55.7504 49.3973 56.7687 49.8263C58.1487 50.4234 59.6413 50.716 61.1447 50.684C62.3374 50.6611 63.5256 50.5306 64.6949 50.2942C65.7407 50.153 66.7656 49.8858 67.7473 49.4985C67.9304 49.3523 68.0226 49.4435 68.0226 49.7737V55.0028C68.0316 55.1452 68.0031 55.2876 67.9399 55.4156C67.8769 55.5157 67.7923 55.6003 67.6922 55.6632C66.6033 56.1456 65.4574 56.4869 64.2821 56.6791C62.6854 56.979 61.0627 57.1173 59.4383 57.092C56.8323 57.092 54.6489 56.6883 52.8882 55.881C51.2236 55.1477 49.7535 54.0357 48.5949 52.6335C47.5127 51.3123 46.7077 49.7866 46.228 48.1475C45.753 46.5297 45.512 44.8522 45.5125 43.1661C45.5074 41.3251 45.7954 39.4949 46.3657 37.7444C46.9149 36.0369 47.7834 34.4492 48.9252 33.0658C50.0513 31.6985 51.4595 30.5908 53.0534 29.8182C54.6677 29.0296 56.5761 28.7466 58.7778 28.7466C60.6037 28.7005 62.4173 29.0576 64.0894 29.7924C65.4955 30.3921 66.7333 31.3269 67.6947 32.5153C68.5965 33.679 69.2859 34.9927 69.7313 36.3959C70.165 37.7481 70.3878 39.1591 70.3918 40.5791C70.3918 41.3867 70.3643 42.1206 70.3092 42.7808C70.2543 43.4413 70.2084 43.9183 70.1716 44.2119C70.1574 44.3333 70.099 44.4452 70.0077 44.5263C69.9163 44.6075 69.7984 44.6523 69.6762 44.6523C69.456 44.6523 69.0799 44.6798 68.5479 44.7349C68.0155 44.7899 67.355 44.8266 66.5664 44.8449C65.7768 44.8638 64.9426 44.7295 64.0619 44.7295ZM53.2185 39.7153H60.4291C61.3098 39.7153 61.9611 39.7061 62.383 39.6878C62.6654 39.6595 62.938 39.5692 63.1813 39.4232V39.0929C63.1702 38.6624 63.096 38.2359 62.9611 37.827C62.6641 36.8879 62.0671 36.0723 61.2616 35.5055C60.4561 34.9387 59.4869 34.652 58.5027 34.6895C57.5764 34.6335 56.6538 34.8483 55.8474 35.3077C55.0411 35.7671 54.3858 36.4511 53.9616 37.2765C53.5845 38.0442 53.3336 38.8677 53.2185 39.7153Z",
            },
        ],
    },
}

const LOGO_KEYS = Object.keys(LOGOS)

interface Tool {
    name: string
    logo: string
    tint: string
    image?: { src: string } | string
    link?: string
}

/* `tint` is the tool's brand hue. It colours the chip's glass and border —
 * it is NOT applied to the glyph, which keeps its real brand fills. */
const DEFAULT_TOOLS: Tool[] = [
    { name: "Figma", logo: "figma", tint: "#A259FF" },
    { name: "Framer", logo: "framer", tint: "#0055FF" },
    { name: "Claude", logo: "claude", tint: "#D97757" },
    { name: "Cursor", logo: "cursor", tint: "#EDECEC" },
    { name: "ChatGPT", logo: "openai", tint: "#10A37F" },
    { name: "Notion", logo: "notion", tint: "#FFFFFF" },
    { name: "Miro", logo: "miro", tint: "#FFD02F" },
    { name: "After Effects", logo: "aftereffects", tint: "#9999FF" },
]

/* A gentle symmetric curve. Deliberately NOT an expo-out like
 * [0.22, 1, 0.36, 1] — that covers most of its distance in the first third
 * and lands hard, which is what made this section read snappy and tacky.
 * Everything here should ease in gradually and settle, never arrive. */
const EASE: [number, number, number, number] = [0.33, 0, 0.2, 1]

const TAU = Math.PI * 2

const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Deterministic PRNG so the static frame and the live first frame agree. */
function mulberry32(seed: number) {
    let a = seed
    return () => {
        a |= 0
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function srcOf(img?: { src: string } | string): string | undefined {
    if (!img) return undefined
    return typeof img === "string" ? img : img.src
}

/** Framer's Color control hands back hex OR rgb()/rgba(). Normalise both. */
function toRGB(color: string): [number, number, number] {
    const c = String(color || "").trim()
    if (c.startsWith("#")) {
        const hex = c.slice(1)
        const full =
            hex.length === 3 || hex.length === 4
                ? hex
                      .slice(0, 3)
                      .split("")
                      .map((ch) => ch + ch)
                      .join("")
                : hex.slice(0, 6)
        const n = parseInt(full, 16)
        if (!isFinite(n)) return [255, 255, 255]
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    }
    const m = c.match(/(\d+(?:\.\d+)?)/g)
    if (m && m.length >= 3)
        return [parseFloat(m[0]), parseFloat(m[1]), parseFloat(m[2])]
    return [255, 255, 255]
}

const rgba = (color: string, a: number) => {
    const [r, g, b] = toRGB(color)
    return `rgba(${r}, ${g}, ${b}, ${a})`
}

/* ------------------------------------------------------------------ *
 * Geometry — derived from the measured width, never hard-coded per
 * breakpoint. A fixed layout that only suits one breakpoint is the exact
 * failure mode that made the hero particle field look broken on desktop.
 * ------------------------------------------------------------------ */
interface Geometry {
    rx: number
    ry: number
    chip: number
    title: number
    titleMax: number
}

function geometryFor(w: number, h: number, chipScale: number): Geometry {
    const t = clamp((w - 360) / (1440 - 360), 0, 1)
    const chip = lerp(44, 64, t) * chipScale
    // Keep the ring inside the stage no matter how narrow it gets.
    const rx = Math.min(lerp(150, 440, t), w / 2 - chip / 2 - 16)
    const ry = Math.min(lerp(96, 172, t), h / 2 - chip / 2 - 20)
    return {
        rx: Math.max(70, rx),
        ry: Math.max(56, ry),
        chip,
        title: lerp(32, 78, t),
        // Wrap the headline before it can reach the side chips.
        titleMax: Math.max(200, rx * 2 - chip - 28),
    }
}

interface OrbitAliveProps {
    heading: string
    accentWord: string
    font: React.CSSProperties
    titleScale: number
    titleLeading: number
    titleTracking: string
    tools: Tool[]
    bgColor: string
    bloomColor: string
    ringOpacity: number
    chipScale: number
    idleSpeed: number
    scrollSweep: number
    dotIntensity: number
    dotSize: number
    dotColor: string
    dotAccent: string
    style?: React.CSSProperties
}

/**
 * OrbitAlive — the "Made alive with" stage. Tool chips orbit an elliptical
 * ring around the headline; the ring rotates with scroll and keeps drifting
 * when the page is still. A Mercury-style constellation fills the field
 * behind them, densest in a band along the orbit path.
 *
 * DOM + framer-motion rather than canvas, so the logos stay crisp, chips stay
 * hoverable, and the section actually renders in Framer's static screenshots.
 * The one canvas here (StarField) has an SVG fallback for exactly that reason.
 *
 * MOTION RULES for this component — these are the fix for "bouncy and tacky",
 * do not regress them:
 *   1. No `useSpring` anywhere. Springs overshoot; that is the bounce.
 *   2. No CSS keyframes, and never `animation-direction: alternate` — it
 *      decelerates to a stop and reverses, which reads as a bounce at each
 *      extreme. All continuous motion is rAF + sine phase, so it never stops.
 *   3. Entrances use EASE with long durations and small travel.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function OrbitAlive(props: OrbitAliveProps) {
    const {
        heading = "Made alive with",
        accentWord = "alive",
        font,
        titleScale = 1,
        titleLeading = 1.15,
        titleTracking = "-0.01em",
        tools = DEFAULT_TOOLS,
        bgColor = "#08080C",
        bloomColor = "#4F46E5",
        ringOpacity = 0.16,
        chipScale = 1,
        idleSpeed = 0.055,
        scrollSweep = 1.6,
        dotIntensity = 1.4,
        dotSize = 0.85,
        dotColor = "#FFFFFF",
        dotAccent = "#8B93F8",
    } = props

    const rootRef = useRef<HTMLDivElement>(null)
    const isStatic = useIsStaticRenderer()
    const [reduced, setReduced] = useState(false)
    const [entered, setEntered] = useState(false)
    const [hovered, setHovered] = useState<number | null>(null)
    const [size, setSize] = useState({ w: 1440, h: 880 })

    const still = isStatic || reduced

    useEffect(() => {
        if (typeof window === "undefined") return
        setReduced(
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
    }, [])

    // Measure — geometry is derived from this, so the ring can never outgrow
    // its container at any width.
    useEffect(() => {
        const el = rootRef.current
        if (!el || typeof ResizeObserver === "undefined") return
        const read = () => {
            const r = el.getBoundingClientRect()
            if (r.width > 0 && r.height > 0)
                setSize({ w: r.width, h: r.height })
        }
        read()
        const ro = new ResizeObserver(read)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    // Entrance — every section on this page choreographs in. Non-negotiable.
    // Static render and reduced-motion skip straight to the composed state.
    useEffect(() => {
        if (isStatic || reduced) {
            setEntered(true)
            return
        }
        const el = rootRef.current
        if (!el || typeof IntersectionObserver === "undefined") {
            setEntered(true)
            return
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setEntered(true)
                    io.disconnect()
                }
            },
            { rootMargin: "-12% 0px -12% 0px" }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [isStatic, reduced])

    const geo = useMemo(
        () => geometryFor(size.w, size.h, chipScale),
        [size.w, size.h, chipScale]
    )

    const { scrollYProgress } = useScroll({
        target: rootRef,
        offset: ["start end", "end start"],
    })

    // Ring rotation = a constant idle drift plus the scroll contribution, so
    // the orbit is alive even when the page isn't moving. The rate is
    // deliberately slow — a full revolution takes ~2 minutes at the default.
    const base = useMotionValue(0)
    const idle = useRef(0)

    useAnimationFrame((_, delta) => {
        if (still) return
        idle.current += (delta / 1000) * idleSpeed
        base.set(idle.current + scrollYProgress.get() * scrollSweep)
    })

    // Bloom breathes as the section crosses centre-screen. A plain transform,
    // not a spring — a spring here overshoots the brightness and pops.
    const bloom = useTransform(scrollYProgress, [0, 0.5, 1], [0.86, 1, 0.86])

    const list = tools && tools.length ? tools : DEFAULT_TOOLS

    // Split the headline so the accent word can carry the serif italic.
    const words = String(heading || "")
        .split(/\s+/)
        .filter(Boolean)
    const accent = String(accentWord || "")
        .trim()
        .toLowerCase()

    // The Font control can carry fontSize/lineHeight/letterSpacing if it is
    // ever switched to "extended". Strip them so the derived ramp stays the
    // only source of size — geometry here is derived, never hard-coded per
    // breakpoint, and a stray fontSize in the spread would silently defeat it.
    const {
        fontSize: _ignoredSize,
        lineHeight: _ignoredLeading,
        letterSpacing: _ignoredTracking,
        ...fontRest
    } = (font || {}) as React.CSSProperties

    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background: bgColor,
                ...props.style,
            }}
        >
            {/* Bloom — outer layer owns the entrance fade, inner layer owns the
                scroll-driven breathing. Kept apart so neither overwrites the
                other's opacity. */}
            <motion.div
                aria-hidden="true"
                style={{ position: "absolute", inset: 0, zIndex: 0 }}
                initial={still ? false : { opacity: 0 }}
                animate={entered ? { opacity: 1 } : undefined}
                transition={
                    still ? { duration: 0 } : { duration: 1.8, ease: EASE }
                }
            >
                <motion.div
                    style={{
                        position: "absolute",
                        inset: 0,
                        opacity: still ? 1 : bloom,
                        background: `radial-gradient(58% 46% at 50% 42%, ${rgba(bloomColor, 0.32)} 0%, ${rgba(bloomColor, 0.11)} 42%, transparent 72%), radial-gradient(46% 52% at 12% 78%, rgba(124,58,237,0.18) 0%, transparent 68%), radial-gradient(40% 40% at 92% 16%, rgba(67,56,202,0.16) 0%, transparent 70%)`,
                    }}
                />
            </motion.div>

            <StarField
                w={size.w}
                h={size.h}
                geo={geo}
                intensity={dotIntensity}
                dotSize={dotSize}
                color={dotColor}
                accentColor={dotAccent}
                entered={entered}
                still={still}
                isStatic={isStatic}
            />

            {/* Ring */}
            <svg
                aria-hidden="true"
                width="100%"
                height="100%"
                style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 3,
                    overflow: "visible",
                    pointerEvents: "none",
                }}
            >
                <motion.ellipse
                    cx="50%"
                    cy="50%"
                    rx={geo.rx}
                    ry={geo.ry}
                    fill="none"
                    stroke="#fff"
                    strokeOpacity={ringOpacity}
                    strokeWidth={1}
                    initial={still ? false : { pathLength: 0 }}
                    animate={entered ? { pathLength: 1 } : undefined}
                    transition={
                        still
                            ? { duration: 0 }
                            : { duration: 2.2, delay: 0.15, ease: "easeInOut" }
                    }
                />
                <ellipse
                    cx="50%"
                    cy="50%"
                    rx={geo.rx * 1.13}
                    ry={geo.ry * 1.2}
                    fill="none"
                    stroke="#fff"
                    strokeOpacity={ringOpacity * 0.45}
                    strokeWidth={1}
                    strokeDasharray="2 7"
                    opacity={entered || still ? 1 : 0}
                    style={{ transition: "opacity 1.6s ease 0.7s" }}
                />
            </svg>

            {/* Headline — z 5, between the back-half and front-half chips */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "none",
                }}
            >
                <h2
                    style={{
                        margin: 0,
                        maxWidth: geo.titleMax,
                        textAlign: "center",
                        // Display M's face (Tobias TRIAL Light 300). The Font
                        // control in the property panel overrides this.
                        fontFamily: "'Tobias TRIAL', Georgia, serif",
                        fontWeight: 300,
                        color: "#FFFFFF",
                        textWrap: "balance",
                        ...fontRest,
                        // Size stays on the derived ramp so it can never be
                        // hard-coded per breakpoint; Title Size scales it.
                        fontSize: geo.title * titleScale,
                        lineHeight: titleLeading,
                        letterSpacing: titleTracking,
                    } as React.CSSProperties}
                >
                    {words.map((w, i) => {
                        const isAccent =
                            w.replace(/[^\p{L}]/gu, "").toLowerCase() === accent
                        return (
                            <motion.span
                                key={`${w}-${i}`}
                                style={{
                                    display: "inline-block",
                                    marginRight: "0.26em",
                                    fontFamily: isAccent
                                        ? "'Fraunces', Georgia, serif"
                                        : undefined,
                                    fontStyle: isAccent ? "italic" : undefined,
                                    fontWeight: isAccent ? 500 : undefined,
                                    fontVariationSettings: isAccent
                                        ? "'opsz' 144"
                                        : undefined,
                                    color: isAccent ? "#C7D2FE" : undefined,
                                }}
                                initial={
                                    still
                                        ? false
                                        : {
                                              opacity: 0,
                                              y: 12,
                                              filter: "blur(5px)",
                                          }
                                }
                                animate={
                                    entered
                                        ? {
                                              opacity: 1,
                                              y: 0,
                                              filter: "blur(0px)",
                                          }
                                        : undefined
                                }
                                transition={
                                    still
                                        ? { duration: 0 }
                                        : {
                                              duration: 1.15,
                                              delay: 0.3 + i * 0.13,
                                              ease: EASE,
                                          }
                                }
                            >
                                {w}
                            </motion.span>
                        )
                    })}
                </h2>
            </div>

            {/* Chips */}
            {list.map((tool, i) => (
                <OrbitChip
                    key={`${tool.name}-${i}`}
                    tool={tool}
                    index={i}
                    total={list.length}
                    base={base}
                    geo={geo}
                    entered={entered}
                    still={still}
                    active={hovered === i}
                    onEnter={() => !still && setHovered(i)}
                    onExit={() => setHovered(null)}
                />
            ))}
        </div>
    )
}

/* ------------------------------------------------------------------ *
 * StarField — the constellation behind the orbit.
 *
 * Canvas when live: 1000+ dots as DOM nodes would thrash compositing, and
 * canvas gives sub-pixel radii which is what keeps the dots small and soft.
 *
 * Inline SVG when static. Framer's server screenshots and the editor canvas
 * never run canvas, and a blank section-7 screenshot is treated as a genuine
 * bug in this project (CLAUDE.md §6) — the SVG path is what preserves that
 * guarantee. Both paths share one seeded PRNG, so they agree.
 * ------------------------------------------------------------------ */

interface Star {
    x: number
    y: number
    r: number
    a: number
    ax: number
    ay: number
    wx: number
    wy: number
    px: number
    py: number
    wb: number
    pb: number
    accent: boolean
}

/** Soft falloff toward the stage edges, floored so edges are sparse, not bare. */
function edgeFade(x: number, y: number, w: number, h: number): number {
    const mx = w * 0.16
    const my = h * 0.16
    const dx = Math.min(x, w - x)
    const dy = Math.min(y, h - y)
    const fx = clamp(dx / mx, 0, 1)
    const fy = clamp(dy / my, 0, 1)
    // smoothstep on each axis, then floored at 0.22
    const s = (t: number) => t * t * (3 - 2 * t)
    return 0.22 + 0.78 * s(fx) * s(fy)
}

function buildStars(
    w: number,
    h: number,
    geo: Geometry,
    intensity: number,
    dotScale: number
): Star[] {
    if (w <= 0 || h <= 0) return []
    const rnd = mulberry32(20260730)
    const cx = w / 2
    const cy = h / 2
    const rx = Math.max(1, geo.rx)
    const ry = Math.max(1, geo.ry)
    const target = clamp(
        Math.round(((w * h) / 950) * intensity),
        220,
        2600
    )
    const sizeScale = clamp(Math.min(w, h) / 700, 0.85, 1.3)

    const stars: Star[] = []
    let guard = 0
    const maxGuard = target * 60

    while (stars.length < target && guard < maxGuard) {
        guard++
        const x = rnd() * w
        const y = rnd() * h
        // Elliptical distance from the ring: u === 1 sits exactly on the orbit.
        const u = Math.hypot((x - cx) / rx, (y - cy) / ry)
        // Gaussian band peaked on the ring, falling off both inward (so the
        // headline keeps clear air) and outward.
        const band = Math.exp(-((u - 1) * (u - 1)) / (2 * 0.55 * 0.55))
        const p = (0.16 + 0.84 * band) * edgeFade(x, y, w, h)
        if (rnd() > p) continue

        stars.push({
            x,
            y,
            // Skewed small: most dots sit near the floor, a few are larger.
            r: (0.35 + Math.pow(rnd(), 1.6) * 1.0) * dotScale * sizeScale,
            // Alpha tracks the same weight as the density, so the band is
            // brighter and the periphery fainter — that is the gradual falloff.
            a: 0.1 + p * 0.78,
            ax: 3 + rnd() * 7,
            ay: 3 + rnd() * 7,
            wx: 0.03 + rnd() * 0.08,
            wy: 0.03 + rnd() * 0.08,
            px: rnd() * TAU,
            py: rnd() * TAU,
            wb: 0.06 + rnd() * 0.16,
            pb: rnd() * TAU,
            accent: rnd() < 0.12,
        })
    }
    return stars
}

function StarField({
    w,
    h,
    geo,
    intensity,
    dotSize,
    color,
    accentColor,
    entered,
    still,
    isStatic,
}: {
    w: number
    h: number
    geo: Geometry
    intensity: number
    dotSize: number
    color: string
    accentColor: string
    entered: boolean
    still: boolean
    isStatic: boolean
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const stars = useMemo(
        () => buildStars(w, h, geo, intensity, dotSize),
        [w, h, geo.rx, geo.ry, intensity, dotSize]
    )

    // Live canvas. Skipped entirely on the static path below.
    useEffect(() => {
        if (still || isStatic) return
        if (typeof window === "undefined") return
        const canvas = canvasRef.current
        if (!canvas || !stars.length) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const dpr = Math.min(2, window.devicePixelRatio || 1)
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)

        const ink = toRGB(color)
        const acc = toRGB(accentColor)
        const inkFill = `rgb(${ink[0]}, ${ink[1]}, ${ink[2]})`
        const accFill = `rgb(${acc[0]}, ${acc[1]}, ${acc[2]})`
        const cx = w / 2
        const cy = h / 2

        let raf = 0
        let running = true
        let visible = true
        let t0 = 0
        let enterAt = 0

        const io = new IntersectionObserver(
            (entries) => {
                visible = entries[0]?.isIntersecting ?? true
                if (visible && running && !raf) raf = requestAnimationFrame(frame)
            },
            { rootMargin: "200px" }
        )
        io.observe(canvas)

        function draw(t: number, g: number) {
            if (!ctx) return
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, w, h)
            // Dots ease outward from a slightly contracted field as they fade
            // in, so the constellation settles into place rather than blinking on.
            const spread = 0.94 + 0.06 * g
            // Two passes so fillStyle is set twice per frame instead of once
            // per dot — per-dot template strings would allocate ~80k strings
            // a second at this density.
            for (let pass = 0; pass < 2; pass++) {
                ctx.fillStyle = pass === 0 ? inkFill : accFill
                for (let i = 0; i < stars.length; i++) {
                    const s = stars[i]
                    if ((pass === 1) !== s.accent) continue
                    const x =
                        cx + (s.x - cx) * spread + Math.sin(t * s.wx + s.px) * s.ax
                    const y =
                        cy + (s.y - cy) * spread + Math.cos(t * s.wy + s.py) * s.ay
                    // Continuous sine phase — never stops, never reverses.
                    const a =
                        s.a * (0.55 + 0.45 * Math.sin(t * s.wb + s.pb)) * g
                    if (a <= 0.004) continue
                    ctx.globalAlpha = a
                    ctx.beginPath()
                    ctx.arc(x, y, s.r, 0, TAU)
                    ctx.fill()
                }
            }
            ctx.globalAlpha = 1
        }

        function frame(now: number) {
            raf = 0
            if (!running || !visible) return
            if (!t0) t0 = now
            if (!enterAt && entered) enterAt = now
            const t = (now - t0) / 1000
            // 2s gradual fade-in, eased — matches the rest of the section.
            const raw = enterAt ? clamp((now - enterAt) / 2000, 0, 1) : 0
            const g = raw * raw * (3 - 2 * raw)
            draw(t, g)
            raf = requestAnimationFrame(frame)
        }

        raf = requestAnimationFrame(frame)

        return () => {
            running = false
            if (raf) cancelAnimationFrame(raf)
            io.disconnect()
        }
    }, [stars, w, h, color, accentColor, entered, still, isStatic])

    // Static path — real circles, so screenshots and the editor canvas show
    // the field. Subsampled: the full set as live DOM would bog the editor
    // down, and a representative field is all a screenshot needs.
    if (still || isStatic) {
        const step = Math.max(1, Math.ceil(stars.length / 700))
        const shown: Star[] = []
        for (let i = 0; i < stars.length; i += step) shown.push(stars[i])
        return (
            <svg
                aria-hidden="true"
                width="100%"
                height="100%"
                viewBox={`0 0 ${Math.max(1, w)} ${Math.max(1, h)}`}
                preserveAspectRatio="none"
                style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 0,
                    pointerEvents: "none",
                }}
            >
                {shown.map((s, i) => (
                    <circle
                        key={i}
                        cx={s.x.toFixed(1)}
                        cy={s.y.toFixed(1)}
                        r={s.r.toFixed(2)}
                        fill={s.accent ? accentColor : color}
                        opacity={(s.a * 0.85).toFixed(3)}
                    />
                ))}
            </svg>
        )
    }

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 0,
                display: "block",
                pointerEvents: "none",
            }}
        />
    )
}

/* ------------------------------------------------------------------ */

function OrbitChip({
    tool,
    index,
    total,
    base,
    geo,
    entered,
    still,
    active,
    onEnter,
    onExit,
}: {
    tool: Tool
    index: number
    total: number
    base: any
    geo: Geometry
    entered: boolean
    still: boolean
    active: boolean
    onEnter: () => void
    onExit: () => void
}) {
    const offset = (index / total) * Math.PI * 2
    const angle = useTransform(base, (b: number) => b + offset)

    // Chips are only ever translated, never rotated — so they stay upright
    // as the ring turns, and `depth` alone sells the 3D read.
    const x = useTransform(angle, (a: number) => Math.cos(a) * geo.rx)
    const y = useTransform(angle, (a: number) => Math.sin(a) * geo.ry)
    const depth = useTransform(angle, (a: number) => (Math.sin(a) + 1) / 2)

    const scale = useTransform(depth, [0, 1], [0.66, 1.06])
    const opacity = useTransform(depth, [0, 1], [0.46, 1])
    const zIndex = useTransform(depth, (d: number) => Math.round(d * 10))
    // Resolve to the literal "none" once a chip is on the near half. A live
    // `blur(0px)` would still create a stacking context and stop the chip's
    // backdrop-filter glass from sampling — front chips are the ones you
    // actually read, so they keep the glass and give up the (invisible) blur.
    const filter = useTransform(depth, (d: number) =>
        d >= 0.5 ? "none" : `blur(${((0.5 - d) * 2.8).toFixed(2)}px)`
    )

    const tint = tool.tint || "#FFFFFF"
    const glyph = LOGOS[tool.logo] || LOGOS.framer
    const custom = srcOf(tool.image)
    const size = geo.chip
    const inner = Math.round(size * 0.42)

    const chip = (
        <>
            <div
                style={{
                    width: size,
                    height: size,
                    borderRadius: size * 0.29,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    // Brand-tinted glass. Cursor and OpenAI are officially
                    // monochrome, so this is what makes every chip read as
                    // branded without recolouring two real logos.
                    background: `linear-gradient(${rgba(tint, active ? 0.19 : 0.1)}, ${rgba(tint, active ? 0.1 : 0.05)}), rgba(255,255,255,0.055)`,
                    border: `1px solid ${rgba(tint, active ? 0.42 : 0.24)}`,
                    backdropFilter: "blur(14px)",
                    WebkitBackdropFilter: "blur(14px)",
                    boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
                    // Long and symmetric. Hover changes colour only — no
                    // movement, no glow burst.
                    transition:
                        "background .6s ease, border-color .6s ease",
                }}
            >
                {custom ? (
                    <img
                        src={custom}
                        alt=""
                        style={{
                            width: inner,
                            height: inner,
                            objectFit: "contain",
                        }}
                    />
                ) : (
                    <svg
                        width={inner}
                        height={inner}
                        viewBox={glyph.viewBox}
                        preserveAspectRatio="xMidYMid meet"
                        aria-hidden="true"
                    >
                        {glyph.paths.map((p, i) => (
                            <path key={i} d={p.d} fill={p.fill} />
                        ))}
                    </svg>
                )}
            </div>
            <span
                style={{
                    position: "absolute",
                    top: size + 12,
                    left: "50%",
                    transform: "translateX(-50%)",
                    whiteSpace: "nowrap",
                    fontFamily: "'Archivo', sans-serif",
                    fontSize: 11,
                    fontWeight: 500,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.82)",
                    opacity: active ? 1 : 0,
                    transition: "opacity .5s ease",
                    pointerEvents: "none",
                }}
            >
                {tool.name}
            </span>
        </>
    )

    // One concern per layer: orbit position → depth → entrance. Nesting them
    // keeps every MotionValue on its own element, so nothing is driven by a
    // `style` value and an `animate` target at the same time.
    return (
        <motion.div
            style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                marginLeft: -size / 2,
                marginTop: -size / 2,
                x: still ? Math.cos(offset) * geo.rx : x,
                y: still ? Math.sin(offset) * geo.ry : y,
                zIndex: still
                    ? Math.round(((Math.sin(offset) + 1) / 2) * 10)
                    : (zIndex as any),
            }}
            onMouseEnter={onEnter}
            onMouseLeave={onExit}
        >
            <motion.div
                style={
                    still
                        ? {
                              scale: 0.66 + ((Math.sin(offset) + 1) / 2) * 0.4,
                              opacity:
                                  0.46 + ((Math.sin(offset) + 1) / 2) * 0.54,
                          }
                        : { scale, opacity, filter }
                }
            >
                <motion.div
                    style={{
                        position: "relative",
                        cursor: tool.link ? "pointer" : "default",
                    }}
                    // Small scale delta and a long, gradual curve. The old
                    // 0.5 → 1 pop over 0.5s is what read as tacky.
                    initial={still ? false : { opacity: 0, scale: 0.88 }}
                    animate={entered ? { opacity: 1, scale: 1 } : undefined}
                    transition={
                        still
                            ? { duration: 0 }
                            : {
                                  duration: 1.5,
                                  delay: 0.5 + index * 0.14,
                                  ease: EASE,
                              }
                    }
                >
                    {tool.link ? (
                        <a
                            href={tool.link}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={tool.name}
                            style={{ textDecoration: "none", display: "block" }}
                        >
                            {chip}
                        </a>
                    ) : (
                        <div role="img" aria-label={tool.name}>
                            {chip}
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </motion.div>
    )
}

/* ------------------------------------------------------------------ */

addPropertyControls(OrbitAlive, {
    heading: {
        type: ControlType.String,
        title: "Heading",
        defaultValue: "Made alive with",
    },
    accentWord: {
        type: ControlType.String,
        title: "Accent",
        defaultValue: "alive",
        description: "Word set in Fraunces italic",
    },
    font: {
        type: ControlType.Font,
        title: "Font",
        controls: "basic",
        defaultFontType: "serif",
        description: "Headline typeface — defaults to Display M's Tobias TRIAL Light",
    },
    titleScale: {
        type: ControlType.Number,
        title: "Title Size",
        defaultValue: 1,
        min: 0.3,
        max: 2,
        step: 0.01,
        description: "Multiplies the derived size (32px narrow → 78px wide)",
    },
    titleLeading: {
        type: ControlType.Number,
        title: "Leading",
        defaultValue: 1.15,
        min: 0.9,
        max: 2,
        step: 0.01,
    },
    titleTracking: {
        type: ControlType.String,
        title: "Tracking",
        defaultValue: "-0.01em",
    },
    tools: {
        type: ControlType.Array,
        title: "Tools",
        control: {
            type: ControlType.Object,
            controls: {
                name: {
                    type: ControlType.String,
                    title: "Name",
                    defaultValue: "Figma",
                },
                logo: {
                    type: ControlType.Enum,
                    title: "Logo",
                    options: LOGO_KEYS,
                    optionTitles: [
                        "Figma",
                        "Framer",
                        "Claude",
                        "Cursor",
                        "ChatGPT",
                        "Notion",
                        "Miro",
                        "After Effects",
                    ],
                    defaultValue: "figma",
                },
                tint: {
                    type: ControlType.Color,
                    title: "Tint",
                    defaultValue: "#FFFFFF",
                    description: "Brand hue for the chip glass",
                },
                image: {
                    type: ControlType.ResponsiveImage,
                    title: "Custom",
                    description: "Overrides the built-in glyph",
                },
                link: { type: ControlType.Link, title: "Link" },
            },
        },
        defaultValue: DEFAULT_TOOLS,
    },
    bgColor: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#08080C",
    },
    bloomColor: {
        type: ControlType.Color,
        title: "Bloom",
        defaultValue: "#4F46E5",
    },
    ringOpacity: {
        type: ControlType.Number,
        title: "Ring",
        defaultValue: 0.16,
        min: 0,
        max: 0.6,
        step: 0.01,
    },
    chipScale: {
        type: ControlType.Number,
        title: "Chip Size",
        defaultValue: 1,
        min: 0.6,
        max: 1.6,
        step: 0.05,
    },
    dotIntensity: {
        type: ControlType.Number,
        title: "Dots",
        defaultValue: 1.4,
        min: 0.5,
        max: 2.5,
        step: 0.1,
        description: "Density multiplier — count scales with stage area",
    },
    dotSize: {
        type: ControlType.Number,
        title: "Dot Size",
        defaultValue: 0.85,
        min: 0.6,
        max: 1.6,
        step: 0.05,
    },
    dotColor: {
        type: ControlType.Color,
        title: "Dot Color",
        defaultValue: "#FFFFFF",
    },
    dotAccent: {
        type: ControlType.Color,
        title: "Dot Accent",
        defaultValue: "#8B93F8",
    },
    idleSpeed: {
        type: ControlType.Number,
        title: "Drift",
        defaultValue: 0.055,
        min: 0,
        max: 0.4,
        step: 0.005,
        description: "Radians per second when not scrolling",
    },
    scrollSweep: {
        type: ControlType.Number,
        title: "Scroll Sweep",
        defaultValue: 1.6,
        min: 0,
        max: 6.3,
        step: 0.1,
        description: "Radians turned across one pass",
    },
})
