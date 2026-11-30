# KitiLab Web Design Direction (DESIGN.md)

## Identity
- **Organization:** KitiLab
- **Subtitle:** Systems engineering and AI research lab.
- **Flagship Project:** KeyRAG v2.0.0 (MIT License)
- **Contact:** hello.kitilab@gmail.com
- **GitHub:** https://github.com/KitiLab
- **Logo:** Leaping white cat silhouette on solid black (`assets/kitilab-logo.png`, derived from official avatar, with inline geometric SVG fallback).

## Visual Language & Dials
- **Style:** Minimalist systems-research monograph paired with hardware spec-sheet precision.
- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
  - **ENERGY 2:** Confident technical hierarchy with sharp ink contrast, structural whitespace, and one disciplined emerald accent.
  - **RHYTHM 3:** Visibly varied composition per section (asymmetric 7:5 monograph hero, full-width interactive benchmark explorer + filterable tables, 5:7 split architecture diagram & inspector, vertical-rail code switcher, two-column numbered principles monograph, minimal two-zone colophon footer). Zero uniform 3-column feature card grids.
  - **MOTION 2:** Purposeful scroll-triggered SVG bar growth, latency curve line drawing, tabular metric counters, and smooth dataset transitions, strictly halted under `prefers-reduced-motion: reduce`.

## Color System (2-3 Neutrals + 1 Accent)
### Light Mode (Default)
- Lab Paper (`--bg`): `#F6F4EE`
- Card Surface (`--surface`): `#FFFFFF`
- Carbon Ink (`--ink`): `#111111` (17.17:1 on paper, 18.88:1 on surface)
- Secondary Ink (`--ink-muted`): `#4B5563` (6.87:1 on paper, 7.56:1 on surface)
- Hairline Border (`--border`): `#DDD8CE`
- Lab Emerald Graphic Accent (`--accent`): `#059669` (used for KeyRAG highlight bars, focus rings, active tab underlines, and chart curves)
- Lab Emerald Text Accent (`--accent-ink`): `#047857` (4.99:1 on paper, 5.48:1 on surface, 5.48:1 with white text for WCAG AA compliance on all small text)

### Dark Mode (Persisted in `localStorage`)
- Obsidian (`--bg`): `#09090B`
- Elevated Surface (`--surface`): `#111114`
- Bone White (`--ink`): `#F4F4F5` (18.10:1 on obsidian, 17.15:1 on surface)
- Secondary Ink (`--ink-muted`): `#A1A1AA` (7.76:1 on obsidian, 7.35:1 on surface)
- Hairline Border (`--border`): `#222226`
- Lab Emerald Accent (`--accent` & `--accent-ink`): `#10B981` (7.84:1 on obsidian, 7.43:1 on surface)

## Typography
- **Display & Body:** `Instrument Sans` / `Plus Jakarta Sans` with system sans and CJK fallbacks (`Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`). Chosen for clean technical geometry and legible editorial weight contrast without AI-default font sameness.
- **Tabular Metrics & Code:** `IBM Plex Mono` strictly for tabular benchmark figures (`font-variant-numeric: tabular-nums`), file paths, provenance coordinates, and real copyable KeyRAG v2.0 snippets. Never used as oversized decorative monospace headings.

## Purpose-Gate Decisions (R-31)
- **Warm lab paper `#F6F4EE` default:** Distinguishes a systems research monograph from generic dark-tech SaaS templates while lowering screen glare for dense benchmark tables.
- **Single Lab Emerald accent (`#059669` / `#10B981`):** Visually isolates KeyRAG measurements from baseline systems and published Transformer references across every chart without decorative noise.
- **Sharp architectural radii (`2px` / `4px` / `6px`):** Echoes hardware specification sheets and creates crisp hierarchy between inline tags, buttons, and data panels without pill-shaped monotony.
- **No gradients, no neon glows, no background grids, no fake terminal chrome:** Keeps reader attention strictly on verified benchmarks, single-file `.krag` architecture, and real copyable integration commands.
- **Identity motif (`01 / ...` section index + hairline rules):** Anchors every section to a consistent lab monograph numbering system from hero to colophon.
