# ADR-0034: PWA icon composition replicates the measured apple-touch logo

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — scripts/generate-pwa-icons.mjs:1-8, scripts/generate-pwa-icons.mjs:21, scripts/generate-pwa-icons.mjs:22
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`scripts/generate-pwa-icons.mjs:1-8`**

> /**
>  * Generates PWA icons (192, 512, 512-maskable) from public/logo.svg,
>  * replicating the apple-touch-logo.png composition (measured reference):
>  *   tile #111111, glyph centered, width ≈45.6% / height ≈64.4% of the tile.
>  * The maskable variant scales the glyph to fit the 80% safe zone.
>  *
>  * Usage: node scripts/generate-pwa-icons.mjs
>  */

**`scripts/generate-pwa-icons.mjs:21`**

> // sharp rasterizes logo.svg correctly only when explicit width/height are

**`scripts/generate-pwa-icons.mjs:22`**

> // injected (a bare viewBox render misplaces the glyphs).

## Decision

PWA icons (192, 512, 512-maskable) are generated from public/logo.svg replicating the apple-touch-logo.png composition (measured): tile #111111, glyph centered, glyph width ≈45.6% and height ≈64.4% of the tile; the maskable variant scales the glyph to the 80% safe zone. sharp rasterizes the SVG correctly only when explicit width/height are injected into the SVG (a bare viewBox render misplaces glyphs).

## Consequences

Re-run scripts/generate-pwa-icons.mjs after any logo change. Keep the width/height injection.
