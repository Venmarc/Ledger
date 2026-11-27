# ADR-0023: Overlay stacking ladder and Escape ownership

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/transactions/row-actions-menu.tsx:13, components/transactions/row-actions-menu.tsx:17, components/ui/alert-dialog.tsx:39, components/ui/bottom-sheet.tsx:13-16, components/ui/bottom-sheet.tsx:76, components/ui/bottom-sheet.tsx:78, components/ui/drawer.tsx:40, components/ui/drawer.tsx:61, app/globals.css:209
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/transactions/row-actions-menu.tsx:13`**

> /** Parent owns ConfirmDialog so portaled confirm is not unmounted by menu outside-click. */

**`components/transactions/row-actions-menu.tsx:17`**

> /** Desktop ⋮ menu: Edit + Delete. Confirm lives on the list parent (Browser-Native-Dialog-Trap). */

**`components/ui/alert-dialog.tsx:39`**

> // Above BottomSheet (z-100) and row menus so delete/archive confirms never sit under sheets

**`components/ui/bottom-sheet.tsx:13-16`**

> /**
>    * Stacking layer. Use `nested` when opening a sheet over another sheet
>    * (e.g. category picker over Add Budget). Nested sits under AlertDialog (z-130).
>    */

**`components/ui/bottom-sheet.tsx:76`**

> // Nested AlertDialog (z-130) owns Escape while open — do not close the sheet under it

**`components/ui/bottom-sheet.tsx:78`**

> // Only the topmost open sheet handles Escape (supports nested sheets)

**`components/ui/drawer.tsx:40`**

> // Above FAB (z-50) so sheet chrome owns the stack

_Audit note: FAB is z-40 not z-50 — ADR corrects_

**`components/ui/drawer.tsx:61`**

> // Intrinsic height from children — do not use h-auto + flex-1 children (collapses to blank overlay)

**`app/globals.css:209`**

> /* Vaul/Radix focus the panel itself on open — never ring the whole sheet */

## Decision

Stacking ladder: AlertDialog overlay z-130 (above BottomSheet z-100 and row menus so delete/archive confirms never sit under sheets) > drawer overlay z-100 / content z-110 (above the FAB at z-40) > sheets. BottomSheet layers: base vs nested (nested for sheet-over-sheet, e.g. category picker over Add Budget); nested sits under AlertDialog. Escape is owned by the topmost open layer: a nested AlertDialog owns Escape while open, and only the topmost sheet handles Escape. Vaul content height is intrinsic from children — h-auto + flex-1 children collapses to a blank overlay. Vaul/Radix focus the panel itself on open, so the sheet never rings. The drawer drag handle is always visible (UIUX §6.4).

## Consequences

New overlays must slot into the z ladder. Never nest ConfirmDialog inside a popover/menu (hoist to the parent — see the Browser-Native-Dialog-Trap anti-pattern). Keep the AlertDialog Escape guard query. Keep intrinsic Vaul height.
