# ADR-0032: Hand-written SQL migrations are idempotent by contract

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — scripts/migrations/20260804_default_payment_method.sql:3
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`scripts/migrations/20260804_default_payment_method.sql:3`**

> -- Idempotent per AGENTS.md §1.4: re-running is a no-op, not an error.

## Decision

Migrations in scripts/migrations/ are hand-written SQL (applied by Victor or an agent with go-ahead, not the Supabase CLI) and every migration uses IF NOT EXISTS / IF EXISTS guards so a duplicate run is a no-op, not an error (AGENTS.md §1.4).

## Consequences

Every new migration keeps the guards. Before judging a migration pending or applied, verify against the live DB rather than trusting docs.
