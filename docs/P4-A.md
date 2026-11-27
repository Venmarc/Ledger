# P4-A — Monogram Logo + Stable Ground + Phase 3 Gate Close

**Status:** IN PROGRESS — execution started 2026-08-09; repository stabilized, verification + commits remain.
**Owner:** Victor (agent executes with explicit go-ahead per question answers below).
**Phase verdict (2026-08-09):** logo swap = Phase 4 scope pulled forward; screenshots/recording = Phase 3 gate-closing; cleanup = phase-neutral.

---

## 1. Scope (one paragraph)

Remove the stale claude-session "mess" from the working tree (animated logo, League Spartan font, sticky landing header), fast-forward the landing page to origin's `63e8bee` version (AuthShow, force-static, OG/canonical metadata, real dashboard/mobile preview screenshots), keep the legitimate uncommitted P3-G settings work, and ship the new monogram logo (`public/logo.svg` + `public/apple-touch-logo.png` + new `app/favicon.ico`) everywhere in the app. The result is a clean, committed "stable ground" that a fresh session can build Phase 3 gate-close screenshots/recording on.

## 2. Decisions locked (2026-08-09, Victor-confirmed)

| Question | Answer |
|---|---|
| Q1 Branch integration | **Rebase** `main` onto `origin/main` (linear history; `153a5c2` was unpushed config-only) |
| Q2 Old messy files | **Remove/discard** — animated logo, League Spartan, sticky header, AND the 4 unrelated cleanups (budgets/goals `useMemo`, 2 unused-import removals) |
| Q3 Commit strategy | **Two logical commits** after verification: (1) P3-G settings, (2) monogram logo + stable ground |
| Migration | Already **applied** to live DB (`default_payment_method` column verified live via `supabase db query --linked`, 2026-08-09). No DB action needed. File hardened with `IF NOT EXISTS` per `AGENTS.md` §1.4 |

## 3. Repository state at start (2026-08-09, pre-execution)

- Local `main` = `153a5c2` ("chore: commit Supabase CLI link config", venmarc, 09/08, unpushed), parent `4d9f4c5`.
- `origin/main` = `63e8bee` ("feat(gate1): landing remediation"), parent `4d9f4c5` → ahead 1 / behind 1.
- Migration `20260804_default_payment_method.sql` **already applied** to live project (verified via `supabase db query --linked`; project ref `ojtklhxqvpfgdlhifhmb`).
- Supabase access method (per `AGENTS.md` §1.4, uncommitted rule): hand-written SQL in `scripts/migrations/`, applied directly against the live project via the linked CLI — **not** `supabase/migrations`/`db push`. Every migration must carry `IF [NOT] EXISTS` guards. Verify applied/pending against the live DB, never trust docs alone.

## 4. Files — disposition

### Discard (mess, deleted/reverted)
- `components/animated-logo.tsx` — deleted (untracked, referenced `logo-behavior.md`).
- `app/globals.css` — reset to HEAD; the `+109` animated-logo CSS block and `--logo-glow-off` removed. Legit `--logo-glow-rest/hover` tokens (UIUX_BRIEF §5) kept.
- `app/page.tsx` — reset to origin version (uses `Logo`, `AuthShow`; no sticky header, no `AnimatedLogo`).
- `app/layout.tsx` — reset to origin version (no `League_Spartan`/`--font-brand`), then re-added `apple: "/apple-touch-logo.png"` to icons metadata.
- `components/budgets/budgets-view.tsx`, `components/goals/goals-view.tsx`, `components/categories/category-form-sheet.tsx`, `lib/actions/transactions.ts` — the 4 orphan cleanups reverted (Q2).

