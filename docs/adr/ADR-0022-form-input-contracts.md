# ADR-0022: Form input contracts (amount string, Lagos dates, focus, drafts, CSV import)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/budgets/budget-form-sheet.tsx:38, components/budgets/budget-form-sheet.tsx:44, components/transactions/amount-input.tsx:20-23, components/transactions/csv-import-panel.tsx:47, components/transactions/date-field.tsx:22, components/transactions/filter-bar.tsx:459, components/transactions/quick-add-sheet.tsx:65, components/transactions/quick-add-sheet.tsx:66, components/transactions/transaction-form-card.tsx:156-158, components/transactions/transaction-form-fields.tsx:26, components/ui/minimal-menu.tsx:25, lib/import/csv.ts:255-258
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/budgets/budget-form-sheet.tsx:38`**

> /** Expense categories not yet budgeted this month (create only). */

**`components/budgets/budget-form-sheet.tsx:44`**

> // Keep two decimals when needed; drop trailing .00 for cleaner edit UX

**`components/transactions/amount-input.tsx:20-23`**

> /**
>  * Primary money field — tabular nums, ₦ prefix, decimal keypad on mobile.
>  * Value is a plain decimal string for RHF (not formatted currency).
>  */

**`components/transactions/csv-import-panel.tsx:47`**

> // Allow re-selecting the same file after fixing rows

**`components/transactions/date-field.tsx:22`**

> /** Native date input styled to Ledger tokens; defaults should use todayInLagos(). */

**`components/transactions/filter-bar.tsx:459`**

> /** Draft text while focused; store value when blurred (stays in sync on external reset). */

**`components/transactions/quick-add-sheet.tsx:65`**

> // Focus amount when sheet opens — delay past Vaul's focus trap so the input

**`components/transactions/quick-add-sheet.tsx:66`**

> // receives focus, not the whole drawer panel (avoids full-panel orange ring).

**`components/transactions/transaction-form-card.tsx:156-158`**

> /**
>  * Full-page / centered card edit for `/transactions/[id]` deep link.
>  */

**`components/transactions/transaction-form-fields.tsx:26`**

> /** Shared field stack for Quick Add layout parity (edit uses this without draft). */

**`components/ui/minimal-menu.tsx:25`**

> /** Multi-select mode: value is comma-joined or managed externally */

**`lib/import/csv.ts:255-258`**

> /**
>  * Parse CSV text into validated Ledger transaction payloads.
>  * Extra columns not used by Ledger (e.g. transaction_id, time, signed_amount) are ignored.
>  */

## Decision

AmountInput's value is a plain decimal string for React Hook Form (never formatted currency). DateField defaults use todayInLagos(). The CSV import file input is cleared after parse so the same file can be re-selected after fixing rows. Quick Add focuses the amount input delayed past Vaul's focus trap (the input receives focus, not the drawer panel — avoids a full-panel orange ring). Budget form amounts keep two decimals when needed and drop trailing .00 for edit UX; unbudgeted categories are create-only. MinimalMenu multi-select value is comma-joined or managed externally. TransactionFormCard is the full-page/centered variant for the /transactions/[id] deep link. Filter search text is draft-while-focused and stored on blur (stays in sync on external reset). The CSV import parser ignores extra columns (transaction_id, time, signed_amount, …).

## Consequences

Do not format the amount input value. Keep Lagos-based date defaults. Keep the Vaul focus delay. Keep search-as-draft in the filter bar.
