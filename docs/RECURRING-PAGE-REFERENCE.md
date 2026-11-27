# /recurring — Complete Reference

**Purpose of this doc:** everything the current code and project files say about the `/recurring` page, so the placement decision can be made from evidence. Compiled 2026-08-11 from the repo at HEAD (`032af1b`). Nothing here is opinion — every section cites the file:line it came from.

---

## 1. What the page IS (role summary)

A **protected page for managing predictable, repeating transactions** — templates for things like salary, data bundles, subscriptions, and regular expenses. The app does **not** auto-post them. It holds them as templates with a `next_date`, and when a template becomes due (`next_date <= today`) the user is prompted to **Confirm** (which logs a real transaction) or **Skip** (which just advances the date).

- `PAGE_SPECS.md:743` — *"Manage predictable, repeating transactions. The place where you tell the app about your salary, your data bundle, your transport allowance — so it can remind you to log them."*
- `README.md:26` — *"Recurring transactions — templates for salary, subscriptions, and regular expenses with due-date prompts. Confirm to log, skip to advance."*
- `TRD.md:238,268` — auto-posting is explicitly rejected: *"User must always confirm. Silent auto-posts erode trust in the data."*
- `PRD.md:67` — Recurring ships in **Phase 3** (Goals + Recurring).

---

## 2. What each project document says

### 2.1 APP_FLOW.md — the routing + navigation source of truth

- `APP_FLOW.md:24` — route table: **`/recurring` → Protected. Recurring template list.**
- `APP_FLOW.md:29` — auth: Clerk protects `/recurring(.*)` alongside the other app routes; unauthenticated → `/sign-in` with `redirect_url`.
- `APP_FLOW.md:73` — **navigation (desktop):** *"Left sidebar with **all** nav items including Recurring and Settings."*
- `APP_FLOW.md:88-92` — Recurring is explicitly classified as a **primary nav destination** (no back button): *"Dashboard, Transactions, Budgets, Goals, Analytics, Recurring, Settings. These are reachable directly via bottom nav (mobile) or sidebar (desktop). They NEVER show a back button or back link in their page header."*
- `APP_FLOW.md:256-286` — FLOW 6 (full recurring flow):
  - List of active templates; rows show description, category, amount, frequency, next due date.
  - Due items (`next_date <= today`) shown at top with highlight.
  - Add template via "+ New Recurring" → sheet (description, category, amount, type, frequency, first occurrence date).
  - Confirm a due item → creates a real transaction row with `recurring_id` linked → advances `next_date` by frequency → removed from due highlight.
  - Skip → advances `next_date`, no transaction created (logged as skipped; "future: visible in template history").
  - Edit → tap row → edit sheet; changes affect future occurrences only.
  - Deactivate → toggle off → removed from due checks, stays in list as inactive.
- `APP_FLOW.md:110-112` — Due banner (dashboard): appears when one or more templates have `next_date <= today`, shows count, *"Tapping navigates to /recurring filtered to due items."*
- `APP_FLOW.md:333` — empty state: **"No recurring templates."** primary action **"+ New Recurring"**.

### 2.2 PAGE_SPECS.md — the page spec

