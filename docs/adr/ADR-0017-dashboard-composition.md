# ADR-0017: Dashboard composition, budget ordering, and month-selector product bounds

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/dashboard/budget-health.tsx:12, components/dashboard/dashboard-view.tsx:12-18, components/dashboard/month-selector.tsx:19
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/dashboard/budget-health.tsx:12`**

> /** PAGE_SPECS §PAGE 4 — Budget Health. Up to 4 cards, overspent first. */

_Audit note: sort lives in lib/actions/budgets.ts sortBudgets — cross-layer contract_

**`components/dashboard/dashboard-view.tsx:12-18`**

> /**
>  * Dashboard (PHASES.md Phase 2 + 3):
>  * greeting, month selector, recurring due banner, month summary, recent 8,
>  * budget health (up to 4 cards bound to month picker),
>  * goals preview (up to 3 active goals). Recent is always latest.
>  * Key Insight deferred (not in Phase 3 scope).
>  */

**`components/dashboard/month-selector.tsx:19`**

> /** Product earliest year — year slider lower bound. */

## Decision

Dashboard (PHASES.md Phase 2+3) composes: greeting, month selector, recurring due banner, month summary, recent 8, budget health (up to 4 cards, overspent first — ordering implemented by sortBudgets in lib/actions/budgets.ts, not the component), goals preview (up to 3 active non-completed goals). Recent is always latest. Key Insight is deferred (not in Phase 3 scope; still unbuilt as of this audit). MIN_YEAR = 2025 is the product earliest year (year slider lower bound). Budget cards are interactive only for the current month (past months read-only).

## Consequences

Do not re-sort budgets in the component — the action layer owns ordering. Keep the dashboard section order per spec. Any Key Insight work must land as a new section, not a replacement.
