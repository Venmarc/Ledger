# Ledger Phase 3 — Overview (working plan)

**Created:** 2026-07-29  
**Status:** Phase 2 gate passed (Victor, 28/07/2026). Phase 3 not started.  
**Codebase:** Port Sites `Category 5/Ledger` (this folder’s parent)  
**Product origin:** root `PHASES.md`, `PAGE_SPECS.md`, `SCHEMA.md`, `AGENTS.md`, `TRD.md`, `APP_FLOW.md`, `UIUX_BRIEF.md`  
**This file:** gitignored working memory under `docs/` — delete when Phase 3 is complete. Durable chunk log → `PHASES.md`.

---

## Operating loop

1. Read this overview + root `AGENTS.md` + `PHASES.md`.
2. Propose **one** next incomplete chunk (files + verification).
3. Victor approves.
4. Implement surgically.
5. Plain-English summary of what landed.
6. Append chunk + **completion timestamp** to `PHASES.md` Phase 3 implementation log.
7. Repeat until all chunks done → Victor runs gate checklist (agents never self-close the gate).

**Context ~100k:** summarize before more work.

**Out of scope for Phase 3:** light-mode value refinement (Phase 4), PWA/manifest/service worker (Phase 4), CSV export (Phase 4), logo finalization (Phase 4 unless trivial), product tour (Phase 4), `goal_contributions` itemized history table (Phase 5), multi-select transaction filters (NOTES.md backlog), auto-posting recurring transactions (manual confirm only per TRD §9).

---

## Goal (PHASES.md)

The app becomes a complete tool. Analytics turns data into insight. Recurring templates handle predictable transactions. The currency widget is wired. Every page in `PAGE_SPECS.md` is built. The app is deployable and demonstrable.

### Gate (Victor only)

- [ ] Every route in `APP_FLOW.md` §1 exists and renders without crashing.
- [ ] Analytics page shows real data from logged transactions. Charts are correct.
- [ ] Create a recurring template for data bundle or transport. Confirm it when due. Transaction appears in list with `recurring_id` set.
- [ ] Currency widget converts ₦50,000 to USD/GBP/EUR. API failure shows fallback message gracefully.
- [ ] Landing page loads on mobile. Both CTAs work. Meta tags present in page source.
- [x] App is live on Vercel. Sign up via production URL. Log a transaction. Confirm it appears.
- [ ] Share the production URL. It loads without a 500 error.
- [ ] You have at least 30 real transactions logged across at least 3 categories.
- [ ] `npx tsc --noEmit` passes on production branch. Zero console errors in production.
- [ ] A hiring manager could open the live demo right now and understand what it is within 60 seconds.

---

## Spec sources

| Doc | Use |
|-----|-----|
| `AGENTS.md` | Non-negotiables, verify commands, auth rules, no `middleware.ts` |
| `PHASES.md` §Phase 3 | Deliverables + gate + implementation log |
| `SCHEMA.md` | `recurring_templates` shape; no `exchange_rates` table |
| `PAGE_SPECS.md` PAGE 10–13 + dashboard Recurring Due Banner | Layout, states, sheets, landing page details |
| `APP_FLOW.md` FLOW 5–7 | Analytics, recurring, currency widget journeys |
| `UIUX_BRIEF.md` §6, §8, §9 | Progress bars/rings, category pills, chart colors, empty/error states |
| `TRD.md` §4.4 | External API proxy pattern (currency widget) |
| `NOTES.md` | Multi-select filter backlog, contribution-history note, landing effects |
| `app/globals.css` + `lib/motion.ts` | Authoritative motion/depth tokens; chart colors reference CSS vars |

### Vault (reference only — product origin is Port Sites)

- `ANTI_PATTERNS.md` — JWT try/catch, `maybeSingle`, no `middleware.ts`, orange CTA token, overlay z-index, confirm not inside unmounting menus, external API key never in client bundle.
- Skills: Theme-Aware skeletons, Smart-Form-Controls, Discrete-State, Nested-Route-Active-State.
- UI polish system already baked into codebase in Phase 0–2 (Kevin UI Polish 10 rules, see PHASE-2-OVERVIEW §UI polish floor). Reuse `pressable`, `shadow-card`, `shadow-elevated`, `entrance-blur-in` (sparingly), `reveal-grid`, SnapSlider/MonthSelector.

---

## UI polish floor (Phase 3 build)

