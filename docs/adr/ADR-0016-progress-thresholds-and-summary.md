# ADR-0016: Progress thresholds, status bands, and carried-in money rule

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/dashboard/month-summary-card.tsx:45, components/dashboard/month-summary-card.tsx:46, components/dashboard/month-summary-card.tsx:47, lib/actions/transactions.ts:401, lib/actions/transactions.ts:402, lib/actions/transactions.ts:403, lib/progress.ts:3, lib/progress.ts:12, lib/progress.ts:17-23, lib/progress.ts:43, lib/progress.ts:57-62, lib/progress.ts:74-79
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/dashboard/month-summary-card.tsx:45`**

> // Funds available this month = new income plus whatever carried over from

**`components/dashboard/month-summary-card.tsx:46`**

> // prior months — a positive carried-in balance is real money and must

**`components/dashboard/month-summary-card.tsx:47`**

> // count toward health, not just this month's income.

**`lib/actions/transactions.ts:401`**

> // Funds available this month = new income plus whatever carried over from

**`lib/actions/transactions.ts:402`**

> // prior months. A positive carried-in balance is real, spendable money —

**`lib/actions/transactions.ts:403`**

> // it must count toward the health ratio, not just this month's income.

**`lib/progress.ts:3`**

> /** TRD.md + UIUX_BRIEF §6.6 — budget warning at 75%. */

**`lib/progress.ts:12`**

> /** Percent integer for labels; can exceed 100 when over budget / over target. */

**`lib/progress.ts:17-23`**

> /**
>  * Budget bar fill token class (background).
>  * 0–74% → bg-azure
>  * 75–99% → bg-amber
>  * 100%+ → bg-red
>  * ratio is actual/limit (e.g. 0.75 = 75%).
>  */

**`lib/progress.ts:43`**

> /** Width % for CSS bar, capped at 100 so overspend still fills the track. */

**`lib/progress.ts:57-62`**

> /**
>  * Budget summary remaining color (PAGE_SPECS):
>  * remaining > 25% of budgeted → green
>  * remaining ≤ 25% and ≥ 0 → amber
>  * remaining < 0 → red
>  */

**`lib/progress.ts:74-79`**

> /**
>  * Per-card remaining figure — mirrors progress bar bands (UIUX §6.6):
>  * ratio < 0.75 → azure
>  * ≥ 0.75 and < 1 → amber
>  * ≥ 1 → red
>  */

## Decision

Budget warning threshold is 75% (TRD.md + UIUX_BRIEF §6.6). Fill bands: 0–74% azure, 75–99% amber, 100%+ red (ratio = actual/limit). Percents are integers that can exceed 100 when over budget/target; bar width caps at 100 so overspend still fills the track. Remaining-text bands per PAGE_SPECS: >25% green, ≤25% and ≥0 amber, <0 red; per-card status mirrors the bar bands (UIUX §6.6). Funds available = new income + carried-in from all prior months — a positive carried-in balance is real, spendable money and must count toward month health, not just this month's income. Money math rounds to 2dp to avoid float noise from summing.

## Consequences

Keep band boundaries exact (0.75 / 1.0). Keep carriedIn in both the available figure and the health ratio. Do not cap the percent labels. The carried-in rule exists in two files (month-summary-card, actions/transactions) — this ADR is the single source; both comments were removed.
