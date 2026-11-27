# ADR-0039: Date formatting, month-key, and recurring-date advance contracts

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/dates.ts:19, lib/dates.ts:29, lib/dates.ts:34, lib/dates.ts:40, lib/dates.ts:46, lib/dates.ts:52-55, lib/dates.ts:69, lib/dates.ts:78-82, lib/dates.ts:91, lib/dates.ts:96, lib/dates.ts:103, lib/dates.ts:156-163, lib/dates.ts:189-193, lib/dates.ts:225-228
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/dates.ts:19`**

> /** Calendar date YYYY-MM-DD in Africa/Lagos (not browser local). */

**`lib/dates.ts:29`**

> /** Month key YYYY-MM for the current Lagos calendar month. */

**`lib/dates.ts:34`**

> /** First day of month as YYYY-MM-DD from a month key (YYYY-MM) or any date string. */

**`lib/dates.ts:40`**

> /** Last day of month YYYY-MM-DD for a month key (YYYY-MM). */

**`lib/dates.ts:46`**

> /** Human month label e.g. "July 2026". */

**`lib/dates.ts:52-55`**

> /**
>  * Date group header for transaction lists.
>  * Compares against Lagos "today" so headers stay correct for Nigerian users.
>  */

**`lib/dates.ts:69`**

> /** Short row date e.g. "Today", "Yesterday", "Mon 30 Jun". */

**`lib/dates.ts:78-82`**

> /**
>  * Anchored short row date for dashboard recent — "Tue 07/28" (weekday abbrev +
>  * numeric MM/DD, no year). Locked format per dashboard mini-row spec.
>  * Today / Yesterday still take precedence so the freshest rows read naturally.
>  */

**`lib/dates.ts:91`**

> /** Long-form date for screen readers, includes year even when not shown. */

**`lib/dates.ts:96`**

> /** delta: +1 next month, -1 previous month */

**`lib/dates.ts:103`**

> /** Inclusive date bounds for transaction list filters (YYYY-MM-DD). */

**`lib/dates.ts:156-163`**

> /**
>  * Format target line for goal cards. Lagos-relative calendar days from todayInLagos().
>  * - no date → null
>  * - past: "Past due · {d MMM yyyy}" tone red
>  * - daysLeft <= 7: "X days left" / "Due today" tone red
>  * - daysLeft <= 30: "X days left" tone amber
>  * - else: "Target: {d MMM yyyy}" tone muted
>  */

**`lib/dates.ts:189-193`**

> /**
>  * Advance a YYYY-MM-DD date by one interval of a recurring template's frequency.
>  * Advances from the template's stored `next_date`, not from "today" — an
>  * overdue template advances one period per confirm/skip, not straight to today.
>  */

**`lib/dates.ts:225-228`**

> /**
>  * Due Now row label per PAGE_SPECS.md PAGE 11: "Due today" or "X days overdue".
>  * `nextDate` is always <= today for rows in the due list.
>  */

## Decision

All calendar dates are YYYY-MM-DD in Africa/Lagos, never browser-local. Month keys are YYYY-MM; monthStart/monthEnd accept a month key or any date string. Row dates: short form 'Mon 30 Jun'; the dashboard mini-row format is locked to 'Tue 07/28' (weekday abbrev + numeric MM/DD, no year) with Today/Yesterday taking precedence so the freshest rows read naturally. Day-group headers compare against Lagos today so headers stay correct for Nigerian users. Screen-reader labels include the year even when not shown. shiftMonthKey delta sign: +1 next month, -1 previous. Filter date bounds are inclusive. Goal target labels: past or ≤7 days red, ≤30 days amber, else muted 'Target: {d MMM yyyy}'. Recurring dates advance from the template's stored next_date — an overdue template advances one period per confirm/skip, never straight to today. Due Now labels per PAGE_SPECS PAGE 11: 'Due today' or 'X days overdue'; nextDate is always ≤ today in the due list.

## Consequences

Never display browser-local dates. Keep the locked mini-row format. Keep the advance-from-next_date semantics (this is the documented-intentional behavior behind the NOTES backlog item about past-dated next_date on create).
