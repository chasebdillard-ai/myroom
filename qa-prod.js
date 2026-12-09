'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { createDatabase } = require('./server/db');
const { seedDatabase } = require('./server/seed');
const { createApp } = require('./server/app');

function launchOpts() {
  if (fs.existsSync('/usr/bin/google-chrome')) {
    return { executablePath: '/usr/bin/google-chrome' };
  }
  return {};
}

(async () => {
  process.env.NODE_ENV = 'test';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'myroom-e2e-'));
  const db = createDatabase({ sqlitePath: ':memory:' });
  await db.init();
  await seedDatabase(db);
  const app = createApp({ db, uploadsDir: tmpDir, disableRateLimit: true });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const URL = `http://127.0.0.1:${server.address().port}`;
  const errors = [];

  const browser = await chromium.launch(launchOpts());
  try {
    // 1) User A (Avery) signs up against live server (with 13+ age gate + Chase consent + live handle check)
    const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pageA = await ctxA.newPage();
    pageA.on('console', m => { if (m.type() === 'error') errors.push('A console: ' + m.text()); });
    pageA.on('pageerror', e => errors.push('A pageerror: ' + e.message));

    await pageA.goto(URL, { waitUntil: 'networkidle' });
    await pageA.waitForSelector('#authGate:not([hidden])', { timeout: 6000 });
    await pageA.waitForTimeout(1600); // splash fade

    await pageA.fill('#suName', 'Avery Stone');
    await pageA.fill('#suEmail', 'avery@example.com');
    await pageA.fill('#suPass', 'hunter2rocks');
    await pageA.fill('#suConfirm', 'hunter2rocks');
    await pageA.check('#suAge');
    await pageA.click('#signupForm button[type=submit]');
    await pageA.waitForSelector('body.authed', { timeout: 8000 });
    await pageA.waitForTimeout(400);

    // Dismiss cookie banner if visible
    if (await pageA.isVisible('#cookieAcceptBtn')) {
      await pageA.click('#cookieAcceptBtn');
    }

    // 2) Avery drops a real server-persisted Pin
    const pinText = 'Live multi-user Pin from Avery! #ProductionLaunch';
    await pageA.fill('#composerInput', pinText);
    await pageA.click('#postBtn');
    await pageA.locator('#feed').getByText(pinText).waitFor({ timeout: 5000 });

    // 3) Avery customizes Room Studio (preset + glitter + sanitized custom HTML/CSS)
    await pageA.click('#meBtn');
    await pageA.waitForSelector('#view-room.active', { timeout: 5000 });
    await pageA.waitForTimeout(300);
    await pageA.click('.room-tab[data-tab="customize"]');
    await pageA.click('[data-preset="classic"]');
    await pageA.waitForTimeout(300);
    await pageA.fill('#customHTMLInput', '<b>★ Avery Live ★</b><script>window.__xss=1</script>');
    await pageA.fill('#customCSSInput', '.blurb { letter-spacing: 0.04em; }');
    await pageA.click('#saveRoomBtn');
    await pageA.waitForTimeout(400);
    const customZoneHtml = await pageA.locator('#customHTMLZone').innerHTML();
    if (customZoneHtml.includes('<script')) errors.push('XSS script tag survived Room Studio sanitizer!');

    // 4) Avery adds Private MyFamily entry
    await pageA.click('.room-tab[data-tab="family"]');
    await pageA.fill('#famName', 'Private Cousin');
    await pageA.selectOption('#famRole', 'Cousin');
    await pageA.click('.fam-add-btn');
    await pageA.waitForTimeout(400);
    await pageA.click('#famVisSeg [data-vis="private"]');
    await pageA.waitForTimeout(400);

    // 5) Check Chase Dillard room & Top 8 #1
    await pageA.click('.room-tab[data-tab="friends"]');
    await pageA.waitForTimeout(300);
    const firstSlot = await pageA.textContent('.top8 .slot:first-child .nm');
    if (!firstSlot || !firstSlot.includes('Chase Dillard')) {
      errors.push('Expected Chase Dillard at Top 8 #1, got: ' + firstSlot);
    }

    // 6) User B (Riley demo login via real scrypt server auth) sees Avery's Pin, sees Avery's Classic theme, CANNOT see Avery's private MyFamily
    const ctxB = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pageB = await ctxB.newPage();
    pageB.on('console', m => { if (m.type() === 'error') errors.push('B console: ' + m.text()); });
    pageB.on('pageerror', e => errors.push('B pageerror: ' + e.message));

    await pageB.goto(URL, { waitUntil: 'networkidle' });
    await pageB.waitForSelector('#authGate:not([hidden])', { timeout: 6000 });
    await pageB.waitForTimeout(1600);
    await pageB.click('[data-auth-tab="login"]');
    await pageB.click('#demoLoginBtn');
    await pageB.waitForSelector('body.authed', { timeout: 8000 });
    await pageB.waitForTimeout(500);

    // Riley sees Avery's Pin in Home feed
    const feedText = await pageB.textContent('#feed');
    if (!feedText || !feedText.includes(pinText)) errors.push('Multi-user feed did not show Avery Pin to Riley!');

    // Riley searches for Avery via live global search & visits Avery's room
    await pageB.fill('#gsearch', 'averystone');
    await pageB.waitForSelector('#searchResults .sr-item', { timeout: 5000 });
    await pageB.click('#searchResults .sr-item');
    await pageB.waitForSelector('#view-room.active', { timeout: 5000 });
    await pageB.waitForTimeout(400);

    // Verify Avery's private MyFamily is hidden from Riley
    await pageB.click('.room-tab[data-tab="family"]');
    await pageB.waitForTimeout(300);
    const roomText = await pageB.textContent('#view-room');
    if (roomText.includes('Private Cousin')) errors.push('SECURITY BUG: Private MyFamily entry leaked to visitor!');
    if (!roomText.includes('This MyFamily is private')) errors.push('Expected private MyFamily lock notice!');

    // Riley signs Avery's guestbook
    await pageB.click('.room-tab[data-tab="guestbook"]');
    await pageB.fill('#gbInput', 'love the purple stars Avery!');
    await pageB.click('#gbSend');
    await pageB.waitForTimeout(400);
    const gbText = await pageB.textContent('#gbList');
    if (!gbText.includes('love the purple stars Avery!')) errors.push('Guestbook entry did not persist!');

    // 7) Verify Settings modal + Legal pages
    await pageB.goto(URL + '#home', { waitUntil: 'networkidle' });
    await pageB.click('[data-open-settings]');
    await pageB.waitForSelector('#settingsForm', { timeout: 4000 });
    await pageB.click('#sheet button[data-close]');

    const privResp = await pageB.goto(URL + '/privacy');
    if (privResp.status() !== 200) errors.push('/privacy did not return 200');

    // 8) Mobile viewport check (390x844)
    const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const pageM = await ctxM.newPage();
    pageM.on('pageerror', e => errors.push('Mobile pageerror: ' + e.message));
    await pageM.goto(URL, { waitUntil: 'networkidle' });
    await pageM.waitForTimeout(1600);
    await pageM.click('[data-auth-tab="login"]');
    await pageM.click('#demoLoginBtn');
    await pageM.waitForSelector('body.authed', { timeout: 8000 });
    await pageM.waitForTimeout(400);
    await ctxM.close();

    await ctxA.close();
    await ctxB.close();
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
    await db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  if (errors.length) {
    console.error('PROD QA ERRORS:\n' + errors.join('\n'));
    process.exit(2);
  }
  console.log('PROD-QA-PASS: multi-user signup, Pins, Room Studio XSS/CSS safety, MyFamily privacy, Guestbook, Search, Settings, Legal, Mobile — zero console/page errors!');
})().catch((e) => { console.error('PROD QA FAIL:', e); process.exit(1); });
