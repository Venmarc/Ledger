# ADR-0010: Quick Add draft is isolated from the edit-transaction flow

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/quick-add-fab.tsx:7-9, components/transactions/edit-transaction-sheet.tsx:209-212, components/transactions/quick-add-sheet.tsx:35-38, lib/store.ts:19, lib/store.ts:53, lib/transaction-form.ts:7
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/quick-add-fab.tsx:7-9`**

> /**
>  * Primary logging entry point. Hidden on Settings routes (APP_FLOW §3.3).
>  */

**`components/transactions/edit-transaction-sheet.tsx:209-212`**

> /**
>  * Edit bottom sheet driven by UI store editingTransactionId.
>  * Isolated from Quick Add draft (State-Isolation skill).
>  */

_Audit note: vault skill State-Isolation-Per-Record verified live_

**`components/transactions/quick-add-sheet.tsx:35-38`**

> /**
>  * Primary logging flow (APP_FLOW FLOW 1).
>  * Draft isolated in ledger-quick-add-draft — never used for edit.
>  */

**`lib/store.ts:19`**

> /** When set, edit sheet targets this transaction (isolated from Quick Add draft). */

**`lib/store.ts:53`**

> /* Quick Add draft — separate persist key (TRD §4.5). Never used for edit.     */

**`lib/transaction-form.ts:7`**

> /** Local edit form — never mixed with Quick Add draft store. */

## Decision

The Quick Add draft lives in its own zustand store with a separate persist key (TRD §4.5) and is never used for edit. The edit sheet is driven by UI-store editingTransactionId. The shared field stack exists for Quick Add layout parity only. The Quick Add FAB is hidden on Settings routes (APP_FLOW §3.3).

## Consequences

Never read or seed the edit form from the quick-add draft store. Keep the two stores separate. EditTransactionSheet and QuickAddSheet must not share draft state.
