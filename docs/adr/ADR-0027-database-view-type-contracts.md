# ADR-0027: Database view type contracts (PostgREST strings, ratios, derived flags)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/types/database.ts:1, lib/types/database.ts:41, lib/types/database.ts:67, lib/types/database.ts:69, lib/types/database.ts:99, lib/types/database.ts:129, lib/types/database.ts:135, lib/types/database.ts:145, lib/types/database.ts:149, lib/types/database.ts:174, lib/types/database.ts:205, lib/types/database.ts:235
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/types/database.ts:1`**

> /** Domain types aligned with SCHEMA.md (Clerk user_id is text, money is numeric). */

**`lib/types/database.ts:41`**

> /** Postgres numeric(15,2) arrives as string via PostgREST */

**`lib/types/database.ts:67`**

> /** carried in from all months before this one (= balance - (income - expense)); 0 if nothing to carry */

**`lib/types/database.ts:69`**

> /** expense / income; 0 when income is 0 */

**`lib/types/database.ts:99`**

> /** True after any field is edited; drives draft restore UX */

**`lib/types/database.ts:129`**

> /** Row shape for public.budgets (SCHEMA.md). amount is PostgREST string. */

**`lib/types/database.ts:135`**

> /** First day of month YYYY-MM-DD */

**`lib/types/database.ts:145`**

> /** Sum of expense transactions for category in month (number for math). */

**`lib/types/database.ts:149`**

> /** actual / limit; Infinity if limit is 0 (should not happen). */

**`lib/types/database.ts:174`**

> /** Derived flags for list/detail UI (not DB columns). */

**`lib/types/database.ts:205`**

> /** Ratio of category total to month expense total. Range: 0..1 (not percent). Display: multiply by 100. */

**`lib/types/database.ts:235`**

> /** Analytics: a category that exceeded budget in 2+ of the last 3 months. */

## Decision

Domain types align with SCHEMA.md: user_id is text (Clerk), money is numeric(15,2). PostgREST delivers numeric as string, so Transaction.amount is string while computed actuals are numbers for math. Summary.carriedIn = balance - (income - expense) across all prior months (0 when nothing carries). expenseRatio = expense/income, 0 when income is 0. TransactionFormValues.isDirty (true after any edit) drives draft restore UX. BudgetWithActual.actual is the query-time sum (number); ratio = actual/limit and is Infinity when limit is 0 (should not happen). SavingsGoalView flags are derived in code, not DB columns (isCompleted = current >= target). Analytics percentOfTotal is a 0..1 ratio, not a percent (multiply by 100 for display). MoneyLeak = category that exceeded budget in 2+ of the last 3 months.

## Consequences

Never type money as number at the DB boundary. Keep view types in sync with SCHEMA.md. The MoneyLeak 2-of-3-months definition is the analytics contract. Handle Infinity ratio defensively.
