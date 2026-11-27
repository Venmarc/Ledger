# ADR-0014: Recharts integration constraints (labels, payload types, colors, threshold)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/analytics/category-breakdown-section.tsx:27-31, components/analytics/chart-tooltip.tsx:11, components/analytics/chart-tooltip.tsx:12, components/analytics/chart-tooltip.tsx:13, components/analytics/chart-tooltip.tsx:18, lib/analytics.ts:49
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/analytics/category-breakdown-section.tsx:27-31`**

> /**
>  * SVG <text> ticks clip rather than CSS-truncate — Recharts default YAxis tick
>  * won't add an ellipsis on overflow, so long category names disappear at the
>  * axis boundary. Truncate in JS instead.
>  */

**`components/analytics/chart-tooltip.tsx:11`**

> // Recharts' TooltipPayload is a readonly array with a broader item shape —

**`components/analytics/chart-tooltip.tsx:12`**

> // this must stay readonly/structurally loose so `content={(props) => ...}`

**`components/analytics/chart-tooltip.tsx:13`**

> // is assignable regardless of chart type (Bar vs Area payload shapes differ).

**`components/analytics/chart-tooltip.tsx:18`**

> /** Recharts payload `value` can be number | string | an array pair depending on chart type. */

**`lib/analytics.ts:49`**

> /** Empty analytics threshold per PAGE_SPECS: < 5 transactions hides deep insights. */

## Decision

Y-axis category labels are truncated in JS because SVG <text> clips and Recharts' default YAxis tick adds no ellipsis. The tooltip payload type must stay readonly and structurally loose so content={(props) => ...} is assignable across Bar/Area payload shapes. Recharts payload value can be number, string, or an array pair depending on chart type. Chart colors are passed as resolved hex literals — Recharts does not reliably resolve var(--…) strings inside SVG fill attributes. The deep-insights threshold is 5 transactions per PAGE_SPECS.

## Consequences

Do not move axis truncation to CSS. Do not tighten the tooltip payload type. Do not use CSS var() strings in Cell/Bar fill. Keep INSIGHT_TRANSACTION_THRESHOLD = 5 in sync with PAGE_SPECS.
