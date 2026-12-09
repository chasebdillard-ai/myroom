const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8357';
const SHOT = p => '/home/user/screenshots/v2/' + p;
const errors = [];

(async () => {
  const browser = await chromium.launch();

  // ---------- 1) fresh browser: gate shows ----------
  let ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  let page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#authGate:not([hidden])', { timeout: 5000 });
  await page.waitForTimeout(1900); // let the boot splash fade
  await page.screenshot({ path: SHOT('01-auth-gate.png') });

  // ---------- 2) signup ----------
  await page.fill('#suName', 'Avery Stone');
  await page.waitForTimeout(150);
  await page.fill('#suEmail', 'avery@example.com');
  await page.fill('#suPhone', '3175550199');
  await page.fill('#suPass', 'hunter2rocks');
  await page.fill('#suConfirm', 'hunter2rocks');
  await page.screenshot({ path: SHOT('02-signup-filled.png') });
  await page.click('#signupForm button[type=submit]');
  await page.waitForFunction(() => document.body.classList.contains('authed'), null, { timeout: 6000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT('03-welcome-home.png') });

  // ---------- 3) room — my room ----------
  await page.goto(URL + '#room', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT('04-my-room.png'), fullPage: false });

  // ---------- 4) Top 8 tab (Top 3 module) ----------
  await page.click('.room-tab[data-tab="friends"]');
  await page.waitForTimeout(350);
  await page.screenshot({ path: SHOT('05-top3.png') });

  // ---------- 5) MyFamily ----------
  await page.click('.room-tab[data-tab="family"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: SHOT('06-family-public.png') });
  await page.click('#famVisSeg [data-vis="private"]');
  await page.waitForTimeout(350);
  await page.screenshot({ path: SHOT('07-family-private.png') });
  await page.click('#famVisSeg [data-vis="public"]');
  await page.fill('#famName', 'Jordan Stone');
  await page.selectOption('#famRole', 'Best Friend');
  await page.click('.fam-add-btn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT('08-family-added.png') });

  // ---------- 6) music services ----------
  await page.click('.room-tab[data-tab="music"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: SHOT('09-music-tab.png') });
  await page.click('[data-svc="apple"]');
  await page.waitForSelector('#svcForm');
  await page.screenshot({ path: SHOT('10-music-connect.png') });
  await page.click('.svc-cta');
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT('11-music-connected.png') });

  // ---------- 7) Room Studio ----------
  await page.click('.room-tab[data-tab="customize"]');
  await page.waitForTimeout(350);
  await page.screenshot({ path: SHOT('12-customize.png'), fullPage: true });
  await page.click('[data-preset="classic"]');
  await page.waitForTimeout(450);
  await page.click('.switch-row:has([data-toggle="glitter"])');
  await page.click('.switch-row:has([data-toggle="glow"])');
  await page.waitForTimeout(350);
  await page.screenshot({ path: SHOT('13-customize-classic.png') });
  await page.click('#previewVisitorBtn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT('14-visitor-preview.png') });

  // ---------- 8) chase's room ----------
  await page.goto(URL + '#home', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.click('.chase-card button');
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT('15-chase-room.png') });
  await page.click('.room-tab[data-tab="friends"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: SHOT('16-chase-top3.png') });
  await page.click('.room-tab[data-tab="guestbook"]');
  await page.fill('#gbInput', 'first!!! 👑');
  await page.click('#gbSend');
  await page.waitForTimeout(450);
  await page.screenshot({ path: SHOT('17-chase-guestbook.png') });

  // ---------- 9) feed shows chase pins + photo ----------
  await page.goto(URL + '#home', { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  await page.screenshot({ path: SHOT('18-feed.png') });

  await ctx.close();

  // ---------- 10) logout flow (fresh authed session persists per ctx; use new ctx with demo login) ----------
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console2: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror2: ' + e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[data-auth-tab="login"]');
  await page.click('#demoLoginBtn');
  await page.waitForFunction(() => document.body.classList.contains('authed'), null, { timeout: 6000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT('19-demo-login.png') });
  // phone login mode sanity: logout then login with phone
  await page.click('[data-logout]');
  await page.waitForSelector('#authGate:not([hidden])', { timeout: 5000 });
  await page.click('[data-auth-tab="login"]');
  await page.click('[data-login-mode="phone"]');
  await page.fill('#liPhone', '3175550134');
  await page.fill('#liPass', 'demo-2004');
  await page.click('#loginForm button[type=submit]');
  await page.waitForFunction(() => document.body.classList.contains('authed'), null, { timeout: 6000 });
  console.log('phone login OK');
  await ctx.close();

  // ---------- 11) mobile ----------
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push('mobile pageerror: ' + e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[data-auth-tab="login"]');
  await page.click('#demoLoginBtn');
  await page.waitForFunction(() => document.body.classList.contains('authed'), null, { timeout: 6000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT('20-mobile-home.png') });
  await page.goto(URL + '#room', { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  await page.screenshot({ path: SHOT('21-mobile-room.png') });
  await ctx.close();

  await browser.close();
  if (errors.length) { console.log('ERRORS:\n' + errors.join('\n')); process.exit(2); }
  console.log('QA-PASS: no console/page errors');
})().catch(e => { console.error('QA-FAIL:', e); process.exit(1); });
