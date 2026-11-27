# ADR-0007: Service worker: precache scope, revisioning, and runtime caching policy

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — app/serwist/[path]/route.ts:4, app/serwist/[path]/route.ts:5, app/serwist/[path]/route.ts:6, app/serwist/[path]/route.ts:12, app/serwist/[path]/route.ts:13, app/serwist/[path]/route.ts:14, app/sw.ts:13, app/sw.ts:14, app/sw.ts:15, app/sw.ts:24, app/sw.ts:25, app/sw.ts:31, app/sw.ts:32, app/sw.ts:33, app/sw.ts:44, next.config.ts:15, next.config.ts:16, next.config.ts:17
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`app/serwist/[path]/route.ts:4`**

> // Revision for the precached /~offline page so an updated page replaces the

**`app/serwist/[path]/route.ts:5`**

> // stale cached copy. Uses the deploy commit SHA when available (Vercel),

**`app/serwist/[path]/route.ts:6`**

> // falls back to the local HEAD, then to a static constant.

**`app/serwist/[path]/route.ts:12`**

> // Precache only the app shell (_next/static JS/CSS/fonts) and the PWA icons.

_Audit note: PNGs committed 2026-11-20 (9bcead5) — 'untracked' premise outdated; exclusion still load-bearing_

**`app/serwist/[path]/route.ts:13`**

> // Default Serwist globs (public/**/*) would precache the untracked mobile

**`app/serwist/[path]/route.ts:14`**

> // screenshot PNGs in public/ (~4MB) and bloat the SW install.

**`app/sw.ts:13`**

> // This declares the value of `injectionPoint` to TypeScript.

**`app/sw.ts:14`**

> // `injectionPoint` is the string that will be replaced by the

**`app/sw.ts:15`**

> // actual precache manifest at build time.

**`app/sw.ts:24`**

> // Clerk serves auth traffic from *.clerk.accounts.dev (and clerk.* hosts).

**`app/sw.ts:25`**

> // Never cache it: responses carry session/cookie state.

**`app/sw.ts:31`**

> // Never cache Server Action POSTs. Prepended so they win over defaultCache,

**`app/sw.ts:32`**

> // which would otherwise try to cache non-GET requests (cache.put throws on

**`app/sw.ts:33`**

> // POST) or cross-origin Clerk responses via its NetworkFirst rule.

**`app/sw.ts:44`**

> // Exports must always be fresh — never serve a stale CSV from cache.

**`next.config.ts:15`**

> // The service worker must never be cached by the CDN/HTTP cache,

**`next.config.ts:16`**

> // otherwise a stale SW brick updates (browser only updates a SW it

**`next.config.ts:17`**

> // can re-fetch).

## Decision

Precache is scoped to the app shell (_next/static) plus the PWA icons and logo — default Serwist globs (public/**/*) are rejected because they would ship ~4MB of mobile screenshots into the SW install. The /~offline precache entry is revisioned by deploy commit SHA (Vercel) with fallbacks to local HEAD then a constant. Runtime caching: NetworkOnly for server-action POSTs (rule prepended so it wins over defaultCache, which would throw cache.put on POST), for Clerk hosts (*.clerk.accounts.dev and clerk.* — session/cookie state), and for /api/export/ (never serve stale CSV). The Serwist route response is never CDN/HTTP-cached. injectionPoint is declared for TypeScript.

## Consequences

Keep globPatterns explicit when adding public assets. Keep the NetworkOnly rules ahead of defaultCache. Keep the no-store header on /serwist/:path* (a stale SW bricks updates). The screenshot PNGs were committed to git on 2026-11-20 (9bcead5) — tracked status does not change the exclusion decision.
