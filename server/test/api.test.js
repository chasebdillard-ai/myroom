'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createDatabase, normalizeDatabaseUrl } = require('../db');
const { seedDatabase } = require('../seed');
const { createApp } = require('../app');
const { sanitizeRoomHTML, sanitizeRoomCSS } = require('../sanitize');

class SessionClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookie = '';
    this.csrf = '';
  }

  async req(method, urlPath, body, extraHeaders = {}) {
    const headers = { ...extraHeaders };
    if (this.cookie) headers.cookie = this.cookie;
    if (this.csrf && !['GET', 'HEAD'].includes(method)) {
      headers['x-csrf-token'] = this.csrf;
    }
    let payload;
    if (body instanceof FormData) {
      payload = body;
    } else if (body !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const res = await fetch(this.baseUrl + urlPath, { method, headers, body: payload, redirect: 'manual' });
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of setCookies) {
      const first = sc.split(';')[0];
      if (first.startsWith('myroom_sid=')) {
        const val = first.slice('myroom_sid='.length);
        this.cookie = val ? first : '';
      }
    }
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : await res.text();
    if (data && typeof data === 'object' && data.csrfToken) {
      this.csrf = data.csrfToken;
    }
    return { status: res.status, data, headers: res.headers };
  }
}

let server;
let baseUrl;
let db;
let tmpUploads;

test.before(async () => {
  process.env.NODE_ENV = 'test';
  tmpUploads = fs.mkdtempSync(path.join(os.tmpdir(), 'myroom-uploads-'));
  db = createDatabase({ sqlitePath: ':memory:' });
  await db.init();
  await seedDatabase(db);
  const app = createApp({ db, uploadsDir: tmpUploads, disableRateLimit: true });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await db.close();
  fs.rmSync(tmpUploads, { recursive: true, force: true });
});

test('Sanitizers strip XSS scripts, handlers, CSS url() exfiltration, and scope selectors', () => {
  const dirtyHtml = `<div onclick="alert(1)"><script>evil()</script><a href="javascript:alert(2)">bad</a><a href="https://example.com">good</a><b style="color:#ff5ea8;background-image:url(https://evil.test/x)">hi</b></div>`;
  const cleanHtml = sanitizeRoomHTML(dirtyHtml);
  assert.ok(!cleanHtml.includes('<script'), 'script tag stripped');
  assert.ok(!cleanHtml.includes('onclick'), 'inline handler stripped');
  assert.ok(!cleanHtml.includes('javascript:'), 'javascript href stripped');
  assert.ok(!cleanHtml.includes('evil.test'), 'css url() exfil stripped from style');
  assert.ok(cleanHtml.includes('https://example.com'), 'safe https link kept');
  assert.ok(cleanHtml.includes('rel="noopener noreferrer nofollow"'), 'safe link rel enforced');

  const dirtyCss = `
    @import url("https://evil.test/leak.css");
    body { background: url("https://evil.test/track"); }
    .topbar { display: none; }
    .blurb { color: #ff5ea8; letter-spacing: 0.04em; background-image: url(https://evil.test/a); }
    .room-id h1 { text-shadow: 2px 2px #000; }
  `;
  const cleanCss = sanitizeRoomCSS(dirtyCss);
  assert.ok(!cleanCss.includes('@import'), '@import stripped');
  assert.ok(!cleanCss.includes('evil.test'), 'url() stripped');
  assert.ok(!cleanCss.includes('body'), 'body selector blocked');
  assert.ok(!cleanCss.includes('.topbar'), 'app chrome selector blocked');
  assert.ok(cleanCss.includes('#view-room.themed .blurb'), 'blurb scoped under #view-room.themed');
  assert.ok(cleanCss.includes('color: #ff5ea8;'), 'safe color preserved');
  assert.ok(cleanCss.includes('#view-room.themed .room-id h1'), 'room heading scoped');

  // Neon default copy format (`psql 'postgresql://...'`) unwraps cleanly
  assert.equal(
    normalizeDatabaseUrl("psql 'postgresql://user:pass@ep-cool.us-east-2.aws.neon.tech/neondb?sslmode=require'"),
    'postgresql://user:pass@ep-cool.us-east-2.aws.neon.tech/neondb?sslmode=require'
  );
});

