# ADR-0021: UI conventions: labeled controls, orange CTA, custom primitives

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/recurring/active-switch.tsx:13, components/shared/confirm-dialog.tsx:28-30, components/transactions/amount-input.tsx:84, components/transactions/category-pills.tsx:31, components/transactions/payment-method-select.tsx:17, components/transactions/primary-button.tsx:10-13, components/transactions/skeletons.tsx:4, components/transactions/swipeable-row.tsx:15-17, components/transactions/type-toggle.tsx:20, components/ui/drawer.tsx:70, components/ui/minimal-menu.tsx:32-35
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/recurring/active-switch.tsx:13`**

> /** Minimal track/thumb toggle — no Switch primitive installed in the project yet. */

**`components/shared/confirm-dialog.tsx:28-30`**

> /**
>  * Custom confirm dialog — never window.confirm (Browser-Native-Dialog-Trap).
>  */

**`components/transactions/amount-input.tsx:84`**

> /* Kill global focus outline on this field — ring is on the wrapper */

**`components/transactions/category-pills.tsx:31`**

> /** Pill grid category selector — name always visible (Smart-Form-Controls). */

**`components/transactions/payment-method-select.tsx:17`**

> /** Horizontal payment chips — labeled, not icon-only. */

**`components/transactions/primary-button.tsx:10-13`**

> /**
>  * Orange CTA — uses text-orange-btn-text (WCAG on orange in light mode).
>  * Smart-Form-Controls: pass disabled when pristine / invalid.
>  */

**`components/transactions/skeletons.tsx:4`**

> /** Theme-safe skeleton surface (never zinc/gray hardcodes). */

**`components/transactions/swipeable-row.tsx:15-17`**

> /**
>  * Mobile swipe-left reveals Delete. Desktop uses the ⋮ menu instead.
>  */

**`components/transactions/type-toggle.tsx:20`**

> /** Segmented Income / Expense control — text labels, never icon-only. */

**`components/ui/drawer.tsx:70`**

> /* UIUX §6.4: always-visible drag handle for bottom sheets */

**`components/ui/minimal-menu.tsx:32-35`**

> /**
>  * Compact custom dropdown (no native <select>).
>  * Portals menu so sticky/overflow parents never clip it.
>  */

## Decision

Controls are labeled, never icon-only (TypeToggle, PaymentMethodSelect, CategoryPills — Smart-Form-Controls). The orange CTA uses text-orange-btn-text for WCAG contrast on orange in light mode and takes disabled when pristine/invalid. Skeletons use theme-safe surfaces (never hardcoded zinc/gray). MinimalMenu is a compact custom dropdown (no native <select>) portaled so sticky/overflow parents never clip it. ActiveSwitch is a minimal custom track/thumb toggle because no Switch primitive is installed in the project. SwipeableRow reveals Delete on mobile swipe-left; desktop uses the ⋮ menu. The logo lockup (icon + wordmark) always links home; wordmark hidden below md; glow/lift lives in globals.css (UIUX_BRIEF §5).

## Consequences

New segmented controls use text labels. New skeletons use token surfaces. Do not install a Switch primitive without retiring ActiveSwitch. Logo component stays structural; all glow/lift behavior stays in CSS.
