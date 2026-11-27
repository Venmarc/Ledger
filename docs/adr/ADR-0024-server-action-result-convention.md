# ADR-0024: Server action result convention and module privacy

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/goals.ts:21, lib/actions/result.ts:1, lib/actions/transactions.ts:240
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/goals.ts:21`**

> /** Row → view model for UI (P2-A SavingsGoalView). Private — not a server action. */

**`lib/actions/result.ts:1`**

> /** Discriminated result for server actions — never throw across the network boundary for expected failures. */

**`lib/actions/transactions.ts:240`**

> /** Approximate total matching rows (from count) */

## Decision

Server actions return a discriminated ActionResult (ok/fail) and never throw across the network boundary for expected failures. Non-exported helpers inside lib/actions files (e.g. toGoalView) are private — they are not server actions. Paged list totals are approximate (from count).

## Consequences

Keep the ok/fail shape for every new action. Do not export internal helpers from 'use server' modules. Consumers must treat list totals as approximate.
