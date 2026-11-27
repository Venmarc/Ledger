# ADR-0033: Playwright screenshot + storage-state runbook (Clerk OTP constraint)

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — scripts/capture-mobile-screenshots.mjs:1-25, scripts/capture-mobile-screenshots.mjs:45, scripts/capture-mobile-screenshots.mjs:60, scripts/capture-mobile-screenshots.mjs:61, scripts/capture-mobile-screenshots.mjs:62, scripts/export-storage-state.mjs:1-37
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`scripts/capture-mobile-screenshots.mjs:1-25`**

> /**
>  * Capture 26 mobile screenshots of Ledger — 13 routes × 2 themes (dark + light).
>  *
>  * Layout: 4 batches (2 themes × 2 auth states).
>  *   - Public + logged-out: /sign-in, /sign-up — must be captured BEFORE loading
>  *     the storageState, otherwise Clerk redirects to /dashboard for the
>  *     authenticated user.
>  *   - Protected + logged-in: the remaining 11 routes.
>  *
>  * Prerequisite: scripts/storageState.json from `export-storage-state.mjs`.
>  *
>  * Run in /home/redmane/Documents/Port-Sites/Category-5/Ledger:
>  *   node scripts/capture-mobile-screenshots.mjs
>  *
>  * Output (overwrites any existing files):
>  *   public/mobile-dark-{route}.png
>  *   public/mobile-light-{route}.png
>  *
>  * Conventions:
>  *   - Brave browser, incognito, no extensions (matches ~/.agents/playwright-core).
>  *   - 375px viewport (iPhone SE / standard mobile breakpoint).
>  *   - networkidle wait per route so async data has settled.
>  *   - Theme toggled via localStorage['ledger-theme']; the inline script in
>  *     app/layout.tsx reads this on first paint, so dark/light swap is immediate.
>  */

**`scripts/capture-mobile-screenshots.mjs:45`**

> // Sampled 2026-08-16 transaction (most recent at time of capture) and Washing Machine goal.

**`scripts/capture-mobile-screenshots.mjs:60`**

> // Set theme on every page navigation BEFORE the page's scripts run, so first

**`scripts/capture-mobile-screenshots.mjs:61`**

> // paint is already in the correct theme (matches the inline script in

**`scripts/capture-mobile-screenshots.mjs:62`**

> // app/layout.tsx reading localStorage synchronously).

**`scripts/export-storage-state.mjs:1-37`**

> /**
>  * Export Playwright storageState from your live Brave session.
>  *
>  * Why this exists: Clerk's sign-in form requires a per-attempt email OTP for any
>  * "new device", which Playwright headless contexts always are. The cleanest way
>  * to skip the OTP is to reuse an existing trusted session — yours, in Brave.
>  *
>  * Steps:
>  *   1. Open a terminal and run:
>  *
>  *        /opt/brave.com/brave/brave \
>  *          --remote-debugging-port=9222 \
>  *          --remote-allow-origins=* \
>  *          --user-data-dir=/home/redmane/.config/BraveSoftware/Brave-Browser \
>  *          about:blank
>  *
>  *      (Brave is already running. If the command fails because the profile is
>  *      locked, close Brave first, run the command, then reopen Brave normally
>  *      when you're done exporting.)
>  *
>  *   2. Verify DevTools is live:
>  *        curl -s http://localhost:9222/json/version | head
>  *
>  *   3. In this directory:
>  *        node scripts/export-storage-state.mjs
>  *
>  *      The script connects to your live Brave, opens a tab on
>  *      https://ledgerix.vercel.app/dashboard, confirms you're already signed
>  *      in (URL does not bounce to /sign-in), and saves cookies + localStorage
>  *      to scripts/storageState.json.
>  *
>  *   4. Share the file path with your agent. They will reuse it for all 26
>  *      captures; auth state survives the Playwright context that loads it.
>  *
>  * Re-run safely: deletes storageState.json before writing so stale state never
>  * leaks into the next run.
>  */

## Decision

Mobile captures are 13 routes × 2 themes = 26 screenshots in 4 batches (2 themes × 2 auth states). Public logged-out routes (/sign-in, /sign-up) are captured BEFORE loading storageState, otherwise Clerk redirects the authenticated context to /dashboard. Theme is set via context.addInitScript on every navigation before page scripts run (mirrors the inline theme script in app/layout.tsx). storageState is exported from Victor's live Brave session because Clerk's sign-in requires a per-attempt email OTP for any new device and headless Playwright contexts always look like new devices; the export deletes stale state before writing. Viewport 375px, networkidle wait, Brave incognito without extensions.

## Consequences

Keep batch ordering. Keep the addInitScript theme injection. The script headers' machine-specific paths (Brave profile, playwright-core location, repo path) are generalized here; the scripts themselves remain runnable from the repo root. Authenticated captures need a fresh storageState export.
