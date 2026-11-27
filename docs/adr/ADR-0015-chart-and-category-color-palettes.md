# ADR-0015: Ordered color palettes for charts and category picker

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/analytics.ts:5-24, lib/category-palette.ts:1-4, lib/category-palette.ts:14
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/analytics.ts:5-24`**

> /**
>  * Ordered chart palette from UIUX_BRIEF §9 "Chart Colors (Ordered by Usage Frequency)".
>  * UIUX_BRIEF §9 lines 662-667 define this exact order and name the three
>  * tertiary+ colors as raw hex literals (`#A78BFA`, `#FB923C`, `#34D399`) —
>  * no CSS var is defined for them, so hex is the documented form, not an
>  * arbitrary override. The first three DO have CSS vars and resolve correctly
>  * inside Recharts `<Cell fill>` / `<Bar fill>` when the value is the resolved
>  * hex string (Recharts does not reliably resolve `var(--…)` strings inside SVG
>  * fill attributes — pass the literal).
>  *
>  * Values mirror the dark-mode token definitions in `app/globals.css`:
>  *   --color-azure  = #38BDF8
>  *   --color-orange = #F97316
>  *   --color-green  = #22C55E
>  *
>  * Light-mode chart colors are NOT tokenized in Phase 3 — Phase 4 owns the
>  * light-mode value refinement pass (PHASES.md §Phase 4). When Phase 4 lands,
>  * these literals should be replaced with a `useChartColors()` hook that reads
>  * resolved CSS vars at runtime. Until then, dark values are the chart palette.
>  */

**`lib/category-palette.ts:1-4`**

> /**
>  * 12-color category picker palette (PAGE_SPECS / UIUX chart accents).
>  * Values are stored on categories.color in the database.
>  */

**`lib/category-palette.ts:14`**

> // amber (category identity only — not budget warning)

_Audit note: amber semantic disambiguation_

## Decision

Chart palette order is fixed by UIUX_BRIEF §9 (azure, orange, green, then spec hex literals violet #A78BFA, orange-400 #FB923C, emerald-400 #34D399 — no CSS vars exist for the tertiary+ colors, so hex is the documented form). Values mirror the dark-mode tokens; light-mode chart colors are deliberately not tokenized yet — Phase 4 owns the light-mode refinement, after which the literals should become a useChartColors() hook reading resolved CSS vars. The category picker palette is 12 colors per PAGE_SPECS/UIUX, stored on categories.color in the DB. Amber (#FBBF24) is category identity only — never a budget warning color.

## Consequences

Palette order is spec-fixed; do not reorder. When Phase 4 light-mode work lands, replace chart hex literals with resolved vars. Keep the amber semantic split when editing the palette.