- `PAGE_SPECS.md:95` — landing-page feature tile: **"Recurring transactions — Templates for salary, subscriptions, and regular expenses with due-date prompts."**
- `PAGE_SPECS.md:246-249` — Dashboard due banner: *"Condition: one or more `recurring_templates` where `next_date <= today AND is_active = true`."* Content: *"[N] recurring transaction(s) due. Review now →"* Tapping navigates to `/recurring`.
- `PAGE_SPECS.md:735-793` — **PAGE 11 — Recurring Transactions** (`/recurring`, Protected, App Flow Ref: FLOW 6):

  **Layout (mobile):**
  ```
  [PAGE HEADER]
  [DUE NOW — conditional section]
  [ALL TEMPLATES LIST]
  [ADD TEMPLATE BUTTON]
  [FAB]
  ```

  **Sections:**
  - PAGE HEADER: Title "Recurring"; subtitle = count of active templates ("5 active templates").
  - DUE NOW: condition = one or more active templates with `next_date <= today`. Heading "Due Now" with amber indicator dot. List of due templates only. Each row: description + category (left), amount (right), "Due today" or "X days overdue" label (amber/red). Two actions per row: **Confirm** (primary → creates transaction → advances next_date → removes from due list) and **Skip** (ghost → advances next_date without creating transaction → removes from due list). If none due: section hidden entirely.
  - ALL TEMPLATES LIST: heading "All Templates". Lists all active recurring templates (due items are not duplicated here). Each row: left = category icon + description; right = amount + frequency label ("Monthly", "Weekly", etc.); below = "Next due: [date]". Tapping row → edit sheet (same as add, pre-filled). Toggle switch on each row: active/inactive. Loading: skeleton rows. Empty (no templates at all): "No recurring templates. Add one to get started." Inactive templates shown below active ones, dimmed.
  - ADD TEMPLATE BUTTON: "+ New Recurring" opens a bottom sheet: Description (text, required), Category (selector, required), Type (Income / Expense toggle), Amount (₦, required), Frequency (Daily / Weekly / Monthly / Yearly — segmented selector), First occurrence / next date (date picker, required), "Create" button.
- `PAGE_SPECS.md:928` — component inventory: **Quick Add Sheet** used on "Dashboard, Transactions, Budgets, Goals, Analytics, Recurring (via FAB)" — i.e. the FAB is present on Recurring.
- `PAGE_SPECS.md:937` — Category Selector used on "Quick Add, Add Budget, Add Recurring".

### 2.3 PHASES.md — phase ownership + delivery log

- `PHASES.md:4` — Phase 1 and Phase 2 gates passed; *"Ready for Phase 3 (Analytics, Recurring & Completion)."*
- `PHASES.md:233-238` — Phase 3 goal: *"Recurring templates handle your predictable transactions... Every page in PAGE_SPECS.md is built."*
- `PHASES.md:255-261` — Recurring deliverables:
  - Template CRUD: create, edit, deactivate, delete
  - Due Now section: templates where `next_date <= today` highlighted at top
  - Confirm action: creates real transaction row with `recurring_id`, advances `next_date` by frequency
  - Skip action: advances `next_date` without creating transaction
  - Dashboard recurring due banner: appears when items are due, links to /recurring
  - Frequency options: Daily, Weekly, Monthly, Yearly
- `PHASES.md:290` — Phase 3 gate checklist item (still unchecked): *"Create a recurring template for your data bundle or transport. Confirm it when due. Transaction appears in list with `recurring_id` set."*
- `PHASES.md:223` (P3-C), `PHASES.md:224` (P3-D), `PHASES.md:225` (P3-E) — full build log; see §6 below.
- `PHASES.md:51` — Phase 0 auth scope includes `/recurring`.

### 2.4 SCHEMA.md — data layer

- `SCHEMA.md:162-185` — `recurring_templates` table:

  | column | type | notes |
  |---|---|---|
  | `id` | uuid PK | default `gen_random_uuid()` |
  | `user_id` | text NOT NULL | FK → `profiles(id)` on delete cascade |
  | `category_id` | uuid NOT NULL | FK → `categories(id)` on delete restrict |
  | `amount` | numeric(15,2) NOT NULL | check `amount > 0` |
  | `type` | text NOT NULL | check in ('income','expense') |
  | `description` | text | nullable |
  | `frequency` | text NOT NULL | check in ('daily','weekly','monthly','yearly') |
  | `next_date` | date NOT NULL | |
  | `is_active` | boolean NOT NULL | default true |
  | `created_at` | timestamptz NOT NULL | default now() |

  Key notes: `next_date` updated **after the user confirms** (system never auto-advances it); the app surfaces a prompt when `next_date <= today`; **confirmed templates create a real row in `transactions` with `recurring_id` set**; skipping increments `next_date` without creating a transaction.
- `SCHEMA.md:98,107` — `transactions.recurring_id` (uuid, FK → `recurring_templates(id)` on delete **set null**). Nullable — most transactions are one-off.
- `SCHEMA.md:203-205` — index: `idx_recurring_user_next` on `recurring_templates(user_id, next_date)` where `is_active = true` (for the due check).
- `SCHEMA.md:222` — RLS enabled on `recurring_templates`.

