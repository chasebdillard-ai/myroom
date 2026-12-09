'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const multer = require('multer');
const { z } = require('zod');

const {
  generateId,
  generateToken,
  sha256,
  hashPassword,
  verifyPassword,
  encryptSecret,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  makeSessionMiddleware,
  requireAuth,
  requireCsrf,
  requireVerifiedIfEnabled,
  safeParseJson,
} = require('./auth');
const { sanitizeRoomHTML, sanitizeTheme, defaultTheme } = require('./sanitize');
const { onboardNewUser, defaultModulesFor } = require('./seed');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./mailer');
const { privacyHtml, termsHtml, contactHtml } = require('./legal');
const { parseMusicUrl, fetchTrackMetadata } = require('./music');

const FAMILY_ROLES = [
  'Mom', 'Dad', 'Stepmom', 'Stepdad', 'Sister', 'Brother',
  'Half-Sister', 'Half-Brother', 'Grandma', 'Grandpa', 'Aunt', 'Uncle',
  'Cousin', 'Best Friend', 'Partner', 'Spouse', 'Roommate', 'Chosen Family', 'Mentor',
];
const VALID_SONGS = new Set(['drive', 'paint', 'quiet', 'ember', 'glow', 'velvet', 'chasetheme']);
const VALID_MEDIA_KINDS = new Set([
  'sunset', 'skate', 'paint', 'nightdrive', 'band', 'desksetup',
  'latte', 'books', 'disco', 'clouds', 'campfire', 'synthwave', 'playlist',
]);
const MUSIC_PROVIDERS = new Set(['spotify', 'apple', 'amazon', 'youtube']);

const AUTO_REPLIES = [
  'wait, really?? tell me everything',
  'okay this is why you’re my favorite',
  'LMAO I’m crying at my desk',
  'adding it to the playlist immediately',
  '3am. you, me, the reels feed. it’s a date',
  'I just sent this to the group chat btw',
];

function normalizePhoneE164(raw) {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits[0] === '1') return `+${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  return null;
}

function relativeTime(iso) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days}d`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function detectImageMagic(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { mime: 'image/png', ext: 'png' };
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return { mime: 'image/gif', ext: 'gif' };
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    handle: u.handle,
    name: u.name,
    role: u.role,
    owner: u.role === 'owner',
    verified: u.role === 'owner' || Boolean(u.verified_at || u.verifiedAt),
    isDemo: Boolean(u.is_demo ?? u.isDemo),
    photoUrl: u.photo_url ?? u.photoUrl ?? null,
    tag: u.tag,
    location: u.location,
    mood: u.mood,
    moodEmoji: u.mood_emoji ?? u.moodEmoji ?? '🎧',
    ring: u.ring || null,
    profileSongId: u.profile_song_id ?? u.profileSongId ?? 'glow',
    createdAt: u.created_at ?? u.createdAt,
  };
}

function selfUser(u) {
  return {
    ...publicUser(u),
    email: u.email,
    phone: u.phone_e164 ?? u.phone ?? null,
    verifiedAt: u.verified_at ?? u.verifiedAt ?? null,
    familyVisibility: u.family_visibility ?? u.familyVisibility ?? 'public',
    blurbHtml: u.blurb_html ?? u.blurbHtml ?? '',
    modules: Array.isArray(u.modules) ? u.modules : safeParseJson(u.modules_json, []),
  };
}

async function getBlockedUserIds(db, userId) {
  if (!userId) return new Set();
  const rows = await db.all(
    'SELECT blocked_id AS uid FROM blocks WHERE blocker_id = $1 UNION SELECT blocker_id AS uid FROM blocks WHERE blocked_id = $1',
    [userId]
  );
  return new Set(rows.map((r) => r.uid));
}

async function computeTop3(db, ownerId) {
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const counts = new Map();
  const bump = (uid, weight = 1) => {
    if (!uid || uid === ownerId) return;
    counts.set(uid, (counts.get(uid) || 0) + weight);
  };

  // 1) Messages sent or received in last 30 days
  const msgRows = await db.all(
    `SELECT sender_id, recipient_id, COUNT(*) AS cnt
     FROM messages
     WHERE created_at >= $1 AND (sender_id = $2 OR recipient_id = $2)
     GROUP BY sender_id, recipient_id`,
    [cutoff, ownerId]
  );
  for (const r of msgRows) {
    const partner = r.sender_id === ownerId ? r.recipient_id : r.sender_id;
    bump(partner, Number(r.cnt));
  }

  // 2) Guestbook interactions in last 30 days
  const gbRows = await db.all(
    `SELECT room_user_id, author_id, COUNT(*) AS cnt
     FROM guestbook_entries
     WHERE created_at >= $1 AND (room_user_id = $2 OR author_id = $2)
     GROUP BY room_user_id, author_id`,
    [cutoff, ownerId]
  );
  for (const r of gbRows) {
    const partner = r.room_user_id === ownerId ? r.author_id : r.room_user_id;
    bump(partner, Number(r.cnt));
  }

  // 3) Pin comments on each other's pins in last 30 days
  const cmRows = await db.all(
    `SELECT p.user_id AS pin_owner, c.user_id AS commenter, COUNT(*) AS cnt
     FROM pin_comments c
     JOIN pins p ON p.id = c.pin_id
     WHERE c.created_at >= $1 AND (p.user_id = $2 OR c.user_id = $2)
     GROUP BY p.user_id, c.user_id`,
    [cutoff, ownerId]
  );
  for (const r of cmRows) {
    const partner = r.pin_owner === ownerId ? r.commenter : r.pin_owner;
    bump(partner, Number(r.cnt));
  }

  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  if (!ranked.length) return [];
  const out = [];
  for (const [uid, pings] of ranked) {
    const u = await db.get('SELECT * FROM users WHERE id = $1', [uid]);
    if (u) out.push({ userId: uid, user: publicUser(u), pings });
  }
  return out;
}

async function computeTop8(db, ownerId) {
  const slots = await db.all(
    `SELECT t.slot_index, u.*
     FROM top8_slots t
     JOIN users u ON u.id = t.friend_id
     WHERE t.owner_id = $1
     ORDER BY t.slot_index ASC
     LIMIT 8`,
    [ownerId]
  );
  const result = slots.map((r) => publicUser(r));
  const seen = new Set(result.map((u) => u.id));
  seen.add(ownerId);

  // Ensure Chase is #1 for non-owner accounts
  if (ownerId !== 'chase' && (!result.length || result[0].id !== 'chase')) {
    const chase = await db.get('SELECT * FROM users WHERE id = $1', ['chase']);
    if (chase) {
      const filtered = result.filter((u) => u.id !== 'chase');
      result.length = 0;
      result.push(publicUser(chase), ...filtered);
      seen.add('chase');
    }
  }

  // Fill remaining slots up to 8 from followed users then community directory
  if (result.length < 8) {
    const followed = await db.all(
      `SELECT u.* FROM follows f JOIN users u ON u.id = f.followee_id
       WHERE f.follower_id = $1 ORDER BY f.created_at ASC`,
      [ownerId]
    );
    for (const u of followed) {
      if (result.length >= 8) break;
      if (!seen.has(u.id)) {
        result.push(publicUser(u));
        seen.add(u.id);
      }
    }
  }
  if (result.length < 8) {
    const others = await db.all('SELECT * FROM users ORDER BY created_at ASC LIMIT 16');
    for (const u of others) {
      if (result.length >= 8) break;
      if (!seen.has(u.id)) {
        result.push(publicUser(u));
        seen.add(u.id);
      }
    }
  }
  return result.slice(0, 8);
}

