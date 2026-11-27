# ADR-0025: Clerk↔Supabase auth context resolution and JWT template bridge

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/auth-context.ts:13, lib/actions/auth-context.ts:21-28, lib/actions/auth-context.ts:55, lib/actions/profile.ts:22, lib/actions/profile.ts:23, scripts/setup-clerk-supabase-jwt.mjs:1-16, scripts/setup-clerk-supabase-jwt.mjs:57
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/auth-context.ts:13`**

> /** jwt = Clerk template + RLS; service_role = app-level user_id scoping */

**`lib/actions/auth-context.ts:21-28`**

> /**
>  * Resolve Clerk user + Supabase client for RLS-safe data access.
>  *
>  * Preferred: Clerk JWT template named `supabase` (Custom Session Token).
>  * Fallback: service role after Clerk auth, with every query still scoped by userId
>  * (needed when the JWT template is missing or misconfigured — e.g. after project
>  * pause when the Clerk↔Supabase bridge was never finished).
>  */

**`lib/actions/auth-context.ts:55`**

> // Fallback path — still requires signed-in Clerk user

**`lib/actions/profile.ts:22`**

> // Prefer JWT (RLS). Fall back to service role so pause/resume + missing JWT

**`lib/actions/profile.ts:23`**

> // template cannot block profile creation entirely.

**`scripts/setup-clerk-supabase-jwt.mjs:1-16`**

> /**
>  * Configure Clerk JWT template "supabase" with Supabase's HS256 JWT secret.
>  *
>  * Pause/resume does NOT wipe schema. This fixes the auth bridge when the
>  * template is missing or signed with Clerk's default key (Supabase rejects it).
>  *
>  * Usage:
>  *   SUPABASE_JWT_SECRET="your-legacy-jwt-secret" \
>  *     node scripts/setup-clerk-supabase-jwt.mjs
>  *
>  * Get the secret from:
>  *   Supabase Dashboard → Project Settings → API → JWT Settings → JWT Secret
>  *   (sometimes labeled "Legacy JWT secret")
>  *
>  * Requires CLERK_SECRET_KEY in env or .env.local
>  */

**`scripts/setup-clerk-supabase-jwt.mjs:57`**

> // Clerk user id is already in `sub` by default for session tokens

## Decision

getAuthedContext prefers the Clerk JWT template named 'supabase' (Custom Session Token, RLS-enforced). It falls back to the service-role client after Clerk auth with every query still scoped by userId — required when the JWT template is missing or misconfigured (e.g. after a Supabase project pause when the bridge was never finished). The fallback still requires a signed-in Clerk user. Profile sync prefers JWT and falls back the same way so pause/resume or a missing template can never block profile creation. scripts/setup-clerk-supabase-jwt.mjs configures the template with Supabase's HS256 JWT secret (pause/resume does not wipe schema; Supabase rejects Clerk's default-signed template). Template claims do not set sub — Clerk session tokens already carry the user id in sub.

## Consequences

Never remove the service-role fallback (a missing template must not crash profile sync or block data access — vault anti-pattern). The service-role path is always userId-scoped. Re-run the JWT setup script after any Clerk project pause/resume.