### 2.5 TRD.md — stack decisions

- `TRD.md:107` — folder tree includes `(app)/recurring/` (protected route).
- `TRD.md:238` / `268` — **never auto-post** recurring transactions (see §1).
- `TRD.md:242-259` — env vars; recurring needs no dedicated env vars (currency widget does).
- `TRD.md:112` — server state via TanStack Query (matches `use-recurring.ts`).

### 2.6 NOTES.md — decisions log

- `NOTES.md:190` — pause/resume note: schema verified intact incl. `recurring_templates` (HTTP 200).
- `NOTES.md:260` — 04/08/2026 default payment method decision (unrelated to recurring, but same Phase 3 session).

### 2.7 UIUX_BRIEF.md

- `UIUX_BRIEF.md:514-515` — Category Pill / Selector used by "Quick Add, Edit Transaction, Add Budget, **Add Recurring**" (the recurring form reuses the shared category pills).

---

## 3. What the CODE says (implementation reality at HEAD `032af1b`)

### 3.1 Route + page entry

- `app/(app)/recurring/page.tsx` — `'use client'`, renders `<RecurringView />`. Nothing else in the file.
- `proxy.ts:9` — `/recurring(.*)` is a protected route via Clerk.

### 3.2 The view — `components/recurring/recurring-view.tsx` (221 lines)

Composition matches PAGE_SPECS PAGE 11 exactly:
- **Header:** "Recurring" title + subtitle `{activeCount} active {template(s)}` where `activeCount = active not-due templates + due count`.
- **Due Now section** (conditional, `due.length > 0`): amber dot heading, renders `DueRow` per due template. Confirm/Skip wired to mutations with per-row pending state.
- **All Templates section:** renders `TemplateRow` per template (active-not-due + inactive dimmed). Empty-state branch: "No recurring templates. Add one to get started."
- **"New Recurring" button** — `SecondaryButton` with `Plus` icon → opens the form sheet in create mode.
- Error state covers both due+list queries, with a Retry button (`refetchTemplates`).
- Loading → `RecurringListSkeleton`.
- **No back button, no FAB in this file** (FAB is app-level, see below).
- Data reads: `useDueRecurringTemplates()`, `useRecurringTemplates()`; mutations `useConfirmRecurringTemplate`, `useSkipRecurringTemplate`, `useUpdateRecurringTemplate`.

### 3.3 Row components

- `components/recurring/due-row.tsx` — amber-tinted card (`border-amber/40 bg-amber-muted/40`): category icon + description + category name (left), amount `formatNGN` tabular (right), due label via `formatRecurringDueLabel` (amber "Due today" / red "X days overdue"). Confirm = orange primary button, Skip = ghost button. `min-h-11`, disabled while busy.
- `components/recurring/template-row.tsx` — row opens edit sheet on tap (the whole left region is a button); shows "Next due: {d MMM yyyy}"; right side amount + frequency label; `ActiveSwitch` on the right; inactive rows get `opacity-50`.
- `components/recurring/active-switch.tsx` — minimal custom `role="switch"` (no Switch primitive installed), stopPropagation on toggle so it doesn't trigger edit.
- `components/recurring/frequency-select.tsx` — 4-way Daily/Weekly/Monthly/Yearly segmented control (`grid-cols-4`), mirrors `TypeToggle`, uses `RECURRING_FREQUENCY_LABEL`.
- `components/recurring/skeletons.tsx` — `RecurringRowSkeleton` + `RecurringListSkeleton` (aria-busy, aria-label "Loading recurring templates").

### 3.4 Form sheet — `components/recurring/recurring-form-sheet.tsx` (306 lines)

Create/edit BottomSheet (reuses shared `BottomSheet`, `ConfirmDialog`):
- Fields: Description, TypeToggle, CategoryPills (from `useCategoriesByType`), AmountInput, FrequencySelect, DateField (`max="2999-12-31"`).
- Edit mode: "Changes affect future occurrences only." + DestructiveButton "Delete Template" → ConfirmDialog ("Delete recurring template?" / "This stops future reminders. Transactions already created from this template are not affected.").
- Defaults on create: type `expense`, frequency `monthly`, next date `todayInLagos()`.
- Client validation: description required, category required, amount > 0.

