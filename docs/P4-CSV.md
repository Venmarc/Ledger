# P4-CSV — CSV Export (transactions by date range + monthly summary)

**Status:** READY FOR IMPLEMENTATION — approved by Victor 24/08/2026 ("proceed with 2. Csv export").
**Owner:** Victor supervises; agent implements.
**Phase:** Phase 4 deliverable — "CSV export: transactions for a date range, monthly summary" (`PHASES.md`) and gate item "CSV export downloads a correct, readable file".
**Home:** Settings page (`/settings`). PAGE_SPECS §12 explicitly reserves export for Phase 4 ("No data export from settings in v1 (export is Phase 4)") and defines the Settings layout `PROFILE → PREFERENCES → CURRENCY WIDGET → DANGER ZONE`. The new **Export Data** section slots between CURRENCY WIDGET and DANGER ZONE (`<CurrencyWidget />` and `<AccountSection />` in `app/(app)/settings/page.tsx`).

---

## 1. Scope (one paragraph)

Add two CSV downloads to Settings, generated server-side and protected by the existing Clerk auth: (a) **Transactions** — every transaction between two inclusive dates, one row per transaction, chronological; (b) **Monthly Summary** — income, expense, and net per calendar month across the same range, with zero rows for empty months. CSV building and month aggregation live in pure, testable modules; two thin route handlers authenticate, fetch, and stream the file with `Content-Disposition: attachment`; one client component provides the two date-range pickers and download buttons. The service worker gets a `NetworkOnly` rule for `/api/export/` so an offline tap never serves a stale cached CSV.

## 2. Files to touch (in order)

| Path | Change |
|---|---|
| `lib/export/csv.ts` (new) | Pure CSV helpers: escaping, BOM + CRLF join, filename, transactions-to-CSV, summary-to-CSV, shared `parseExportRange` param validator. |
| `lib/export/summary.ts` (new) | Pure `buildMonthlySummary` month aggregation (testable without auth). |
| `app/api/export/transactions/route.ts` (new) | GET: validate range → auth → fetch all rows in range → CSV attachment response. |
| `app/api/export/summary/route.ts` (new) | GET: validate range → auth → fetch type/amount/date → aggregate → CSV attachment response. |
| `components/settings/export-section.tsx` (new) | Client `ExportSection` using `SectionShell`, two `DateField`s + download buttons, fetch→blob→anchor download with inline error state. |
| `app/(app)/settings/page.tsx` (edit) | Add `<ExportSection />` between `<CurrencyWidget />` and `<AccountSection />`. |
| `app/sw.ts` (edit) | Prepend a `NetworkOnly` rule for `url.pathname.startsWith('/api/export/')` (alongside the existing POST/Clerk rules) so exports are never served from cache. |
| `PAGE_SPECS.md` (doc) | Replace the "No data export … (export is Phase 4)" line in §12 with an EXPORT DATA section spec; add changelog row. |
| `PHASES.md` (doc) | Append changelog row (What landed string written out below). |
| `NOTES.md` (doc) | Append dated entry. |

No DB, schema, or migration changes.

## 3. Signatures pinned

`lib/export/csv.ts`:
```ts
/** RFC 4180: quote a field when it contains `,` `"` CR or LF; double internal quotes. */
export function csvEscape(value: string): string

/** Join a matrix of cells into a CSV document: UTF-8 BOM, CRLF row endings, csvEscape per cell. */
export function toCsv(rows: string[][]): string

/** `ledger-<prefix>-<from>_<to>.csv` with prefix 'transactions' | 'monthly-summary'. */
export function exportFilename(prefix: 'transactions' | 'monthly-summary', from: string, to: string): string

/** Validate `from`/`to` search params. Both required, YYYY-MM-DD, valid dates, from <= to. */
export function parseExportRange(
  searchParams: URLSearchParams
): { ok: true; from: string; to: string } | { ok: false; error: string }

/** Transactions CSV document (header + one row per transaction). Sorted order preserved from input. */
export function transactionsToCsv(items: TransactionWithCategory[]): string

/** Monthly-summary CSV document (header + one row per month). */
export function summaryToCsv(rows: MonthlySummaryRow[]): string

/** Shared attachment response: text/csv; charset=utf-8, Content-Disposition attachment, no-store. */
export function csvResponse(body: string, filename: string): Response
```

`lib/export/summary.ts`:
```ts
export type MonthlySummaryRow = { month: string; income: number; expense: number; net: number }

/** Aggregate amounts by calendar month (YYYY-MM). Every month from `from`'s month through `to`'s month inclusive gets a row (zeros when empty). */
export function buildMonthlySummary(
  rows: { type: 'income' | 'expense'; amount: string; transaction_date: string }[],
  from: string,
  to: string
): MonthlySummaryRow[]
```

Route handlers:
```ts
// app/api/export/transactions/route.ts
export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest): Promise<Response>

