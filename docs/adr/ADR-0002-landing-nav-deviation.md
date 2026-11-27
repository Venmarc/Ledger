# ADR-0002: Landing header nav order deviates from PAGE_SPECS (no View Demo in header)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — app/page.tsx:126-128
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`app/page.tsx:126-128`**

> /* Nav = Theme Toggle -> GitHub -> Sign In (deliberate deviation from
>                   PAGE_SPECS.md's View Demo primary CTA — see NOTES.md Gate 1 entry).
>                   Real sign-up stays reachable via the hero CTA and /sign-in itself. */

## Decision

Landing header nav is Theme Toggle, GitHub, Sign In — a deliberate, Victor-confirmed deviation from PAGE_SPECS.md's View Demo primary CTA (NOTES.md Gate 1 entry, 05/08/2026).

## Consequences

Do not re-add View Demo to the header. Sign-up stays reachable via hero CTA and /sign-in. NOTES.md Gate 1 is the authority; PAGE_SPECS predates the decision.
