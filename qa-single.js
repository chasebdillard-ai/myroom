const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');

const ROOT = __dirname;
const FILE_URL = 'file://' + path.join(ROOT, 'myroom-app.html');
const errors = [];

function launchOpts() {
  if (fs.existsSync('/usr/bin/google-chrome')) {
    return { executablePath: '/usr/bin/google-chrome' };
  }
  return {};
}

(async () => {
  const browser = await chromium.launch(launchOpts());
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));

  await page.goto(FILE_URL, { waitUntil: 'load' });
  await page.waitForSelector('#authGate:not([hidden])', { timeout: 8000 });
  await page.waitForTimeout(1800);
  await page.click('[data-auth-tab="login"]');
  await page.click('#demoLoginBtn');
  await page.waitForFunction(() => document.body.classList.contains('authed'), null, { timeout: 6000 });
  await page.waitForTimeout(400);
  const title = await page.textContent('#view-home .mini-me h3');
  console.log('mini-me name:', title);
  await ctx.close();

  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  p2.on('console', m => { if (m.type() === 'error') errors.push('file2 console: ' + m.text()); });
  p2.on('pageerror', e => errors.push('file2 pageerror: ' + e.message));
  await p2.goto(FILE_URL + '#room', { waitUntil: 'load' });
  await p2.waitForTimeout(1600);
  const gateVisible = await p2.isVisible('#authGate');
  console.log('unauthed room hash shows gate:', gateVisible);
  if (!gateVisible) errors.push('expected authGate visible for unauthed #room');
  await browser.close();

  if (errors.length) {
    console.log('ERRORS:\n' + errors.join('\n'));
    process.exit(2);
  }
  console.log('SINGLE-FILE OK');
})().catch(e => { console.error('FAIL:', e); process.exit(1); });
