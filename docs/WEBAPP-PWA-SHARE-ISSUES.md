# Ledger — Mobile Webapp/PWA + Share/OG + Clerk Deprecation Issues (handoff)

> **Status:** OPEN — to be worked in a dedicated future session. NOT part of the current
> Phase 3 gate close. Phase 3 gate may be closed first (per Victor, 14/08/2026: "Perhaps I don't
> close phase 3 as soon as I thought I would" — the webapp fix is its own session).
> **Created:** 2026-08-14 by OpenCode (diagnosis + context only; NO fix attempted in that session).
> **Owner:** Victor decides scope; an agent executes the fix plan in a fresh session.
> **Reference docs:** `PHASES.md` (Phase 4 = PWA deliverable), `TRD.md`, `AGENTS.md` §1.1 (theming),
> `docs/P4-A.md` (monogram logo stable-ground), `NOTES.md` (14/08 page-title entry).

---

## 0. Victor's prompt (verbatim intent, unedited core)

> Another issue I noticed is, after the last 1-2 commits, the webapp stopped functioning as a PWA
> on mobile and started functioning like a bookmark on ur screen. It was the commit containing the
> logo fix, where we made the L monogram logo persist to everywhere... the "add to home" button in
> safari, when I clicked it, it showed ledger on my homepage, but with letter "L" as the logo, and
> when I clicked it, it opened an app with no browser header or nothing. To confirm that this was
> the case, I went to vercel and pushed the previous commit back to prod, and checked on my phone,
> and yes, something changed and I dunno where or why.
>
> Also, the OG image that displays when I click share on apple is the dashboard image, instead of
> the apple-touch logo of ledger. this is different from the logo of the app that displays when u
> add the bookmark to ur device homepage... I'll send a screenshot. [images:
> `/home/redmane/Downloads/files/IMG_48xx.PNG`]...
>
> I found out it wasn't the deployment that was the issue--tested 3 of the vercel commits, all of
> them opened brave instead. But my hermes webui still opens as a webapp... In safari, I can zoom
> out a page top 75%, add it to homepage and it opens in 75% all the time without browser header or
> behaving like a webpage. ledger doesn't behave like that anymore.
>
> Brave doesn't allow u to add things to the home page, it doesn't have that option.
>
> Back to ledger, it's webapp behavior on mobile is somewhat broken, I dunno how or why, but it did
> break and we are gonna fix it. I took a bunch of screenshots from my phone, regarding the webapp
> behavior on mobile and the og image stuff. Og image is supposed to be a screenshot of the
> dashboard, apple touch logo is supposed to display when u click on share, and maybe become the
> webapp logo as well. I dunno if the apple-touch logo is the logo on the web app, or if the logo.svg
> is the logo on the web app, but either way, let's get to the root of this shii.
>
> This is a lot to handle in one run, so we are gonna split it into multiple sessions. Perhaps I
> don't close phase 3 as soon as I thought I would.

Plus a separate issue logged in the same message (see §5):

> Clerk - DEPRECATION WARNING: "createRouteMatcher" is deprecated and will be removed in the next
> major release. Use resource-based auth checks instead. Move auth checks into each page, layout, API
> route, or Server Function that accesses protected data. Middleware-based auth checks rely on path
> matching, which can diverge from how Next.js routes requests and leave protected resources
> reachable. For a migration guide, see:
> https://clerk.com/docs/guides/development/upgrading/upgrade-guides/migrate-from-create-route-matcher

---

## 1. Desired behavior (from Victor)

1. **Tapping the Ledger home-screen icon opens the app as a standalone webapp** — no browser
   header/toolbar, viewport zoom (e.g. 75%) preserved, exactly like **Hermes Webui** does today
   (IMG_4837). Not "like a bookmark that opens the browser".
2. **Home-screen icon = Ledger logo** (black tile, orange "L") — this currently WORKS via the
   apple-touch icon (IMG_4829, IMG_4830).
3. **Share preview (iOS share sheet)** — Victor is genuinely unsure what he wants here. He says "OG
   image is supposed to be a screenshot of the dashboard" AND "apple touch logo is supposed to
   display when u click on share". **Blocking question for Victor**: what should the share/link
   preview thumbnail be — the dashboard screenshot (current), the Ledger logo, or something else?
   (See §4 for what the two mechanisms actually do.)
4. Every prompt item above must be addressed "at the root", not patched.

---

## 2. Evidence — screenshots (`/home/redmane/Downloads/files/`), vision-analyzed 2026-08-14

