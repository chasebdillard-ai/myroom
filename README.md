# MyRoom 🏠

**Your space, your people, your noise.**

- **Live Multi-User App (Route B — Render + Neon Postgres):** https://myroom-f3k1.onrender.com
- **Public Static Demo (Route A — GitHub Pages):** https://chasebdillard-ai.github.io/myroom/
- **Standalone Offline Build:** https://chasebdillard-ai.github.io/myroom/myroom-app.html
- **Deploy Your Own ($0):** See [`DEPLOYMENT.md`](DEPLOYMENT.md)

A nostalgic-yet-modern social app that fuses the golden era of MySpace and Facebook with a TikTok-style vertical video feed — powered by a real multi-user Express + PostgreSQL backend, while still shipping a zero-network single-file offline build (`myroom-app.html`).

---

## What's in the box

| File | What it is |
|---|---|
| **`myroom-app.html`** | ⭐ The whole app in a **single file** (~1 MB). Double-click it, preview it, or host it anywhere. Fonts and the logo are embedded. |
| **`app/`** | The same app as a clean, editable project (`index.html`, `css/`, `js/`, `fonts/`). Serve this folder to run it. |
| **`assets/`** | Logo files: SVG + PNG in every variant, plus the brand sheet. |
| **`logo/build_logo.py`** | The generator that draws the logo as vector geometry (fonts → SVG paths). Re-run it to tweak. |
| **`tools/build_single.py`** | Rebuilds `myroom-app.html` from `app/` (inline CSS/JS/fonts/photo as data URIs). Run after any edit. |
| **`qa-v2.js`** | Playwright QA suite — signup, login (email + phone), room, Top 3, MyFamily public/private, music connect, Room Studio, Chase's room, mobile. |
| **`qa-single.js`** | Smoke test for the standalone `myroom-app.html` (runs from `file://` with no server). |
| **`screenshots/`** | QA shots of every flow above. |

### Run the editable project

```bash
cd app
python3 -m http.server 8000
# open http://localhost:8000
```

---

## Accounts & the front door

MyRoom now has a real front door — the classic "logging back into 2006" wall:

- **Sign up free** with a name, handle, **email + password**, and an **optional phone number** if you'd rather log in by text. Password strength meter included; consent checkbox for your first friend is **mandatory**.
- **Log in** with email *or* phone + password. A seeded demo account is one tap away: **`riley@myroom.app` / `demo-2004`**.
- Accounts and sessions live in `localStorage` — nothing leaves the browser, no real email is sent, no real texts either. Clear site data to wipe the world.
- Every new member is automatically friended by **@chasedillard** — because Chase is the first friend of everyone here, exactly like Tom was for MySpace.

## The app

Five views, all interactive:

- **🏠 Home** — a classic feed with a composer that actually posts **Pins** (that's what we call posts), vibes (likes), comments in a slide-up sheet, saves, and share toasts. Left rail has your mini-profile and **Top Friends** (ranked, the original algorithm). Right rail has trending hashtags, birthdays, a "now playing in your room" cassette, and the golden **Chase Dillard — The First Friend** card.
- **▶️ Reels** — the TikTok layer. Scroll with the mouse wheel, arrow keys, or swipe. Auto-advance progress bars, **double-tap / double-click to like** (with the heart burst), follow buttons, comment sheet, spinning record, side action rail.
- **🏠 My Room** — the MySpace soul, and it's fully yours. Glittery cover, mood chip, stat counters, and seven tabs:
  - **About** — mood modules + a blurb with highlighter, interests, profile bling.
  - **Top 8** — ranked friend grid with a crown for #1, headed by the new **Top 3** module: *the people you actually talk to this month*, ranked by pings, with gradient meters. The Top 8 is who you show off; the Top 3 is who you talk to.
  - **Playlists** — your tapes, plus **Connect your music**: hook up **Apple Music, Spotify, Amazon Music or YouTube Music** (demo OAuth modal, honest "nothing leaves your browser" copy). Linked services set your profile song and show a badge on your player and your room. Tap any playlist song to make it your profile song.
  - **Photo wall** — procedural "disposable cam" shots.
  - **MyFamily** 👪 — add your people as Mom, Dad, Brother, Best Friend, Grandma, Chosen Family… link them to their MyRoom profile or keep them off-network. Toggle **Public** (anyone visiting sees them) or **Private** (visitors get a locked note instead of names).
  - **Guestbook** — working, signable.
  - **Customize** — the Room Studio, built to be *freeform like it's 2006*: 9 background presets (Classic 2006 ✦, Glitter Bomb, Aqua Bliss, Sunset Blvd, Midnight Chrome, Lime Sherbet, Hot Topic 2005, Bubblegum MySpace…), a base color picker, **paste your own image URL or upload your own background** (downscaled to fit), 9 tile patterns (stars, skulls, hearts, plaid…), text + accent colors, 8 fonts (yes, Comic Sans), Rounded / Bevel '04 / Borderless modules, glitter / glow / sparkle-cursor toggles, and **raw HTML + CSS** for the truly dangerous. Preview as a visitor, save everything, or reset to factory.
- **🧭 Explore** — a masonry grid of reels with view counts and tags.
- **💬 Messages** — conversation list + live chat, auto-replies included. Chase kept a seat in your inbox.
- **👑 Chase Dillard** — the owner profile. His room (`data-room-user="chase"`) has his real photo, glowing cover, founder modules, EVERYONE/4.7M/∞ stats, his own OG theme, and the whole vibe of a founder who answers to nobody. Every room links to him; he is friend #1 in every Top 8.

Everything is wired: likes toggle, follows toggle, composer pins, guestbook signs, comments, family CRUD with visibility lock, service connect/disconnect, theme save/reset — persisted to `localStorage` where it matters.

## How it looks

- **Brand blue bar** across the top — `#1F6EB6 → #214C9A`, straight from the reference.
- **Warm paper background** (`#F4F1EC`) so it feels like a living room, not a spreadsheet.
- **Two typefaces**: *Fredoka* for that soft rounded MySpace voice, *Nunito* for legible UI text.
- **Accent palette** pulled from 2004-online energy: hot pink, violet, aqua, amber.
- **All "photos" and "videos" are hand-built SVG scenes** — sunsets, skate spots, wet paint, night drives, band stages, desk setups, latte art, bookshelves, disco balls, clouds, campfires, synthwave grids. They're crisp at any size, weigh almost nothing, and never 404.
- **Avatars** are procedural gradient badges with an emoji — no stock photos needed.
- **Posts are Pins.** The composer pins, the feed is pins, the counter says pins — our thing, like Tweets.
- Respects `prefers-reduced-motion`, works down to 390 px wide, and has a mobile bottom nav with a floating create button and a My Room tab.
- **The whole demo runs offline** — one HTML file, zero network requests, fonts and photos embedded as data URIs.

---

## The logo

A faithful recreation of the MySpace mark you shared — the silver **stepped people** (three graduated heads over three dome-capped bodies with a staircase base), the blue gradient field, and the soft rounded lowercase wordmark — redrawn as clean vector geometry for **myroom**.

**Fidelity:** the mark was reconstructed by tracing the reference pixel-by-pixel (connected-component analysis + coordinate-descent fitting) to **0.985 silhouette IoU** — visually indistinguishable at any size.

**Wordmark:** after testing Nunito, Quicksand, Baloo, Varela Round and Fredoka against the reference glyphs (shape IoU + stroke-weight ratio), **Fredoka 500** won: correct single-story `a`, the distinctive rounded `y` tail, and a 0.237 stroke-to-x-height ratio vs. the reference's 0.250.

### Files

```
assets/
├── myroom-logo-primary.svg / .png      # Full lockup on blue (use this)
├── myroom-logo-transparent.svg / .png  # Lockup on transparency
├── myroom-logo-ink-blue.svg            # Blue wordmark, for light backgrounds
├── myroom-icon.svg / .png              # Square mark (social avatars)
├── myroom-icon-app.svg / .png          # Rounded-square (app icon)
├── myroom-favicon-192.png
└── myroom-brand-sheet.png              # Palette, clearspace, do/don't
```

### Palette

| Role | Hex |
|---|---|
| MySpace Blue | `#1F6EB6` |
| Deep Blue | `#214C9A` |
| Silver | `#E7E4E3` |
| Night | `#0D0B14` |
| Hot Pink | `#FF5EA8` |
| Violet | `#7B4DFF` |
| Aqua | `#37E0C8` |

**Rules of the room:** keep the blue gradient behind the silver lockup, use the icon alone for avatars/tiles, never recolor or re-space the wordmark. Full details on the brand sheet.

---

## Rebuilding the logo

```bash
cd logo
python3 build_logo.py     # regenerates assets/myroom-logo-primary.svg
```

`build_logo.py` converts Fredoka to SVG outlines with fontTools, so the wordmark is real vector paths — no font embedding required in the SVG.

---

*Built as a design + front-end prototype. All people, posts, songs, and rooms are fictional. The nostalgia is real.*
