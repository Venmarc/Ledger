# ADR-0030: Transaction filter sheet: badge contract and control layout

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/transactions/filter-bar.tsx:176, components/transactions/filter-bar.tsx:186, components/transactions/filter-bar.tsx:207, components/transactions/filter-bar.tsx:291, components/transactions/filter-bar.tsx:445-449, components/transactions/filter-bar.tsx:540, lib/filters.ts:18, lib/filters.ts:41
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/transactions/filter-bar.tsx:176`**

> // Spec: clear invalid category when type changes

_Audit note: Transaction_UI_Spec found in vault 04-Archive/Inbox — pointer live_

**`components/transactions/filter-bar.tsx:186`**

> // Single-select per Transaction_UI_Spec

**`components/transactions/filter-bar.tsx:207`**

> // Sheet Reset clears structured filters only; search stays in the control row.

**`components/transactions/filter-bar.tsx:291`**

> /* Type — segmented, not a slider (spec §4) */

**`components/transactions/filter-bar.tsx:445-449`**

> /**
>  * Control row: [ search flex-grow ] [ filter icon ]
>  * + conditional active filter chips
>  * Heavy filters live in the sheet (Transaction_UI_Spec).
>  */

**`components/transactions/filter-bar.tsx:540`**

> /* Control row — single line, 375px safe */

**`lib/filters.ts:18`**

> /** Sheet filters only — search lives in the control row, not the filter badge. */

**`lib/filters.ts:41`**

> /** Active filters that belong on the filter icon badge + chip row. */

## Decision

The filter badge/chip row counts only structured sheet filters — search lives in the control row, not the badge (isDefaultSheetFilters / countSheetFilters define the contract). Sheet Reset clears structured filters only; search stays. Changing transaction type clears invalid category ids (spec). Category filter is single-select (Transaction_UI_Spec). The type control is segmented, not a slider (spec §4). Heavy filters live in the sheet; the control row is a single 375px-safe line: search flex-grow + filter icon + conditional active chips.

## Consequences

Keep search out of the badge count. Keep the type-change category purge. The Transaction_UI_Spec pointer resolves to the vault (04-Archive/Inbox/Transaction_UI_Spec.md) — this ADR is the in-repo record.
