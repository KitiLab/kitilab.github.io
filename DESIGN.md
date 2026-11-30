# KitiLab website design direction

## Identity
- **Organization:** KitiLab
- **Positioning:** Systems engineering and AI research lab.
- **Thesis:** Build lightweight, single-file, zero-bloat AI and systems software that runs natively on local hardware.
- **Public flagship:** KeyRAG v2.0.0
- **GitHub:** https://github.com/KitiLab
- **Email:** hello.kitilab@gmail.com
- **Mark:** Existing leaping white cat silhouette in `assets/kitilab-logo.png`, with the KitiLab GitHub avatar and an inline mark as fallbacks.

## Character and dials
A flagship independent systems and AI research lab. The visual character pairs editorial paper, precise engineering notation, and the restrained tactility of a machined instrument. It should feel authored and specific to KitiLab, not like a generic developer SaaS template.

- **ENERGY 2:** Quiet confidence, clear type hierarchy, measured accent use, and substantial negative space.
- **RHYTHM 3:** Deliberate variation: asymmetric organization hero, full-width project feature, numbered principles ledger, release timeline, data-led benchmark explorer, layered architecture inspector, and a minimal colophon.
- **MOTION 2:** Motion communicates state or data: cursor-responsive diagram, chart reveal, chart-tab transitions, and menu movement. Disable non-essential movement under `prefers-reduced-motion: reduce`.

## Color system

### Light: Editorial Lab Paper
- Canvas: `#F6F4EF`
- Elevated surface: `#FFFFFF`
- Primary ink: `#0E1012`
- Secondary ink: `#525866`
- Muted metadata: `#656D79`
- Accent: `#059669`; darker text accent: `#047857`
- Hairline: `rgba(15, 17, 21, 0.08)`

### Dark: Machined Obsidian
- Canvas: `#08090B`
- Elevated surfaces: `#101216` and `#161920`
- Primary ink: `#F3F4F6`
- Secondary ink: `#A5ACB7`
- Muted metadata: `#9099A6`
- Accent: `#10B981`; text accent: `#34D399`
- Hairline: `rgba(255, 255, 255, 0.08)`

The green accent identifies active controls and KeyRAG's primary measured series. It is not used as a page-wide decoration. Dark elevated surfaces use a crisp inset top-edge highlight to separate their machined planes.

## Typography
- **Display and interface:** Plus Jakarta Sans, with Noto Sans SC, PingFang SC, Microsoft YaHei, and system fallbacks for Simplified Chinese.
- **Editorial accent:** Instrument Serif italic, reserved for a small number of headline phrases.
- **Technical data:** IBM Plex Mono for tabular values, version labels, latencies, and code.

## Composition and material decisions
- A 12-column editorial grid and generous section spacing establish hierarchy without nesting bordered cards.
- Hairline dividers separate records and sections. Elevated surfaces are reserved for genuine grouping and interactive work areas.
- The leaping cat mark is the identity anchor. The KeyRAG preview is a hand-authored SVG diagram of the actual single-file multimodal architecture, not a stock illustration.
- The sticky header uses one restrained frosted-glass layer so it remains legible over page content.
- A very low-opacity radial wash at the top of the page is included because the current owner brief explicitly requests the effect. Its purpose is to suggest diffuse paper lighting; opacity stays below 6%, and it is not repeated on cards or controls.
- A faint 1.8% grain texture supports the paper / machined-material character. No decorative grid, glow, neon, or floating-orb effects are used.
- No em dashes, generic AI marketing claims, fake testimonials, invented statistics, or navigation links without destinations.

## Content and data integrity
- `data/projects.js` is the project registry for the homepage.
- `data/updates.js` is the bilingual release and engineering log.
- `js/keyrag-data.js` contains the benchmark, footprint, architecture, and reproducibility data used by the KeyRAG page. Its measurements are retained as supplied.
- `js/i18n.js` retains the existing bilingual dictionary. New copy is in `js/site-copy.js`; dynamic registry content has explicit `en` and `zh` values.
- Every quantitative claim must remain traceable to the supplied project data or reproducible source material.
