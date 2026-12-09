# MyRoom — Antigravity Handoff

**Project:** MyRoom — "your space, your people, your noise"
**What it is:** a nostalgic-yet-modern social app fusing classic MySpace + Facebook with TikTok-style vertical video ("Reels"). This file is the complete briefing: current state, architecture, everything done, everything not done, and the launch plan. **Nothing in this file is aspirational — statuses are real and QA-verified on 2026-12-08.**

**Owner's intent (verbatim in spirit):** make it **legitimate — a site/app real-world people can use — and launch it, preferably for free.**

---

## 0. Paste-ready prompt for Antigravity

> You are taking over **MyRoom**, a social app blending MySpace nostalgia, Facebook feed, and TikTok-style reels. The product prototype is feature-complete and QA-passed as a **fully client-side app** (`app/` + single-file `myroom-app.html`). Your job: **productionize and launch it**. Concrete goals:
> 1. Extract the client-side demo into a **real multi-user product**: server-side accounts (hashed passwords, sessions), a database, server-persisted Pins/rooms/MyFamily/guestbook, and the existing UI rewired to APIs.
> 2. **Launch for $0** if possible: GitHub Pages for the static demo (Route A) + a free host (Render/Koyeb) + free managed Postgres (Neon) or libSQL (Turso) for the real app (Route B). See §7. SMS phone login is *not* free — keep phone as profile field unless the owner approves Twilio.
> 3. Respect hard constraints: **Chase Dillard is the first friend of every user** (Tom analog), posts are called **Pins**, **Top 3** module + **Top 8**, **MyFamily** roles with Public/Private visibility, **Room Studio** freeform MySpace-style customization, profile music connectors (Apple Music / Spotify / Amazon Music / YouTube Music).
> 4. Do not regress the offline single-file build until the backend replaces it; keep `myroom-app.html` as the public demo artifact.
> 5. Replace all demo-grade client-side hashing and "sanitizers" with real server-side security (§8).
> See `MYROOM_HANDOFF.md` (this file) for the full state and gotchas.

---

## 1. Brand (do not redesign without owner sign-off)

- **Name:** MyRoom. **Tagline:** your space, your people, your noise.
- **Logo:** faithful recreation of the user's MySpace reference (`uploads/IMG_0582.jpeg`, 648×365). Silver **stepped people** (three heads over three dome-capped bodies over a staircase base) on a blue gradient field; soft rounded lowercase *myroom* wordmark (**Fredoka 500**, letter-spacing −2.2%, converted to SVG paths — real outlines, not font text).
- **Measured reference values:** gradient `#1F6EB6` → `#214C9A`; silver stops `#F7F4F2/#DEDBDA/#B5B3B2`; heads `#FBF9F7/#E2DFDE/#C3C1C0` with 1.9px keyline `#1F6EB6`; x-height 56 ≈ stroke 14 (ratio .25, we landed .237); icon bbox 118×136.
- **Recreation fidelity:** 0.985 silhouette IoU via connected-component tracing + coordinate-descent fitting (`logo/build_logo.py`). Don't eyeball-tweak it.
- **Palette:** MySpace Blue `#1F6EB6` · Deep Blue `#214C9A` · Silver `#E7E4E3` · Night `#0D0B14` · Hot Pink `#FF5EA8` · Violet `#7B4DFF` · Aqua `#37E0C8`. Warm paper `#F4F1EC` UI background. Type: **Fredoka** (brand voice) + **Nunito** (UI).
- **Assets:** `assets/` — primary lockup (SVG/PNG), transparent, ink-blue, icon, app icon, favicon (192), brand sheet (`myroom-brand-sheet.png`), favicon embedded inline in `index.html`.
- **Brand rules:** gradient behind the silver lockup; icon alone for avatars/tiles; never recolor/respace the wordmark.

---

## 2. Current state — what exists and works (verified 2026-12-08)

A **client-only prototype**, feature-complete vs. the owner's brief, running on a local static server (port 8357) and as a 1.16 MB single-file offline build (`myroom-app.html`). **QA: Playwright suites pass with zero console/page errors** (desktop 1440×900, mobile 390×844, `file://` single-file).

