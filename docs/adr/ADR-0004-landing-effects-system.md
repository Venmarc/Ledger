# ADR-0004: Landing effects system per Effects_Glossary (pool glow, film, cursor-stick glow)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/landing/cursor-glow-card.tsx:6, components/landing/cursor-glow-card.tsx:17-21, components/landing/cursor-glow-card.tsx:39, components/landing/cursor-glow-card.tsx:57, components/landing/cursor-glow-card.tsx:71, app/globals.css:106-109, app/globals.css:174, app/globals.css:498, app/globals.css:499, app/globals.css:500, app/globals.css:531-534, app/globals.css:576, app/globals.css:585-588, app/globals.css:610, app/globals.css:634-637, app/globals.css:673, app/globals.css:691, app/globals.css:706, app/globals.css:712, app/globals.css:728
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/landing/cursor-glow-card.tsx:6`**

> /** Rest position: bottom-center of the card (glossary option — not a separate effect). */

**`components/landing/cursor-glow-card.tsx:17-21`**

> /**
>  * [Depth] Warm glow on a card that sticks to the cursor (fin.com)
>  * + Rest Position option: eases back to starting spot on leave.
>  * Azure, soft, noticeability over decoration. Hidden on coarse pointers.
>  */

**`components/landing/cursor-glow-card.tsx:39`**

> // Coarse pointers never track (CSS also hides the spot)

**`components/landing/cursor-glow-card.tsx:57`**

> // Immediate snap on enter — no lag in base form

**`components/landing/cursor-glow-card.tsx:71`**

> // Ease back to rest (transition enabled when not tracking)

**`app/globals.css:106-109`**

> /*
>    * Hero film (landing): RGB triplet + opacity.
>    * Raise --hero-film-opacity to thicken / darken; lower to reveal more art.
>    */

**`app/globals.css:174`**

> /* Light mode: heavier pale veil so pastel art never fights dark type */

**`app/globals.css:498`**

> /* Landing effects — Effects_Glossary.md (CSS)                                */

**`app/globals.css:499`**

> /* (1) Soft light pooled at bottom / light-mode side arches                   */

**`app/globals.css:500`**

> /* (3) Cursor-stick glow + rest position on card                              */

**`app/globals.css:531-534`**

> /*
>    * Soft dissolve on every edge — no hard crop line.
>    * Horizontal + vertical masks intersect so corners die first.
>    */

**`app/globals.css:576`**

> /* Desat + slight darken so it sinks under the film */

**`app/globals.css:585-588`**

> /*
>    * Heavy base plate + left boost under copy + soft radial vignette
>    * so nothing reads as a hard picture frame.
>    */

**`app/globals.css:610`**

> /* Dark (default): orange soft light pooled at the bottom of the section */

**`app/globals.css:634-637`**

> /*
>  * Light mode: pool leaves the bottom. Asymmetric azure arches on the sides —
>  * left lower, right higher (intentionally uneven). Subtler than dark orange.
>  */

**`app/globals.css:673`**

> /* Cursor-stick glow on card — azure, soft, rest-return on leave */

**`app/globals.css:691`**

> /* Dark card: soft azure, screen blend so it reads as light on charcoal */

**`app/globals.css:706`**

> /* While tracking: snap to cursor (no lag in base form) */

**`app/globals.css:712`**

> /* Light mode card is light gray/white — no screen blend; soft azure wash */

**`app/globals.css:728`**

> /* Mobile / touch: hide glow entirely */

## Decision

Landing effects follow Effects_Glossary.md: soft pool glow at section bottom (dark orange / light azure arches, intentionally uneven), hero film with CSS-tunable opacity, and cursor-stick glow cards with rest position (bottom-center) that ease back on leave. Glow is hidden on coarse pointers and mobile/touch.

## Consequences

Effects are glossary-numbered (#1 pool, #2 first screen, #3 cursor glow) — keep the mapping when editing. Dark card glow uses screen blend; light mode uses a soft wash on light gray. No glow lag in base form; snap to cursor only while tracking.