| File | What it shows | Meaning |
|---|---|---|
| `IMG_4827.PNG` | Ledger dashboard in **light mode**, bottom tab bar visible, **Brave browser UI** visible at bottom | Ledger opened inside the browser, not standalone |
| `IMG_4828.PNG` | Ledger dashboard (light) with an **iOS link-preview/share card** over it: dark dashboard thumbnail, name "Ledger", `ledgerix.vercel.app`, "Options >" | The iOS share preview uses the **OG image = `/dashboard.png`** (dark screenshot), NOT the logo |
| `IMG_4829.PNG` | iOS "Add to Home Screen" sheet: icon = **black tile + orange L** (the apple-touch icon), name field "Ledger", URL `https://ledgerix.vercel.app/dashboard`, hint text "…access this website from your default browser" | Icon correct; note iOS literally tells the user it opens in the default browser → confirms no standalone/webapp config |
| `IMG_4830.PNG` | iPhone home screen: **Ledger icon** (black, orange L) + **Hermes Webui icon** (black, white H) | Both added to home screen; icons fine |
| `IMG_4832.PNG` | (analysis failed with 429/404 at capture time — retry in the fix session) | — |
| `IMG_4833.PNG` | Ledger dashboard (dark) with **Brave browser chrome** at bottom (Brave logo, 22 tabs, URL `ledgerix.vercel.app`) | **The broken behavior, cleanly captured**: tapping the home icon opened Brave, not a standalone app |
| `IMG_4834.PNG` | Hermes open **inside a mobile browser** (URL bar at bottom: `venmarc-161-118-166-101.sslip.io`) | Hermes opened in browser mode here (pre-add or different entry) |
| `IMG_4835.PNG` | Hermes with an iOS popup: dark square icon (caduceus), "Untitled — Hermes", URL, "Options >" | Share/add sheet on Hermes |
| `IMG_4836.PNG` | Hermes iOS "Add to Home Screen" sheet: caduceus icon, name "Hermes", URL | Hermes' add-to-home flow |
| `IMG_4837.PNG` | Hermes running **standalone full-screen** (no browser chrome at all, just the app) | **The reference/working behavior** for what Ledger must achieve |

Net read: the home-screen **icons are fine on both**. The difference is **launch mode** — Hermes is
configured as a webapp (opens standalone), Ledger is not (opens in the browser).

---

## 3. Diagnosis — code facts (verified 2026-08-14 against `main` + full git history)

### 3.1 Ledger has NEVER had a Web App Manifest or iOS standalone meta
- `git log --all -S "manifest" -- app public` → **no results**.
- `git log --all -S "apple-mobile-web-app"`, `-S "mobile-web-app"`, `-S "standalone"` → **no results**.
- No `app/manifest.ts`, no `public/manifest.webmanifest`, no `<link rel="manifest">`.
- No `<meta name="apple-mobile-web-app-capable">`, no `<meta name="mobile-web-app-capable">`,
  no `apple-mobile-web-app-status-bar-style`, no `<meta name="theme-color">`.
- `app/layout.tsx` currently emits only: favicon/icon (`/logo.svg`), apple touch icon
  (`/apple-touch-logo.png`), OG image `/dashboard.png`. No `viewport` export exists.

**Root cause of "opens like a bookmark in Brave":** iOS/Android only launch a home-screen shortcut
in standalone (app-like) mode when the site declares `display: standalone` (manifest) and/or
`apple-mobile-web-app-capable`. Ledger declares neither → Safari/Brave treat the shortcut as a plain
bookmark and open it in the browser. **This config has never existed**, so the "it broke after the
logo commit" attribution is almost certainly a mis-remembering: the logo commit
(`032af1b` "feat: monogram logo everywhere", 2026-08-09, part of `docs/P4-A.md`) only changed
`app/layout.tsx` icons metadata, `public/logo.svg`, `app/favicon.ico`, and added
`public/apple-touch-logo.png`. It touches **no** manifest/meta. Victor confirmed separately that
3 different Vercel deployments all "opened Brave" — consistent with this never having been wired.

### 3.2 Asset inventory (all present and sized correctly)
- `public/apple-touch-logo.png` — **180×180 PNG, RGB** (correct size for iOS home-screen icons).
- `public/logo.svg` — monogram L (viewBox `438 388 1323 1323`, glyphs A/B, `#F97316`).
- `app/favicon.ico` — 7406 B (the 2026-08-09 monogram version).
- `public/dashboard.png` (1366×768) — the OG share image (dark dashboard screenshot).
- `public/mobile.png` (828×1792).

### 3.3 OG vs apple-touch — two different mechanisms (the share "issue" is actually the standard setup)
- **iOS "Share" → link preview** reads the **Open Graph image** (`openGraph.images`, currently
  `/dashboard.png`). This is why IMG_4828 shows the dark dashboard thumbnail. → This is the share
  preview Victor is commenting on.
- **iOS "Add to Home Screen" icon** reads the **apple-touch-icon** (`/apple-touch-logo.png`). This
  already works (IMG_4829/4830).
- So today: share preview = dashboard screenshot; home icon = black-L logo. **This is the normal
  arrangement for a PWA** — but Victor may want the share preview to be the logo instead (or the
  logo + dashboard). **Decision required, not assumed.**

### 3.4 Phase 4 owns "full PWA" — scope tension to surface
`PHASES.md` Phase 4 lists PWA (manifest, service worker, offline viewing) as a deliverable. Victor
wants the **standalone launch + correct icons** fixed NOW (it affects his daily use). Manifest +
apple meta is small and satisfies "opens standalone"; **service worker / offline / install prompt
stays Phase 4**. Recommend: do the standalone config now, explicitly leave SW/offline for Phase 4.

