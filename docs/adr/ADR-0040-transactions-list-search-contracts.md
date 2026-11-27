# ADR-0040: Transaction list search and recent-list contracts

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/transactions.ts:283, lib/actions/transactions.ts:287, lib/actions/transactions.ts:330
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/transactions.ts:283`**

> // Escape LIKE metacharacters; commas break PostgREST or() lists

**`lib/actions/transactions.ts:287`**

> // Category name match → "gift" finds Gift category transactions

**`lib/actions/transactions.ts:330`**

> /** Last N transactions regardless of filter month (dashboard recent). */

## Decision

Search escapes LIKE metacharacters and collapses commas to spaces (commas break PostgREST or() lists). Search matches category names too, so 'gift' finds Gift-category transactions. listRecentTransactions returns the last N transactions regardless of the filter month (dashboard recent).

## Consequences

Keep the escaping when touching search. Keep the recent list month-agnostic — the dashboard depends on it.
