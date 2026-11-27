# ADR-0020: Theme hydration: stable SSR shell, post-mount handlers, dark-default icon

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/theme-toggle.tsx:7-10, components/theme-toggle.tsx:31
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/theme-toggle.tsx:7-10`**

> /**
>  * Theme toggle. Renders a stable shell on the server, then attaches
>  * handlers after mount so hydration never fights localStorage.
>  */

**`components/theme-toggle.tsx:31`**

> /* Prefer dark-mode sun as default so SSR matches default data-theme="dark" */

## Decision

ThemeToggle renders a stable shell on the server and attaches handlers after mount so hydration never fights localStorage. The default (pre-mount) icon is the dark-mode sun because SSR output must match the default data-theme="dark".

## Consequences

Keep the mounted gate for icon/branch swaps. Keep dark as the first-visit default (AGENTS.md §1.1).
