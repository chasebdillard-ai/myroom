'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Dual-engine database layer:
 * - Production: PostgreSQL via `pg` when DATABASE_URL is postgres:// or postgresql:// (e.g. Neon free tier)
 * - Local dev / tests / Route C single-container: Node 22 built-in `node:sqlite` (zero native C++ build deps)
 *
 * All queries use standard PostgreSQL positional placeholders ($1, $2, ...).
 * In SQLite mode, placeholders are automatically rewritten to `?` in occurrence order.
 */

function rewriteSqlForSqlite(sql, params = []) {
  const outParams = [];
  const rewritten = sql.replace(/\$(\d+)/g, (_, numStr) => {
    const idx = Number(numStr) - 1;
    outParams.push(params[idx] === undefined ? null : params[idx]);
    return '?';
  });
  return { sql: rewritten, params: outParams };
}

function normalizeRow(row) {
  if (!row || typeof row !== 'object') return row;
  // node:sqlite returns null-prototype objects; copy to plain object for JSON/assert ergonomics
  return Object.assign({}, row);
}

function createPgDb(connectionString) {
  const { Pool } = require('pg');
  const needsSsl =
    /sslmode=require/i.test(connectionString) ||
    /neon\.tech|render\.com|supabase\.co|koyeb/i.test(connectionString);

  const pool = new Pool({
    connectionString,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    max: Number(process.env.PG_POOL_MAX || 10),
    idleTimeoutMillis: 30000,
  });

  return {
    dialect: 'postgres',
    async query(sql, params = []) {
      const res = await pool.query(sql, params);
      return { rows: res.rows, rowCount: res.rowCount };
    },
    async get(sql, params = []) {
      const res = await pool.query(sql, params);
      return res.rows[0] || null;
    },
    async all(sql, params = []) {
      const res = await pool.query(sql, params);
      return res.rows;
    },
    async run(sql, params = []) {
      const res = await pool.query(sql, params);
      return { changes: res.rowCount || 0 };
    },
    async exec(sql) {
      await pool.query(sql);
    },
    async transaction(fn) {
      const client = await pool.connect();
      const tx = {
        dialect: 'postgres',
        async query(sql, params = []) {
          const res = await client.query(sql, params);
          return { rows: res.rows, rowCount: res.rowCount };
        },
        async get(sql, params = []) {
          const res = await client.query(sql, params);
          return res.rows[0] || null;
        },
        async all(sql, params = []) {
          const res = await client.query(sql, params);
          return res.rows;
        },
        async run(sql, params = []) {
          const res = await client.query(sql, params);
          return { changes: res.rowCount || 0 };
        },
      };
      try {
        await client.query('BEGIN');
        const result = await fn(tx);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}

function createSqliteDb(filePath) {
  const { DatabaseSync } = require('node:sqlite');
  if (filePath !== ':memory:') {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }
  const conn = new DatabaseSync(filePath);
  conn.exec('PRAGMA foreign_keys = ON;');
  if (filePath !== ':memory:') {
    conn.exec('PRAGMA journal_mode = WAL;');
  }

  const runInternal = (sql, params = []) => {
    const { sql: q, params: p } = rewriteSqlForSqlite(sql, params);
    const stmt = conn.prepare(q);
    return stmt.run(...p);
  };
  const getInternal = (sql, params = []) => {
    const { sql: q, params: p } = rewriteSqlForSqlite(sql, params);
    const stmt = conn.prepare(q);
    const row = stmt.get(...p);
    return row ? normalizeRow(row) : null;
  };
  const allInternal = (sql, params = []) => {
    const { sql: q, params: p } = rewriteSqlForSqlite(sql, params);
    const stmt = conn.prepare(q);
    return stmt.all(...p).map(normalizeRow);
  };

  const api = {
    dialect: 'sqlite',
    async query(sql, params = []) {
      const trimmed = sql.trim();
      if (/^(SELECT|WITH|PRAGMA)/i.test(trimmed) || /\bRETURNING\b/i.test(trimmed)) {
        const rows = allInternal(sql, params);
        return { rows, rowCount: rows.length };
      }
      const res = runInternal(sql, params);
      return { rows: [], rowCount: Number(res.changes || 0) };
    },
    async get(sql, params = []) {
      return getInternal(sql, params);
    },
    async all(sql, params = []) {
      return allInternal(sql, params);
    },
    async run(sql, params = []) {
      const res = runInternal(sql, params);
      return { changes: Number(res.changes || 0) };
    },
    async exec(sql) {
      conn.exec(sql);
    },
    async transaction(fn) {
      conn.exec('BEGIN IMMEDIATE');
      try {
        const result = await fn(api);
        conn.exec('COMMIT');
        return result;
      } catch (err) {
        try { conn.exec('ROLLBACK'); } catch (_) { /* ignore rollback error */ }
        throw err;
      }
    },
    async close() {
      conn.close();
    },
  };
  return api;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    handle TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone_e164 TEXT UNIQUE,
    pass_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    is_demo INTEGER NOT NULL DEFAULT 0,
    verified_at TEXT,
    verify_token_hash TEXT,
    photo_url TEXT,
    tag TEXT NOT NULL DEFAULT 'new room, fresh paint',
    location TEXT NOT NULL DEFAULT 'Somewhere nostalgic',
    mood TEXT NOT NULL DEFAULT 'just moved in',
    mood_emoji TEXT NOT NULL DEFAULT '✨',
    ring TEXT,
    profile_song_id TEXT NOT NULL DEFAULT 'glow',
    blurb_html TEXT NOT NULL DEFAULT '',
    modules_json TEXT NOT NULL DEFAULT '[]',
    family_visibility TEXT NOT NULL DEFAULT 'public',
    age_confirmed INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    csrf_token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    user_agent TEXT,
    ip TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at)`,

  `CREATE TABLE IF NOT EXISTS follows (
    follower_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (follower_id, followee_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_follows_followee ON follows(followee_id)`,

  `CREATE TABLE IF NOT EXISTS top8_slots (
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slot_index INTEGER NOT NULL,
    friend_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (owner_id, slot_index)
  )`,

  `CREATE TABLE IF NOT EXISTS pins (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    media_kind TEXT,
    media_json TEXT,
    mood TEXT,
    song_id TEXT,
    shares_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_pins_created ON pins(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_pins_user ON pins(user_id)`,

  `CREATE TABLE IF NOT EXISTS pin_likes (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pin_id TEXT NOT NULL REFERENCES pins(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, pin_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_pin_likes_pin ON pin_likes(pin_id)`,

  `CREATE TABLE IF NOT EXISTS pin_saves (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pin_id TEXT NOT NULL REFERENCES pins(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, pin_id)
  )`,

  `CREATE TABLE IF NOT EXISTS pin_comments (
    id TEXT PRIMARY KEY,
    pin_id TEXT NOT NULL REFERENCES pins(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_pin_comments_pin ON pin_comments(pin_id, created_at)`,

  `CREATE TABLE IF NOT EXISTS guestbook_entries (
    id TEXT PRIMARY KEY,
    room_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    reply_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    reply_text TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_guestbook_room ON guestbook_entries(room_user_id, created_at DESC)`,

  `CREATE TABLE IF NOT EXISTS family_members (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    linked_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_family_owner ON family_members(owner_id, sort_order)`,

  `CREATE TABLE IF NOT EXISTS room_themes (
    owner_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    read_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(sender_id, recipient_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id, read_at)`,

  `CREATE TABLE IF NOT EXISTS music_connections (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'demo',
    provider_user_id TEXT,
    display_label TEXT NOT NULL,
    scope TEXT,
    token_enc TEXT,
    expires_at TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, provider)
  )`,

  `CREATE TABLE IF NOT EXISTS room_tracks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'track',
    title TEXT NOT NULL,
    artist TEXT NOT NULL DEFAULT '',
    source_url TEXT NOT NULL,
    embed_url TEXT NOT NULL,
    is_profile_song INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_room_tracks_user ON room_tracks(user_id, created_at DESC)`,

  `CREATE TABLE IF NOT EXISTS uploads (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    filename TEXT NOT NULL UNIQUE,
    url TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    data_b64 TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets(user_id)`,

  `CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS blocks (
    blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (blocker_id, blocked_id)
  )`,
];

async function initSchema(db) {
  for (const stmt of SCHEMA_STATEMENTS) {
    await db.exec(stmt);
  }
}

function normalizeDatabaseUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  // Handle Neon's default copy button which wraps the URI as: psql 'postgresql://...'
  const match = s.match(/postgres(?:ql)?:\/\/[^\s'"]+/i);
  if (match) return match[0];
  return s.replace(/^['"]|['"]$/g, '').trim();
}

function createDatabase(options = {}) {
  const rawUrl = options.databaseUrl ?? process.env.DATABASE_URL ?? '';
  const databaseUrl = normalizeDatabaseUrl(rawUrl);
  let db;
  if (/^postgres(ql)?:\/\//i.test(databaseUrl)) {
    db = createPgDb(databaseUrl);
  } else {
    if (process.env.NODE_ENV === 'production' && !options.sqlitePath) {
      console.warn('[db] WARNING: DATABASE_URL is missing or not a postgres:// URL — falling back to ephemeral SQLite! Set DATABASE_URL to Neon Postgres for persistent multi-user data.');
    }
    const dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, '..', 'data');
    const sqlitePath = options.sqlitePath || process.env.DATABASE_PATH || path.join(dataDir, 'myroom.sqlite');
    db = createSqliteDb(sqlitePath);
  }
  db.init = () => initSchema(db);
  return db;
}

module.exports = { createDatabase, initSchema, normalizeDatabaseUrl };