---

## 4. Fix plan outline (for the new session — refine, get approval, then execute)

1. **Add a Web App Manifest** (`app/manifest.ts` preferred; Next 16 app router convention):
   - `name: "Ledger"`, `short_name: "Ledger"`, `description` (reuse layout description).
   - `start_url: "/dashboard"` (matches the URL users add; `/` redirects to `/sign-in` when logged
     out). Verify against IMG_4829 (`/dashboard` was what got added).
   - `display: "standalone"`, `background_color` (dark, match `--color-bg-base`/default theme),
     `theme_color`.
   - `icons`: include `apple-touch-logo.png` (180×180) — check whether a 512×512+ PNG is needed for
     some install surfaces; if only 180 exists, decide whether to export a 512 from the SVG.
   - Re-read `node_modules/next/dist/docs/` for the manifest file convention before writing (per
     `AGENTS.md` "This is NOT the Next.js you know").
2. **Add iOS meta** so Safari launches standalone even without full install:
   - `<meta name="apple-mobile-web-app-capable" content="yes">`
   - `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">` (match dark
     UI) or `black`.
   - `<meta name="apple-mobile-web-app-title" content="Ledger">`
   - In Next this is done via a `viewport` export / `<head>` — confirm the Next 16 mechanism in the
     docs before writing.
3. **Share/OG decision** — ask Victor (blocking question in §5): keep OG = dashboard screenshot
   (recommended, best for social/link previews) vs switch to the logo. Do NOT change without his
   answer. Optionally add `twitter` card metadata if he wants polish.
4. **Verify on a real device** (Victor's iPhone + Brave): delete + re-add the home-screen icon, tap
   it, confirm it opens standalone with no browser chrome and preserves zoom. Also verify a
   fresh-logged-out deep link (`/sign-in`) behaves sanely in standalone mode.
5. **Register PWA icon/install surface only if trivial**; leave service worker + offline entirely to
   Phase 4 (explicit scope cut).

### Phase-3-gate note
Closing the Phase 3 gate does **not** require any of this (nothing above is in the Phase 3 gate
checklist). Recommended order: close Phase 3 gate first, then run this webapp session, then start
Phase 4. Do not let this block the gate close, and do not scope-creep this work into Phase 3.

---

## 5. Second logged issue — Clerk `createRouteMatcher` deprecation (fix later, not blocking)

- **Warning seen in dev:** `createRouteMatcher` is deprecated, will be removed in a future major
  release; Clerk recommends **resource-based auth checks** (move `auth()`/`auth.protect()` into each
  page/layout/route/Server Function) instead of middleware path matching.
- **Current usage:** `proxy.ts` (the app's only middleware, replacing `middleware.ts` per
  `AGENTS.md` §1.3) uses `clerkMiddleware` + `createRouteMatcher([...])` + `auth.protect()` on 7
  protected paths.
- **Also relevant:** the app's protected pages/layouts **already** enforce auth inside
  `app/(app)/layout.tsx` (`await auth()` → `redirect('/sign-in')`), so the middleware check is
  partially redundant — resource-based checks are the direction the codebase is already heading.
- **Action for the future session:** read the Clerk migration guide (URL in §0), decide whether to
  drop `proxy.ts` route matching entirely (rely on layout-level checks) or keep a minimal proxy,
  and remove the deprecated call. **Do not bundle this into the webapp fix session** unless trivial;
  it is tracked here so it is not lost. Migrations guide:
  https://clerk.com/docs/guides/development/upgrading/upgrade-guides/migrate-from-create-route-matcher

---

## 6. Other context a new session needs

- **Page titles already changed 14/08/2026** (separate, done): root layout title template is now
  `"%s — Ledger"` (pages show "Dashboard — Ledger", "Transactions — Ledger", etc.; landing keeps the
  long title). Files touched: `app/layout.tsx` (template), `app/(app)/analytics/page.tsx`,
  `app/(app)/transactions|budgets|goals|recurring|settings|settings/categories/page.tsx` (now server
  pages with metadata), `app/(app)/dashboard/page.tsx` split into
  `components/dashboard/dashboard-view.tsx`, `app/(app)/transactions/[id]/page.tsx` +
  `app/(app)/goals/[id]/page.tsx` (server pages, `await params`). **All uncommitted** along with the
  `NOTES.md` 14/08 entry.
- **Working tree is dirty** (uncommitted): title work above + `NOTES.md` + untracked
  `lib/supabase/simon_august_trsx.csv`. Do not stage/commit unrelated changes without Victor.
- **Rules to respect:** `AGENTS.md` (metadata/`metadata` is Server-Component-only in Next 16; no
  `middleware.ts`, use `proxy.ts`; tokens not hex; Turbopack `next dev`; surgical changes; gate
  discipline). `node_modules/next/dist/docs/` is the authority for Next 16 APIs.
- **Test device note:** Brave on iOS does not offer "Add to Home Screen" (Victor). Home-screen
  shortcuts are added via **Safari's** share sheet; the shortcut then launches in the OS default
  browser unless webapp config is present. Verification should cover both Safari-add + default-browser
  launch.
