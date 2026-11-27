# ADR-0009: Client persistence contracts: per-user query cache, narrow UI store, session-only state

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/dashboard/recurring-due-banner.tsx:8, components/providers.tsx:16-24, components/providers.tsx:43, components/providers.tsx:44, components/providers.tsx:76, components/providers.tsx:77, lib/mru-categories.ts:25, lib/store.ts:13, lib/store.ts:24, lib/store.ts:44, lib/store.ts:115
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/dashboard/recurring-due-banner.tsx:8`**

> /** PAGE_SPECS §PAGE 4 / APP_FLOW §3.5 — dismissible per session, reappears next visit. */

**`components/providers.tsx:16-24`**

> /**
>  * Persists the TanStack Query cache to localStorage, keyed per Clerk user,
>  * and hydrates it on boot. This is what makes the last-viewed dashboard and
>  * recent transactions render while offline (all reads go through server
>  * actions, which the service worker cannot cache).
>  *
>  * Keyed per user id so one account's cached data can never surface for
>  * another account on the same device.
>  */

**`components/providers.tsx:43`**

> // A different account is now signed in (no full reload between them):

**`components/providers.tsx:44`**

> // drop the previous account's in-memory cache before hydrating this one.

**`components/providers.tsx:76`**

> // While offline, render the hydrated cache instead of attempting

**`components/providers.tsx:77`**

> // a refetch that would fail and flip the UI into an error state.

**`lib/mru-categories.ts:25`**

> // ignore quota / private mode

**`lib/store.ts:13`**

> /* Shell / UI — persisted layout prefs only                                    */

**`lib/store.ts:24`**

> /** Session-only: recurring banner dismissed until next full reload. */

**`lib/store.ts:44`**

> // Do not persist sheet open state or editing target across reloads

**`lib/store.ts:115`**

> /* Transaction filters — session (no localStorage). Isolated from draft.       */

## Decision

TanStack Query cache persists to localStorage keyed per Clerk user (ledger-query-cache-<userId>) and hydrates on boot — this is what renders the dashboard offline, since server actions cannot be cached by the SW. On account switch (no reload) the previous account's in-memory cache is dropped before hydrating. The UI zustand store persists only sidebarCollapsed; sheet open state, editing target, transaction filters, and quick-add draft (own key, see 0010) are session-only. The recurring due banner dismissal is session-only. MRU category storage errors (quota / private mode) are swallowed.

## Consequences

The per-user cache key is the Clerk data-bleed guard — never persist or share cache across user ids. refetchOnMount is gated on navigator.onLine so offline boot renders the hydrated cache instead of an error state. Do not add sheet/filter state to partialize. MRU catch stays empty by design.
