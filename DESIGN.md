# KitiLab Organization Website Design Direction (DESIGN.md)

## Identity
- **Organization:** KitiLab
- **Tagline:** Systems engineering and AI research lab.
- **Thesis:** Building fast, single-file, zero-bloat AI and systems software that runs natively on local hardware.
- **Public Flagship:** KeyRAG v2.0.0 (MIT License)
- **GitHub:** https://github.com/KitiLab
- **Email:** hello.kitilab@gmail.com
- **Logo:** Leaping white cat silhouette on black (`assets/kitilab-logo.png`, with `https://github.com/KitiLab.png` fallback and inline geometric SVG fallback).

## Visual Language & Dials
- **Aesthetic:** Warm, welcoming, authoritative open-source systems research lab combining editorial monograph typography with hardware specification precision.
- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
  - **ENERGY 2:** Confident hierarchy, warm lab paper daylight clarity, dark obsidian option, and one restrained emerald accent.
  - **RHYTHM 3:** Visibly varied composition across pages and sections (asymmetric org hero, two-column research focus ledger, structured project registry card, chronological updates feed, 2-column numbered principles, split collaboration band, dedicated benchmark explorer, 5:7 architecture inspector, rail code workbench, minimal two-part colophon footer). Zero repeated 3-column feature card grids.
  - **MOTION 2:** Purposeful scroll-triggered SVG bar growth, latency curve drawing, tabular metric counters, and smooth dataset transitions, strictly disabled under `prefers-reduced-motion: reduce`.

## Palette (WCAG AA Verified in Both Themes)
### Light Mode (Default)
- Lab Paper (`--bg`): `#F6F4EE`
- Surface (`--surface`): `#FFFFFF`
- Carbon Ink (`--ink`): `#111111` (17.17:1 on paper, 18.88:1 on surface)
- Secondary Ink (`--ink-muted`): `#4B5563` (6.87:1 on paper, 7.56:1 on surface)
- Hairline Border (`--border`): `#DDD8CE`
- Emerald Graphic Accent (`--accent`): `#059669` (chart highlights, focus rings, active tab underlines)
- Emerald Text Accent (`--accent-ink`): `#047857` (4.99:1 on paper, 5.48:1 on surface, WCAG AA compliant for all text)

### Dark Mode (Persisted via `localStorage`)
- Obsidian (`--bg`): `#09090B`
- Surface (`--surface`): `#111114`
- Bone White (`--ink`): `#F4F4F5` (18.10:1 on obsidian, 17.15:1 on surface)
- Secondary Ink (`--ink-muted`): `#A1A1AA` (7.76:1 on obsidian, 7.35:1 on surface)
- Hairline Border (`--border`): `#222226`
- Emerald Accent (`--accent` & `--accent-ink`): `#10B981` (7.84:1 on obsidian, 7.43:1 on surface)

## Typography
- **Display & Body:** `Plus Jakarta Sans` with system sans and CJK fallbacks (`Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`). Chosen for warm geometric clarity and crisp technical readability in English and Simplified Chinese.
- **Tabular Data & Code:** `IBM Plex Mono` strictly for tabular numbers (`font-variant-numeric: tabular-nums`), version tags, provenance strings, and copyable code snippets.

## Written Purpose Decisions (R-31)
- **Warm lab paper default (`#F6F4EE`):** Signals an approachable, long-form research monograph rather than generic dark SaaS templates.
- **Single emerald accent (`#059669` / `#10B981`):** Separates KeyRAG measurements and active controls from neutral baselines without decorative clutter.
- **Architectural radius hierarchy (`2px` / `4px` / `6px`):** Keeps tags, controls, and data surfaces crisp and hardware-like without pill monotony.
- **Zero gradients, glows, background grids, fake terminals, buzzwords, or em dashes:** Keeps every screen anchored in verified open-source artifacts.
- **Identity motif (`01 / ...` monograph index + hairline dividers + leaping cat emblem):** Unifies Home, KeyRAG, and Updates into one coherent organization site.
