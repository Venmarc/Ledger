# ADR-0005: Landing asset supply: inline GitHub mark and system-stack naira glyph

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — app/page.tsx:22, app/page.tsx:162, app/globals.css:482
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`app/page.tsx:22`**

> /** Lucide removed brand logos; inline GitHub mark keeps CTA honest. */

**`app/page.tsx:162`**

> /* ₦ is outside Space Grotesk; system stack carries the currency glyph */

**`app/globals.css:482`**

> /* Naira glyph — display font may not ship U+20A6; system stack does */

## Decision

Lucide removed brand logos, so the GitHub CTA uses an inline SVG mark. The ₦ glyph (U+20A6) is outside Space Grotesk, so the currency glyph is carried by the system font stack (both in the hero H1 and the CSS font rules).

## Consequences

Do not reintroduce a brand-icon dependency for the GitHub CTA. Keep the system-stack fallback for U+20A6 whenever the display font changes.
