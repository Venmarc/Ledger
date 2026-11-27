# ADR-0028: Category defaults, auto-seeding, and legacy icon fallbacks

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/categories.ts:235, lib/category-icons.ts:125, lib/category-palette.ts:24
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/categories.ts:235`**

> // PHASES / PAGE_SPECS: defaults not archiveable from UI in v1

**`lib/category-icons.ts:125`**

> // Legacy / lower-case fallbacks

**`lib/category-palette.ts:24`**

> /** Optional Lucide icon names stored in categories.icon */

## Decision

ensureDefaultCategories seeds the 13 SCHEMA default categories for accounts with zero categories (fresh project or post-resume empty data). Default categories are not archiveable from the UI in v1 (PHASES / PAGE_SPECS). category-icons.ts keeps a legacy lower-case fallback map for old seeded rows. CATEGORY_ICON_OPTIONS (Lucide names) are stored on categories.icon; the 12-color palette is stored on categories.color.

## Consequences

Keep auto-seed idempotent. Do not expose archive for default categories in v1. Keep the lowercase icon fallback map until old rows are gone.