### 3.5 Server actions — `lib/actions/recurring.ts` (389 lines, all `'use server'`)

- `listRecurringTemplates()` — "All Templates" per PAGE_SPECS: active-not-due first (sorted by next_date asc), then inactive (sorted) below. **Due-but-active rows excluded** (they live only in the due list).
- `listDueRecurringTemplates()` — active + `next_date <= today`, sorted by next_date asc.
- `createRecurringTemplate(input)` — zod-validated; category ownership + not-archived + type-match checks; inserts with `is_active: true`.
- `updateRecurringTemplate(input)` — partial update; re-checks category when category/type changes; supports `is_active` toggle.
- `deleteRecurringTemplate(id)` — deletes template (transaction rows keep `recurring_id`, FK is `on delete set null`).
- `confirmRecurringTemplate(id)` — **two sequential writes**: (1) insert real `transactions` row with `recurring_id` set, `transaction_date = todayInLagos()`, amount/type/category/description copied from template, payment_method/tags/notes null; (2) advance `next_date` via `advanceRecurringDate(template.next_date, frequency)`. Guards: template must be active and `next_date <= today`.
- `skipRecurringTemplate(id)` — advances `next_date` only, no transaction. Same active/due guards.
- All actions use `getAuthedContext()` + `ActionResult` (`ok`/`fail`).

### 3.6 Hooks — `lib/hooks/use-recurring.ts`

- Queries: `useRecurringTemplates` (`recurring.list()`), `useDueRecurringTemplates` (`recurring.due()`).
- Mutations: create/update/delete invalidate only `recurring.all()`; **confirm invalidates recurring + transactions + summary + budgets + analytics** (a confirmed transaction affects all of them); skip invalidates recurring only.
- `lib/query-keys.ts:45-51` — `recurring.{all, list, due, detail}` (detail unused — see §5.3).

### 3.7 Validation — `lib/validations/recurring.ts`

- `createRecurringTemplateSchema` / `updateRecurringTemplateSchema`; amount must be > 0 (rounded to 2dp); frequency enum daily/weekly/monthly/yearly; description 1–200 chars; next_date must match `YYYY-MM-DD` (past dates allowed server-side).

### 3.8 Dates — `lib/dates.ts`

- `advanceRecurringDate(dateStr, frequency)` (`:194`) — advances from the template's **stored `next_date`**, not "today" (an overdue template advances one period per confirm/skip, not straight to today).
- `RECURRING_FREQUENCY_LABEL` (`:210`) — Daily/Weekly/Monthly/Yearly.
- `formatRecurringDueLabel(nextDate)` (`:229`) — "Due today" (amber) / "X days overdue" (red).
- `todayInLagos()` — calendar date in Africa/Lagos; all due checks are Lagos-anchored.

### 3.9 Dashboard banner — `components/dashboard/recurring-due-banner.tsx`

- Reads `useDueRecurringTemplates()` + `useUIStore.recurringBannerDismissed`. Renders **nothing** while loading/error/empty/dismissed. Otherwise an amber-bordered banner with a dismiss (×) and a single `href="/recurring"` (`:21`). Wired into `app/(app)/dashboard/page.tsx` between header and summary grid (P3-E).
- Note: per APP_FLOW the banner should navigate "filtered to due items" — no such query param or filter exists in the current code; it just links to `/recurring`.

### 3.10 App-level surfaces that mention /recurring

- `PAGE_SPECS.md:928` says the FAB (Quick Add Sheet) is present on Recurring — and `components/quick-add-fab.tsx` hides the FAB only on Settings routes, so the FAB does appear on `/recurring` (Quick Add is available there).
- `components/sidebar.tsx:21-28` — desktop nav items: Dashboard, Transactions, Budgets, Goals, Analytics, Settings. **No Recurring** (this is the reported gap).
- `components/bottom-nav.tsx:7-13` — mobile bottom nav: Dashboard, Transactions, Budgets, Goals, Analytics. **No Recurring, no Settings** (Settings is reachable via the top-bar avatar menu, `components/top-bar.tsx:78-84`).
- The ONLY permanent-context links to `/recurring` in the whole codebase: the dashboard due banner (`recurring-due-banner.tsx:21`) and nothing else. There is no link in the sidebar, bottom nav, settings page, budgets page, or top-bar menu.

