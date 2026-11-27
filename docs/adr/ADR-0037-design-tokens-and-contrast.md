# ADR-0037: Neutral accent token family and light-mode contrast overrides

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — app/globals.css:88-93, app/globals.css:162-164
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`app/globals.css:88-93`**

> /* Neutral / system accent — UIUX_BRIEF §2.8.
>      Warm stone family (not cool slate) so it harmonises with the orange palette
>      instead of fighting the azure accent. Backgrounds for category-icon circles
>      and any element that must read as "no category / system / default."
>      Dark: Stone-400 (#A8A29E) on Stone-950 bg (#292524) ≈ 4.6:1 contrast.
>      Light: Stone-600 (#57534E) on Stone-100 bg (#F1EFEC) ≈ 4.8:1 contrast. */

**`app/globals.css:162-164`**

> /* Neutral / system accent — light-mode counterpart (UIUX_BRIEF §2.8).
>      Warm stone family. Backgrounds for category-icon circles + system defaults.
>      Picked to keep AA contrast against white surface text/icons. */

## Decision

The neutral/system accent uses the warm stone family (not cool slate) so it harmonizes with the orange palette instead of fighting the azure accent; it backgrounds category-icon circles and any 'no category / system / default' element. Contrast: dark stone-400 (#A8A29E) on stone-950 (#292524) ≈ 4.6:1; light stone-600 (#57534E) on stone-100 (#F1EFEC) ≈ 4.8:1. Light mode overrides azure to sky-700 (#0369A1) for AA on sky-100 backgrounds, with the muted/semantic tints as the -100 shades.

## Consequences

Keep the stone family for system accents. Keep the sky-700 light-mode azure. Recompute contrast when any token changes. (The per-hex Tailwind shade annotations that used to sit beside these values were derivable and removed.)
