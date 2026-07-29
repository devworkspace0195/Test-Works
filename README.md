# Test-Works — Portfolio Landing Page (Framer)

Build record and custom code components for the premium landing page of
**vimalmukundan.com**, built in Framer with Claude via MCP.

## What's here

| Path | What it is |
|---|---|
| [`CLAUDE.md`](./CLAUDE.md) | The full working record — design direction, page structure, node/token IDs, session log, and every bug and fix. Start here. |
| [`components/`](./components/) | Source mirrors of the four custom Framer code components. |
| [`content.md`](./content.md) | Page copy, extracted verbatim from the live site. Source of truth for all text. |

## The components

| Component | What it does |
|---|---|
| `MorphField.tsx` | Hero centrepiece — a particle field that morphs between four abstract shapes drawn from the case-study domains (fashion runway, land plot grid, banking document, rainfall), reacting to the cursor with spring physics. |
| `LightBurst.tsx` | Closing section — radiating light rays with an interactive mode toggle cycling Midnight / Daylight / Warm / Bright. |
| `MagneticPill.tsx` | Pill button magnetically drawn toward the cursor, springing back on leave. |
| `WordReveal.tsx` | Paragraph whose words brighten one by one as it scrolls through the viewport. |

> **Framer is the source of truth.** The files in `components/` are mirrors kept for
> reading and diffing. Edits must be pushed back with `CodeFile.setFileContent()` —
> see the "Code components" section of `CLAUDE.md`.

## Status

The page is built and verified across desktop, tablet and phone breakpoints, and is
**intentionally unpublished** — publishing is a manual step.