### Feature checklist (owner's asks → status)

| Ask | Status | Notes |
|---|---|---|
| MySpace+FB+TikTok blend | ✅ | Home feed, Reels (wheel/swipe/dbl-tap like/auto-advance), Explore, Messages |
| Logo echoes MySpace reference | ✅ | See §1; `js/logo.js` inline SVG |
| Freeform MySpace-like profile customization | ✅ | **Room Studio**: 9 presets (Classic 2006 ✦, Glitter Bomb, Aqua Bliss, Sunset Blvd, Midnight Chrome, Lime Sherbet, Hot Topic 2005, Bubblegum MySpace, Clean Slate), custom base color, image URL paste **or upload** (canvas downscale ≤1280px, JPEG q0.82), 9 SVG tile patterns (stars/hearts/dots/checker/stripes/skulls/sparkles/grid/plaid), text+accent colors, 8 fonts (incl. Comic Sans), Rounded/Bevel '04/Borderless modules, Glitter/Glow/Sparkle-cursor toggles, **raw HTML + CSS injection** (see gotcha in §8), visitor-preview toggle, save/reset. |
| Top 3 friends you talk to | ✅ | Ranked by pings this month, gradient meters (Riley: zoe 212 / dev 187 / kayla 96; Chase: zoe 88 / sam 64 / kayla 51). Lives on Top-8 tab; quick-message buttons. |
| Top 8 (original algorithm) | ✅ | Ranked grid w/ crown; Chase is #1 for everyone; original left-rail "Top Friends" preserved. |
| Music on profile + connect Apple Music / Spotify / Amazon Music / YouTube Music | ✅ **simulated** | "Connect" opens brand-styled OAuth modal (permissions copy, honest "demo — nothing leaves your browser"); linking sets player badges + lets you set the profile song by tapping playlist songs. **Music connections are NOT real** — no MusicKit/Spotify SDK wired; needs developer accounts + OAuth (§8). |
| Chase Dillard = owner/first friend, his photo | ✅ | Chase's photo embedded as base64 JPEG (`js/photo.js`, 99 KB b64), shown as his avatar everywhere; OG purple/starfield theme w/ glow+glitter; `EVERYONE/4.7M/∞/1` stats; founder pins in feed; default inbound ping; friends-with-everyone identity. **Consent checkbox for his friendship is mandatory at signup.** |
| Pins = posts (brand) | ✅ | Composer says "Pin it 📌"; feed renders Pins; trends include #MyTop3; guestbook/comments all re-skinned. |
| MyFamily roles + Public/Private | ✅ | 19 roles (Mom…Chosen Family), color chips; link members to in-network users or off-network names; **Public/Private** toggle; private visitors see a locked note, never names; add/remove with role + handle link; persisted to localStorage. |
| Email + password signup w/ optional phone login | ✅ **client-side** | Signup (name, handle auto-suggest, email, password w/ strength meter+8chars+digit, confirm, mandatory Chase consent, optional phone, masked input); login via **email or phone**; demo account **`riley@myroom.app` / `demo-2004`** (auto-seeded). Sessions via localStorage. **Not real auth — djb2 client hash (§8).** |
| Works offline / zero network | ✅ | Single file, fonts+photo as data URIs; preview iframe blocks external assets anyway |
| No external assets | ✅ | All images are hand-built SVG scenes + procedural avatars; logo inline SVG |

### Run / build / test (all verified)

```bash
# serve the editable app (running now on port 8357)
cd /home/user/app && python3 -m http.server 8357

# rebuild single-file build after edits
python3 /home/user/tools/build_single.py    # writes /home/user/myroom-app.html (~1.16 MB)

# QA (needs the server on 8357 for qa-v2; single-file suite uses file://)
node /home/user/qa-v2.js       # full flows, asserts QA-PASS, zero console errors
node /home/user/qa-single.js   # file:// smoke test
node /home/user/qa-hero.js     # screenshot refresh
```

