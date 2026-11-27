# ADR-0013: Optimistic mutation contracts (undo, prepend, infinite lists)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/transactions.ts:179, lib/hooks/use-delete-with-undo.ts:12, lib/hooks/use-transactions.ts:139, lib/hooks/use-transactions.ts:189, lib/hooks/use-transactions.ts:269
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/transactions.ts:179`**

> /** Re-insert a deleted row (undo). Preserves original id when provided. */

**`lib/hooks/use-delete-with-undo.ts:12`**

> /** Optimistic delete + 5s undo toast (PAGE_SPECS delete flow). */

**`lib/hooks/use-transactions.ts:139`**

> // Optimistic recent prepend (minimal shape until server confirms)

**`lib/hooks/use-transactions.ts:189`**

> // Prepend into any loaded infinite lists

**`lib/hooks/use-transactions.ts:269`**

> /** Kept for undo restore */

## Decision

Delete is optimistic with a 5s undo toast (PAGE_SPECS delete flow). The recent list prepends a minimal-shape transaction until the server confirms; the prepend goes into every loaded infinite list (setQueriesData), and the created row replaces the optimistic row on success. The undo input carries a snapshot of the deleted row, kept for restore; restore re-inserts with the original id when provided.

## Consequences

Optimistic shapes must stay minimal-but-sufficient for the UI. Restore must preserve the original id. Any new optimistic list update must handle infinite-query propagation.
