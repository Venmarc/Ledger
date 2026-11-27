# ADR-0026: Supabase client lifecycle (Fluid compute) and service-role scoping

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/supabase/server.ts:4-7, lib/supabase/service.ts:3-6
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/supabase/server.ts:4-7`**

> /**
>  * If using Fluid compute: Don't put this client in a global variable. Always create a new client within each
>  * function when using it.
>  */

**`lib/supabase/service.ts:3-6`**

> /**
>  * Service-role client — bypasses RLS. Server-only.
>  * Only use after Clerk auth() confirms userId, and always scope queries by that user_id.
>  */

## Decision

The server Supabase client is created fresh inside each function/request — never a module-level global (Fluid compute constraint). The service-role client bypasses RLS, is server-only, and may only be used after Clerk auth() confirms userId with every query scoped by that user_id.

## Consequences

Never hoist createClient to module scope. Never expose createServiceClient to the browser. Every service-role query carries a user_id filter.