Demo creds (auto-seeded): **riley@myroom.app / demo-2004**, phone login mode: **3175550134** / `demo-2004`.

---

## 3. Architecture (client-side prototype)

`app/index.html` → boots splash (classic progress bar + Fredoka logo draw-in), then `#authGate` (signup/login) then the app shell. Views, all in one page, hash-routed (`#home|#reels|#room|#explore|#messages`):

- **`js/logo.js`** — the logo as inline SVG (`window.MYROOM_LOGO_SVG`).
- **`js/photo.js`** — Chase's photo as base64 data URI (`window.CHASE_PHOTO`).
- **`js/data.js`** — `DB` IIFE: `users` (incl. `chase`), `songs` (incl. `chasetheme`), `pins` (was `posts`), `reels`, `trends`, `guestbook` + `chaseGuestbook`, `moods`, `conversations` (chase is `c0`, unread), `autoReplies`, `explore`, `exploreTags`, `top8` (chase first), **`top3`**, `interests`, `meProfile`, **`chaseProfile`**, `blings`, `playlists`, **`musicServices`** (spotify/apple/amazon/youtube w/ colors+desc), **`defaultServices`**, **`familyRoles`**, **`roleClass`**, **`defaultFamily`**, **`roomThemes`** (9 presets w/ swatches+patterns), **`roomFonts`** (8 stacks). Exports them all.
- **`js/scenes.js`** — `Scenes.make(kind)`: 14 hand-built SVG scenes (sunset/skate/nightdrive/band/books/…), `Scenes.avatar(id)`: procedural gradient+emoji avatars; chase mapped to gold/👑 fallback (photo wins via `avatar()`).
- **`js/app.js`** (~1,750 lines, IIFE): icons → `svgIcon()` helper; `state` (route, liked/saved/following sets, roomTab, roomUser, visitorPreview, mePhoto, guestbooks map, family/services/theme maps); auth (gate render/wire, signup/login, session restore, demo seeding); home feed + composer ("Pin it 📌"); reels (wheel throttle 650ms, 56px swipe, dbl-tap like 320ms, 12s auto-advance, progress bars, spin disc); Room (subject resolution via `roomSubject(id)` — me/chase/generic fallback; `roomTop8/Top3`, `roomGuestbook`, `familyFor`, `persistFamily`, `applyRoomTheme` theming engine); **Room Studio** (`customizeHTML`, `wireCustomize`, live restyling, `sanitizeHTML`); MyFamily CRUD + visibility; music service connect modal; toasts; `init()` session-aware boot + global delegation (`[data-room-user]` nav, `[data-logout]`).
- **`css/app.css`** (~1,140 lines): design tokens (`--blue-600` etc.), header (brand gradient bar), sub-grids, room theming (`.themed`, `.room-pattern` absolute SVG-tile layer, `.room-glitter/.room-glow/.room-bevel/.room-borderless` modifiers, `.spark` sparkle-cursor keyframes), gate styles, and all v2 components (auth, services, family, studio, top3).
- **State persisted to localStorage:** `myroom-accounts-v1`, `myroom-session-v1`, `myroom-services-v1`, `myroom-family-v1`, `myroom-profile-song-v1`, `myroom-room-theme-v1` (room theme is singles-per-browser; the engine supports per-room but "me" is what persists).
- **Auth model (demo):** djb2 string hash + sessionStorage-ish flag in localStorage; passwords **not** real; login modes email/phone both hit same check; demo account auto-seeded on first run.

