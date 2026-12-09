'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createDatabase } = require('./db');
const { seedDatabase } = require('./seed');
const { createApp } = require('./app');

// Load local .env if present (zero external dotenv dependency needed)
function loadDotEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) process.env[key] = val;
  }
}

async function main() {
  loadDotEnv();
  if (process.env.NODE_ENV === 'production' && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 24)) {
    console.error('FATAL: SESSION_SECRET must be set to at least 24 random characters in production.');
    process.exit(1);
  }

  const db = createDatabase();
  await db.init();
  await seedDatabase(db);

  const app = createApp({ db });
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';

  const server = app.listen(port, host, () => {
    console.log(`MyRoom server listening on http://${host}:${port} (db: ${db.dialect}, env: ${process.env.NODE_ENV || 'development'})`);
  });

  const shutdown = async () => {
    console.log('Shutting down MyRoom server…');
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Failed to start MyRoom server:', err);
  process.exit(1);
});
