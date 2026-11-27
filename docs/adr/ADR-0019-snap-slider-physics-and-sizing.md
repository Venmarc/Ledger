# ADR-0019: SnapSlider physics, sync effect, and month-selector sizing

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/dashboard/month-selector.tsx:22-24, components/dashboard/month-selector.tsx:26, components/dashboard/month-selector.tsx:54-61, components/dashboard/month-selector.tsx:148, components/dashboard/month-selector.tsx:174, components/dashboard/month-selector.tsx:235-241, components/ui/snap-slider.tsx:29-32, components/ui/snap-slider.tsx:112, components/ui/snap-slider.tsx:113, components/ui/snap-slider.tsx:114, components/ui/snap-slider.tsx:195, components/ui/snap-slider.tsx:234, components/ui/snap-slider.tsx:293, components/ui/snap-slider.tsx:308, components/ui/snap-slider.tsx:330, app/globals.css:312, app/globals.css:322
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/dashboard/month-selector.tsx:22-24`**

> /** Primary slider track (between chevrons) — both year & month use this width.
>  *  w-20 (5rem/80px) on mobile, w-24 (6rem/96px) ≥ sm: tight enough that the
>  *  SnapSlider 12% mask fade fully covers neighbour glyphs (no "n"/"A" bleed). */

**`components/dashboard/month-selector.tsx:26`**

> /** Full pill width: chevron 2.5rem × 2 + track + padding — dropped month matches this. */

**`components/dashboard/month-selector.tsx:54-61`**

> /**
>  * Dual snap-slider month control (no calendar dialog).
>  * - Default: month slider in the pill (peek neighbors + physics).
>  * - Tap center: month drops down **at the same pill width** (still a slider),
>  *   year slider eases into the primary slot.
>  * - Tap year / month / outside: year eases out, month returns.
>  * Desktop chevrons still step one month.
>  */

**`components/dashboard/month-selector.tsx:148`**

> // w-fit: never stretch across the header. Dropped month is absolute (overlay).

**`components/dashboard/month-selector.tsx:174`**

> /* Primary track: year when expanded, month when collapsed — fixed width */

**`components/dashboard/month-selector.tsx:235-241`**

> /*
>         Dropped month: overlays content below (absolute) — does not push layout.
>         Outer div: static centering only (left-1/2 + inline translateX so it
>         never conflicts with the animated translateY on the inner div).
>         Inner div: animated translateY + opacity + visibility — no blur to avoid
>         GPU filter stutter.
>       */

**`components/ui/snap-slider.tsx:29-32`**

> /**
>  * Horizontal discrete slider with real physics (Rule 3) + magnetic snap (Rule 4).
>  * Edge mask peeks previous/next items so the track reads as continuous.
>  */

**`components/ui/snap-slider.tsx:112`**

> // Sync offset when controlled value / items / track width change (not while dragging).

**`components/ui/snap-slider.tsx:113`**

> // Re-run on trackWidth so the first layout after measure centers the selected item

**`components/ui/snap-slider.tsx:114`**

> // (avoids a flash of Jan/Feb before Jul snaps into place).

**`components/ui/snap-slider.tsx:195`**

> // --ease-smooth approximation

**`components/ui/snap-slider.tsx:234`**

> // Soft magnetic pull when slow near a snap (Rule 4)

**`components/ui/snap-slider.tsx:293`**

> // EMA velocity (px/ms * 16 ≈ px/frame)

**`components/ui/snap-slider.tsx:308`**

> /* already released */

**`components/ui/snap-slider.tsx:330`**

> // Project a bit with velocity for flick weight

**`app/globals.css:312`**

> /* Snap label micro-flash when magnetic snap catches (Rule 4) */

**`app/globals.css:322`**

> /* Horizontal snap-slider edge peeks — content continues off-screen */

## Decision

SnapSlider implements real physics (UI Polish Rule 3) plus magnetic snap (Rule 4) with edge-mask peeks so the track reads as continuous. The offset-sync effect re-runs on controlled value, items, AND trackWidth so the first layout after measure centers the selected item (avoids a Jan/Feb flash before July snaps into place); it must not re-run while dragging. Easing approximates --ease-smooth as 1-(1-t)^3.2. Velocity is EMA in px/ms scaled by 16 (≈px/frame). Flick projects with velocity. releasePointerCapture failures are swallowed (already released). Little-motion taps on center count as active clicks; off-center taps jump. Month selector: track width w-20/sm:w-24 is sized so the SnapSlider 12% mask fade fully covers neighbour glyphs (no n/A bleed); the pill width equals chevrons + track + padding so the dropped month matches; the dropped month overlays absolutely (never pushes layout) with static centering on the outer div, animated translateY/opacity/visibility on the inner div, and no blur (GPU filter stutter). The CSS edge-peek mask lives in globals.css.

## Consequences

Keep trackWidth in the sync effect deps. Keep the dropped month absolute. Do not add blur to the drop animation. The 12% mask fade and track widths are coupled — change them together.
