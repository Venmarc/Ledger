# ADR-0012: Mutation cache-invalidation rationale (budgets, category names, recurring cascades)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/hooks/use-categories.ts:84, lib/hooks/use-recurring.ts:23-27, lib/hooks/use-transactions.ts:43, lib/hooks/use-transactions.ts:44
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/hooks/use-categories.ts:84`**

> // Names show on transaction rows

**`lib/hooks/use-recurring.ts:23-27`**

> /**
>  * Confirming/skipping advances next_date, so a template can move off the due
>  * list; confirming also creates a real transaction, which affects budget
>  * actuals, the month summary, and every analytics section.
>  */

**`lib/hooks/use-transactions.ts:43`**

> // FAB-driven expense mutations must also refresh budget cards

**`lib/hooks/use-transactions.ts:44`**

> // (actuals are computed at query time from expense transactions).

## Decision

FAB-driven expense mutations invalidate budget queries too because budget actuals are computed at query time from expense transactions. Category-name invalidation covers the names query because names render on transaction rows. Recurring confirm/skip advances next_date and (on confirm) creates a real transaction, so it invalidates budget actuals, month summary, and every analytics section.

## Consequences

Do not remove the budgets invalidation from transaction mutations. Keep invalidateAfterConfirm's cascade when touching recurring confirm/skip. New mutations must audit which query-time-computed views they affect.
