# ADR-0029: NGN compact formatting caps in the K band at 999.9k

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/utils.ts:59
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/utils.ts:59`**

> // Stay in K band visually when nearest would be 1000k

## Decision

formatNGNCompact stays in the K band visually when rounding would produce 1000k — the value caps at 999.9k so the display never jumps bands (₦999.9k, not ₦1000k).

## Consequences

Keep the 999.9 cap when touching compact formatting. Compact thresholds (15k / 1M) are named constants in lib/utils.ts.
