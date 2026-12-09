const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8357';
const SHOT = p => '/home/user/screenshots/' + p;
(async () => {
  const browser = await chromium.launch();
  // desktop, demo account
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[data-auth-tab="login"]');
  await page.click('#demoLoginBtn');
  await page.waitForFunction(() => document.body.classList.contains('authed'), null, { timeout: 6000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: SHOT('home.png') });
  await page.goto(URL + '#room', { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  await page.screenshot({ path: SHOT('room.png') });
  await page.click('.room-tab[data-tab="friends"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: SHOT('top8-top3.png') });
  await page.click('.room-tab[data-tab="family"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: SHOT('myfamily.png') });
  // fresh: chase's room (first-friend journey)
  await page.goto(URL + '#home', { waitUntil: 'networkidle' });
  await page.click('.chase-card button');
  await page.waitForTimeout(550);
  await page.screenshot({ path: SHOT('chase-room.png') });
  // back to MY room, then studio with glitter preset
  await page.goto(URL + '#room', { waitUntil: 'networkidle' });
  await page.click('.bottomnav a[data-route="room"], .topnav a[data-route="room"]');
  await page.waitForTimeout(450);
  await page.click('.room-tab[data-tab="customize"]');
  await page.waitForTimeout(350);
  await page.click('[data-preset="glitter"]');
  await page.waitForTimeout(400);
  await page.click('.topnav a[data-route="room"]');
  await page.waitForTimeout(450);
  await page.screenshot({ path: SHOT('room-glitter.png') });
  await ctx.close();
  // auth gate shot
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  await p2.goto(URL, { waitUntil: 'networkidle' });
  await p2.waitForTimeout(2000);
  await p2.screenshot({ path: SHOT('auth-gate.png') });
  await ctx2.close();
  await browser.close();
  console.log('hero shots done');
})().catch(e => { console.error('FAIL:', e); process.exit(1); });
