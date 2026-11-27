# ADR-0043: Recurring template list contracts (PAGE_SPECS PAGE 11)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — lib/actions/recurring.ts:44-48, lib/actions/recurring.ts:77
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`lib/actions/recurring.ts:44-48`**

> /**
>  * "All Templates" list per PAGE_SPECS.md PAGE 11: active-but-not-due templates,
>  * then inactive templates (dimmed) below. Due templates live only in the
>  * Due Now list (`listDueRecurringTemplates`) — not duplicated here.
>  */

**`lib/actions/recurring.ts:77`**

> /** Due Now list per PAGE_SPECS.md PAGE 11: active templates with next_date <= today. */

## Decision

All Templates list = active-but-not-due templates, then inactive templates (rendered dimmed via opacity-50 in template-row). Due Now list = active templates with next_date ≤ today. Due templates live only in the Due Now list — never duplicated in All Templates.

## Consequences

Keep the list separation when changing either query. The dimming lives in the row component, not the hook.
