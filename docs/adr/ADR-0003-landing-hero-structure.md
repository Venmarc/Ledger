# ADR-0003: Landing hero structure, z-stack, and first-screen paint order

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — app/page.tsx:97-100, app/page.tsx:102, app/page.tsx:113, app/page.tsx:116, app/page.tsx:231-234, app/page.tsx:277, app/globals.css:503, app/globals.css:509-515, app/globals.css:525
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`app/page.tsx:97-100`**

> /* ================================================================
>           FIRST SCREEN — fills the browser window (Effects_Glossary #2)
>           Nav + hero share one 100dvh block. Soft pool glow at bottom (#1).
>           ================================================================ */

**`app/page.tsx:102`**

> /* z-0: art — tiny blur CSS bg paints first; sharp WebP swaps in */

**`app/page.tsx:113`**

> // Decorative only — text already carries meaning

**`app/page.tsx:116`**

> /* z-1: film under copy + glows. Tune --hero-film-opacity in globals.css */

**`app/page.tsx:231-234`**

> /* ================================================================
>           SECOND SCREEN — product substance from PAGE_SPECS
>           Same soft pool glow treatment (#1).
>           ================================================================ */

**`app/page.tsx:277`**

> /* Preview — real product screenshots (PAGE_SPECS: no broken images) */

_Audit note: spec pointer PAGE_SPECS no-broken-images verified live (L106)_

**`app/globals.css:503`**

> /* Section pool: parent must be position:relative; overflow hidden. */

**`app/globals.css:509-515`**

> /*
>  * Stack (hero first screen):
>  *   z-0  .hero-media   — illustration (top half only, soft-edge mask)
>  *   z-1  .hero-film    — theme film (tunable, full section)
>  *   z-2  ::before/::after pool glow
>  *   z-10+ content / z-50 header
>  */

**`app/globals.css:525`**

> /* Fallback while image bytes arrive on slow links */

## Decision

First screen is one 100dvh block (nav + hero) with a layered z-stack: z-0 art (blur CSS bg paints first, sharp WebP swaps in), z-1 film (opacity tunable via --hero-film-opacity), z-2 pool glows, z-10+ content, z-50 header. Hero media is decorative (empty alt). Second screen reuses the pool-glow treatment. Section-pool parents must be position:relative with overflow hidden.

## Consequences

Keep the single 100dvh first screen. Keep the paint-order trick (blur bg before WebP). Keep pool-glow wrapper contract. Hero image stays aria-hidden/decorative because text carries the meaning.
