import { useEffect, useMemo, useRef, useState } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import {
    motion,
    useAnimationFrame,
    useMotionValue,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion"

/* ------------------------------------------------------------------ *
 * Logo glyphs
 * Normalised to `currentColor` so chips stay monochrome and the brand
 * tint is used only for the hover glow. Inlined deliberately — no
 * runtime network dependency.
 *   figma/framer/claude/cursor/notion/miro  ← cdn.simpleicons.org
 *   openai, aftereffects                    ← svgl.app
 *     (openai + all adobe slugs are 404 on simpleicons — trademark
 *      removals. Don't retry them, use svgl.)
 * ------------------------------------------------------------------ */

interface Glyph {
    viewBox: string
    paths: string[]
}

const LOGOS: Record<string, Glyph> = {
    figma: {
        viewBox: "0 0 24 24",
        paths: [
            "M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z",
        ],
    },
    framer: {
        viewBox: "0 0 24 24",
        paths: ["M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z"],
    },
    claude: {
        viewBox: "0 0 24 24",
        paths: [
            "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
        ],
    },
    cursor: {
        viewBox: "0 0 24 24",
        paths: [
            "M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23",
        ],
    },
    openai: {
        viewBox: "0 0 256 260",
        paths: [
            "M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z",
        ],
    },
    notion: {
        viewBox: "0 0 24 24",
        paths: [
            "M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z",
        ],
    },
    miro: {
        viewBox: "0 0 24 24",
        paths: [
            "M17.392 0H13.9L17 4.808 10.444 0H6.949l3.102 6.3L3.494 0H0l3.05 8.131L0 24h3.494L10.05 6.985 6.949 24h3.494L17 5.494 13.899 24h3.493L24 3.672 17.392 0z",
        ],
    },
    // Adobe's coloured #00005B tile is dropped — only the "Ae" glyph is kept,
    // with the viewBox squared up so it optically matches the other marks.
    aftereffects: {
        viewBox: "8.3 6.8 64 64",
        paths: [
            "M32.9624 47.8634H20.2474L17.6604 55.915C17.6252 56.0616 17.54 56.1913 17.4194 56.2817C17.2988 56.3721 17.1504 56.4177 16.9999 56.4104H10.5599C10.1927 56.4104 10.0642 56.2086 10.1746 55.805L21.1832 24.2314C21.2932 23.9012 21.4034 23.5783 21.5134 23.156C21.6576 22.4216 21.7313 21.6752 21.7336 20.9268C21.7261 20.8745 21.731 20.8212 21.7477 20.771C21.7644 20.7209 21.7926 20.6753 21.83 20.6379C21.8674 20.6005 21.9129 20.5723 21.9631 20.5556C22.0132 20.5389 22.0666 20.534 22.1189 20.5415H30.8708C31.127 20.5415 31.2738 20.6332 31.3111 20.8168L43.8058 55.86C43.9158 56.2272 43.8057 56.4107 43.4756 56.4104H36.32C36.1971 56.4241 36.0734 56.3925 35.9721 56.3216C35.8708 56.2507 35.7988 56.1453 35.7696 56.0251L32.9624 47.8634ZM22.2291 41.0745H30.9258C30.7056 40.3409 30.4487 39.5152 30.1551 38.5975C29.861 37.6807 29.5491 36.6991 29.2194 35.6527C28.8892 34.607 28.559 33.5611 28.2287 32.5153C27.8985 31.4695 27.5957 30.4604 27.3204 29.4879C27.0453 28.5161 26.7976 27.6263 26.5774 26.8184H26.5223C26.2126 28.305 25.8268 29.7747 25.3664 31.2218C24.8521 32.8731 24.3292 34.5611 23.7977 36.2857C23.2654 38.011 22.7425 39.6072 22.2291 41.0745Z",
            "M64.0619 44.7295H53.2185C53.3513 45.8024 53.7076 46.8355 54.2644 47.7622C54.8799 48.6798 55.7504 49.3973 56.7687 49.8263C58.1487 50.4234 59.6413 50.716 61.1447 50.684C62.3374 50.6611 63.5256 50.5306 64.6949 50.2942C65.7407 50.153 66.7656 49.8858 67.7473 49.4985C67.9304 49.3523 68.0226 49.4435 68.0226 49.7737V55.0028C68.0316 55.1452 68.0031 55.2876 67.9399 55.4156C67.8769 55.5157 67.7923 55.6003 67.6922 55.6632C66.6033 56.1456 65.4574 56.4869 64.2821 56.6791C62.6854 56.979 61.0627 57.1173 59.4383 57.092C56.8323 57.092 54.6489 56.6883 52.8882 55.881C51.2236 55.1477 49.7535 54.0357 48.5949 52.6335C47.5127 51.3123 46.7077 49.7866 46.228 48.1475C45.753 46.5297 45.512 44.8522 45.5125 43.1661C45.5074 41.3251 45.7954 39.4949 46.3657 37.7444C46.9149 36.0369 47.7834 34.4492 48.9252 33.0658C50.0513 31.6985 51.4595 30.5908 53.0534 29.8182C54.6677 29.0296 56.5761 28.7466 58.7778 28.7466C60.6037 28.7005 62.4173 29.0576 64.0894 29.7924C65.4955 30.3921 66.7333 31.3269 67.6947 32.5153C68.5965 33.679 69.2859 34.9927 69.7313 36.3959C70.165 37.7481 70.3878 39.1591 70.3918 40.5791C70.3918 41.3867 70.3643 42.1206 70.3092 42.7808C70.2543 43.4413 70.2084 43.9183 70.1716 44.2119C70.1574 44.3333 70.099 44.4452 70.0077 44.5263C69.9163 44.6075 69.7984 44.6523 69.6762 44.6523C69.456 44.6523 69.0799 44.6798 68.5479 44.7349C68.0155 44.7899 67.355 44.8266 66.5664 44.8449C65.7768 44.8638 64.9426 44.7295 64.0619 44.7295ZM53.2185 39.7153H60.4291C61.3098 39.7153 61.9611 39.7061 62.383 39.6878C62.6654 39.6595 62.938 39.5692 63.1813 39.4232V39.0929C63.1702 38.6624 63.096 38.2359 62.9611 37.827C62.6641 36.8879 62.0671 36.0723 61.2616 35.5055C60.4561 34.9387 59.4869 34.652 58.5027 34.6895C57.5764 34.6335 56.6538 34.8483 55.8474 35.3077C55.0411 35.7671 54.3858 36.4511 53.9616 37.2765C53.5845 38.0442 53.3336 38.8677 53.2185 39.7153Z",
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

const DEFAULT_TOOLS: Tool[] = [
    { name: "Figma", logo: "figma", tint: "#F24E1E" },
    { name: "Framer", logo: "framer", tint: "#0055FF" },
    { name: "Claude", logo: "claude", tint: "#D97757" },
    { name: "Cursor", logo: "cursor", tint: "#C9C9D6" },
    { name: "ChatGPT", logo: "openai", tint: "#10A37F" },
    { name: "Notion", logo: "notion", tint: "#C9C9D6" },
    { name: "Miro", logo: "miro", tint: "#FFD02F" },
    { name: "After Effects", logo: "aftereffects", tint: "#9999FF" },
]

/* Five dark-field abstracts, each with a luminous element so they dissolve
 * into the backdrop rather than sitting on it as hard rectangles. */
const IMG = (id: string) =>
    `https://images.unsplash.com/${id}?w=760&q=75&fm=jpg&fit=crop`

const DEFAULT_IMAGES = [
    { src: IMG("photo-1614471013587-89da23ae73b4") }, // violet flowing light
    { src: IMG("photo-1658660854207-8886b1d69bb8") }, // dark blue/purple fluid silk
    { src: IMG("photo-1701926948435-9e964c90df3c") }, // prismatic refraction
    { src: IMG("photo-1687844599821-e0eceea6f6a1") }, // indigo long-exposure streaks
    { src: IMG("photo-1574281193679-789c4602b15c") }, // blue/magenta ink marbling
]

/* Peripheral slots, deliberately clear of the ellipse and the centre text.
 * x/y are percentages of the stage; `d` is depth (0 far, 1 near). */
const CARD_SLOTS = [
    { x: 14, y: 24, w: 210, ratio: 1.28, d: 0.55, rot: -6 },
    { x: 84, y: 18, w: 160, ratio: 0.72, d: 0.32, rot: 7 },
    { x: 89, y: 70, w: 250, ratio: 0.68, d: 0.95, rot: -4 },
    { x: 9, y: 72, w: 195, ratio: 1.22, d: 0.78, rot: 5 },
    { x: 68, y: 95, w: 140, ratio: 0.75, d: 0.28, rot: -8 },
]

/* Which slots to use at each count — chosen so a reduced set still balances
 * the frame instead of stacking everything along the top edge. */
const CARD_SETS: Record<number, number[]> = {
    5: [0, 1, 2, 3, 4],
    4: [0, 1, 2, 3],
    2: [0, 2],
}

const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Deterministic PRNG so the dust field matches between server and client. */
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
    cardSlots: number[]
    cardScale: number
    tilt: boolean
}

function geometryFor(w: number, h: number, chipScale: number): Geometry {
    const t = clamp((w - 360) / (1440 - 360), 0, 1)
    const chip = lerp(44, 64, t) * chipScale
    // Keep the ring inside the stage no matter how narrow it gets.
    const rx = Math.min(lerp(150, 440, t), w / 2 - chip / 2 - 16)
    const ry = Math.min(lerp(96, 172, t), h / 2 - chip / 2 - 20)
    const count = w < 700 ? 2 : w < 1100 ? 4 : 5
    return {
        rx: Math.max(70, rx),
        ry: Math.max(56, ry),
        chip,
        title: lerp(32, 78, t),
        // Wrap the headline before it can reach the side chips.
        titleMax: Math.max(200, rx * 2 - chip - 28),
        cardSlots: CARD_SETS[count] ?? CARD_SETS[5],
        // Cards scale with the stage too. At a fixed pixel width they stop
        // reading as floating cards on a narrow stage and turn into flat
        // blocks pinned to the edges.
        cardScale: lerp(0.62, 1, t),
        tilt: w >= 810,
    }
}

interface OrbitAliveProps {
    heading: string
    accentWord: string
    tools: Tool[]
    images: ({ src: string } | string)[]
    bgColor: string
    bloomColor: string
    ringOpacity: number
    chipScale: number
    idleSpeed: number
    scrollSweep: number
    cursorTilt: boolean
    showDust: boolean
    style?: React.CSSProperties
}

/**
 * OrbitAlive — the "Made alive with" stage. Tool chips orbit an elliptical
 * ring around the headline; the ring rotates with scroll and keeps drifting
 * when the page is still. Abstract imagery floats behind at varying depth.
 *
 * DOM + framer-motion rather than canvas, so the logos stay crisp, chips stay
 * hoverable, and the section actually renders in Framer's static screenshots.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function OrbitAlive(props: OrbitAliveProps) {
    const {
        heading = "Made alive with",
        accentWord = "alive",
        tools = DEFAULT_TOOLS,
        images = DEFAULT_IMAGES,
        bgColor = "#08080C",
        bloomColor = "#4F46E5",
        ringOpacity = 0.16,
        chipScale = 1,
        idleSpeed = 0.16,
        scrollSweep = 5.03,
        cursorTilt = true,
        showDust = true,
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
    // the orbit is alive even when the page isn't moving.
    const base = useMotionValue(0)
    const idle = useRef(0)
    const speed = useSpring(1, { stiffness: 120, damping: 26 })

    useEffect(() => {
        speed.set(hovered === null ? 1 : 0.18)
    }, [hovered, speed])

    useAnimationFrame((_, delta) => {
        if (still) return
        idle.current += (delta / 1000) * idleSpeed * speed.get()
        base.set(idle.current + scrollYProgress.get() * scrollSweep)
    })

    // Bloom breathes as the section crosses centre-screen.
    const bloomRaw = useTransform(
        scrollYProgress,
        [0, 0.5, 1],
        [0.72, 1, 0.72]
    )
    const bloom = useSpring(bloomRaw, { stiffness: 90, damping: 30 })

    // Cursor tilt — 2D children only (no preserve-3d), so z-index ordering
    // between back chips, headline and front chips stays reliable.
    const mx = useSpring(0, { stiffness: 90, damping: 22, mass: 0.7 })
    const my = useSpring(0, { stiffness: 90, damping: 22, mass: 0.7 })
    const rotX = useTransform(my, (v) => -v * 4.5)
    const rotY = useTransform(mx, (v) => v * 4.5)
    const tiltOn = cursorTilt && geo.tilt && !still

    function onMove(e: React.MouseEvent) {
        if (!tiltOn || !rootRef.current) return
        const r = rootRef.current.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
        my.set(((e.clientY - r.top) / r.height) * 2 - 1)
    }
    function onLeave() {
        mx.set(0)
        my.set(0)
        setHovered(null)
    }

    const dust = useMemo(() => {
        if (!showDust) return []
        const rnd = mulberry32(20260729)
        return Array.from({ length: 90 }, () => ({
            x: rnd() * 100,
            y: rnd() * 100,
            s: 1 + rnd() * 1.4,
            o: 0.12 + rnd() * 0.4,
            dur: 3 + rnd() * 5,
            delay: rnd() * 5,
            depth: 0.2 + rnd() * 0.8,
        }))
    }, [showDust])

    const list = tools && tools.length ? tools : DEFAULT_TOOLS
    const imgs = images && images.length ? images : DEFAULT_IMAGES

    // Split the headline so the accent word can carry the serif italic.
    const words = String(heading || "").split(/\s+/).filter(Boolean)
    const accent = String(accentWord || "").trim().toLowerCase()

    return (
        <div
            ref={rootRef}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background: bgColor,
                perspective: 1400,
                ...props.style,
            }}
        >
            <style>{`
@keyframes oa-tw { from { opacity: .18 } to { opacity: 1 } }
@keyframes oa-float { from { transform: translate3d(0,-9px,0) } to { transform: translate3d(0,9px,0) } }
`}</style>

            {/* Bloom — outer layer owns the entrance fade, inner layer owns the
                scroll-driven breathing. Kept apart so neither overwrites the
                other's opacity. */}
            <motion.div
                aria-hidden="true"
                style={{ position: "absolute", inset: 0 }}
                initial={still ? false : { opacity: 0 }}
                animate={entered ? { opacity: 1 } : undefined}
                transition={still ? { duration: 0 } : { duration: 0.9, ease: "easeOut" }}
            >
                <motion.div
                    style={{
                        position: "absolute",
                        inset: 0,
                        opacity: still ? 1 : bloom,
                        background: `radial-gradient(58% 46% at 50% 42%, ${bloomColor}52 0%, ${bloomColor}1C 42%, transparent 72%), radial-gradient(46% 52% at 12% 78%, #7C3AED2E 0%, transparent 68%), radial-gradient(40% 40% at 92% 16%, #4338CA2A 0%, transparent 70%)`,
                    }}
                />
            </motion.div>

            {/* Dust */}
            {showDust && (
                <div
                    aria-hidden="true"
                    style={{ position: "absolute", inset: 0 }}
                >
                    {dust.map((d, i) => (
                        <span
                            key={i}
                            style={{
                                position: "absolute",
                                left: `${d.x}%`,
                                top: `${d.y}%`,
                                width: d.s,
                                height: d.s,
                                borderRadius: "50%",
                                background: "#fff",
                                opacity: still ? d.o : undefined,
                                animation: still
                                    ? undefined
                                    : `oa-tw ${d.dur}s ease-in-out ${d.delay}s infinite alternate`,
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Tilting stage. The 3D rotation is attached only when the tilt is
                actually live — always setting rotateX/rotateY (even at 0) forces
                a permanent GPU compositing layer for no benefit, and costs phone
                and reduced-motion users a layer they never use. */}
            <motion.div
                style={
                    tiltOn
                        ? {
                              position: "absolute",
                              inset: 0,
                              rotateX: rotX,
                              rotateY: rotY,
                          }
                        : { position: "absolute", inset: 0 }
                }
            >
                {geo.cardSlots.map((slotIndex, i) => (
                    <FloatCard
                        key={slotIndex}
                        slot={CARD_SLOTS[slotIndex]}
                        scale={geo.cardScale}
                        src={srcOf(imgs[slotIndex % imgs.length])}
                        index={i}
                        entered={entered}
                        still={still}
                        progress={scrollYProgress}
                        mx={mx}
                        my={my}
                    />
                ))}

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
                                : { duration: 1.1, delay: 0.1, ease: "easeInOut" }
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
                        style={{ transition: "opacity .8s ease .5s" }}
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
                            fontFamily: "'Clash Display', 'Archivo', sans-serif",
                            fontWeight: 600,
                            fontSize: geo.title,
                            lineHeight: 1.03,
                            letterSpacing: "-0.03em",
                            color: "#FFFFFF",
                            textWrap: "balance",
                        }}
                    >
                        {words.map((w, i) => {
                            const isAccent =
                                w.replace(/[^\p{L}]/gu, "").toLowerCase() ===
                                accent
                            return (
                                <motion.span
                                    key={`${w}-${i}`}
                                    style={{
                                        display: "inline-block",
                                        marginRight: "0.26em",
                                        fontFamily: isAccent
                                            ? "'Fraunces', Georgia, serif"
                                            : undefined,
                                        fontStyle: isAccent
                                            ? "italic"
                                            : undefined,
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
                                                  y: 20,
                                                  filter: "blur(9px)",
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
                                                  duration: 0.62,
                                                  delay: 0.25 + i * 0.07,
                                                  ease: [0.22, 1, 0.36, 1],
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
            </motion.div>
        </div>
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
                    background: active
                        ? "rgba(255,255,255,0.15)"
                        : "rgba(255,255,255,0.075)",
                    border: `1px solid rgba(255,255,255,${active ? 0.32 : 0.15})`,
                    backdropFilter: "blur(14px)",
                    WebkitBackdropFilter: "blur(14px)",
                    boxShadow: active
                        ? `0 0 44px ${tint}59, 0 14px 34px rgba(0,0,0,0.5)`
                        : "0 10px 26px rgba(0,0,0,0.42)",
                    color: active ? "#FFFFFF" : "rgba(255,255,255,0.92)",
                    transition:
                        "background .28s ease, border-color .28s ease, box-shadow .28s ease, color .28s ease",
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
                        fill="currentColor"
                        preserveAspectRatio="xMidYMid meet"
                        aria-hidden="true"
                    >
                        {glyph.paths.map((d, i) => (
                            <path key={i} d={d} />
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
                    transition: "opacity .24s ease",
                    pointerEvents: "none",
                }}
            >
                {tool.name}
            </span>
        </>
    )

    // One concern per layer: orbit position → depth → entrance → hover lift.
    // Nesting them keeps every MotionValue on its own element, so nothing is
    // driven by a `style` value and an `animate` target at the same time.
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
                              opacity: 0.46 + ((Math.sin(offset) + 1) / 2) * 0.54,
                          }
                        : { scale, opacity, filter }
                }
            >
                <motion.div
                    initial={still ? false : { opacity: 0, scale: 0.5 }}
                    animate={entered ? { opacity: 1, scale: 1 } : undefined}
                    transition={
                        still
                            ? { duration: 0 }
                            : {
                                  duration: 0.5,
                                  delay: 0.45 + index * 0.07,
                                  ease: [0.22, 1, 0.36, 1],
                              }
                    }
                >
                    <motion.div
                        style={{
                            position: "relative",
                            cursor: tool.link ? "pointer" : "default",
                        }}
                        animate={{ y: active ? -6 : 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 22 }}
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
        </motion.div>
    )
}

/* ------------------------------------------------------------------ */

function FloatCard({
    slot,
    scale,
    src,
    index,
    entered,
    still,
    progress,
    mx,
    my,
}: {
    slot: (typeof CARD_SLOTS)[number]
    scale: number
    src?: string
    index: number
    entered: boolean
    still: boolean
    progress: any
    mx: any
    my: any
}) {
    const away = 1 - slot.d
    const py = useTransform(progress, [0, 1], [away * 78, -away * 78])
    const cx = useTransform(mx, (v: number) => v * away * -26)
    const cy = useTransform(my, (v: number) => v * away * -18)

    if (!src) return null

    const w = slot.w * scale
    const restOpacity = 0.28 + slot.d * 0.42
    const restScale = 0.7 + slot.d * 0.35

    // Outer layer: scroll + cursor parallax. Inner layer: entrance and the
    // resting look. Separated for the same reason as the chips.
    return (
        <motion.div
            aria-hidden="true"
            style={{
                position: "absolute",
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                width: w,
                height: w * slot.ratio,
                marginLeft: -w / 2,
                marginTop: (-w * slot.ratio) / 2,
                zIndex: 2,
                x: still ? 0 : cx,
                y: still ? 0 : (py as any),
                pointerEvents: "none",
            }}
        >
            <motion.div
                style={{
                    width: "100%",
                    height: "100%",
                    rotate: slot.rot,
                    filter: `blur(${(away * 5).toFixed(2)}px) saturate(1.08)`,
                }}
                initial={
                    still
                        ? false
                        : { opacity: 0, y: 40, scale: restScale * 0.88 }
                }
                animate={
                    entered
                        ? { opacity: restOpacity, y: 0, scale: restScale }
                        : undefined
                }
                transition={
                    still
                        ? { duration: 0 }
                        : {
                              duration: 0.85,
                              delay: 0.55 + index * 0.09,
                              ease: [0.22, 1, 0.36, 1],
                          }
                }
            >
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: 20,
                        overflow: "hidden",
                        boxShadow:
                            "0 30px 80px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.07)",
                        animation: still
                            ? undefined
                            : `oa-float ${7 + index * 1.6}s ease-in-out ${index * 0.7}s infinite alternate`,
                    }}
                >
                    <img
                        src={src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                        }}
                    />
                </div>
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
    tools: {
        type: ControlType.Array,
        title: "Tools",
        control: {
            type: ControlType.Object,
            controls: {
                name: { type: ControlType.String, title: "Name", defaultValue: "Figma" },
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
    images: {
        type: ControlType.Array,
        title: "Imagery",
        control: { type: ControlType.ResponsiveImage, title: "Image" },
        defaultValue: DEFAULT_IMAGES,
        maxCount: 5,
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
    idleSpeed: {
        type: ControlType.Number,
        title: "Drift",
        defaultValue: 0.16,
        min: 0,
        max: 0.8,
        step: 0.02,
        description: "Radians per second when not scrolling",
    },
    scrollSweep: {
        type: ControlType.Number,
        title: "Scroll Sweep",
        defaultValue: 5.03,
        min: 0,
        max: 12.6,
        step: 0.1,
        description: "Radians turned across one pass",
    },
    cursorTilt: {
        type: ControlType.Boolean,
        title: "Cursor",
        defaultValue: true,
        enabledTitle: "Tilt",
        disabledTitle: "Still",
    },
    showDust: {
        type: ControlType.Boolean,
        title: "Dust",
        defaultValue: true,
    },
})
