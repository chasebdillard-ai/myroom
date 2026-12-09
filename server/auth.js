'use strict';

const crypto = require('node:crypto');

const SESSION_COOKIE = 'myroom_sid';
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEY_LEN = 64;

function getSecretKey() {
  const secret = process.env.SESSION_SECRET || 'dev-only-myroom-session-secret-change-in-production';
  return crypto.createHash('sha256').update(secret).digest();
}

function generateId(prefix = '') {
  return prefix + crypto.randomBytes(10).toString('base64url');
}

function generateToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(String(password), salt, KEY_LEN, SCRYPT_PARAMS, (err, key) => {
      if (err) reject(err);
      else resolve(key.toString('hex'));
    });
  });
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived}`;
}

async function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = parts[4];
  const expectedHex = parts[5];
  if (!N || !r || !p || !salt || !expectedHex) return false;
  const derivedHex = await new Promise((resolve, reject) => {
    crypto.scrypt(String(password), salt, expectedHex.length / 2, { N, r, p, maxmem: 64 * 1024 * 1024 }, (err, key) => {
      if (err) reject(err);
      else resolve(key.toString('hex'));
    });
  });
  return safeEqual(derivedHex, expectedHex);
}

function encryptSecret(plaintext) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getSecretKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

function decryptSecret(payload) {
  if (!payload || typeof payload !== 'string') return null;
  const [ivB64, tagB64, dataB64] = payload.split('.');
  if (!ivB64 || !tagB64 || !dataB64) return null;
  const decipher = crypto.createDecipheriv('aes-256-gcm', getSecretKey(), Buffer.from(ivB64, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64url')), decipher.final()]);
  return decrypted.toString('utf8');
}

function isProductionCookie(req) {
  if (process.env.COOKIE_SECURE === 'false') return false;
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.NODE_ENV === 'production') {
    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    return proto === 'https';
  }
  return false;
}

function setSessionCookie(res, req, rawToken) {
  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProductionCookie(req),
    path: '/',
    maxAge: SESSION_TTL_MS,
  });
}

function clearSessionCookie(res, req) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProductionCookie(req),
    path: '/',
  });
}

async function createSession(db, userId, req) {
  const rawToken = generateToken(32);
  const tokenHash = sha256(rawToken);
  const csrfToken = generateToken(24);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  const ua = String(req.headers['user-agent'] || '').slice(0, 240);
  const ip = String(req.ip || req.socket?.remoteAddress || '').slice(0, 64);

  await db.run(
    `INSERT INTO sessions (id, user_id, csrf_token, expires_at, created_at, user_agent, ip)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [tokenHash, userId, csrfToken, expiresAt, now.toISOString(), ua, ip]
  );

  return { rawToken, tokenHash, csrfToken, expiresAt };
}

function makeSessionMiddleware(db) {
  return async (req, res, next) => {
    try {
      const rawToken = req.cookies?.[SESSION_COOKIE];
      if (!rawToken || typeof rawToken !== 'string') {
        req.user = null;
        req.session = null;
        return next();
      }
      const tokenHash = sha256(rawToken);
      const row = await db.get(
        `SELECT s.id AS session_id, s.csrf_token, s.expires_at,
                u.id, u.handle, u.name, u.email, u.phone_e164, u.role, u.is_demo,
                u.verified_at, u.photo_url, u.tag, u.location, u.mood, u.mood_emoji,
                u.ring, u.profile_song_id, u.blurb_html, u.modules_json, u.family_visibility, u.created_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = $1`,
        [tokenHash]
      );
      if (!row) {
        clearSessionCookie(res, req);
        req.user = null;
        req.session = null;
        return next();
      }
      if (new Date(row.expires_at).getTime() <= Date.now()) {
        await db.run('DELETE FROM sessions WHERE id = $1', [tokenHash]);
        clearSessionCookie(res, req);
        req.user = null;
        req.session = null;
        return next();
      }
      req.session = {
        id: row.session_id,
        csrfToken: row.csrf_token,
        expiresAt: row.expires_at,
      };
      req.user = {
        id: row.id,
        handle: row.handle,
        name: row.name,
        email: row.email,
        phone: row.phone_e164,
        role: row.role,
        isDemo: Boolean(row.is_demo),
        verifiedAt: row.verified_at,
        photoUrl: row.photo_url,
        tag: row.tag,
        location: row.location,
        mood: row.mood,
        moodEmoji: row.mood_emoji,
        ring: row.ring,
        profileSongId: row.profile_song_id,
        blurbHtml: row.blurb_html,
        modules: safeParseJson(row.modules_json, []),
        familyVisibility: row.family_visibility,
        createdAt: row.created_at,
      };
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }
  return next();
}

function requireCsrf(req, res, next) {
  if (!req.session) return res.status(401).json({ error: 'Not authenticated.' });
  const headerToken = req.headers['x-csrf-token'];
  if (!safeEqual(headerToken, req.session.csrfToken)) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token. Refresh and try again.' });
  }
  return next();
}

function requireVerifiedIfEnabled(req, res, next) {
  if (process.env.REQUIRE_VERIFIED === 'true' && req.user && !req.user.verifiedAt && req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Please verify your email address before posting.' });
  }
  return next();
}

function safeParseJson(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

module.exports = {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  generateId,
  generateToken,
  sha256,
  safeEqual,
  hashPassword,
  verifyPassword,
  encryptSecret,
  decryptSecret,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  makeSessionMiddleware,
  requireAuth,
  requireCsrf,
  requireVerifiedIfEnabled,
  safeParseJson,
};