test('Health, config, and legal pages respond cleanly', async () => {
  const c = new SessionClient(baseUrl);
  const h = await c.req('GET', '/api/health');
  assert.equal(h.status, 200);
  assert.equal(h.data.ok, true);

  const cfg = await c.req('GET', '/api/config');
  assert.equal(cfg.status, 200);
  assert.equal(cfg.data.mode, 'live');
  assert.equal(cfg.data.enablePhoneLogin, false);

  for (const p of ['/privacy', '/terms', '/contact']) {
    const r = await c.req('GET', p);
    assert.equal(r.status, 200);
    assert.ok(r.data.includes('MyRoom'));
  }

  for (const asset of ['/manifest.webmanifest', '/apple-touch-icon.png', '/favicon.ico', '/assets/myroom-og.png', '/assets/icon-512.png']) {
    const r = await fetch(baseUrl + asset);
    assert.equal(r.status, 200, `${asset} should return 200`);
  }
});

test('Multi-user signup, Chase first-friend invariant, CSRF enforcement, Pins, Rooms, MyFamily privacy, Guestbook, Top 3, Uploads, Report/Block, GDPR export & delete', async () => {
  const alice = new SessionClient(baseUrl);
  const bob = new SessionClient(baseUrl);

  // 1) Handle availability check
  const chk1 = await alice.req('GET', '/api/auth/check-handle?handle=chasedillard');
  assert.equal(chk1.data.available, false);
  const chk2 = await alice.req('GET', '/api/auth/check-handle?handle=alice_2006');
  assert.equal(chk2.data.available, true);

  // 2) Signup rejects missing Chase consent or age gate
  const badSignup = await alice.req('POST', '/api/auth/signup', {
    name: 'Alice Vance', handle: 'alice_2006', email: 'alice@example.com',
    password: 'password123', chaseConsent: false, ageConfirmed: true,
  });
  assert.equal(badSignup.status, 400);

  // 3) Valid signup for Alice & Bob
  const sAlice = await alice.req('POST', '/api/auth/signup', {
    name: 'Alice Vance', handle: 'alice_2006', email: 'alice@example.com',
    password: 'password123', chaseConsent: true, ageConfirmed: true,
  });
  assert.equal(sAlice.status, 201);
  assert.ok(alice.cookie.startsWith('myroom_sid='), 'HttpOnly session cookie set');
  assert.ok(alice.csrf.length > 10, 'CSRF token issued');

  const sBob = await bob.req('POST', '/api/auth/signup', {
    name: 'Bob Mercer', handle: 'bob_2006', email: 'bob@example.com',
    password: 'password456', chaseConsent: true, ageConfirmed: true,
  });
  assert.equal(sBob.status, 201);

  // 4) CSRF rejection without token
  const noCsrf = await fetch(baseUrl + '/api/pins', {
    method: 'POST',
    headers: { cookie: alice.cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'forged pin' }),
  });
  assert.equal(noCsrf.status, 403);

  // 5) Chase is auto-friended #1 and cannot be silently unfriended
  const aliceRoom = await alice.req('GET', '/api/rooms/me');
  assert.equal(aliceRoom.status, 200);
  assert.equal(aliceRoom.data.top8[0].id, 'chase');
  assert.ok(aliceRoom.data.guestbook.some((g) => g.userId === 'chase'), 'Chase signed welcome guestbook');

  const unfriendChase = await alice.req('DELETE', '/api/follows/chase');
  assert.equal(unfriendChase.status, 400);

  // 6) Multi-user Pins persist across accounts
  const pinRes = await alice.req('POST', '/api/pins', { text: 'hello multi-user MyRoom! #LaunchDay' });
  assert.equal(pinRes.status, 201);
  const pinId = pinRes.data.pin.id;

  const bobFeed = await bob.req('GET', '/api/feed');
  assert.equal(bobFeed.status, 200);
  assert.ok(bobFeed.data.pins.some((p) => p.id === pinId && p.author.handle === 'alice_2006'));

  // Bob likes, saves, and comments on Alice's Pin
  const likeRes = await bob.req('POST', `/api/pins/${pinId}/like`);
  assert.equal(likeRes.data.liked, true);
  assert.equal(likeRes.data.likes, 1);

  const saveRes = await bob.req('POST', `/api/pins/${pinId}/save`);
  assert.equal(saveRes.data.saved, true);
  const savedFeed = await bob.req('GET', '/api/feed?filter=saved');
  assert.equal(savedFeed.data.pins.length, 1);
  assert.equal(savedFeed.data.pins[0].id, pinId);

  const commentRes = await bob.req('POST', `/api/pins/${pinId}/comments`, { text: 'first reply!' });
  assert.equal(commentRes.status, 201);

  // 7) Per-account Room Studio theme persistence + server-side sanitization
  const themeSave = await alice.req('PUT', '/api/me/theme', {
    presetId: 'classic',
    glitter: true,
    glow: true,
    customHTML: '<b>Alice Rulez</b><script>alert(1)</script>',
    customCSS: '.blurb { color: #ff5ea8; background: url(https://evil.test/x); } body { display:none; }',
  });
  assert.equal(themeSave.status, 200);
  assert.ok(!themeSave.data.theme.customHTML.includes('<script'));
  assert.ok(!themeSave.data.theme.customCSS.includes('evil.test'));
  assert.ok(themeSave.data.theme.customCSS.includes('#view-room.themed .blurb'));

  // Bob sees Alice's persisted room theme
  const bobSeesAlice = await bob.req('GET', '/api/rooms/alice_2006');
  assert.equal(bobSeesAlice.data.theme.presetId, 'classic');
  assert.equal(bobSeesAlice.data.theme.glitter, true);

  // 8) MyFamily CRUD + SERVER-ENFORCED Private visibility
  const famAdd = await alice.req('POST', '/api/me/family', { name: 'Secret Sister', role: 'Sister' });
  assert.equal(famAdd.status, 201);

  // Public by default -> Bob sees it
  const famPub = await bob.req('GET', '/api/rooms/alice_2006');
  assert.equal(famPub.data.family.visibility, 'public');
  assert.equal(famPub.data.family.entries.length, 1);

  // Switch to private -> Bob receives ZERO entries from the API!
  await alice.req('PATCH', '/api/me/family/visibility', { visibility: 'private' });
  const famPriv = await bob.req('GET', '/api/rooms/alice_2006');
  assert.equal(famPriv.data.family.visibility, 'private');
  assert.equal(famPriv.data.family.entries.length, 0);

  // Alice (owner) still sees her own family
  const famSelf = await alice.req('GET', '/api/rooms/me');
  assert.equal(famSelf.data.family.entries.length, 1);

  // 9) Guestbook persists + owner reply
  const gbSign = await bob.req('POST', '/api/rooms/alice_2006/guestbook', { text: 'cool purple stars!' });
  assert.equal(gbSign.status, 201);
  const gbReply = await alice.req('POST', `/api/guestbook/${gbSign.data.entry.id}/reply`, { text: 'ty bob!!' });
  assert.equal(gbReply.status, 200);

  // 10) Real DMs + Top 3 real ping ranking
  await bob.req('POST', `/api/messages/${sAlice.data.user.id}`, { text: 'ping 1' });
  await bob.req('POST', `/api/messages/${sAlice.data.user.id}`, { text: 'ping 2' });
  await alice.req('POST', `/api/messages/${sBob.data.user.id}`, { text: 'pong 3' });

  const aliceAfterMsgs = await alice.req('GET', '/api/rooms/me');
  assert.equal(aliceAfterMsgs.data.top3[0].user.handle, 'bob_2006', 'Bob ranked #1 in Alice Top 3 from real pings');
  assert.ok(aliceAfterMsgs.data.top3[0].pings >= 4);

  // 11) Magic-byte image upload validation (rejects fake SVG/script, accepts valid PNG)
  const fakeForm = new FormData();
  fakeForm.append('file', new Blob(['<svg onload=alert(1)></svg>'], { type: 'image/jpeg' }), 'evil.jpg');
  const badUp = await alice.req('POST', '/api/uploads', fakeForm);
  assert.equal(badUp.status, 400);

  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 73, 72, 68, 82]);
  const okForm = new FormData();
  okForm.append('file', new Blob([pngHeader], { type: 'image/png' }), 'bg.png');
  const okUp = await alice.req('POST', '/api/uploads', okForm);
  assert.equal(okUp.status, 201);
  assert.ok(okUp.data.url.startsWith('/uploads/'));
  const fetchedImg = await fetch(baseUrl + okUp.data.url);
  assert.equal(fetchedImg.status, 200);
  assert.equal(fetchedImg.headers.get('content-type'), 'image/png');
  assert.equal(fetchedImg.headers.get('x-content-type-options'), 'nosniff');

  // Shareable /@handle room link renders OpenGraph card
  const ogResp = await alice.req('GET', '/@alice_2006');
  assert.equal(ogResp.status, 200);
  assert.ok(ogResp.data.includes('og:title') && ogResp.data.includes('Alice Vance'));

  // 12) Report & Block filtering
  const rep = await bob.req('POST', '/api/reports', { targetType: 'pin', targetId: pinId, reason: 'Testing report flow' });
  assert.equal(rep.status, 201);

  await bob.req('POST', `/api/blocks/${sAlice.data.user.id}`);
  const bobFeedBlocked = await bob.req('GET', '/api/feed');
  assert.ok(!bobFeedBlocked.data.pins.some((p) => p.id === pinId), 'Blocked user pins hidden');
  await bob.req('DELETE', `/api/blocks/${sAlice.data.user.id}`);

  // 12.5) Real Music Tracks (Spotify / Apple Music / YouTube Music / Amazon Music) + rejecting unsafe URLs
  const evilTrack = await alice.req('POST', '/api/me/tracks', { url: 'https://evil.example/payload.html' });
  assert.equal(evilTrack.status, 400);

  const spTrack = await alice.req('POST', '/api/me/tracks', {
    url: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=abc',
    title: 'Never Gonna Give You Up',
    artist: 'Rick Astley',
    setAsProfileSong: true,
  });
  assert.equal(spTrack.status, 201);
  assert.equal(spTrack.data.track.provider, 'spotify');
  assert.equal(spTrack.data.track.embedUrl, 'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator');

  const appleTrack = await alice.req('POST', '/api/me/tracks', {
    url: 'https://music.apple.com/us/album/welcome-to-the-black-parade/1156311431?i=1156311579',
    title: 'Welcome to the Black Parade',
    artist: 'My Chemical Romance',
    setAsProfileSong: false,
  });
  assert.equal(appleTrack.status, 201);
  assert.equal(appleTrack.data.track.provider, 'apple');
  assert.ok(appleTrack.data.track.embedUrl.startsWith('https://embed.music.apple.com/'));

  const ytTrack = await alice.req('POST', '/api/me/tracks', {
    url: 'https://music.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'YT Test Track',
    setAsProfileSong: false,
  });
  assert.equal(ytTrack.status, 201);
  assert.equal(ytTrack.data.track.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');

  // Switch Alice's active profile song to Apple Music track & verify Bob sees it when visiting Alice's room
  await alice.req('PATCH', `/api/me/tracks/${appleTrack.data.track.id}/profile`);
  const bobSeesMusic = await bob.req('GET', '/api/rooms/alice_2006');
  assert.equal(bobSeesMusic.data.profileTrack.id, appleTrack.data.track.id);
  assert.equal(bobSeesMusic.data.tracks.length, 3);

  // 13) GDPR Export & Permanent Account Deletion
  const exp = await alice.req('GET', '/api/me/export');
  assert.equal(exp.status, 200);
  assert.equal(exp.data.account.handle, 'alice_2006');
  assert.ok(exp.data.pins.length >= 1);

  const badDel = await alice.req('DELETE', '/api/me', { password: 'wrong' });
  assert.equal(badDel.status, 401);

  const okDel = await alice.req('DELETE', '/api/me', { password: 'password123' });
  assert.equal(okDel.status, 200);
  assert.equal(okDel.data.deleted, true);

  // Confirm deleted session & account no longer exist
  const afterDel = await alice.req('GET', '/api/auth/me');
  assert.equal(afterDel.data.user, null);

  // 14) Demo account login works with scrypt
  const riley = new SessionClient(baseUrl);
  const loginRes = await riley.req('POST', '/api/auth/login', {
    mode: 'email', email: 'riley@myroom.app', password: 'demo-2004',
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.data.user.handle, 'rileyq');
});