**Thesis:** Phase 4 is still the polish/PWA pass. Building Phase 3 **without** the existing house rules creates avoidable rework. Reuse tokens and utilities already in the repo; do **not** invent new curves, shadows, or entrance recipes per component.

### Audit vs the 10 rules (as of 2026-07-29)

| Rule | Kevin idea | In Ledger already? | Notes |
|------|------------|--------------------|--------|
| **1 Easing** | Custom house curves; ban browser `ease` | **Yes (tokens)** | `globals.css`: `--ease-smooth/out/spring/in-out-soft` + `lib/motion.ts` `EASE`. Prefer tokens on new chart entrance animations. |
| **2 Tokens first** | Colors, radius, duration, shadow before components | **Yes** | Theme colors + radius + motion + shadows in `:root` / `[data-theme]`. Chart colors reference UIUX_BRIEF §9 via CSS vars. |
| **3 Drag physics** | Momentum, friction, soft edges | **Yes where it matters** | SnapSlider — reuse for MonthSelector on Analytics/Recurring where applicable. |
| **4 Snap points** | Two-zone magnetic + label pulse | **Yes (SnapSlider)** | reuse for month pickers. |
| **5 Entrances** | Fade + 6px rise + 2px blur clear | **Yes (utility)** | `.entrance-blur-in` in `globals.css`. Use on new empty/error shells **once** per view — not every chart card (anti-stagger-spam). |
| **6 Layered shadows** | Hairline + contact + ambient | **Yes (utilities)** | `--shadow-card` / `--shadow-elevated` + `.shadow-card` / `.shadow-elevated`. New analytics cards → `shadow-card`; sheets already lean elevated. |
| **7 Press / tactile** | `scale(0.98)` on press | **Partial** | `.pressable` used widely. New Phase 3 controls: add `pressable` (or token press). |
| **8 Height reveal** | `grid-template-rows` 0fr→1fr | **Yes (utility)** | `.reveal-grid` used in goals completed section. Use for recurring detail / settings sections if needed. |
| **9 Reduced motion + perf** | Honor `prefers-reduced-motion`; light props on lists | **Yes (partial)** | Globals kill entrance/press/reveal anim under reduced motion. Chart entrance animations must also respect reduced motion. |
| **10 States as discovery** | idle/hover/press/loading/empty/error + mid-build micro-states | **Product + TRD** | Loading/empty/error already required. Phase 3 must ship those for analytics/recurring/settings. |

### Build floor for Phase 3 agents (mandatory on new UI)

1. **Tokens only** for motion/depth: `var(--ease-smooth)`, `var(--duration-*)`, `shadow-card` / `shadow-elevated`, `pressable`, `entrance-blur-in` (sparingly), `reveal-grid` for expands.
2. **Recharts** directly — no Tremor wrapper. Transparent chart backgrounds. Grid lines `--color-border`. Tooltip `--color-bg-elevated`. Format tooltips with `formatNGN()`.
3. **Chart colors** from UIUX_BRIEF §9 order: azure → orange → green → violet → light orange → emerald. Never use red/amber as series colors (semantic states only).
4. **Skeletons** shaped like the charts they replace; theme-aware via `bg-bg-subtle`.
5. **Orange CTAs** use `text-orange-btn-text`; currency widget and settings actions included.
6. **Mobile-first 375px** for analytics, recurring rows, settings, landing page.
7. **External API key never touches client** — currency widget calls internal `/api/rates`; env vars have no `NEXT_PUBLIC_` prefix.
8. **Do not** treat Phase 3 as a full Kevin audit pass on old screens — log gaps for Phase 4 if found; only fix if you touch that file anyway.
9. **Do not** paste blur entrances on every analytics card or spam springs on utility toggles.

### What this changes about planning (and what it doesn’t)

| Changes | Does not change |
|---------|-----------------|
| Chunk plans should name utilities (`pressable`, `shadow-card`, token durations, chart colors) not “make it smooth” | Phase 3 feature scope (analytics, recurring, currency, settings, landing, deploy) |
| Charts must use house colors + transparent bg + reduced-motion | Phase 4 still owns light-mode refinement pass, Lighthouse, full polish sweep |
| Overview + agents should read UIUX_BRIEF §9 and globals for chart tokens | No new product docs required in vault for this; `docs/` overview is enough until Phase 3 ends |

---

## Current codebase

### Reuse