function createApp({ db, uploadsDir, disableRateLimit = false } = {}) {
  const app = express();
  const rootDir = path.join(__dirname, '..');
  const appStaticDir = path.join(rootDir, 'app');
  const brandAssetsDir = path.join(rootDir, 'assets');
  const resolvedUploadsDir = uploadsDir || path.join(process.env.DATA_DIR || path.join(rootDir, 'data'), 'uploads');
  fs.mkdirSync(resolvedUploadsDir, { recursive: true });

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        frameSrc: [
          "'self'",
          'https://open.spotify.com',
          'https://embed.music.apple.com',
          'https://www.youtube-nocookie.com',
          'https://www.youtube.com',
          'https://music.amazon.com',
        ],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  app.use(compression());
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }
  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  // Rate limiting
  const skipLimit = disableRateLimit || process.env.DISABLE_RATE_LIMIT === 'true';
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => skipLimit,
    message: { error: 'Too many auth attempts. Please wait a bit and try again.' },
  });
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => skipLimit,
    message: { error: 'Whoa, slow down a second — rate limit hit.' },
  });

  app.use('/api', apiLimiter);
  app.use(makeSessionMiddleware(db));

  // Public uploaded images served from DB (survives Render/Koyeb ephemeral restarts) with strict headers
  app.get('/uploads/:filename', async (req, res, next) => {
    try {
      const fn = String(req.params.filename || '');
      if (!/^[a-z0-9_.-]+\.(jpg|jpeg|png|webp|gif)$/i.test(fn)) {
        return res.status(404).end();
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

      const row = await db.get('SELECT mime, data_b64 FROM uploads WHERE filename = $1', [fn]);
      if (row && row.data_b64) {
        const buf = Buffer.from(row.data_b64, 'base64');
        res.setHeader('Content-Type', row.mime || 'application/octet-stream');
        res.setHeader('Content-Length', buf.length);
        return res.end(buf);
      }
      const diskPath = path.join(resolvedUploadsDir, fn);
      if (fs.existsSync(diskPath)) return res.sendFile(diskPath);
      return res.status(404).end();
    } catch (err) {
      return next(err);
    }
  });

  // Shareable public room URLs (/@handle) with OpenGraph social preview tags
  app.get('/@:handle', async (req, res, next) => {
    try {
      const h = String(req.params.handle || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
      const u = h ? await db.get('SELECT handle, name, mood, tag FROM users WHERE handle = $1', [h]) : null;
      const escAttr = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
      const title = u ? `${u.name} (@${u.handle}) — MyRoom` : 'MyRoom — your space, your people, your noise';
      const desc = u ? `${u.mood || u.tag || 'Visit my room on MyRoom'} — sign my guestbook on MyRoom.` : 'The nostalgic social network rebuilt for now.';
      const targetHash = u ? `/#room/${encodeURIComponent(u.handle)}` : '/';
      res.type('html').send(`<!doctype html><html lang="en"><head>
<meta charset="utf-8"/>
<title>${escAttr(title)}</title>
<meta property="og:title" content="${escAttr(title)}"/>
<meta property="og:description" content="${escAttr(desc)}"/>
<meta property="og:type" content="profile"/>
<meta property="og:image" content="/assets/myroom-og.png"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:image" content="/assets/myroom-og.png"/>
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png"/>
<link rel="icon" type="image/svg+xml" href="/assets/myroom-icon-app.svg"/>
<meta http-equiv="refresh" content="0;url=${escAttr(targetHash)}"/>
</head><body><script>location.replace(${JSON.stringify(targetHash)});</script><p>Opening <a href="${escAttr(targetHash)}">${escAttr(title)}</a>…</p></body></html>`);
    } catch (err) {
      return next(err);
    }
  });

  // Legal pages (public, no login required)
  const modEmail = () => process.env.MODERATION_EMAIL || 'safety@myroom.app';
  app.get('/privacy', (_req, res) => res.type('html').send(privacyHtml(modEmail())));
  app.get('/terms', (_req, res) => res.type('html').send(termsHtml(modEmail())));
  app.get('/contact', (_req, res) => res.type('html').send(contactHtml(modEmail())));

  // Health & Config
  app.get('/api/health', async (_req, res) => {
    try {
      await db.get('SELECT 1 AS ok');
      res.json({ ok: true, dialect: db.dialect, timestamp: new Date().toISOString() });
    } catch (err) {
      res.status(503).json({ ok: false, error: 'Database unavailable' });
    }
  });

  app.get('/api/config', async (req, res) => {
    const spotifyConfigured = Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET);
    const seedDemo = process.env.SEED_DEMO_DATA !== 'false';
    const demoLoginEnabled = process.env.SHOW_DEMO_LOGIN === 'true'
      ? seedDemo
      : (process.env.NODE_ENV !== 'production' && seedDemo);
    res.json({
      mode: 'live',
      allowCustomCss: process.env.ALLOW_CUSTOM_CSS !== 'false',
      enablePhoneLogin: process.env.ENABLE_PHONE_LOGIN === 'true',
      requireVerified: process.env.REQUIRE_VERIFIED === 'true',
      demoLoginEnabled,
      smtpConfigured: Boolean(process.env.SMTP_URL),
      moderationEmail: modEmail(),
      musicProviders: {
        spotify: spotifyConfigured ? 'oauth' : 'demo',
        apple: 'demo',
        amazon: 'demo',
        youtube: 'demo',
      },
      csrfToken: req.session?.csrfToken || null,
      user: req.user ? selfUser(req.user) : null,
    });
  });

  /* ==================== AUTH ==================== */
  app.get('/api/auth/check-handle', async (req, res) => {
    const handle = String(req.query.handle || '').toLowerCase().trim().replace(/[^a-z0-9_]/g, '');
    if (handle.length < 3 || handle.length > 18) {
      return res.json({ available: false, reason: 'Handle must be 3–18 letters, numbers, or underscores.' });
    }
    const existing = await db.get('SELECT id FROM users WHERE handle = $1', [handle]);
    return res.json({ available: !existing, handle });
  });

  const signupSchema = z.object({
    name: z.string().trim().min(2, 'Give us at least 2 characters of name').max(48),
    handle: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,18}$/, 'Handle needs 3–18 letters, numbers or underscores'),
    email: z.string().trim().toLowerCase().email('That email looks off — double-check it').max(120),
    phone: z.string().trim().max(24).optional().nullable(),
    password: z.string().min(8, 'Password needs 8+ characters').max(128).refine((p) => /\d/.test(p), 'Password needs at least one number'),
    chaseConsent: z.literal(true, { errorMap: () => ({ message: 'You must accept Chase Dillard as your first friend 👑' }) }),
    ageConfirmed: z.literal(true, { errorMap: () => ({ message: 'You must confirm you are 13 or older to join MyRoom.' }) }),
  });

  app.post('/api/auth/signup', authLimiter, async (req, res, next) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid signup fields.' });
      }
      const { name, handle, email, phone, password } = parsed.data;
      const phoneE164 = phone ? normalizePhoneE164(phone) : null;
      if (phone && !phoneE164) {
        return res.status(400).json({ error: 'Phone should be 10 digits — like (317) 555-0134.' });
      }

      const dupEmail = await db.get('SELECT id FROM users WHERE email = $1', [email]);
      if (dupEmail) return res.status(409).json({ error: 'An account with that email already exists — try logging in.' });
      const dupHandle = await db.get('SELECT id FROM users WHERE handle = $1', [handle]);
      if (dupHandle) return res.status(409).json({ error: 'That handle is taken — try another.' });
      if (phoneE164) {
        const dupPhone = await db.get('SELECT id FROM users WHERE phone_e164 = $1', [phoneE164]);
        if (dupPhone) return res.status(409).json({ error: 'That phone number is already in use.' });
      }

      const userId = generateId('u_');
      const passHash = await hashPassword(password);
      const verifyRaw = generateToken(24);
      const verifyHash = sha256(verifyRaw);
      const now = new Date().toISOString();
      const first = name.split(/\s+/)[0];
      const defaultBlurb = `hi welcome to ${first}’s room ✿ <span class="hl">just moved in and decorating the walls.</span> sign the guestbook! <span class="tag">#NewRoom</span>`;
      const mods = defaultModulesFor({ mood: 'just moved in', mood_emoji: '✨', location: 'Somewhere nostalgic' });

      await db.transaction(async (tx) => {
        await tx.run(
          `INSERT INTO users (
            id, handle, name, email, phone_e164, pass_hash, role, is_demo, verified_at, verify_token_hash,
            photo_url, tag, location, mood, mood_emoji, ring, profile_song_id,
            blurb_html, modules_json, family_visibility, age_confirmed, created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
          [
            userId, handle, name, email, phoneE164, passHash, 'member', 0, null, verifyHash,
            null, '✨ new room, fresh paint', 'Somewhere nostalgic', 'just moved in', '✨', null, 'glow',
            defaultBlurb, JSON.stringify(mods), 'public', 1, now,
          ]
        );
        await onboardNewUser(tx, userId, name);
      });

      const appUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      sendVerificationEmail({
        to: email,
        name,
        verifyUrl: `${appUrl}/api/auth/verify?token=${encodeURIComponent(verifyRaw)}`,
      }).catch((err) => console.error('[mailer] error:', err.message));

      const session = await createSession(db, userId, req);
      setSessionCookie(res, req, session.rawToken);
      const created = await db.get('SELECT * FROM users WHERE id = $1', [userId]);

      return res.status(201).json({
        user: selfUser(created),
        csrfToken: session.csrfToken,
        isNew: true,
      });
    } catch (err) {
      return next(err);
    }
  });

  const loginSchema = z.object({
    mode: z.enum(['email', 'phone']).default('email'),
    email: z.string().trim().toLowerCase().optional(),
    phone: z.string().trim().optional(),
    password: z.string().min(1, 'Password is required').max(128),
  });

  app.post('/api/auth/login', authLimiter, async (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login input.' });
      }
      const { mode, email, phone, password } = parsed.data;
      let userRow = null;

      if (mode === 'phone') {
        if (process.env.ENABLE_PHONE_LOGIN !== 'true') {
          return res.status(403).json({ error: 'Phone login is disabled until SMS verification is enabled. Please log in with email.' });
        }
        const e164 = normalizePhoneE164(phone);
        if (!e164) return res.status(400).json({ error: 'Enter a valid 10-digit phone number.' });
        userRow = await db.get('SELECT * FROM users WHERE phone_e164 = $1', [e164]);
      } else {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          return res.status(400).json({ error: 'Enter a valid email address.' });
        }
        userRow = await db.get('SELECT * FROM users WHERE email = $1', [email]);
      }

      if (!userRow || !(await verifyPassword(password, userRow.pass_hash))) {
        return res.status(401).json({ error: 'Invalid credentials — check your email and password.' });
      }

      const session = await createSession(db, userRow.id, req);
      setSessionCookie(res, req, session.rawToken);
      return res.json({
        user: selfUser(userRow),
        csrfToken: session.csrfToken,
      });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/auth/logout', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      await db.run('DELETE FROM sessions WHERE id = $1', [req.session.id]);
      clearSessionCookie(res, req);
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/auth/me', (req, res) => {
    if (!req.user) return res.json({ user: null, csrfToken: null });
    return res.json({ user: selfUser(req.user), csrfToken: req.session.csrfToken });
  });

  app.get('/api/auth/verify', async (req, res, next) => {
    try {
      const raw = String(req.query.token || '');
      if (!raw) return res.status(400).send('Missing verification token.');
      const hash = sha256(raw);
      const user = await db.get('SELECT id FROM users WHERE verify_token_hash = $1', [hash]);
      if (!user) return res.status(400).send('Verification link is invalid or already used.');
      await db.run('UPDATE users SET verified_at = $1, verify_token_hash = NULL WHERE id = $2', [new Date().toISOString(), user.id]);
      return res.redirect('/#room');
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/auth/forgot', authLimiter, async (req, res, next) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return res.status(400).json({ error: 'Enter a valid email address.' });
      }
      const userRow = await db.get('SELECT id, name, email FROM users WHERE email = $1', [email]);
      if (userRow) {
        const rawTok = generateToken(24);
        const hash = sha256(rawTok);
        const now = new Date();
        const expiresAt = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
        await db.run('DELETE FROM password_resets WHERE user_id = $1', [userRow.id]);
        await db.run(
          'INSERT INTO password_resets (token_hash, user_id, expires_at, created_at) VALUES ($1,$2,$3,$4)',
          [hash, userRow.id, expiresAt, now.toISOString()]
        );
        const appUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
        sendPasswordResetEmail({
          to: userRow.email,
          name: userRow.name,
          resetUrl: `${appUrl}/#reset/${encodeURIComponent(rawTok)}`,
        }).catch((err) => console.error('[mailer] reset error:', err.message));
      }
      // Always respond identically to avoid account enumeration
      return res.json({ ok: true, message: 'If an account with that email exists, a reset link has been sent.' });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/auth/reset', authLimiter, async (req, res, next) => {
    try {
      const rawTok = String(req.body?.token || '').trim();
      const password = String(req.body?.password || '');
      if (!rawTok) return res.status(400).json({ error: 'Reset token is required.' });
      if (password.length < 8 || password.length > 128 || !/\d/.test(password)) {
        return res.status(400).json({ error: 'Password needs 8+ characters and at least one number.' });
      }
      const hash = sha256(rawTok);
      const row = await db.get('SELECT * FROM password_resets WHERE token_hash = $1', [hash]);
      if (!row || new Date(row.expires_at).getTime() <= Date.now()) {
        return res.status(400).json({ error: 'Reset link is invalid or expired.' });
      }
      const passHash = await hashPassword(password);
      await db.transaction(async (tx) => {
        await tx.run('UPDATE users SET pass_hash = $1 WHERE id = $2', [passHash, row.user_id]);
        await tx.run('DELETE FROM password_resets WHERE user_id = $1', [row.user_id]);
        await tx.run('DELETE FROM sessions WHERE user_id = $1', [row.user_id]);
      });
      return res.json({ ok: true, message: 'Password updated! You can log in now.' });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== SELF PROFILE, GDPR EXPORT & DELETE ==================== */
  const updateMeSchema = z.object({
    name: z.string().trim().min(2).max(48).optional(),
    location: z.string().trim().max(64).optional(),
    mood: z.string().trim().max(80).optional(),
    moodEmoji: z.string().trim().max(8).optional(),
    tag: z.string().trim().max(64).optional(),
    blurbHtml: z.string().max(2000).optional(),
    phone: z.string().trim().max(24).nullable().optional(),
    profileSongId: z.string().trim().max(32).optional(),
    familyVisibility: z.enum(['public', 'private']).optional(),
  });

  app.patch('/api/me', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const parsed = updateMeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update.' });
      }
      const d = parsed.data;
      const sets = [];
      const params = [];
      const add = (col, val) => {
        params.push(val);
        sets.push(`${col} = $${params.length}`);
      };

      if (d.name !== undefined) add('name', d.name);
      if (d.location !== undefined) add('location', d.location);
      if (d.mood !== undefined) add('mood', d.mood);
      if (d.moodEmoji !== undefined) add('mood_emoji', d.moodEmoji);
      if (d.tag !== undefined) add('tag', d.tag);
      if (d.blurbHtml !== undefined) add('blurb_html', sanitizeRoomHTML(d.blurbHtml));
      if (d.profileSongId !== undefined) {
        if (!VALID_SONGS.has(d.profileSongId)) return res.status(400).json({ error: 'Unknown song ID.' });
        add('profile_song_id', d.profileSongId);
        await db.run('UPDATE room_tracks SET is_profile_song = 0 WHERE user_id = $1', [req.user.id]);
      }
      if (d.familyVisibility !== undefined) add('family_visibility', d.familyVisibility);
      if (d.phone !== undefined) {
        const e164 = d.phone ? normalizePhoneE164(d.phone) : null;
        if (d.phone && !e164) return res.status(400).json({ error: 'Invalid phone number.' });
        if (e164) {
          const dup = await db.get('SELECT id FROM users WHERE phone_e164 = $1 AND id <> $2', [e164, req.user.id]);
          if (dup) return res.status(409).json({ error: 'Phone number already claimed by another account.' });
        }
        add('phone_e164', e164);
      }

      if (!sets.length) return res.json({ user: selfUser(req.user) });
      params.push(req.user.id);
      await db.run(`UPDATE users SET ${sets.join(', ')} WHERE id = $${params.length}`, params);
      const updated = await db.get('SELECT * FROM users WHERE id = $1', [req.user.id]);
      return res.json({ user: selfUser(updated) });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/me/password', requireAuth, requireCsrf, authLimiter, async (req, res, next) => {
    try {
      const currentPassword = String(req.body?.currentPassword || '');
      const newPassword = String(req.body?.newPassword || '');
      if (newPassword.length < 8 || newPassword.length > 128 || !/\d/.test(newPassword)) {
        return res.status(400).json({ error: 'New password needs 8+ characters and at least one number.' });
      }
      const full = await db.get('SELECT pass_hash FROM users WHERE id = $1', [req.user.id]);
      if (!full || !(await verifyPassword(currentPassword, full.pass_hash))) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
      const nextHash = await hashPassword(newPassword);
      await db.run('UPDATE users SET pass_hash = $1 WHERE id = $2', [nextHash, req.user.id]);
      return res.json({ ok: true, message: 'Password updated ✨' });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/me/export', requireAuth, async (req, res, next) => {
    try {
      const uid = req.user.id;
      const [userRow, pins, comments, guestbook, family, theme, messages, follows, music, tracks] = await Promise.all([
        db.get('SELECT * FROM users WHERE id = $1', [uid]),
        db.all('SELECT * FROM pins WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
        db.all('SELECT * FROM pin_comments WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
        db.all('SELECT * FROM guestbook_entries WHERE room_user_id = $1 OR author_id = $1 ORDER BY created_at DESC', [uid]),
        db.all('SELECT * FROM family_members WHERE owner_id = $1 ORDER BY sort_order ASC', [uid]),
        db.get('SELECT theme_json, updated_at FROM room_themes WHERE owner_id = $1', [uid]),
        db.all('SELECT id, sender_id, recipient_id, text, read_at, created_at FROM messages WHERE sender_id = $1 OR recipient_id = $1 ORDER BY created_at ASC', [uid]),
        db.all('SELECT follower_id, followee_id, created_at FROM follows WHERE follower_id = $1 OR followee_id = $1', [uid]),
        db.all('SELECT provider, mode, display_label, scope, updated_at FROM music_connections WHERE user_id = $1', [uid]),
        db.all('SELECT id, provider, kind, title, artist, source_url, is_profile_song, created_at FROM room_tracks WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      ]);

      const payload = {
        exportedAt: new Date().toISOString(),
        account: selfUser(userRow),
        roomTheme: theme ? safeParseJson(theme.theme_json, defaultTheme()) : defaultTheme(),
        family,
        pins,
        comments,
        guestbook,
        messages,
        follows,
        musicConnections: music,
        roomTracks: tracks,
      };
      res.setHeader('Content-Disposition', `attachment; filename="myroom-export-${userRow.handle}.json"`);
      return res.json(payload);
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/me', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      if (req.user.role === 'owner') {
        return res.status(403).json({ error: 'The founder account cannot be self-deleted.' });
      }
      const password = String(req.body?.password || '');
      const full = await db.get('SELECT pass_hash FROM users WHERE id = $1', [req.user.id]);
      if (!full || !(await verifyPassword(password, full.pass_hash))) {
        return res.status(401).json({ error: 'Please confirm your current password to delete your account.' });
      }
      await db.run('DELETE FROM users WHERE id = $1', [req.user.id]);
      clearSessionCookie(res, req);
      return res.json({ ok: true, deleted: true });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== FEED & PINS ==================== */
  app.get('/api/feed', requireAuth, async (req, res, next) => {
    try {
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 25));
      const filter = String(req.query.filter || 'all');
      const cursor = req.query.cursor ? String(req.query.cursor) : null;
      const blocked = await getBlockedUserIds(db, req.user.id);

      let sql = `
        SELECT p.*,
               u.handle AS u_handle, u.name AS u_name, u.role AS u_role, u.verified_at AS u_verified,
               u.photo_url AS u_photo, u.tag AS u_tag, u.mood_emoji AS u_emoji, u.ring AS u_ring,
               (SELECT COUNT(*) FROM pin_likes pl WHERE pl.pin_id = p.id) AS likes_count,
               (SELECT COUNT(*) FROM pin_comments pc WHERE pc.pin_id = p.id) AS comments_count,
               EXISTS(SELECT 1 FROM pin_likes pl WHERE pl.pin_id = p.id AND pl.user_id = $1) AS liked_by_me,
               EXISTS(SELECT 1 FROM pin_saves ps WHERE ps.pin_id = p.id AND ps.user_id = $1) AS saved_by_me
        FROM pins p
        JOIN users u ON u.id = p.user_id
      `;
      const params = [req.user.id];
      const where = [];

      if (filter === 'saved') {
        where.push('EXISTS(SELECT 1 FROM pin_saves ps WHERE ps.pin_id = p.id AND ps.user_id = $1)');
      } else if (filter === 'following') {
        where.push('(p.user_id = $1 OR EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = $1 AND f.followee_id = p.user_id))');
      }
      if (cursor) {
        params.push(cursor);
        where.push(`p.created_at < $${params.length}`);
      }
      if (where.length) sql += ' WHERE ' + where.join(' AND ');
      params.push(limit + 1);
      sql += ` ORDER BY p.created_at DESC LIMIT $${params.length}`;

      const rows = await db.all(sql, params);
      const visible = rows.filter((r) => !blocked.has(r.user_id));
      const hasMore = visible.length > limit;
      const pageRows = visible.slice(0, limit);

      const pins = [];
      for (const r of pageRows) {
        const likers = await db.all(
          `SELECT u.id, u.handle, u.name, u.photo_url, u.role FROM pin_likes pl
           JOIN users u ON u.id = pl.user_id
           WHERE pl.pin_id = $1 ORDER BY pl.created_at DESC LIMIT 3`,
          [r.id]
        );
        pins.push({
          id: r.id,
          userId: r.user_id,
          author: {
            id: r.user_id,
            handle: r.u_handle,
            name: r.u_name,
            owner: r.u_role === 'owner',
            verified: r.u_role === 'owner' || Boolean(r.u_verified),
            photoUrl: r.u_photo,
            tag: r.u_tag,
            moodEmoji: r.u_emoji,
            ring: r.u_ring,
          },
          text: r.text,
          mood: r.mood,
          song: r.song_id,
          media: safeParseJson(r.media_json, null),
          likes: Number(r.likes_count || 0),
          comments: Number(r.comments_count || 0),
          shares: Number(r.shares_count || 0),
          liked: Boolean(r.liked_by_me),
          saved: Boolean(r.saved_by_me),
          likedBy: likers.filter((l) => !blocked.has(l.id)).map((l) => ({
            id: l.id, handle: l.handle, name: l.name, photoUrl: l.photo_url, owner: l.role === 'owner',
          })),
          time: relativeTime(r.created_at),
          createdAt: r.created_at,
        });
      }

      return res.json({
        pins,
        nextCursor: hasMore && pageRows.length ? pageRows[pageRows.length - 1].created_at : null,
      });
    } catch (err) {
      return next(err);
    }
  });

  const createPinSchema = z.object({
    text: z.string().trim().min(1, 'Give it a thought first ✏️').max(500, 'Pins max out at 500 characters'),
    mood: z.string().trim().max(48).optional().nullable(),
    song: z.string().trim().max(32).optional().nullable(),
    mediaKind: z.string().trim().max(32).optional().nullable(),
  });

  app.post('/api/pins', requireAuth, requireCsrf, requireVerifiedIfEnabled, async (req, res, next) => {
    try {
      const parsed = createPinSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid Pin.' });
      }
      const { text, mood, song, mediaKind } = parsed.data;
      const songId = song && VALID_SONGS.has(song) ? song : null;
      const mKind = mediaKind && VALID_MEDIA_KINDS.has(mediaKind) ? mediaKind : null;
      const id = generateId('pin_');
      const now = new Date().toISOString();

      await db.run(
        `INSERT INTO pins (id, user_id, text, media_kind, media_json, mood, song_id, shares_count, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,0,$8)`,
        [id, req.user.id, text, mKind, mKind ? JSON.stringify({ kind: mKind }) : null, mood || null, songId, now]
      );

      return res.status(201).json({
        pin: {
          id,
          userId: req.user.id,
          author: publicUser(req.user),
          text,
          mood: mood || null,
          song: songId,
          media: mKind ? { kind: mKind } : null,
          likes: 0,
          comments: 0,
          shares: 0,
          liked: false,
          saved: false,
          likedBy: [],
          time: 'just now',
          createdAt: now,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/pins/:id', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const pin = await db.get('SELECT id, user_id FROM pins WHERE id = $1', [req.params.id]);
      if (!pin) return res.status(404).json({ error: 'Pin not found.' });
      if (pin.user_id !== req.user.id && req.user.role !== 'owner') {
        return res.status(403).json({ error: 'You can only delete your own Pins.' });
      }
      await db.run('DELETE FROM pins WHERE id = $1', [pin.id]);
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/pins/:id/like', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const pin = await db.get('SELECT id FROM pins WHERE id = $1', [req.params.id]);
      if (!pin) return res.status(404).json({ error: 'Pin not found.' });
      const existing = await db.get('SELECT 1 FROM pin_likes WHERE user_id = $1 AND pin_id = $2', [req.user.id, pin.id]);
      let liked;
      if (existing) {
        await db.run('DELETE FROM pin_likes WHERE user_id = $1 AND pin_id = $2', [req.user.id, pin.id]);
        liked = false;
      } else {
        await db.run('INSERT INTO pin_likes (user_id, pin_id, created_at) VALUES ($1,$2,$3)', [req.user.id, pin.id, new Date().toISOString()]);
        liked = true;
      }
      const row = await db.get('SELECT COUNT(*) AS cnt FROM pin_likes WHERE pin_id = $1', [pin.id]);
      return res.json({ liked, likes: Number(row.cnt || 0) });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/pins/:id/save', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const pin = await db.get('SELECT id FROM pins WHERE id = $1', [req.params.id]);
      if (!pin) return res.status(404).json({ error: 'Pin not found.' });
      const existing = await db.get('SELECT 1 FROM pin_saves WHERE user_id = $1 AND pin_id = $2', [req.user.id, pin.id]);
      let saved;
      if (existing) {
        await db.run('DELETE FROM pin_saves WHERE user_id = $1 AND pin_id = $2', [req.user.id, pin.id]);
        saved = false;
      } else {
        await db.run('INSERT INTO pin_saves (user_id, pin_id, created_at) VALUES ($1,$2,$3)', [req.user.id, pin.id, new Date().toISOString()]);
        saved = true;
      }
      return res.json({ saved });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/pins/:id/comments', requireAuth, async (req, res, next) => {
    try {
      const blocked = await getBlockedUserIds(db, req.user.id);
      const rows = await db.all(
        `SELECT c.*, u.handle, u.name, u.photo_url, u.role
         FROM pin_comments c
         JOIN users u ON u.id = c.user_id
         WHERE c.pin_id = $1
         ORDER BY c.created_at ASC`,
        [req.params.id]
      );
      const comments = rows
        .filter((r) => !blocked.has(r.user_id))
        .map((r) => ({
          id: r.id,
          userId: r.user_id,
          author: { id: r.user_id, handle: r.handle, name: r.name, photoUrl: r.photo_url, owner: r.role === 'owner' },
          text: r.text,
          time: relativeTime(r.created_at),
          createdAt: r.created_at,
        }));
      return res.json({ comments });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/pins/:id/comments', requireAuth, requireCsrf, requireVerifiedIfEnabled, async (req, res, next) => {
    try {
      const text = String(req.body?.text || '').trim();
      if (!text || text.length > 300) {
        return res.status(400).json({ error: 'Comment must be 1–300 characters.' });
      }
      const pin = await db.get('SELECT id, user_id FROM pins WHERE id = $1', [req.params.id]);
      if (!pin) return res.status(404).json({ error: 'Pin not found.' });
      const blocked = await getBlockedUserIds(db, req.user.id);
      if (blocked.has(pin.user_id)) return res.status(403).json({ error: 'Cannot comment on this Pin.' });

      const id = generateId('cm_');
      const now = new Date().toISOString();
      await db.run(
        'INSERT INTO pin_comments (id, pin_id, user_id, text, created_at) VALUES ($1,$2,$3,$4,$5)',
        [id, pin.id, req.user.id, text, now]
      );
      return res.status(201).json({
        comment: {
          id,
          userId: req.user.id,
          author: publicUser(req.user),
          text,
          time: 'just now',
          createdAt: now,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== ROOMS, THEMES, TOP 8, TOP 3 ==================== */
  app.get('/api/rooms/:idOrHandle', requireAuth, async (req, res, next) => {
    try {
      const key = String(req.params.idOrHandle || '').trim();
      const target = key === 'me'
        ? await db.get('SELECT * FROM users WHERE id = $1', [req.user.id])
        : await db.get('SELECT * FROM users WHERE id = $1 OR handle = $2', [key, key.toLowerCase()]);

      if (!target) return res.status(404).json({ error: 'Room not found.' });

      const isSelf = target.id === req.user.id;
      const blocked = await getBlockedUserIds(db, req.user.id);
      const isBlockedByMe = Boolean(await db.get('SELECT 1 FROM blocks WHERE blocker_id = $1 AND blocked_id = $2', [req.user.id, target.id]));

      const [themeRow, top8, top3, gbRows, musicRows, trackRows, followRow, friendCountRow, pinCountRow] = await Promise.all([
        db.get('SELECT theme_json FROM room_themes WHERE owner_id = $1', [target.id]),
        computeTop8(db, target.id),
        computeTop3(db, target.id),
        db.all(
          `SELECT g.*, a.handle AS a_handle, a.name AS a_name, a.photo_url AS a_photo, a.role AS a_role,
                  rb.name AS rb_name
           FROM guestbook_entries g
           JOIN users a ON a.id = g.author_id
           LEFT JOIN users rb ON rb.id = g.reply_by
           WHERE g.room_user_id = $1
           ORDER BY g.created_at DESC
           LIMIT 50`,
          [target.id]
        ),
        db.all('SELECT provider, mode, display_label FROM music_connections WHERE user_id = $1', [target.id]),
        db.all('SELECT * FROM room_tracks WHERE user_id = $1 ORDER BY is_profile_song DESC, created_at DESC LIMIT 30', [target.id]),
        db.get('SELECT 1 FROM follows WHERE follower_id = $1 AND followee_id = $2', [req.user.id, target.id]),
        db.get('SELECT COUNT(*) AS cnt FROM follows WHERE follower_id = $1', [target.id]),
        db.get('SELECT COUNT(*) AS cnt FROM pins WHERE user_id = $1', [target.id]),
      ]);

      // SERVER-ENFORCED MyFamily privacy: never transmit names if private and requester is not owner!
      let familyEntries = [];
      if (target.family_visibility === 'public' || isSelf) {
        const famRows = await db.all(
          `SELECT fm.*, lu.handle AS linked_handle, lu.name AS linked_name, lu.photo_url AS linked_photo, lu.role AS linked_role
           FROM family_members fm
           LEFT JOIN users lu ON lu.id = fm.linked_user_id
           WHERE fm.owner_id = $1
           ORDER BY fm.sort_order ASC, fm.created_at ASC`,
          [target.id]
        );
        familyEntries = famRows.map((f) => ({
          id: f.id,
          name: f.name,
          role: f.role,
          user: f.linked_user_id || null,
          linkedUser: f.linked_user_id ? {
            id: f.linked_user_id,
            handle: f.linked_handle,
            name: f.linked_name,
            photoUrl: f.linked_photo,
            owner: f.linked_role === 'owner',
          } : null,
        }));
      }

      const services = {};
      for (const m of musicRows) {
        services[m.provider] = { label: m.display_label, mode: m.mode };
      }

      const tracks = (trackRows || []).map((t) => ({
        id: t.id,
        provider: t.provider,
        kind: t.kind || 'track',
        title: t.title,
        artist: t.artist || '',
        sourceUrl: t.source_url,
        embedUrl: t.embed_url,
        isProfileSong: Boolean(t.is_profile_song),
        createdAt: t.created_at,
      }));
      const profileTrack = tracks.find((t) => t.isProfileSong) || null;

      const theme = themeRow ? safeParseJson(themeRow.theme_json, defaultTheme()) : defaultTheme();
      const guestbook = gbRows
        .filter((g) => !blocked.has(g.author_id))
        .map((g) => ({
          id: g.id,
          userId: g.author_id,
          author: {
            id: g.author_id,
            handle: g.a_handle,
            name: g.a_name,
            photoUrl: g.a_photo,
            owner: g.a_role === 'owner',
          },
          text: g.text,
          time: relativeTime(g.created_at),
          reply: g.reply_text ? { by: g.reply_by, byName: g.rb_name || target.name, text: g.reply_text } : null,
        }));

      const totalUsersRow = await db.get('SELECT COUNT(*) AS cnt FROM users');
      const stats = target.role === 'owner'
        ? [['EVERYONE', 'Friends'], ['4.7M', 'Visitors'], ['∞', 'Guestbook'], [String(Number(pinCountRow.cnt || 0)), 'Pins']]
        : [
            [String(Number(friendCountRow.cnt || 0)), 'Friends'],
            [String(Number(pinCountRow.cnt || 0)), 'Pins'],
            [String(guestbook.length), 'Guestbook'],
            [String(Math.max(1, tracks.length || (Number(totalUsersRow.cnt || 1) > 1 ? 2 : 1))), 'Tracks'],
          ];

      return res.json({
        isSelf,
        isFollowing: Boolean(followRow),
        isBlocked: isBlockedByMe,
        user: {
          ...publicUser(target),
          blurbHtml: target.blurb_html,
          modules: safeParseJson(target.modules_json, defaultModulesFor(target)),
          joinedLabel: target.role === 'owner'
            ? 'Founder · EST. 2004 (in spirit)'
            : `Joined ${new Date(target.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
        },
        stats,
        theme,
        top8,
        top3,
        family: {
          visibility: target.family_visibility,
          entries: familyEntries,
        },
        guestbook,
        services,
        tracks,
        profileTrack,
      });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/me/theme', requireAuth, async (req, res, next) => {
    try {
      const row = await db.get('SELECT theme_json FROM room_themes WHERE owner_id = $1', [req.user.id]);
      return res.json({ theme: row ? safeParseJson(row.theme_json, defaultTheme()) : defaultTheme() });
    } catch (err) {
      return next(err);
    }
  });

  app.put('/api/me/theme', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const clean = sanitizeTheme(req.body);
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO room_themes (owner_id, theme_json, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (owner_id) DO UPDATE SET theme_json = EXCLUDED.theme_json, updated_at = EXCLUDED.updated_at`,
        [req.user.id, JSON.stringify(clean), now]
      );
      return res.json({ theme: clean });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/me/theme', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const clean = defaultTheme();
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO room_themes (owner_id, theme_json, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (owner_id) DO UPDATE SET theme_json = EXCLUDED.theme_json, updated_at = EXCLUDED.updated_at`,
        [req.user.id, JSON.stringify(clean), now]
      );
      return res.json({ theme: clean });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== FOLLOWS (with Chase First-Friend Protection) ==================== */
  app.post('/api/follows/:targetId', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const targetId = req.params.targetId;
      if (targetId === req.user.id) return res.status(400).json({ error: 'You cannot follow yourself.' });
      const target = await db.get('SELECT id, handle FROM users WHERE id = $1', [targetId]);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      await db.run(
        'INSERT INTO follows (follower_id, followee_id, created_at) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
        [req.user.id, target.id, new Date().toISOString()]
      );
      return res.json({ following: true, targetId: target.id });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/follows/:targetId', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const targetId = req.params.targetId;
      const target = await db.get('SELECT id, role FROM users WHERE id = $1', [targetId]);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.role === 'owner' || target.id === 'chase') {
        return res.status(400).json({
          error: 'Chase Dillard is everyone’s first friend 👑 — you cannot quietly unfriend the founder.',
        });
      }
      await db.run('DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2', [req.user.id, target.id]);
      return res.json({ following: false, targetId: target.id });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== MYFAMILY ==================== */
  app.get('/api/me/family', requireAuth, async (req, res, next) => {
    try {
      const rows = await db.all(
        `SELECT fm.*, lu.handle AS linked_handle, lu.name AS linked_name, lu.photo_url AS linked_photo
         FROM family_members fm
         LEFT JOIN users lu ON lu.id = fm.linked_user_id
         WHERE fm.owner_id = $1
         ORDER BY fm.sort_order ASC, fm.created_at ASC`,
        [req.user.id]
      );
      return res.json({
        visibility: req.user.familyVisibility,
        entries: rows.map((f) => ({
          id: f.id,
          name: f.name,
          role: f.role,
          user: f.linked_user_id || null,
          linkedUser: f.linked_user_id ? { id: f.linked_user_id, handle: f.linked_handle, name: f.linked_name, photoUrl: f.linked_photo } : null,
        })),
      });
    } catch (err) {
      return next(err);
    }
  });

  app.patch('/api/me/family/visibility', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const vis = req.body?.visibility;
      if (vis !== 'public' && vis !== 'private') {
        return res.status(400).json({ error: 'Visibility must be public or private.' });
      }
      await db.run('UPDATE users SET family_visibility = $1 WHERE id = $2', [vis, req.user.id]);
      return res.json({ visibility: vis });
    } catch (err) {
      return next(err);
    }
  });

  const addFamilySchema = z.object({
    name: z.string().trim().max(48).optional(),
    role: z.enum(FAMILY_ROLES),
    linkedHandle: z.string().trim().max(40).optional().nullable(),
  });

  app.post('/api/me/family', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const parsed = addFamilySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid MyFamily entry.' });
      }
      let { name, role, linkedHandle } = parsed.data;
      let linkedUser = null;
      if (linkedHandle) {
        const cleanHandle = linkedHandle.split('—')[0].trim().replace(/^@/, '').toLowerCase();
        if (cleanHandle) {
          linkedUser = await db.get('SELECT id, handle, name, photo_url FROM users WHERE handle = $1', [cleanHandle]);
        }
      }
      name = (name || linkedUser?.name || '').trim();
      if (!name) return res.status(400).json({ error: 'Give them a name first 👪' });

      const countRow = await db.get('SELECT COUNT(*) AS cnt FROM family_members WHERE owner_id = $1', [req.user.id]);
      if (Number(countRow.cnt || 0) >= 40) {
        return res.status(400).json({ error: 'MyFamily supports up to 40 members.' });
      }

      const id = generateId('fam_');
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO family_members (id, owner_id, name, role, linked_user_id, sort_order, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [id, req.user.id, name, role, linkedUser?.id || null, Number(countRow.cnt || 0) + 1, now]
      );
      return res.status(201).json({
        entry: {
          id,
          name,
          role,
          user: linkedUser?.id || null,
          linkedUser: linkedUser ? { id: linkedUser.id, handle: linkedUser.handle, name: linkedUser.name, photoUrl: linkedUser.photo_url } : null,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/me/family/:id', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const resDel = await db.run('DELETE FROM family_members WHERE id = $1 AND owner_id = $2', [req.params.id, req.user.id]);
      if (!resDel.changes) return res.status(404).json({ error: 'Family member not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== GUESTBOOK ==================== */
  app.post('/api/rooms/:roomUserId/guestbook', requireAuth, requireCsrf, requireVerifiedIfEnabled, async (req, res, next) => {
    try {
      const roomKey = req.params.roomUserId === 'me' ? req.user.id : req.params.roomUserId;
      const roomOwner = await db.get('SELECT id, name FROM users WHERE id = $1 OR handle = $2', [roomKey, roomKey.toLowerCase()]);
      if (!roomOwner) return res.status(404).json({ error: 'Room not found.' });

      const blocked = await getBlockedUserIds(db, req.user.id);
      if (blocked.has(roomOwner.id)) return res.status(403).json({ error: 'Cannot sign this guestbook.' });

      const text = String(req.body?.text || '').trim();
      if (!text || text.length > 200) {
        return res.status(400).json({ error: 'Guestbook note must be 1–200 characters.' });
      }
      const id = generateId('gb_');
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO guestbook_entries (id, room_user_id, author_id, text, reply_by, reply_text, created_at)
         VALUES ($1,$2,$3,$4,NULL,NULL,$5)`,
        [id, roomOwner.id, req.user.id, text, now]
      );
      return res.status(201).json({
        entry: {
          id,
          userId: req.user.id,
          author: publicUser(req.user),
          text,
          time: 'just now',
          reply: null,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/guestbook/:id/reply', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const entry = await db.get('SELECT * FROM guestbook_entries WHERE id = $1', [req.params.id]);
      if (!entry) return res.status(404).json({ error: 'Guestbook entry not found.' });
      if (entry.room_user_id !== req.user.id) {
        return res.status(403).json({ error: 'Only the room owner can reply to guestbook entries.' });
      }
      const text = String(req.body?.text || '').trim();
      if (!text || text.length > 200) return res.status(400).json({ error: 'Reply must be 1–200 characters.' });
      await db.run('UPDATE guestbook_entries SET reply_by = $1, reply_text = $2 WHERE id = $3', [req.user.id, text, entry.id]);
      return res.json({ reply: { by: req.user.id, byName: req.user.name, text } });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/guestbook/:id', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const entry = await db.get('SELECT * FROM guestbook_entries WHERE id = $1', [req.params.id]);
      if (!entry) return res.status(404).json({ error: 'Guestbook entry not found.' });
      if (entry.room_user_id !== req.user.id && entry.author_id !== req.user.id && req.user.role !== 'owner') {
        return res.status(403).json({ error: 'Not authorized to remove this entry.' });
      }
      await db.run('DELETE FROM guestbook_entries WHERE id = $1', [entry.id]);
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== MESSAGES (REAL MULTI-USER DMs + TOP 3 PINGS) ==================== */
  app.get('/api/messages/conversations', requireAuth, async (req, res, next) => {
    try {
      const uid = req.user.id;
      const blocked = await getBlockedUserIds(db, uid);
      const rows = await db.all(
        `SELECT * FROM messages WHERE sender_id = $1 OR recipient_id = $1 ORDER BY created_at DESC`,
        [uid]
      );
      const byPartner = new Map();
      for (const m of rows) {
        const partnerId = m.sender_id === uid ? m.recipient_id : m.sender_id;
        if (blocked.has(partnerId)) continue;
        if (!byPartner.has(partnerId)) {
          byPartner.set(partnerId, { last: m, unread: 0 });
        }
        if (m.recipient_id === uid && !m.read_at) {
          byPartner.get(partnerId).unread++;
        }
      }

      const convos = [];
      for (const [partnerId, info] of byPartner.entries()) {
        const partner = await db.get('SELECT * FROM users WHERE id = $1', [partnerId]);
        if (!partner) continue;
        convos.push({
          partnerId,
          partner: publicUser(partner),
          unreadCount: info.unread,
          unread: info.unread > 0,
          lastText: info.last.text,
          lastTime: relativeTime(info.last.created_at),
          lastCreatedAt: info.last.created_at,
        });
      }
      return res.json({ conversations: convos });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/messages/:partnerId', requireAuth, async (req, res, next) => {
    try {
      const uid = req.user.id;
      const partner = await db.get('SELECT * FROM users WHERE id = $1 OR handle = $2', [req.params.partnerId, req.params.partnerId.toLowerCase()]);
      if (!partner) return res.status(404).json({ error: 'User not found.' });

      await db.run(
        'UPDATE messages SET read_at = $1 WHERE sender_id = $2 AND recipient_id = $3 AND read_at IS NULL',
        [new Date().toISOString(), partner.id, uid]
      );

      const rows = await db.all(
        `SELECT * FROM messages
         WHERE (sender_id = $1 AND recipient_id = $2) OR (sender_id = $2 AND recipient_id = $1)
         ORDER BY created_at ASC
         LIMIT 200`,
        [uid, partner.id]
      );

      return res.json({
        partner: publicUser(partner),
        messages: rows.map((m) => ({
          id: m.id,
          from: m.sender_id === uid ? 'me' : partner.id,
          senderId: m.sender_id,
          text: m.text,
          time: new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          createdAt: m.created_at,
        })),
      });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/messages/:partnerId', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const uid = req.user.id;
      const partner = await db.get('SELECT * FROM users WHERE id = $1 OR handle = $2', [req.params.partnerId, req.params.partnerId.toLowerCase()]);
      if (!partner) return res.status(404).json({ error: 'User not found.' });
      if (partner.id === uid) return res.status(400).json({ error: 'You cannot message yourself.' });

      const blocked = await getBlockedUserIds(db, uid);
      if (blocked.has(partner.id)) return res.status(403).json({ error: 'Cannot message this user.' });

      const text = String(req.body?.text || '').trim();
      if (!text || text.length > 1000) return res.status(400).json({ error: 'Message must be 1–1000 characters.' });

      const id = generateId('m_');
      const now = new Date().toISOString();
      await db.run(
        'INSERT INTO messages (id, sender_id, recipient_id, text, read_at, created_at) VALUES ($1,$2,$3,$4,NULL,$5)',
        [id, uid, partner.id, text, now]
      );

      let autoReply = null;
      if (partner.is_demo) {
        const replyId = generateId('m_');
        const replyText = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
        const replyAt = new Date(Date.now() + 500).toISOString();
        await db.run(
          'INSERT INTO messages (id, sender_id, recipient_id, text, read_at, created_at) VALUES ($1,$2,$3,$4,$5,$6)',
          [replyId, partner.id, uid, replyText, replyAt, replyAt]
        );
        autoReply = {
          id: replyId,
          from: partner.id,
          senderId: partner.id,
          text: replyText,
          time: new Date(replyAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          createdAt: replyAt,
        };
      }

      return res.status(201).json({
        message: {
          id,
          from: 'me',
          senderId: uid,
          text,
          time: new Date(now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          createdAt: now,
        },
        autoReply,
      });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== REAL ROOM MUSIC TRACKS (SPOTIFY / APPLE / YOUTUBE / AMAZON) ==================== */
  app.get('/api/me/tracks', requireAuth, async (req, res, next) => {
    try {
      const rows = await db.all(
        'SELECT * FROM room_tracks WHERE user_id = $1 ORDER BY is_profile_song DESC, created_at DESC LIMIT 30',
        [req.user.id]
      );
      const tracks = rows.map((t) => ({
        id: t.id,
        provider: t.provider,
        kind: t.kind || 'track',
        title: t.title,
        artist: t.artist || '',
        sourceUrl: t.source_url,
        embedUrl: t.embed_url,
        isProfileSong: Boolean(t.is_profile_song),
        createdAt: t.created_at,
      }));
      return res.json({ tracks, profileTrack: tracks.find((t) => t.isProfileSong) || null });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/me/tracks', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const parsed = parseMusicUrl(req.body?.url);
      if (parsed.error) return res.status(400).json({ error: parsed.error });

      const countRow = await db.get('SELECT COUNT(*) AS cnt FROM room_tracks WHERE user_id = $1', [req.user.id]);
      if (Number(countRow.cnt || 0) >= 30) {
        return res.status(400).json({ error: 'Room playlists support up to 30 tracks — remove one to add another.' });
      }

      let title = String(req.body?.title || '').trim().slice(0, 100);
      let artist = String(req.body?.artist || '').trim().slice(0, 80);

      if (!title) {
        const meta = await fetchTrackMetadata(parsed);
        if (meta?.title) title = meta.title;
        if (!artist && meta?.artist) artist = meta.artist;
      }
      if (!title) title = parsed.defaultTitle;

      const setAsProfile = req.body?.setAsProfileSong === true || Number(countRow.cnt || 0) === 0;
      const id = generateId('trk_');
      const now = new Date().toISOString();

      await db.transaction(async (tx) => {
        if (setAsProfile) {
          await tx.run('UPDATE room_tracks SET is_profile_song = 0 WHERE user_id = $1', [req.user.id]);
        }
        await tx.run(
          `INSERT INTO room_tracks (id, user_id, provider, kind, title, artist, source_url, embed_url, is_profile_song, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [id, req.user.id, parsed.provider, parsed.kind, title, artist, parsed.sourceUrl, parsed.embedUrl, setAsProfile ? 1 : 0, now]
        );
      });

      return res.status(201).json({
        track: {
          id,
          provider: parsed.provider,
          kind: parsed.kind,
          title,
          artist,
          sourceUrl: parsed.sourceUrl,
          embedUrl: parsed.embedUrl,
          isProfileSong: setAsProfile,
          createdAt: now,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  app.patch('/api/me/tracks/:id/profile', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const trk = await db.get('SELECT * FROM room_tracks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
      if (!trk) return res.status(404).json({ error: 'Track not found.' });
      await db.transaction(async (tx) => {
        await tx.run('UPDATE room_tracks SET is_profile_song = 0 WHERE user_id = $1', [req.user.id]);
        await tx.run('UPDATE room_tracks SET is_profile_song = 1 WHERE id = $1', [trk.id]);
      });
      return res.json({
        profileTrack: {
          id: trk.id,
          provider: trk.provider,
          kind: trk.kind || 'track',
          title: trk.title,
          artist: trk.artist || '',
          sourceUrl: trk.source_url,
          embedUrl: trk.embed_url,
          isProfileSong: true,
          createdAt: trk.created_at,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/me/tracks/:id', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const del = await db.run('DELETE FROM room_tracks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
      if (!del.changes) return res.status(404).json({ error: 'Track not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== MUSIC CONNECTORS (HONEST DEMO + REAL SPOTIFY PKCE) ==================== */
  app.get('/api/me/music', requireAuth, async (req, res, next) => {
    try {
      const rows = await db.all('SELECT provider, mode, display_label, updated_at FROM music_connections WHERE user_id = $1', [req.user.id]);
      const services = {};
      for (const r of rows) {
        services[r.provider] = { label: r.display_label, mode: r.mode, updatedAt: r.updated_at };
      }
      return res.json({ services });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/me/music/:provider', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const provider = String(req.params.provider || '').toLowerCase();
      if (!MUSIC_PROVIDERS.has(provider)) return res.status(400).json({ error: 'Unsupported music provider.' });
      const label = String(req.body?.label || '').trim().slice(0, 64);
      if (label.length < 3) return res.status(400).json({ error: 'Display label must be at least 3 characters.' });

      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO music_connections (user_id, provider, mode, provider_user_id, display_label, scope, token_enc, expires_at, updated_at)
         VALUES ($1,$2,'demo',NULL,$3,'demo',NULL,NULL,$4)
         ON CONFLICT (user_id, provider) DO UPDATE
           SET mode='demo', display_label=EXCLUDED.display_label, updated_at=EXCLUDED.updated_at`,
        [req.user.id, provider, label, now]
      );
      return res.json({ provider, connection: { label, mode: 'demo', updatedAt: now } });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/me/music/:provider', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const provider = String(req.params.provider || '').toLowerCase();
      await db.run('DELETE FROM music_connections WHERE user_id = $1 AND provider = $2', [req.user.id, provider]);
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  // Real Spotify Authorization Code + PKCE flow (active when SPOTIFY_CLIENT_ID is set)
  app.get('/api/music/spotify/start', requireAuth, (req, res) => {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    if (!clientId) {
      return res.status(501).json({ error: 'Spotify OAuth is not configured on this server yet.' });
    }
    const verifier = generateToken(48);
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
    const stateTok = generateToken(16);
    const appUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const redirectUri = `${appUrl}/api/music/spotify/callback`;

    res.cookie('myroom_sp_pkce', encryptSecret(JSON.stringify({ verifier, state: stateTok })), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      scope: 'user-read-recently-played user-top-read user-library-read',
      redirect_uri: redirectUri,
      state: stateTok,
      code_challenge_method: 'S256',
      code_challenge: challenge,
    });
    return res.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
  });

  app.get('/api/music/spotify/callback', requireAuth, async (req, res, next) => {
    try {
      const clientId = process.env.SPOTIFY_CLIENT_ID;
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
      if (!clientId || !clientSecret) return res.status(501).send('Spotify OAuth not configured.');

      const { decryptSecret } = require('./auth');
      const pkceRaw = decryptSecret(req.cookies?.myroom_sp_pkce);
      res.clearCookie('myroom_sp_pkce');
      const pkce = safeParseJson(pkceRaw, null);
      if (!pkce || !req.query.code || req.query.state !== pkce.state) {
        return res.status(400).send('Invalid Spotify OAuth state.');
      }
      const appUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      const redirectUri = `${appUrl}/api/music/spotify/callback`;

      const tokenResp = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: String(req.query.code),
          redirect_uri: redirectUri,
          client_id: clientId,
          client_secret: clientSecret,
          code_verifier: pkce.verifier,
        }),
      });
      if (!tokenResp.ok) return res.status(502).send('Spotify token exchange failed.');
      const tokenData = await tokenResp.json();

      let displayLabel = 'Spotify Connected';
      let providerUserId = null;
      const meResp = await fetch('https://api.spotify.com/v1/me', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      if (meResp.ok) {
        const me = await meResp.json();
        displayLabel = me.display_name || me.id || displayLabel;
        providerUserId = me.id || null;
      }

      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + Number(tokenData.expires_in || 3600) * 1000).toISOString();
      const encrypted = encryptSecret(JSON.stringify({
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
      }));

      await db.run(
        `INSERT INTO music_connections (user_id, provider, mode, provider_user_id, display_label, scope, token_enc, expires_at, updated_at)
         VALUES ($1,'spotify','oauth',$2,$3,$4,$5,$6,$7)
         ON CONFLICT (user_id, provider) DO UPDATE
           SET mode='oauth', provider_user_id=EXCLUDED.provider_user_id, display_label=EXCLUDED.display_label,
               scope=EXCLUDED.scope, token_enc=EXCLUDED.token_enc, expires_at=EXCLUDED.expires_at, updated_at=EXCLUDED.updated_at`,
        [req.user.id, providerUserId, displayLabel, tokenData.scope || '', encrypted, expiresAt, now]
      );
      return res.redirect('/#room');
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== IMAGE UPLOADS (ROOM BG / AVATAR) ==================== */
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 },
  });

  app.post('/api/uploads', requireAuth, requireCsrf, upload.single('file'), async (req, res, next) => {
    try {
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({ error: 'No image file provided.' });
      }
      const detected = detectImageMagic(req.file.buffer);
      if (!detected) {
        return res.status(400).json({ error: 'Only valid JPEG, PNG, GIF, or WebP images are allowed.' });
      }
      const kind = req.body?.kind === 'avatar' ? 'avatar' : 'room_bg';
      const id = generateId('up_');
      const filename = `${id}.${detected.ext}`;
      const url = `/uploads/${filename}`;
      const now = new Date().toISOString();
      const dataB64 = req.file.buffer.toString('base64');

      // Keep DB lean on free tier: replace previous avatar upload for same user
      if (kind === 'avatar') {
        await db.run('DELETE FROM uploads WHERE owner_id = $1 AND kind = $2', [req.user.id, 'avatar']);
      }

      await db.run(
        'INSERT INTO uploads (id, owner_id, kind, filename, url, mime, size, data_b64, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [id, req.user.id, kind, filename, url, detected.mime, req.file.buffer.length, dataB64, now]
      );

      if (kind === 'avatar') {
        await db.run('UPDATE users SET photo_url = $1 WHERE id = $2', [url, req.user.id]);
      }

      return res.status(201).json({ id, kind, url, mime: detected.mime, size: req.file.buffer.length });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== SEARCH & DIRECTORY ==================== */
  app.get('/api/users', requireAuth, async (req, res, next) => {
    try {
      const blocked = await getBlockedUserIds(db, req.user.id);
      const rows = await db.all('SELECT * FROM users ORDER BY CASE WHEN role = \'owner\' THEN 0 ELSE 1 END, created_at ASC LIMIT 100');
      return res.json({ users: rows.filter((u) => !blocked.has(u.id)).map(publicUser) });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/search', requireAuth, async (req, res, next) => {
    try {
      const q = String(req.query.q || '').trim().toLowerCase();
      if (!q || q.length > 80) return res.json({ users: [], pins: [] });
      const like = `%${q}%`;
      const blocked = await getBlockedUserIds(db, req.user.id);

      const userRows = await db.all(
        `SELECT * FROM users WHERE LOWER(name) LIKE $1 OR LOWER(handle) LIKE $1 OR LOWER(tag) LIKE $1 LIMIT 12`,
        [like]
      );
      const pinRows = await db.all(
        `SELECT p.*, u.handle, u.name, u.photo_url, u.role
         FROM pins p JOIN users u ON u.id = p.user_id
         WHERE LOWER(p.text) LIKE $1
         ORDER BY p.created_at DESC LIMIT 12`,
        [like]
      );
      return res.json({
        users: userRows.filter((u) => !blocked.has(u.id)).map(publicUser),
        pins: pinRows.filter((p) => !blocked.has(p.user_id)).map((p) => ({
          id: p.id,
          userId: p.user_id,
          author: { id: p.user_id, handle: p.handle, name: p.name, photoUrl: p.photo_url, owner: p.role === 'owner' },
          text: p.text,
          time: relativeTime(p.created_at),
        })),
      });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== TRUST & SAFETY (REPORTS & BLOCKS) ==================== */
  const reportSchema = z.object({
    targetType: z.enum(['user', 'pin', 'comment', 'guestbook', 'message']),
    targetId: z.string().trim().min(1).max(64),
    reason: z.string().trim().min(3, 'Please tell us briefly why you are reporting this.').max(400),
  });

  app.post('/api/reports', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const parsed = reportSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid report.' });
      }
      const id = generateId('rep_');
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO reports (id, reporter_id, target_type, target_id, reason, status, created_at)
         VALUES ($1,$2,$3,$4,$5,'open',$6)`,
        [id, req.user.id, parsed.data.targetType, parsed.data.targetId, parsed.data.reason, now]
      );
      return res.status(201).json({ ok: true, reportId: id });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/blocks', requireAuth, async (req, res, next) => {
    try {
      const rows = await db.all(
        `SELECT u.* FROM blocks b JOIN users u ON u.id = b.blocked_id WHERE b.blocker_id = $1 ORDER BY b.created_at DESC`,
        [req.user.id]
      );
      return res.json({ blocked: rows.map(publicUser) });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/blocks/:targetId', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      const targetId = req.params.targetId;
      if (targetId === req.user.id) return res.status(400).json({ error: 'You cannot block yourself.' });
      const target = await db.get('SELECT id, role FROM users WHERE id = $1', [targetId]);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.role === 'owner') {
        return res.status(400).json({ error: 'You cannot block the platform founder account.' });
      }
      await db.run(
        'INSERT INTO blocks (blocker_id, blocked_id, created_at) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
        [req.user.id, target.id, new Date().toISOString()]
      );
      await db.run('DELETE FROM follows WHERE (follower_id = $1 AND followee_id = $2) OR (follower_id = $2 AND followee_id = $1)', [req.user.id, target.id]);
      return res.json({ blocked: true, targetId: target.id });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/blocks/:targetId', requireAuth, requireCsrf, async (req, res, next) => {
    try {
      await db.run('DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2', [req.user.id, req.params.targetId]);
      return res.json({ blocked: false, targetId: req.params.targetId });
    } catch (err) {
      return next(err);
    }
  });

  /* ==================== STATIC FRONTEND & ASSETS ==================== */
  // In server mode, serve Chase's avatar as a cached static JPEG instead of 99 KB inline base64 JS
  app.get('/js/photo.js', (_req, res) => {
    res.type('application/javascript');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send("window.CHASE_PHOTO = '/assets/chase-avatar.jpg';\n");
  });
  app.get('/favicon.ico', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(path.join(appStaticDir, 'assets', 'favicon.ico'));
  });
  app.get(['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/apple-touch-icon-180x180.png'], (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(path.join(appStaticDir, 'assets', 'apple-touch-icon.png'));
  });
  app.get('/manifest.webmanifest', (_req, res) => {
    res.type('application/manifest+json');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.join(appStaticDir, 'manifest.webmanifest'));
  });
  app.use('/assets', express.static(path.join(appStaticDir, 'assets'), { maxAge: '7d' }));
  app.use('/assets', express.static(brandAssetsDir, { maxAge: '7d' }));
  app.use(express.static(appStaticDir, {
    maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0,
    index: 'index.html',
  }));

  // Fallback for unknown /api routes -> 404 JSON
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));

  // Error handler
  app.use((err, _req, res, _next) => {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Image is too large (max 4 MB).' });
    }
    console.error('[server error]', err);
    return res.status(500).json({ error: 'Something went sideways on the server. Please try again.' });
  });

  return app;
}

module.exports = { createApp };
