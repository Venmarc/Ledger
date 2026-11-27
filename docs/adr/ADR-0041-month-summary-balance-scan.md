# ADR-0041: Month summary Balance is a running total (all-time scan, accepted volume trade-off)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/transactions.ts:353-360, lib/actions/transactions.ts:394
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/transactions.ts:353-360`**

> /**
>  * Month income/expense totals, plus a cumulative Balance carried forward
>  * from all prior months. Loads amount+type+date up to month end (no lower
>  * bound) since Balance is a running total, not scoped to one month; this
>  * scans all-time transactions on every call. Fine at personal-tracker
>  * volume (AGENTS.md scope) — promote to a SQL-side running-total aggregate
>  * if transaction volume grows significantly.
>  */

**`lib/actions/transactions.ts:394`**

> // Round to 2 dp to avoid float noise from summing

## Decision

getMonthSummary loads amount+type+date from month start through month end with NO lower bound, because Balance is a cumulative running total carried from all prior months — this scans all-time transactions on every call. Accepted at personal-tracker volume (AGENTS.md scope); promote to a SQL-side running-total aggregate if transaction volume grows significantly. Totals round to 2dp to avoid float noise from summing.

## Consequences

Do not add a lower bound (it breaks Balance). Track volume; the SQL-side aggregate is the agreed promotion path.