**Gotchas already handled (don't re-break):**
- CSS `[hidden]` was overridden by author `display:flex` — `.auth-form[hidden]{display:none!important}` now in place; keep it.
- `url()` inside inline-style attributes must use single quotes (data URIs contain parens) — see `resolveTheme`.
- Room theme must not leak into the browser chrome or other views; theming is scoped to `#view-room` via CSS classes + `applyRoomTheme()`.
- Guestbook for non-me rooms is synthesized in-memory (`roomGuestbook`), not persisted.
- `avatar('me')` prefers `state.mePhoto` (user photo post-signup, in theory) else procedural.

---

## 4. Repo inventory

| Path | What |
|---|---|
| `myroom-app.html` | ⭐ Single-file offline build (1.16 MB) — the public demo artifact |
| `app/` | Editable project: `index.html`, `css/app.css`, `js/{app,data,scenes,logo,photo}.js`, `fonts/` (7 TTFs: Fredoka 500/600/700, Nunito 400/600/700/800) |
| `assets/` | Logo system (primary/transparent/ink-blue SVG+PNG, icon, app icon, favicon 192, `myroom-brand-sheet.png`) |
| `logo/build_logo.py` | Vector logo generator (fontTools → SVG paths) |
| `tools/build_single.py` | Inline-CSS/JS/fonts/photo → `myroom-app.html` |
| `qa-v2.js`, `qa-single.js`, `qa-hero.js` | Playwright suites (`npm i playwright` already in `node_modules/`) |
| `screenshots/` | QA PNGs of every flow (`v2/01…21`, `home.png`, `chase-room.png`, …) |
| `uploads/IMG_0582.jpeg` | User's MySpace logo reference (brand source of truth) |
| `uploads/IMG_0081.jpeg` | Chase Dillard's photo (embedded optimized as 640² into `photo.js`) |
| `README.md` | Run instructions, feature list, brand section, demo creds |
| `node_modules/` | Playwright only — **exclude from any package you send** |
| `package.json` | Declares playwright devDep (playwright@1.49.0) |

Environment: Python 3.13.18 (PIL 13.0.0, cairosvg 2.9.1, fonttools), Node 20.20.2, ImageMagick 7.1.1-43, no ffmpeg. **The sandbox preview iframe blocks external network resources** — keep everything self-contained until a real host/CDN exists.

---

## 5. Known bugs / debt (fix before multi-user launch)

1. **`sanitizeHTML` is insufficient for multi-user use.** It strips `<script>/<iframe>/<object>/<embed>/<link>/<meta>/<base>/<form>` + inline `on*` handlers, but CSS is injected **unsanitized by design**. In a shared world this is stored-XSS-by-CSS (exfil via `background:url()`). Replace with server-side allowlist (e.g. DOMPurify + a CSS scoping transform) or drop raw CSS for arbitrary users.
2. **All "auth" is client-side theatre.** djb2 hashes in localStorage; anyone can forge a session. Needs real server auth (§8).
3. **Signup handle vs. name UX** auto-slugs on name input until user edits handle directly (fine), but there's no availability check against a real registry.
4. **Music connectors are cosplay.** The modal explicitly says demo; but for launch either (a) label forever as "fake import for vibes" and track it honestly, or (b) wire real OAuth (§8). Don't ship half-OAuth that silently fails.
5. **Top 3 "pings" are fabricated seeds** (`DB.top3`), not analytics. Real metric needs message/reply counters.
6. **Theme persistence is singleton-per-browser** (`myroom-room-theme-v1`); room themes for other users are defaults. Needs per-room rows in DB.
7. **No input validation beyond length caps** (e.g. `gbInput` 140 max, `famName` 48) — fine for demo, insufficient for API.
8. **Accessibility debt:** custom toggles are real checkboxes (good), but Room Studio is a lot of color-only affordances; icon-only buttons need `aria-label` audits; contrast in themed rooms depends on owner's inline colors (acceptable by design, but the defaults must pass AA).
9. **Layout constraints:** theme grid 5-col → 3-col at 720px; `.fam-add` collapses to 1-col under 720px; bottom nav has 6 items and is tight under 360px. Test on real phones.
10. **Splash screen assumes `MYROOM_LOGO_SVG` is present** — if logo.js fails to load, app still boots (gate renders) but boot logo is blank. Add a guard if you touch boot code.

---

## 6. What "done" looks like for launch (acceptance criteria from the owner)

- [ ] A person who never heard of MyRoom signs up with email (password + optional phone), lands in a working room, and expects to come back.
- [ ] Logins are secure; passwords hashed server-side; sessions expire; HTTPS only.
- [ ] Pins persist and are visible to others; rooms/themes/family persist server-side and are per-account.
- [ ] Guestbook signs persist; Top 8/Top 3 computed from real interaction data.
- [ ] Chase Dillard (owner account) exists, first-friends everyone automatically, cannot be unfriended silently.
- [ ] Music connectors are either real (OAuth) or honestly labeled; no silent failure.
- [ ] Basic trust & safety: report/block, content flagging or at least TOS+moderation contact; privacy policy + terms; data export/delete on request.
- [ ] Performance budget: single-file demo is 1.16 MB — for the real site, split bundles, lazy-load images, aim < 200 KB initial JS/CSS gzipped, keep Lighthouse ≥ 90 mobile.
- [ ] Legal footer: © MyRoom, Privacy, Terms, Contact (owner wants this to be *legitimate*).

---

## 7. The launch plan (free-first, as requested)

**Route A — GitHub Pages demo (public, $0, today-ish)**
1. `git init && git add -A && git commit -m "MyRoom v1+v2 demo"`
2. Create public GitHub repo `myroom` (user must create it — Antigravity has no GitHub access unless granted).
3. `git push`; repo Settings → Pages → Deploy from branch `main` `/(root)`.
4. Hit `https://<user>.github.io/myroom/` → public demo with fictional content. (Account data stays visitor-local — label it "Demo".)

**Route B — Real multi-user launch (free tier)**
1. Same repo, add `/server` (Node 20 + Express or Hono), `render.yaml`, `Dockerfile`.
2. Host: **Render** free web service (sleeps on idle; ~50s cold start; fine for v1) *or* **Koyeb** free (one service, no spin-down currently). **Avoid** Railway (trial-only), Fly.io (paid now), Vercel serverless (no persistent disk; pair with Turso if chosen).
3. DB: **Neon** free Postgres (0.5 GB, branching; pick this for sanity) or **Turso** free libSQL (edge SQLite; pick if you want SQLite semantics).
4. Env vars (Render dashboard): `DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV=production`, `APP_URL`, `SMTP_URL` (SendGrid free 100/day or Resend free 100/day) and optionally `TWILIO_*` (paid; skip for free launch).
5. HTTPS/custom domain: free subdomain ships with Render; custom domain = paid (~$10-15/yr at Cloudflare/Namecheap). Not required for "legitimate v1".
6. CI: GitHub Actions — install, `node --check`, run Playwright against preview deploy, block merge on failure.
7. Email verification: SendGrid/Resend + a signed double-opt-in flow; gate posting until verified (optional flag `REQUIRE_VERIFIED`).
8. SMS login: **not free.** Ship phone login as gated behind env flag; until Twilio exists, phone stays profile-only. Do not fake SMS codes client-side.
9. Monitoring: **UptimeRobot** free (HTTPS ping every 5 min) to defeat Render sleep for launch day; Render logs + Neon metrics are free and enough for v1.

**Route C — VPS (optional)** — $4-6/mo droplet/linode if owner gets one; Caddy + single Docker container + SQLite volume; same code as B. Simpler long-term, costs money.

**Real-world readiness gaps to close on Route B:** privacy policy, ToS, cookie/privacy banner, age gate (13+/COPPA), moderation/report flow, rate limiting (Redis or express-rate-limit + Postgres buckets), security headers (CSP/HSTS/X-Frame), CSRF (SameSite=Lax + token), input validation (zod), file-upload pipeline for theme backgrounds (currently inline base64 in localStorage — move to S3/R2 free tier, e.g. Cloudflare R2 10 GB free), moderation queue for guestbook/pins, account deletion endpoint (GDPR), backups (Neon point-in-time free on paid; else nightly `pg_dump` cron to R2 free).

**Estimated effort to legitimate public beta on free tier:** 2–4 focused days (backend extraction + auth + schema + deploy + legal footer). Music OAuth adds 1–2 days per provider plus app-review time.

---

## 8. Productionization skeleton (what to build next)

**Suggested stack:** Node 20 + Express (or Hono) + Postgres (Neon) via `pg`/`drizzle`; sessions in DB (not JWT-in-localStorage); `argon2` or Node `crypto.scrypt`; `zod` validation; `helmet`; `express-rate-limit`; DOMPurify server-side; `nanoid` ids; `morgan` logs; `render.yaml` Blueprint; `Dockerfile` optional.

**Minimal schema:**

```sql
users(id, handle citext unique, name, email citext unique, phone_e164 unique nullable,
      pass_hash, created_at, verified_at, photo_url, role('owner'|'member')) -- Chase = 'owner'
follows(follower_id, followee_id, created_at, primary key(follower_id, followee_id))
sessions(id, user_id, expires_at, created_at, user_agent, ip)
pins(id, user_id, text, media_kind, media_json, mood, song_id, created_at)
likes(user_id, pin_id, primary key(user_id, pin_id))
comments(id, pin_id, user_id, text, created_at)
saves(pin_id, user_id, primary key(pin_id, user_id))
guestbook_entries(id, room_user_id, author_id, text, created_at, reply_by, reply_text)
family_members(id, owner_id, name, role, linked_user_id, sort_order)  -- visibility is account-level
accounts(id) -- add: family_visibility enum('public','private') default 'public'
room_themes(owner_id, json, updated_at)
rooms(owner_id, mood, profile_song_id, blurb_html, updated_at)
themes/uploads(id, owner_id, kind('avatar'|'room_bg'), url, size, mime, created_at)
music_connections(user_id, provider, provider_user_id, scope, token_enc, expires_at)
reports(id, reporter_id, target_type, target_id, reason, created_at)
```

**Wire-up order:** (1) signup/login/logout/me + Chase auto-friend seed, (2) pins CRUD + feed, (3) rooms read/write + theme persistence, (4) family CRUD + visibility, (5) guestbook, (6) top3 from real counters, (7) music OAuth (Spotify first — easiest dev sandbox), (8) uploads, (9) moderation/report, (10) email verify.

**Mapping from current code:** `js/app.js` `state` → server-rendered or fetch-hydrated; `DB` → seed SQL (Chase + demo users marked `is_demo`); `pins/reels` streams → `GET /api/feed?cursor=`; `Room Studio` → `GET/PUT /api/me/theme` with server-side DOMPurify for HTML and scoping for CSS (or drop raw CSS v1 launch). The CSS/markup of the client can be largely kept; swap localStorage calls for `fetch` + optimistic updates.

---

## 9. Music services — the honest options

- **Spotify** — easiest: dev dashboard, Authorization Code + PKCE, scopes `user-read-recently-played user-top-read user-library-read`. Requires redirect URI HTTPS (Render subdomain works) — no app review for these read-only scopes.
- **YouTube Music** — it's YouTube Data API under the hood; needs OAuth consent screen verification for sensitive scopes or keep it in testing mode (100 users cap).
- **Apple Music** — **MusicKit**; requires Apple Developer **paid** account ($99/yr) — earliest hard paywall.
- **Amazon Music** — Amazon Login + Music SDK; approval needed; most friction.
- **Free-tier launch guidance:** ship Spotify real (free dev account) + YouTube (testing-mode quota) + keep Apple/Amazon as "coming soon" *or* fully fake-labeled "Demo Connect — simulated". Never green-check a service that isn't connected.

---

## 10. Assets you get in the bundle

- `MYROOM_HANDOFF.md` (this file), `README.md`, `myroom-app.html`, `app/` (full source), `assets/` (logo system), `logo/build_logo.py`, `tools/build_single.py`, `qa-v2.js`, `qa-single.js`, `qa-hero.js`, `screenshots/` (visual reference for every flow), `uploads/` (Chase's photo + original MySpace reference).
- **Exclude:** `node_modules/`, `.cache/`, `.npm/`, `package-lock.json` can stay. Re-`npm i -D playwright` on the new machine and `npx playwright install chromium`.

*Sign-off state: v1+v2 prototype complete and QA-green; brand approved by owner; all owner-requested features implemented client-side; production backend + real launch is the remaining 20% that makes it real.*