Shell, FAB, Quick Add, transactions, categories, budgets, goals, dashboard v2, `MonthSelector`, `formatNGN`, `ActionResult`, `getAuthedContext`, query keys, BottomSheet (`z-[100]`), ConfirmDialog/AlertDialog (`z-[130]`), `CategoryPills`, `TypeToggle`, `AmountInput`, `ProgressBar`, `ProgressRing`, optimistic mutation patterns.

### Stubs / missing

- `app/(app)/analytics/page.tsx` — placeholder only.
- `app/(app)/recurring/page.tsx` — placeholder only.
- `app/(app)/settings/page.tsx` — only Categories link; missing Profile, Preferences, Currency Widget, Sign out.
- `app/page.tsx` — landing page exists but GitHub link is `#github` placeholder; no `force-static` export; preview screenshot placeholder.
- No `app/api/rates/route.ts`.
- No `recurring_templates` domain types, validations, actions, hooks, or UI components.
- No analytics types, query keys, actions, hooks, or UI components.
- Dashboard lacks Recurring Due Banner and Key Insight (Key Insight was Phase 2 dashboard placeholder; PHASES.md does **not** list it as Phase 3 deliverable — skip unless Victor adds it).
- `recurringBannerDismissed` already exists in `useUIStore` but unused.
- `Recharts` is **not installed** yet (`package.json`).
- `.env.example` exists but verify `CURRENCY_API_KEY` and `CURRENCY_API_BASE_URL` are present.

### Schema notes (do not invent tables)

```sql
-- recurring_templates: frequency in ('daily','weekly','monthly','yearly'); next_date date
-- confirmed templates INSERT into transactions with recurring_id set
-- skipped templates advance next_date without creating a transaction

-- No exchange_rates table. Currency widget is stateless UI-only.
-- No profile payment_method column yet; decision needed (profiles table vs localStorage)
```

| Topic | Code decision |
|-------|----------------|
| Recurring frequency | `daily`, `weekly`, `monthly`, `yearly` per SCHEMA.md |
| Confirm recurring | Create real `transactions` row with `recurring_id`; advance `next_date` by frequency interval |
| Skip recurring | Advance `next_date` by frequency interval; no transaction created |
| Currency conversion | Client-side only: `userInput * rate`. Rate cached in component state. |
| Currency API route | `GET /api/rates` returns `{ USD, GBP, EUR, lastUpdated }`; key stays server-side. |
| Default payment method | Store in `profiles` table **preferred** (TRD §3.4 says local state in Zustand; PAGE_SPECS says profiles or localStorage — document decision in NOTES.md). |
| Landing page auth | `force-static`; no redirects; Clerk `<Show>` hydrates client-side. |

---

## Files map

### Touch existing

| Path | Change |
|------|--------|
| `package.json` | Add `recharts` dependency |
| `.env.example` | Ensure `CURRENCY_API_KEY`, `CURRENCY_API_BASE_URL` listed (server-only, no `NEXT_PUBLIC_`) |
| `lib/types/database.ts` | Add `RecurringTemplate`, `RecurringTemplateWithCategory`, analytics data types (`CategoryBreakdown`, `MonthComparison`, `DailyTrendPoint`, `SpendingAnalytics`) |
| `lib/query-keys.ts` | Add `recurring.*`, `analytics.*` |
| `lib/hooks/index.ts` | Export new hooks |
| `lib/hooks/use-transactions.ts` | Transaction creation via recurring confirm must invalidate recurring + analytics reads |
| `app/(app)/dashboard/page.tsx` | Add `<RecurringDueBanner />` |
| `app/(app)/analytics/page.tsx` | Full page composition |
| `app/(app)/recurring/page.tsx` | Full page composition |
| `app/(app)/settings/page.tsx` | Add Profile, Preferences, Currency Widget, Sign out |
| `app/page.tsx` | Real GitHub CTA, `force-static`, meta tags, screenshot decision |
| `PHASES.md`, `NOTES.md` | chunk log + default-payment-method decision |
| Vault hub / session log | session end only |

### New

