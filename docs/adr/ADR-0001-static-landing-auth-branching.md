# ADR-0001: Static landing page resolves auth branching client-side after mount

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/landing/auth-show.tsx:6-18, components/landing/auth-show.tsx:30, components/landing/auth-show.tsx:31, components/landing/auth-show.tsx:32
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/landing/auth-show.tsx:6-18`**

> /**
>  * Client-side replacement for Clerk's server `Show` control component.
>  *
>  * The landing page is `force-static` (see PHASES.md §5 / PAGE_SPECS gate
>  * requirements), but Clerk's `<Show when="…">` is an async server component
>  * that calls `auth()` at prerender time — impossible for a statically
>  * generated route, which has no request context during export.
>  *
>  * So auth-state-dependent rendering is resolved **after mount** here: on the
>  * server/prerender pass we optimistically render the signed-out branch, then
>  * swap to the correct branch once Clerk has hydrated. This keeps `/` fully
>  * static while still showing the signed-in/out variants after load.
>  */

**`components/landing/auth-show.tsx:30`**

> // Prerender / SSR (auth not yet hydrated): assume signed-out so the shipped

**`components/landing/auth-show.tsx:31`**

> // static HTML shows the public landing variant and there's no FOUC toward

**`components/landing/auth-show.tsx:32`**

> // the wrong state.

## Decision

The landing page stays force-static; auth-dependent rendering is resolved after mount by AuthShow (server/prerender pass optimistically renders the signed-out branch, then swaps once Clerk hydrates).

## Consequences

Clerk's server <Show> cannot be used on / (async auth() at prerender is impossible on static export). Keep / force-static. Any new auth-branched landing content must go through AuthShow. No FOUC toward the wrong state.
