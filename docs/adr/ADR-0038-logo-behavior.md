# ADR-0038: Logo behavior: lockup linking, solo mobile, glow/lift ownership

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/logo.tsx:14-18, app/globals.css:101, app/globals.css:414, app/globals.css:442, app/globals.css:450, app/globals.css:454
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/logo.tsx:14-18`**

> /**
>  * Ledger mark — always loads `/logo.svg` from public.
>  * Entire lockup links to the homepage (mobile + desktop).
>  * Glow / lift behavior lives in globals.css (UIUX_BRIEF §5).
>  */

**`app/globals.css:101`**

> /* Logo glow — orange-tinted (UIUX_BRIEF §5 / logo_behavior.md). Hex only here. */

**`app/globals.css:414`**

> /* Logo behavior — UIUX_BRIEF §5 + Research_files/logo_behavior.md            */

**`app/globals.css:442`**

> /* Mobile / solo default: container glows + lifts as one unit with the icon (wordmark is hidden < md) */

**`app/globals.css:450`**

> /* Wordmark rides parent lift on desktop; never glows */

**`app/globals.css:454`**

> /* Desktop lockup: whole group lifts; only the container glow intensifies (no double lift) */

## Decision

The Ledger mark always loads /logo.svg from public. The entire lockup links to the homepage on mobile and desktop. The wordmark is always hidden below md (mobile = solo icon). Mobile/solo: the container glows and lifts as one unit (wordmark hidden). Desktop: the wordmark rides the parent lift and never glows; the whole group lifts while only the container glow intensifies (no double lift). Glow is orange-tinted; its hex lives only in globals.css (UIUX_BRIEF §5 + Research_files/logo_behavior.md).

## Consequences

Keep glow/lift behavior in globals.css — the Logo component stays structural. Keep the whole-lockup link. Mobile top bar renders Logo with showText={false}.