---

## 4. Current navigation gap (why this doc exists)

- `/recurring` is fully built (page + UI + actions + hooks + schema + banner + tests-passing build) but has **zero primary navigation entry**.
- Desktop sidebar (`components/sidebar.tsx`) omits it; mobile bottom nav (`components/bottom-nav.tsx`) omits it; the top-bar mobile avatar menu (`components/top-bar.tsx`) only links Settings.
- The only way to reach it without typing the URL is the transient dashboard due banner, which appears only when something is due and not dismissed.
- **Spec conflict:** `APP_FLOW.md:73` and `APP_FLOW.md:88-92` require Recurring in the sidebar (desktop) and classify it as a primary nav destination; `APP_FLOW.md:72` pins mobile bottom-nav at 5 items (Dashboard, Transactions, Budgets, Goals, Analytics) with Settings via avatar — leaving mobile recurring placement unspecified.

---

## 5. Known open items (from `docs/P3-C-HOLES.md`, all non-blocking)

1. **Confirm/skip not atomic** — two sequential writes (insert transaction, then advance `next_date`) with no DB transaction/RPC. If the advance fails, the transaction is committed but the template stays due → duplicate-confirm risk. Matches existing codebase pattern (no `rpc()` anywhere), but flagged as a money+duplication concern.
2. **Past-dated `next_date` on create is undocumented** — server accepts it (deliberate backfill), but the client form has no `min`; spec never stated intent.
3. **`queryKeys.recurring.detail(id)` is defined but unused** — no single-fetch action/hook; edit reuses the cached row object.
4. **Due/All lists fetched independently** (two query keys) — they stay in sync only because confirm/skip invalidate `recurring.all()`; optimistic updates to one list only could let them drift.
5. **Double-confirm protection** relies only on the server-side "not due yet" re-check — no explicit concurrency guard.

---

## 6. Delivery history (PHASES.md log)

- **P3-C** (2026-08-03) — foundations: validations, `advanceRecurringDate`, all server actions, hooks, query keys, types. Holes doc written.
- **P3-D** (2026-08-03) — UI: `recurring-view`, `due-row`, `template-row`, `active-switch`, `frequency-select`, `recurring-form-sheet`, skeletons; page wired. Bug caught pre-ship: `reveal-grid` would have collapsed lists to zero height → swapped to `entrance-stagger`.
- **P3-E** (2026-08-03) — dashboard due banner + analytics cross-invalidation fix (transaction CRUD was not invalidating analytics; fixed by adding `queryKeys.analytics.all()` to `invalidateTransactionReads`). **Victor confirmed 2026-08-04: live in browser, working.**
- All shipped in commit `e3197a3` (`feat(p3): recurring transactions (templates, due banner, actions/hooks) + currency widget`).

---

## 7. Source file map

| Concern | File |
|---|---|
| Page entry | `app/(app)/recurring/page.tsx` |
| View | `components/recurring/recurring-view.tsx` |
| Due row / template row / toggle / frequency / skeletons | `components/recurring/{due-row,template-row,active-switch,frequency-select,skeletons}.tsx` |
| Form sheet | `components/recurring/recurring-form-sheet.tsx` |
| Server actions | `lib/actions/recurring.ts` |
| Hooks | `lib/hooks/use-recurring.ts` |
| Validation | `lib/validations/recurring.ts` |
| Dates / labels | `lib/dates.ts` |
| Query keys | `lib/query-keys.ts:45-51` |
| Types | `lib/types/database.ts:184-199` |
| Schema | `SCHEMA.md:162-185` (table), `:98,107` (tx FK), `:203-205` (index), `:222` (RLS) |
| Dashboard banner | `components/dashboard/recurring-due-banner.tsx` |
| Auth | `proxy.ts:9` |
| Nav (the gap) | `components/sidebar.tsx:21-28`, `components/bottom-nav.tsx:7-13`, `components/top-bar.tsx:78-84` |
| Spec | `PAGE_SPECS.md:735-793`, `APP_FLOW.md:256-286`, `PHASES.md:255-261`, `SCHEMA.md:162-185` |
