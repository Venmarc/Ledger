# ADR-0031: Next config pins the tracing workspace root to this package

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — next.config.ts:6, next.config.ts:7
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`next.config.ts:6`**

> // Pin workspace root to this package so Next does not pick up ~/package-lock.json

_Audit note: ~/package.json exists — premise verified live_

**`next.config.ts:7`**

> // (breaks asset tracing / can desync client chunks during dev).

## Decision

outputFileTracingRoot is pinned to the package root so Next does not pick up ~/package-lock.json (a package.json exists at the home directory), which breaks asset tracing and can desync client chunks during dev.

## Consequences

Keep the pin. Remove it only if the home-directory package.json is gone.
