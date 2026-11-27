# P3-C — Holes (implementer self-review)

**Review date:** 2026-08-03
**Method:** Plan-review technique from NOTES.md §29/07/2026 — reread the shipped code cold, list assumptions/gaps rather than re-verify what already passed `tsc`/lint/build.

---

## 1. Confirm/skip is not atomic across the two writes

`confirmRecurringTemplate` inserts the `transactions` row, then updates `recurring_templates.next_date` in a second round-trip. If the insert succeeds and the update fails, the function returns a fail result but the transaction is already committed — the template's `next_date` stays stuck in the past, so the same template will look "due" again next load and can be confirmed a second time for the same period (duplicate transaction risk). No Postgres function/RPC wraps both writes in one transaction. This matches the sequential-write style already used elsewhere in the codebase (no `rpc()` calls exist in any actions file), so it's a pre-existing pattern rather than a new regression, but it's a real gap worth flagging before the gate — Victor may want an RPC here specifically because money + duplication is involved.

## 2. `next_date` is not floor-checked against creation date

`createRecurringTemplateSchema` accepts any valid `YYYY-MM-DD` for `next_date`, including a date in the past. That's presumably intentional (lets a user backfill a template that's already "due"), but it's undocumented — nothing in `docs/PHASE-3-OVERVIEW.md` states whether a past `next_date` on create is allowed-by-design or an oversight. Flagging so P3-D's form doesn't accidentally add a "must be today or later" client constraint that contradicts server behavior, or vice versa.

## 3. No detail/single-fetch action despite a `detail(id)` query key

`lib/query-keys.ts` already defines `queryKeys.recurring.detail(id)`, but no action or hook resolves it — `use-recurring.ts` only exposes list/due queries and mutations. This is fine if P3-D's edit form reuses the already-loaded row object from the list (likely, given `BottomSheet` form patterns elsewhere), but if P3-D ends up needing a fresh single-row fetch (e.g. deep-linking to a template), that action doesn't exist yet.

## 4. `listRecurringTemplates` silently drops due-but-active templates with no due-list cross-check in the type

Rows where `is_active && next_date <= today` are excluded from the "All Templates" result by design (per the function's own docstring — they live only in `listDueRecurringTemplates`). This is correct per PAGE_SPECS PAGE 11, but the two lists are fetched independently with separate query keys (`recurring.list()` / `recurring.due()`) and no shared source of truth. After a confirm/skip, both are invalidated together (`invalidateAfterConfirm` / `invalidateRecurring` hit `recurring.all()`), so they should stay in sync — but if P3-D ever adds optimistic updates to only one of the two lists, they can drift (a template could transiently appear in both, or neither).

## 5. `confirmRecurringTemplate` / `skipRecurringTemplate` re-derive "is due" server-side but the due list is the only caller-facing due check

Both mutations reject with `'Recurring template is not due yet'` if `next_date > today`, which is correct defense-in-depth. But there's no guard against calling confirm/skip on a template that was already advanced by a concurrent request (e.g. two tabs) beyond a generic Postgres row lock — the second call will just re-read the now-future `next_date` and fail cleanly. Not a bug, just worth knowing this is the only protection against double-confirm from concurrent sessions.

---

**None of the above are lint/build/type failures** — `npx tsc --noEmit`, `npm run lint`, and `npm run build` all pass clean on the current working tree. These are design-level questions for Victor to weigh before or during P3-D, not blockers to logging P3-C as done.
