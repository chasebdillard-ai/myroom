# MyRoom — $0 Launch & Deployment Guide

MyRoom ships with **both** launch routes in one repo, with zero paid infrastructure required for v1.

---

## Route A — Static Public Demo on GitHub Pages ($0)

The `.github/workflows/pages.yml` workflow automatically rebuilds `myroom-app.html` and deploys the static `app/` demo whenever you push to `main`.

1. Push this repo to GitHub (e.g. `https://github.com/<you>/myroom`).
2. In your GitHub repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Wait ~1 minute for the **Deploy Static Demo (GitHub Pages)** workflow to turn green.
4. Visit `https://<you>.github.io/myroom/` (labeled **Demo** in the header — visitor data stays in `localStorage`) or download `https://<you>.github.io/myroom/myroom-app.html` for 100% offline use.

---

## Route B — Real Multi-User App on Free Tier ($0)

Stack: **Node 22 + Express + Neon Free Postgres + Render (or Koyeb) Free Web Service**.

### Step 1: Create a free Neon Postgres database (0.5 GB free)
1. Sign up at [neon.tech](https://neon.tech) and create a project (`myroom`).
2. Copy the pooled connection string (`postgres://...neon.tech/neondb?sslmode=require`).

### Step 2: Deploy to Render (1-Click Blueprint) or Koyeb
**Option 1 — Render (1-Click Blueprint using `render.yaml`):**
1. Open the 1-click deploy link: https://render.com/deploy?repo=https://github.com/chasebdillard-ai/myroom
2. Render automatically reads `render.yaml`, generates `SESSION_SECRET`, and configures `RENDER_EXTERNAL_URL`.
3. Paste your two secrets when prompted:
   - `DATABASE_URL` — your Neon Postgres connection string from Step 1
   - `CHASE_INITIAL_PASSWORD` — your founder login password for `chase@myroom.app` (`@chasedillard`)
4. Click **Deploy Blueprint**. On first boot, MyRoom creates all tables and seeds **Chase Dillard (@chasedillard)** + the starter community (`SEED_DEMO_DATA=true`, or change to `false` for a clean world with Chase only).

**Option 2 — Koyeb Free Tier (no idle spin-down):**
1. Connect `chasebdillard-ai/myroom` in Koyeb → deploy using the included `Dockerfile`.
2. Set environment variables: `NODE_ENV=production`, `DATABASE_URL`, `SESSION_SECRET` (32+ random chars), `CHASE_INITIAL_PASSWORD`, `APP_URL`.

### Step 3: Optional Free Add-Ons
- **Keep Render awake on launch day ($0):** Add a free 5-minute HTTPS monitor at [uptimerobot.com](https://uptimerobot.com) pointing to `https://<your-app>/api/health`.
- **Email verification ($0, 100 emails/day):** Create a free [Resend](https://resend.com) or SendGrid SMTP key and set `SMTP_URL` + `EMAIL_FROM` (optionally set `REQUIRE_VERIFIED=true`).
- **Real Spotify OAuth ($0, PKCE):** Create an app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), add redirect URI `https://<your-app>/api/music/spotify/callback`, and set `SPOTIFY_CLIENT_ID` + `SPOTIFY_CLIENT_SECRET`. Without these keys, all music connectors stay honestly labeled **Demo Connect (simulated)**.
- **Phone / SMS login:** Intentionally disabled by default (`ENABLE_PHONE_LOGIN=false`) since SMS requires paid Twilio. Phone remains an optional profile field.

---

## Running & Testing Locally

```bash
npm install
npm run check          # Syntax-check all server & client JS
npm run test:api       # Run API + XSS/CSS sanitizer + privacy + GDPR test suite
npm run build:single   # Rebuild standalone offline myroom-app.html
npm run test:single    # Playwright smoke test on file://myroom-app.html
npm run test:e2e       # Playwright multi-user E2E test against live server
npm start              # Start local server on http://localhost:3000 (embedded SQLite)
```
