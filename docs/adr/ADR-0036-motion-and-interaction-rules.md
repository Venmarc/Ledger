# ADR-0036: Motion and interaction rules adopted from UI-Polish-Ten-Rules

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/transactions/transaction-list.tsx:147, components/ui/bottom-sheet.tsx:235, lib/motion.ts:1, app/globals.css:116, app/globals.css:126, app/globals.css:196, app/globals.css:238, app/globals.css:246, app/globals.css:257, app/globals.css:269, app/globals.css:287, app/globals.css:298, app/globals.css:374
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/transactions/transaction-list.tsx:147`**

> // Prefer opacity for list refresh (Rule 9) — no blur on long lists

**`components/ui/bottom-sheet.tsx:235`**

> // Mobile bottom sheet — layered depth + blur entrance (Rules 5–6)

**`lib/motion.ts:1`**

> /** Shared motion helpers — Rules on UI Polish. */

_Audit note: UI-Polish-Ten-Rules vault doc verified live_

**`app/globals.css:116`**

> /* Motion — Rules on UI Polish §1–2 (no browser default ease) */

**`app/globals.css:126`**

> /* Layered depth — Rule 6 (hairline ring, not a 1px border stroke) */

**`app/globals.css:196`**

> /* Interactive controls only — NOT large containers (sheets/dialogs get focus traps) */

**`app/globals.css:238`**

> /* Prefer reduced motion: snap sidebar + content padding instantly */

**`app/globals.css:246`**

> /* UI Polish — Rules 5–9 (entrance, press, reveal, reduced motion)            */

**`app/globals.css:257`**

> /* Rule 7 — tactile press (0.98, not a collapse) */

**`app/globals.css:269`**

> /* Rule 5 — entrances blur + rise; never plain fade alone */

**`app/globals.css:287`**

> /* Stagger helpers for short lists (avoid on long infinite lists) */

**`app/globals.css:298`**

> /* Rule 8 — real height reveal via grid rows */

**`app/globals.css:374`**

> /* Premium slim scrollbars (page + components). Prefer .ledger-scroll on panels. */

## Decision

Motion follows the vault's UI-Polish-Ten-Rules: entrances blur + rise, never plain fade alone (Rule 5); press is a tactile 0.98 scale, not a collapse (Rule 7); reveals use real height via grid rows (Rule 8); reduced-motion snaps sidebar and content padding instantly (no transition); long transaction lists refresh with opacity only, no blur (Rule 9); stagger helpers are for short lists only (avoid on long infinite lists); focus rings scope to interactive controls only — never large containers (sheets/dialogs get focus traps). lib/motion.ts holds the shared easings.

## Consequences

Never ship browser-default easing. Keep the reduced-motion snap. New long lists use opacity refresh. New focusable surfaces use the scoped ring.
