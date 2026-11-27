# ADR-0042: Budget mutations are restricted to the current Lagos calendar month

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/budgets.ts:53-56
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/budgets.ts:53-56`**

> /**
>  * Mutations only allowed for the current Lagos calendar month.
>  * Returns fail message or null if allowed.
>  */

## Decision

Budget mutations are only allowed for the current Lagos calendar month; mutationMonthError returns a fail message (or null if allowed) and older months are read-only. The UI mirrors this: budgets-view passes interactive={isCurrentMonth}.

## Consequences

Keep the guard in the action layer even if the UI disables editing. New budget mutations route through mutationMonthError.