| Path | Role |
|------|------|
| `lib/validations/recurring.ts` | Zod for create/update/confirm/skip |
| `lib/actions/recurring.ts` | CRUD, list, due check, confirm (creates tx + advances date), skip (advances date) |
| `lib/hooks/use-recurring.ts` | queries + mutations |
| `lib/actions/analytics.ts` | month summary, category breakdown, MoM comparison, top categories, money leaks, daily trend |
| `lib/hooks/use-analytics.ts` | queries |
| `lib/analytics.ts` | helpers (thresholds, color mapping, percent calc) |
| `components/analytics/*` | section cards, charts, breakdown tables, skeletons |
| `components/recurring/*` | due-list, all-templates list, template form sheet, row actions |
| `components/settings/*` | profile card, preferences form, currency widget, sign out |
| `app/api/rates/route.ts` | Server proxy to exchangerate-api.com |
| `components/dashboard/recurring-due-banner.tsx` | Dashboard banner linking to `/recurring` |

---

## Chunks (implement order)

| Chunk | Scope | Status |
|-------|--------|--------|
| **P3-A** | Install Recharts. Analytics foundations: types, query keys, analytics actions, analytics helpers, chart skeletons | done |
| **P3-B** | Analytics UI: `/analytics` full page with all PAGE_SPECS §10 sections | done |
| **P3-C** | Recurring foundations: types, Zod, query keys, recurring actions (CRUD, confirm, skip), hooks | done |
| **P3-D** | Recurring UI: `/recurring` full page, due-now + all templates, form sheet, confirm/skip flows | done |
| **P3-E** | Dashboard recurring due banner + cross-invalidation (tx creation → recurring due refresh) | done |
| **P3-F** | Currency widget: `/api/rates` route handler + settings widget component | done |
| **P3-G** | Settings completion: profile section, default payment method preference, sign out | done (pending Victor's browser verification + migration apply) |
| **P3-H** | Landing page completion: real GitHub URL, `force-static`, meta tags, screenshots/placeholder cleanup | pending |
| **P3-I** | Deployment prep: production env vars, build verification, Vercel deploy, production gate checks | pending |

Mark rows **done** here only as a local convenience; **authoritative** completion is `PHASES.md` with timestamps.

---

## Non-negotiables (short)

1. Money via `formatNGN` + `tabular-nums`; DB `numeric(15,2)`; `user_id` text; RLS `auth.jwt() ->> 'sub'`.
2. Chart colors from UIUX_BRIEF §9; no red/amber as series colors.
3. Tokens only — no hardcoded hex in components; skeletons theme-aware.
4. Orange CTAs: `text-orange-btn-text`. Mobile-first 375px.
5. External API key stays server-side; `/api/rates` proxy only.
6. Recurring confirm creates real `transactions` row with `recurring_id` set.
7. Confirms above sheets (`AlertDialog` z-[130]); do not nest confirm inside menus that unmount on outside click.
8. Default payment method decision documented in `NOTES.md`.
9. Landing page `force-static`; meta tags from PAGE_SPECS §1.
10. No `git push` / Vercel deploy without explicit Victor approval.
11. Surgical scope — no Phase 4 or Phase 5 features.
12. **UI polish floor** (above): house tokens + utilities on new UI; no full Phase 4 polish pass mid-feature.

---

## Verify per chunk

- `npx tsc --noEmit`
- UI chunks: 375px no horizontal scroll; both themes if colors touched
- New interactive bits: `pressable` or equivalent token press; transitions use `--ease-smooth` (not bare `ease`)
- After P3-C / P3-D: confirm recurring → transaction list refreshes, due section refreshes
- After P3-F: `/api/rates` returns `{ USD, GBP, EUR, lastUpdated }` without exposing key
- Before gate: `npm run lint`, `npm run build`
- Deployment: production sign-up + transaction log end-to-end

---

## PHASES.md log template

```markdown
### Phase 3 implementation log
| Chunk | Completed | What landed |
|-------|-----------|-------------|
| P3-A  | 2026-07-29 HH:MM WAT | … |
```

---

## First code chunk when approved: P3-A

**Scope only:** install Recharts; analytics types, query keys, analytics server actions, analytics helpers, chart skeletons. No analytics UI page yet, no recurring, no settings work.

**Files (expected):**  
`package.json`, `lib/types/database.ts`, `lib/query-keys.ts`, `lib/actions/analytics.ts`, `lib/hooks/use-analytics.ts`, `lib/analytics.ts`, `components/analytics/skeletons.tsx`.

**Polish floor for P3-A:** skeletons use `bg-bg-subtle` and approximate real chart dimensions; no hardcoded hex; Recharts theming mapped to CSS vars.

Stop after P3-A for summary + `PHASES.md` log + next chunk approval.
