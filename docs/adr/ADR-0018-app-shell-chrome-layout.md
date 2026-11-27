# ADR-0018: App shell chrome: rail insets, logo band alignment, top-bar classification

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/dashboard/dashboard-header.tsx:24-27, components/dashboard/dashboard-header.tsx:48, components/sidebar.tsx:32-36, components/sidebar.tsx:37, components/sidebar.tsx:77-79, components/sidebar.tsx:105, components/sidebar.tsx:122, components/top-bar.tsx:29, components/top-bar.tsx:30, components/top-bar.tsx:31, components/top-bar.tsx:69, components/top-bar.tsx:79-81
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/dashboard/dashboard-header.tsx:24-27`**

> /**
>  * Stack greeting + month until lg so tablet + sidebar never crush the title
>  * into the month pill (audit P0 ~768–922).
>  */

**`components/dashboard/dashboard-header.tsx:48`**

> /* w-fit via MonthSelector; never flex-grow into the title */

**`components/sidebar.tsx:32-36`**

> /**
>  * Fixed icon rail: icons keep a constant left inset whether collapsed or expanded.
>  * Only the container width + label text expand toward the right — never
>  * justify-center (that caused ~96px icon drift mid-collapse).
>  */

**`components/sidebar.tsx:37`**

> // 14px — matches collapsed icon optical center

**`components/sidebar.tsx:77-79`**

> /* Logo band: fixed 64px height matches TopBar's h-16 so the logo's
>             vertical center lines up with the topbar's bottom border across
>             the sidebar/topbar boundary — never centered horizontally. */

**`components/sidebar.tsx:105`**

> // Always start-aligned — icons never re-center on collapse

**`components/sidebar.tsx:122`**

> /* Label clips in place; width of rail grows rightward only */

**`components/top-bar.tsx:29`**

> // /recurring is sidebar-primary on desktop, so it should not show a back

**`components/top-bar.tsx:30`**

> // chevron there. On mobile it is reached via Settings (sub-page) and keeps

**`components/top-bar.tsx:31`**

> // the back chevron. Full route-classification pass is deferred (see NOTES).

_Audit note: NOTES backlog pointer verified live_

**`components/top-bar.tsx:69`**

> /* Mobile: logo always solo (logo_behavior.md / UIUX §5.6) */

**`components/top-bar.tsx:79-81`**

> /* Right side cluster: Toggle sits closest to center, Settings icon
>           (mobile-only) and UserButton on far right. Desktop has Settings in
>           the sidebar so no top-bar icon there. */

## Decision

Sidebar: icons keep a constant left inset (pl-3.5 = 14px, the collapsed optical center) whether collapsed or expanded; only container width and labels expand rightward — never justify-center (that caused ~96px icon drift mid-collapse). The logo band is fixed 64px (h-16) so its vertical center aligns with the top bar's bottom border across the sidebar/topbar boundary; labels clip in place as the rail grows rightward; nav items stay start-aligned. Top bar: /recurring is treated as sidebar-primary on desktop (title, no back chevron) while mobile keeps the chevron (reached via Settings); full route classification is deferred (NOTES.md backlog). Settings entry is mobile-only in the top bar (desktop has the sidebar); right cluster order is theme toggle closest to center, then settings icon, then UserButton. Dashboard header stacks greeting + month until lg so tablet + sidebar never crush the title into the month pill (audit P0 at ~768–922px).

## Consequences

Never re-center rail icons during collapse. Keep the 64px logo band. The isDesktopPrimary special case stays until the route-classification rework (NOTES backlog). New top-bar icons must respect the mobile/desktop split.
