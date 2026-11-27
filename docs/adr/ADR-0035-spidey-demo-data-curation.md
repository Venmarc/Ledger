# ADR-0035: Spidey demo-data curation rules (July drop, Gift remap)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/supabase/seed-spidey-demo-data.ts:19, lib/supabase/seed-spidey-demo-data.ts:20, lib/supabase/seed-spidey-demo-data.ts:21, lib/supabase/seed-spidey-demo-data.ts:22, lib/supabase/seed-spidey-demo-data.ts:23
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/supabase/seed-spidey-demo-data.ts:19`**

> // Curated from test-data.csv:

_Audit note: test-data.csv no longer on disk — rationale preserved in ADR_

**`lib/supabase/seed-spidey-demo-data.ts:20`**

> // - July rows dropped entirely; the account already has hand-entered July 6 - Aug 3 activity

**`lib/supabase/seed-spidey-demo-data.ts:21`**

> //   and re-adding July would double-count that month.

**`lib/supabase/seed-spidey-demo-data.ts:22`**

> // - The one CSV row categorized "Gift"/expense (anniversary gift) is remapped to "Misc" because

**`lib/supabase/seed-spidey-demo-data.ts:23`**

> //   this account's "Gift" category is income-typed (matches its one other Gift row, a cash gift received).

## Decision

The seed-spidey demo dataset is curated, not a raw CSV dump: July rows were dropped entirely because the account already has hand-entered July 6 – Aug 3 activity (re-adding July would double-count that month), and the one CSV row categorized Gift/expense (anniversary gift) was remapped to Misc because this account's Gift category is income-typed (matching its other Gift row, a cash gift received).

## Consequences

When re-curating demo data, respect existing hand-entered months and each account's category type directions. The source test-data.csv is no longer on disk (gitignored demo data) — this ADR preserves the rationale.