// app/api/export/summary/route.ts  (same shape)
export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest): Promise<Response>
```

`components/settings/export-section.tsx`:
```ts
'use client'
export function ExportSection(): React.JSX.Element
```

## 4. Edge cases enumerated (input state → expected result)

| Input state | Expected result |
|---|---|
| `from`/`to` missing, not `YYYY-MM-DD`, or invalid date | 400 `{ error: 'Invalid date range' }` |
| `from` > `to` | 400 `{ error: 'Invalid date range' }` |
| `from` == `to` (single day) | Valid; exports that day |
| Not signed in / Clerk token missing | 401 `{ error: 'Not signed in' }` (from `getAuthedContext`) |
| No transactions in range | Valid CSV, header row only |
| `description` / `notes` / `payment_method` null | Empty cell (`''`) |
| `tags` null or `[]` | Empty cell; else joined with `' | '` |
| Category join null (FK restrict makes it rare) | Empty category cell |
| Description/notes/category contain `,` `"` or newline | RFC 4180 escaped (csvEscape) |
| Month with zero transactions inside the range | Row present with `0.00` values |
| `from`/`to` mid-month | Month set spans `from`'s month → `to`'s month inclusive; rows grouped by their own calendar month |
| Amount parse failure / non-numeric | Treated as 0 (matches `parseAmount` convention) |
| Offline tap on Download | SW `NetworkOnly` → network error → inline "Could not export" state (never a stale cached CSV) |
| Very large range (years of data) | Fetched unpaginated; acceptable at personal-data scale (Postgres + browser download) |

## 5. Tokens + copy pinned

**Column headers (exact):**
- Transactions: `Date,Type,Amount (₦),Category,Payment Method,Description,Notes,Tags`
- Summary: `Month,Income (₦),Expense (₦),Net (₦)`

**Cell formats:**
- `Date` / `Month`: `YYYY-MM-DD` / `YYYY-MM`
- `Type`: `income` | `expense` (as stored)
- Amounts: fixed 2dp, no thousands separators (`12500.00`), `net = income - expense` (may be negative)
- CSV: UTF-8 BOM, CRLF rows

**Files:** `ledger-transactions-<from>_<to>.csv`, `ledger-monthly-summary-<from>_<to>.csv`

**UI copy (exact):**
- Section title: `Export Data`
- Section subtext: `Download your transactions or a monthly income and expense summary as a CSV file.`
- Block 1 label: `Transactions` — helper `Every transaction between the selected dates.`
- Block 2 label: `Monthly Summary` — helper `Income, expense, and net totals per month.`
- Buttons: `Download CSV` → `Exporting…` while fetching
- Error: `Could not export. Check your connection and try again.`
- Default range: `from` = first day of the month 11 months before the current Lagos month; `to` = `todayInLagos()`

**Styling:** section via `SectionShell` (`rounded-xl border border-border bg-bg-surface p-4 shadow-card md:p-5`). Date inputs reuse `DateField` (`max={todayInLagos()}`). Buttons: full-width `min-h-12`, `rounded-lg border border-border bg-bg-elevated text-text-primary`, `disabled:opacity-40`, hover `border-border-strong` — secondary style matching the Settings nav links (not the orange PrimaryButton, which hardcodes "Saving…"). `tabular-nums` on any rendered numbers.

## 6. Out of scope

- CSV import (explicit PRD non-goal).
- Export of categories, budgets, goals, or recurring templates.
- User-selected columns / formats; pagination; large-row streaming.
- Any change to the Transactions page filters (export always uses its own explicit range).
- Custom export UI on mobile Transactions page (Settings-only for now).

## 7. Verification

- `npx tsc --noEmit` — clean
- `npm run lint` — no new errors (pre-existing warnings in budgets/goals/category-form-sheet/transactions stay)
- `npm run build` — succeeds (Turbopack)
- Pure-logic unit check (esbuild is already a devDep; no new package):
  - `node_modules/.bin/esbuild lib/export/csv.ts lib/export/summary.ts --bundle --platform=node --format=cjs --outfile=/tmp/ledger-export-test.cjs`
  - `node -e` assertions: csvEscape quoting/doubling; toCsv BOM + CRLF; `parseExportRange` valid/invalid/from>to; `buildMonthlySummary` zero-month row, mid-month range, negative net; `transactionsToCsv` header + cell mapping (nulls, tags, comma+quote in description); `exportFilename` shape.
- Live smoke (auth-independent paths), via `next start`:
  - `GET /api/export/transactions` (no params) → 400
  - `GET /api/export/transactions?from=2026-01-01&to=2026-01-31` (no session) → 401
  - `GET /api/export/summary?from=2026-13-01&to=2026-12-31` (bad date) → 400
  - `GET /api/export/transactions?from=2026-08-24&to=2026-08-01` (from>to) → 400
- **Blocked for local env:** authenticated download returns the correct file contents (Clerk `client-trust` needs an emailed code — same blocker as the PWA auth test). Verify after deploy on Victor's device/session: pick a range with known data, open CSV in Numbers/Excel → correct rows, headers, ₦ columns as numbers. This is recorded as a residual verification item, not claimed done.

## 8. Doc updates

- `PAGE_SPECS.md` §12: replace the Phase-4 reserve line with an EXPORT DATA section (heading, subtext, two blocks, error copy, defaults, "no data leaves the server except the requested CSV").
- `PHASES.md` Documentation Changelog row (What landed, written out):
  `| 24/08/2026 | PAGE_SPECS.md, PHASES.md, NOTES.md, lib/export/csv.ts, lib/export/summary.ts, app/api/export/transactions/route.ts, app/api/export/summary/route.ts, components/settings/export-section.tsx, app/(app)/settings/page.tsx, app/sw.ts | P4-CSV: Settings → Export Data — downloads transactions (by inclusive date range) and monthly income/expense/net summaries as UTF-8 RFC-4180 CSVs via authenticated GET route handlers; pure csv/summary helpers; SW NetworkOnly for /api/export/. |`
- `NOTES.md`: dated entry summarizing the feature, the auth-verification residual, and the SW rule addition.

---

**Contract:** this file plus `docs/README.md` chunk rules govern implementation. Deletions of this file happen with the rest of `docs/` at phase close (it is gitignored by design).