### Keep — P3-G settings (commit 1)
- `components/settings/profile-section.tsx`, `preferences-section.tsx`, `account-section.tsx` (untracked, new)
- `lib/hooks/use-profile.ts` (untracked, new), `lib/hooks/index.ts`, `lib/query-keys.ts`
- `lib/actions/profile.ts` (+47: `getProfile()`, `updateDefaultPaymentMethod()`)
- `lib/store.ts` (`ensureDraftForOpen(defaultPaymentMethod)`), `components/transactions/quick-add-sheet.tsx`
- `lib/types/database.ts`, `SCHEMA.md`, `PHASES.md` (P3-F/P3-G rows), `NOTES.md` (04/08 P3-G decision)
- `AGENTS.md` (§1.4 migration rule — Victor-authored, preserve)
- `app/(app)/settings/page.tsx` (renders Profile → Categories → Preferences → Currency → Account)
- `scripts/migrations/20260804_default_payment_method.sql` (untracked; hardened with `IF NOT EXISTS`)

### Keep — monogram logo / stable ground (commit 2)
- `public/logo.svg` (monogram: viewBox `438 388 1323 1323`, `logo-glyph-a`/`logo-glyph-b`, `#F97316`), `public/apple-touch-logo.png` (180×180), `app/favicon.ico` (7406 B)
- `app/layout.tsx` apple icon wiring

## 5. Execution log (2026-08-09)

1. `git stash push -u -m "wip p3-g + logo + mess (pre-rebase)"` — snapshot incl. untracked.
2. `git rebase origin/main` — clean, `153a5c2` replayed as `5d7c8d5` on `63e8bee`.
3. `git stash pop` — conflicts in `app/page.tsx`, `app/layout.tsx` (NOTES.md auto-merged).
4. `git checkout --ours app/page.tsx` (origin version) + `git add`.
5. `git checkout --ours app/layout.tsx`, added `apple: "/apple-touch-logo.png"`, `git add`.
6. Verified NOTES.md: origin Gate 1 checkpoint + working P3-G block both present, no markers.
7. `git checkout HEAD -- app/globals.css` (removes staged +109 animated CSS).
8. `rm components/animated-logo.tsx`.
9. Reverted the 4 orphan cleanups to HEAD.
10. Migration file hardened with `ADD COLUMN IF NOT EXISTS`.

## 6. Verification (done post-stabilization; re-run before commit)

- `git grep -iE "animated.?logo|league.?spartan|font-brand|logo-glow"` → only legitimate `--logo-glow-rest/hover` token refs in committed globals.css. **Zero mess hits.**
- No unmerged paths remaining.
- `npx tsc --noEmit` → pass.
- `npm run lint` → pass (0 new warnings).
- `npm run build` → pass.
- `/` renders static (force-static, AuthShow).
- `vision-tool` check: sidebar, top-bar, landing, favicon all show the monogram.
- Working tree contains exactly the keep-list files above and nothing else.

## 7. Commits (two logical, in order)

1. `feat(p3-g): settings profile/preferences/account sections + default payment method`
   — all P3-G keep files (settings sections, use-profile, actions, store, quick-add, types, SCHEMA, PHASES rows, NOTES decision, AGENTS.md rule, settings page wiring, migration file).
2. `feat: monogram logo everywhere (logo.svg, apple-touch-logo.png, favicon)`

## 8. Phase 3 gate close (NEXT, separate session)

After stable ground commits land, close Phase 3 gate per `~/ledger-sc-plan.md`:
- **Screenshots only** (no video element). Playwright with storageState from Victor's trusted login, 1440px desktop + 375px mobile → `public/demo/*.png`; compare vs `public/dashboard.png` + `public/mobile.png`.
- Priority order for capture: `/recurring`, `/analytics`, `/settings` (+ `/settings/categories`) — the blocks never browser-verified (P3-D was not browser-verified; Victor's capture replaces it).
- Feed real data during the walkthrough arc: log → budget → goal → recurring → analytics → settings (currency widget).
- Gate items to confirm vs `PHASES.md` §285–295: 30+ real transactions across 3+ categories; currency widget env vars in Vercel; recurring/analytics/currency visual confirmation.
- **Do not declare Phase 3 complete until Victor explicitly confirms** (AGENTS.md §1.8).

## 9. Out of scope

- PWA, CSV export, light-mode polish, Lighthouse, responsive pass, product tour, README regen (Phase 4 deliverables, not this chunk).
- Budget rollover (rejected per TRD §7 / SCHEMA.md).
- Any further DB work — migration already applied.
