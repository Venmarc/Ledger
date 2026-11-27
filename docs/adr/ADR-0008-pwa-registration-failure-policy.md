# ADR-0008: PWA registration is best-effort and silently degrades

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/pwa-register.tsx:5-12, components/pwa-register.tsx:28, components/pwa-register.tsx:32
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/pwa-register.tsx:5-12`**

> /**
>  * Registers the Serwist service worker.
>  *
>  * `@serwist/window` is dynamically imported so the SW registration code does
>  * not load in the initial bundle (protects Core Web Vitals). The SW itself is
>  * built with `skipWaiting` + `clientsClaim` (see app/sw.ts), so a newer worker
>  * activates immediately and this component never needs an update prompt.
>  */

**`components/pwa-register.tsx:28`**

> // SW registration is non-critical; never let it surface an error.

**`components/pwa-register.tsx:32`**

> // Module failed to load; app still works, just without offline support.

## Decision

@serwist/window is dynamically imported so registration code stays out of the initial bundle (Core Web Vitals). SW registration failure and module-load failure are caught and never surfaced: the app works without offline support. The SW uses skipWaiting + clientsClaim, so activation is immediate and no update prompt is needed.

## Consequences

Never let SW errors reach error tracking or UI. Keep the dynamic import. Do not add an update prompt unless skipWaiting/clientsClaim changes.
