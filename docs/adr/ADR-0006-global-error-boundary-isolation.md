# ADR-0006: Global error boundary is visually isolated with mirrored dark tokens

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — app/global-error.tsx:5-8
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`app/global-error.tsx:5-8`**

> /**
>  * Global error boundary must set its own html/body — no app layout tokens available.
>  * Hex values here mirror dark theme tokens from globals.css (intentional isolation).
>  */

## Decision

app/global-error.tsx sets its own html/body (no app layout tokens are available in that boundary) and mirrors dark-theme token hex values intentionally.

## Consequences

When globals.css dark tokens change, the mirrored hexes in global-error.tsx must be updated in lockstep. Keep the boundary self-contained.
