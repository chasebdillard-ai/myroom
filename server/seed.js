'use strict';

const { hashPassword, generateId } = require('./auth');
const { defaultTheme } = require('./sanitize');

const CHASE_THEME = {
  ...defaultTheme(),
  presetId: 'classic',
  glitter: true,
  glow: true,
  sparkleCursor: false,
};

const CHASE_MODULES = [
  { emoji: '👑', label: 'Role', value: 'founder of MyRoom', cls: 'purple' },
  { emoji: '🏗️', label: 'Currently', value: 'rebuilding the internet', cls: 'amber' },
  { emoji: '🍪', label: 'Bakes', value: 'emotional support cookies', cls: 'pink' },
  { emoji: '📻', label: 'Station', value: 'MyRoom Radio, all day', cls: 'teal' },
  { emoji: '👪', label: 'First friend to', value: 'everyone (yes, you)', cls: 'lime' },
  { emoji: '📼', label: 'Status', value: 'online since 2004', cls: 'cloud' },
];

const RILEY_MODULES = [
  { emoji: '🎧', label: 'Currently looping', value: 'Neon Porchlight', cls: 'purple' },
  { emoji: '📍', label: 'Local weather', value: 'Clear, 41°F', cls: 'cloud' },
  { emoji: '🍜', label: 'Eating', value: 'ramen, again', cls: 'amber' },
  { emoji: '😴', label: 'Sleep schedule', value: 'theoretical', cls: 'pink' },
  { emoji: '🎸', label: 'Go-to genre', value: 'indie / emo revival', cls: 'teal' },
  { emoji: '✨', label: 'Aura', value: 'nostalgic + feral', cls: 'lime' },
];

function defaultModulesFor(user) {
  return [
    { emoji: user.mood_emoji || '🎧', label: 'Current vibe', value: user.mood || 'just moved in', cls: 'purple' },
    { emoji: '✨', label: 'Room status', value: 'vibing responsibly', cls: 'amber' },
    { emoji: '🎶', label: 'Room soundtrack', value: 'Neon Porchlight', cls: 'teal' },
    { emoji: '📌', label: 'Top Pin', value: 'freshly pinned', cls: 'pink' },
    { emoji: '🗓️', label: 'Here since', value: '2026', cls: 'cloud' },
    { emoji: '🧭', label: 'Coordinates', value: user.location || 'Somewhere nostalgic', cls: 'lime' },
  ];
}

function hoursAgo(h) {
  return new Date(Date.now() - h * 3600 * 1000).toISOString();
}

async function seedDatabase(db) {
  const existingChase = await db.get('SELECT id FROM users WHERE id = $1', ['chase']);
  if (existingChase) return;

  const ownerPassHash = await hashPassword(process.env.CHASE_INITIAL_PASSWORD || 'myroom-founder-2004!');
  const demoPassHash = await hashPassword('demo-2004');
  const seedDemo = process.env.SEED_DEMO_DATA !== 'false';

  // 1) Always seed Chase Dillard (founder / owner / everyone's first friend)
  await db.run(
    `INSERT INTO users (
      id, handle, name, email, phone_e164, pass_hash, role, is_demo, verified_at,
      photo_url, tag, location, mood, mood_emoji, ring, profile_song_id,
      blurb_html, modules_json, family_visibility, age_confirmed, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
    [
      'chase',
      'chasedillard',
      'Chase Dillard',
      process.env.CHASE_EMAIL || 'chase@myroom.app',
      null,
      ownerPassHash,
      'owner',
      0,
      hoursAgo(24 * 365),
      '/assets/chase-avatar.jpg',
      '👑 founder of MyRoom',
      'Anderson, Indiana',
      'building the room I always wanted',
      '👑',
      null,
      'chasetheme',
      'hey hey. I’m Chase — I made MyRoom because the internet got too serious and too corporate and I miss the glitter. <span class="hl">everyone is somebody’s first friend here. that’s the whole point.</span> sign the guestbook, wreck your room, be weird, be kind. <span class="tag">#WelcomeToMyRoom</span> <span class="tag">#Founder</span>',
      JSON.stringify(CHASE_MODULES),
      'public',
      1,
      '2024-06-01T00:00:00.000Z',
    ]
  );

  await db.run(
    `INSERT INTO room_themes (owner_id, theme_json, updated_at) VALUES ($1, $2, $3)`,
    ['chase', JSON.stringify(CHASE_THEME), hoursAgo(1)]
  );

  // Chase's founder Pins
  await db.run(
    `INSERT INTO pins (id, user_id, text, media_kind, media_json, mood, song_id, shares_count, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      'c0',
      'chase',
      'welcome to MyRoom. I built this because I missed it — the glitter, the guestbooks, the top friends who actually meant something. You are my friend now. That is how this works here. 👑',
      null,
      null,
      'building',
      null,
      96,
      hoursAgo(24),
    ]
  );
  await db.run(
    `INSERT INTO pins (id, user_id, text, media_kind, media_json, mood, song_id, shares_count, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      'c1',
      'chase',
      'rule one of MyRoom: your room is YOURS. change the background, change the font, make it glitter. we are not here to be boring. #MyRoom #CustomizeEverything',
      null,
      null,
      null,
      null,
      61,
      hoursAgo(72),
    ]
  );

  if (!seedDemo) {
    // Minimal family for Chase even without demo users
    await db.run(
      `INSERT INTO family_members (id, owner_id, name, role, linked_user_id, sort_order, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      ['cf1', 'chase', 'Denise Dillard', 'Mom', null, 1, hoursAgo(100)]
    );
    await db.run(
      `INSERT INTO family_members (id, owner_id, name, role, linked_user_id, sort_order, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      ['cf5', 'chase', 'The internet', 'Chosen Family', null, 2, hoursAgo(100)]
    );
    return;
  }

  // 2) Seed demo community accounts (marked is_demo=1)
  const demoUsers = [
    {
      id: 'riley', handle: 'rileyq', name: 'Riley Quinn', email: 'riley@myroom.app', phone: '+13175550134',
      tag: '🎧 playlist archaeologist', location: 'Anderson, Indiana', mood: 'making playlists at 2am', mood_emoji: '🎧',
      ring: null, song: 'glow', modules: RILEY_MODULES,
      blurb: 'hi welcome to my room ✿ I make playlists for drives that haven’t happened yet, collect cassette tapes that don’t play anymore, and believe the top 8 should have never left. <span class="hl">currently: 2am, one lamp on, one more song.</span> say hi in the guestbook — I read every one. <span class="tag">#roomTour</span> <span class="tag">#MyTop8</span>',
    },
    { id: 'zoe', handle: 'zoemartz', name: 'Zoe Martins', email: 'zoe@demo.myroom.app', tag: '🎨 painting the void', location: 'Indianapolis, IN', mood: 'paint on my hands, music on repeat', mood_emoji: '🎨', ring: 'pink', song: 'paint' },
    { id: 'dev', handle: 'devmode', name: 'Dev Patel', email: 'dev@demo.myroom.app', tag: '💻 shipping at 3am', location: 'Chicago, IL', mood: 'refactoring my whole personality', mood_emoji: '💻', ring: 'aqua', song: 'quiet' },
    { id: 'kayla', handle: 'kaylaaaa', name: 'Kayla Reed', email: 'kayla@demo.myroom.app', tag: '🌊 beach person (actually)', location: 'San Diego, CA', mood: 'salt in the air, sand in my car', mood_emoji: '🌊', ring: null, song: 'drive' },
    { id: 'marcus', handle: 'marcusb', name: 'Marcus Bloom', email: 'marcus@demo.myroom.app', tag: '🎸 band practice tuesdays', location: 'Bloomington, IN', mood: 'new song. new noise. same hoodie.', mood_emoji: '🎸', ring: 'amber', song: 'velvet' },
    { id: 'nia', handle: 'niaspeaks', name: 'Nia Okafor', email: 'nia@demo.myroom.app', tag: '📚 42 books this year', location: 'Columbus, OH', mood: 'currently: living in a library', mood_emoji: '📚', ring: null, song: 'ember' },
    { id: 'theo', handle: 'theolinn', name: 'Theo Lin', email: 'theo@demo.myroom.app', tag: '☕ latte art enjoyer', location: 'Seattle, WA', mood: 'one more espresso then I stop', mood_emoji: '☕', ring: null, song: 'quiet' },
    { id: 'sam', handle: 'sammye', name: 'Sam Ellis', email: 'sam@demo.myroom.app', tag: '🛹 kickflips & chaos', location: 'Austin, TX', mood: 'bruised shins, happy heart', mood_emoji: '🛹', ring: 'pink', song: 'velvet' },
    { id: 'june', handle: 'junepark', name: 'June Park', email: 'june@demo.myroom.app', tag: '🌙 night owl club', location: 'Portland, OR', mood: 'awake for no reason again', mood_emoji: '🌙', ring: 'aqua', song: 'glow' },
    { id: 'priya', handle: 'priyanair', name: 'Priya Nair', email: 'priya@demo.myroom.app', tag: '🪩 disco scholar', location: 'Brooklyn, NY', mood: 'curating the aux since 2009', mood_emoji: '🪩', ring: null, song: 'drive' },
  ];

  for (const u of demoUsers) {
    const blurb = u.blurb || `<span class="hl">${u.mood}</span> — that is the current state of this room. ${u.tag}. <span class="tag">#RoomTour</span>`;
    const mods = u.modules || defaultModulesFor(u);
    await db.run(
      `INSERT INTO users (
        id, handle, name, email, phone_e164, pass_hash, role, is_demo, verified_at,
        photo_url, tag, location, mood, mood_emoji, ring, profile_song_id,
        blurb_html, modules_json, family_visibility, age_confirmed, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
      [
        u.id, u.handle, u.name, u.email, u.phone || null, demoPassHash, 'member', 1, hoursAgo(200),
        null, u.tag, u.location, u.mood, u.mood_emoji, u.ring, u.song,
        blurb, JSON.stringify(mods), 'public', 1, hoursAgo(24 * 60),
      ]
    );
    await db.run(
      `INSERT INTO room_themes (owner_id, theme_json, updated_at) VALUES ($1, $2, $3)`,
      [u.id, JSON.stringify(defaultTheme()), hoursAgo(48)]
    );
    // Mutual follow with Chase for everyone
    await db.run('INSERT INTO follows (follower_id, followee_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [u.id, 'chase', hoursAgo(200)]);
    await db.run('INSERT INTO follows (follower_id, followee_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', ['chase', u.id, hoursAgo(200)]);
  }

  // Follows for Riley
  const rileyTop8 = ['chase', 'zoe', 'dev', 'kayla', 'marcus', 'nia', 'theo', 'sam'];
  for (let i = 0; i < rileyTop8.length; i++) {
    const fid = rileyTop8[i];
    await db.run('INSERT INTO follows (follower_id, followee_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', ['riley', fid, hoursAgo(150)]);
    await db.run('INSERT INTO top8_slots (owner_id, slot_index, friend_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', ['riley', i + 1, fid]);
  }
  const chaseTop8 = ['zoe', 'sam', 'kayla', 'riley', 'dev', 'nia', 'theo', 'marcus'];
  for (let i = 0; i < chaseTop8.length; i++) {
    await db.run('INSERT INTO top8_slots (owner_id, slot_index, friend_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', ['chase', i + 1, chaseTop8[i]]);
  }

  // Seed Pins
  const demoPins = [
    { id: 'p1', user: 'zoe', h: 2, mood: 'vibing to', song: 'paint', text: 'spent the whole night building the playlist for our drive up the coast 🚗 every song picked for a specific mile marker. track 4 is for the tunnel. you’ll know when you know.', media: { kind: 'playlist', cap: 'the drive home, vol. 3' }, shares: 7, likes: ['dev', 'kayla', 'marcus', 'riley'] },
    { id: 'p2', user: 'dev', h: 4, mood: null, song: null, text: 'built a tiny app that tells you which of your friends are also awake at 3am. it’s called Lates. it has one button. I have never felt more seen. #buildinpublic #latenight', media: null, shares: 4, likes: ['june', 'zoe', 'priya'] },
    { id: 'p3', user: 'kayla', h: 6, mood: 'missing', song: null, text: 'golden hour on the pier never misses ✨ took this on my way home and haven’t stopped thinking about it', media: { kind: 'sunset', cap: '6:47pm, no filter', video: true, len: '0:14' }, shares: 19, likes: ['riley', 'zoe', 'sam', 'theo', 'nia', 'marcus'] },
    { id: 'p4', user: 'marcus', h: 9, mood: 'listening to', song: 'velvet', text: 'track 3 is officially done. it’s about the summer we all worked at the pool and thought we were invincible. playing it live friday at the basement. bring your friends, bring your ex, bring a jacket. #indie #liveMusic', media: { kind: 'band', cap: 'practice space, tuesday 9pm' }, shares: 11, likes: ['zoe', 'dev', 'priya'] },
    { id: 'p5', user: 'nia', h: 12, mood: null, song: null, text: 'monthly stack report 📚 7 books, 2 heartbreaks, 1 theory about the epilogue. taking recommendations in the replies — bonus points if it makes me cry on public transit', media: { kind: 'books', cap: 'october, allegedly' }, shares: 2, likes: ['theo', 'june', 'kayla'] },
    { id: 'p6', user: 'sam', h: 15, mood: null, song: null, text: 'they said the bank wasn’t a spot. the bank was a spot. shins: destroyed. spirit: unbreakable 🛹 #skateOrDie #landedIt', media: { kind: 'skate', cap: '47th try, still counts', video: true, len: '0:22' }, shares: 15, likes: ['kayla', 'dev', 'marcus', 'zoe'] },
  ];

  for (const p of demoPins) {
    await db.run(
      `INSERT INTO pins (id, user_id, text, media_kind, media_json, mood, song_id, shares_count, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [p.id, p.user, p.text, p.media?.kind || null, p.media ? JSON.stringify(p.media) : null, p.mood, p.song, p.shares, hoursAgo(p.h)]
    );
    for (const liker of p.likes) {
      await db.run('INSERT INTO pin_likes (user_id, pin_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [liker, p.id, hoursAgo(p.h - 0.5)]);
    }
  }
  // Likes on Chase's founder pins
  for (const liker of ['zoe', 'dev', 'kayla', 'marcus', 'nia', 'riley']) {
    await db.run('INSERT INTO pin_likes (user_id, pin_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [liker, 'c0', hoursAgo(20)]);
  }
  for (const liker of ['june', 'sam', 'theo', 'priya']) {
    await db.run('INSERT INTO pin_likes (user_id, pin_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [liker, 'c1', hoursAgo(50)]);
  }

  // Seed Pin comments
  const demoComments = [
    ['cm1', 'p1', 'dev', 'okay but track 4 for the tunnel is genuinely perfect', 1.5],
    ['cm2', 'p1', 'riley', 'sending this to everyone I know immediately', 1.0],
    ['cm3', 'p2', 'june', '3am crew checking in 🌙', 3.0],
    ['cm4', 'c0', 'zoe', 'we are SO back ✨', 22.0],
    ['cm5', 'c0', 'sam', 'chase is officially our Tom 👑', 21.0],
  ];
  for (const [id, pinId, uid, text, h] of demoComments) {
    await db.run(
      `INSERT INTO pin_comments (id, pin_id, user_id, text, created_at) VALUES ($1,$2,$3,$4,$5)`,
      [id, pinId, uid, text, hoursAgo(h)]
    );
  }

  // Seed Guestbook entries
  const rileyGB = [
    ['gb1', 'riley', 'zoe', 'okay the glitter header is a LOT and I mean that as the highest compliment ✨', null, null, 2],
    ['gb2', 'riley', 'dev', 'first. also your top 8 is objectively correct and I’m not just saying that because I’m #2', 'riley', 'you were #1 in my heart (and on a technicality in the app)', 5],
    ['gb3', 'riley', 'kayla', 'your profile song has been stuck in my head for THREE DAYS. I’m holding you personally responsible.', null, null, 24],
    ['gb4', 'riley', 'sam', 'signed the guestbook at 3am like it’s 2005. some things never change 🛹', 'riley', 'as is tradition.', 48],
    ['gb5', 'riley', 'nia', 'the new layout is giving “my dad let me use the good computer”. obsessed.', null, null, 72],
    ['gb6', 'riley', 'theo', 'left a coffee on your page. well. a virtual one. it’s the thought that counts ☕', null, null, 96],
  ];
  const chaseGB = [
    ['cgb1', 'chase', 'zoe', 'first!! also your top 8 is alphabetical, I checked. Bold choice.', null, null, 3],
    ['cgb2', 'chase', 'dev', 'signing the founder wall like it’s sacred ground', 'chase', 'it kind of is?? thank you dev', 9],
    ['cgb3', 'chase', 'sam', 'chase is the Tom of MyRoom and I will not be taking questions', null, null, 24],
    ['cgb4', 'chase', 'nia', 'the house lights are on and the doors are open. very good owner energy 👑', 'chase', 'sign the wall, touch the glitter, make my day', 48],
  ];
  for (const [id, roomId, authorId, text, replyBy, replyText, h] of [...rileyGB, ...chaseGB]) {
    await db.run(
      `INSERT INTO guestbook_entries (id, room_user_id, author_id, text, reply_by, reply_text, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [id, roomId, authorId, text, replyBy, replyText, hoursAgo(h)]
    );
  }

  // Seed MyFamily
  const familySeed = [
    ['f1', 'riley', 'Denise Quinn', 'Mom', null, 1],
    ['f2', 'riley', 'Trevor Quinn', 'Brother', null, 2],
    ['f3', 'riley', 'Zoe Martins', 'Best Friend', 'zoe', 3],
    ['f4', 'riley', 'Dev Patel', 'Brother', 'dev', 4],
    ['f5', 'riley', 'Rose Delacroix', 'Grandma', null, 5],
    ['cf1', 'chase', 'Denise Dillard', 'Mom', null, 1],
    ['cf2', 'chase', 'Dana Dillard', 'Sister', null, 2],
    ['cf3', 'chase', 'Zoe Martins', 'Best Friend', 'zoe', 3],
    ['cf4', 'chase', 'Sam Ellis', 'Roommate', 'sam', 4],
    ['cf5', 'chase', 'The internet', 'Chosen Family', null, 5],
  ];
  for (const [id, ownerId, name, role, linkedId, order] of familySeed) {
    await db.run(
      `INSERT INTO family_members (id, owner_id, name, role, linked_user_id, sort_order, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [id, ownerId, name, role, linkedId, order, hoursAgo(120)]
    );
  }

  // Seed Messages (these also drive real 30-day Top 3 ping calculations!)
  const seedMessages = [
    // Chase -> Riley welcome
    ['m1', 'chase', 'riley', 'hey hey — Chase. founder of this whole beautiful circus 👑', null, 28],
    ['m2', 'chase', 'riley', 'you are my friend now. friend #1, if we’re being honest, I am everyone’s first friend here', null, 27.9],
    ['m3', 'chase', 'riley', 'make your room weird. sign guestbooks. that’s the whole job description.', null, 27.8],
    // Zoe <-> Riley (top #1 chatter for Riley)
    ['m4', 'zoe', 'riley', 'did you SEE the new reels feed?? it scrolls like butter', hoursAgo(3), 4.0],
    ['m5', 'riley', 'zoe', 'I’ve been scrolling for 40 minutes. this is a cry for help', hoursAgo(3), 3.9],
    ['m6', 'zoe', 'riley', 'send help to me too. I keep landing on Sam’s skate fails and crying laughing', hoursAgo(3), 3.8],
    ['m7', 'riley', 'zoe', 'track 4 on the coast playlist is criminal btw', hoursAgo(2), 3.6],
    ['m8', 'zoe', 'riley', 'okay but actually — playlist swap tonight? you owe me track for track 🎧', null, 3.5],
    // Dev <-> Riley (top #2 chatter for Riley)
    ['m9', 'dev', 'riley', 'bro the Lates app blew up overnight, 4K downloads', hoursAgo(5), 6.0],
    ['m10', 'riley', 'dev', 'were any of them my mom. be honest', hoursAgo(5), 5.9],
    ['m11', 'dev', 'riley', 'your mom was actually user #3. she messaged me about you being online too late', null, 5.8],
    // Kayla <-> Riley (top #3 chatter for Riley)
    ['m12', 'kayla', 'riley', 'pier photos are UP. the sunset one is going to ruin my notifications', hoursAgo(7), 8.0],
    ['m13', 'riley', 'kayla', 'as it should. it’s criminal how good that one is', hoursAgo(7), 7.8],
    // Marcus <-> Riley
    ['m14', 'marcus', 'riley', 'friday. basement. bring people. it’s gonna be loud', hoursAgo(10), 11.0],
    ['m15', 'riley', 'marcus', 'I’ll bring my earplugs and my favorite ex', hoursAgo(10), 10.9],
    ['m16', 'marcus', 'riley', 'perfect. we wrote a song about them', hoursAgo(10), 10.8],
    // Chase interactions (drives Chase's real Top 3: zoe, sam, kayla)
    ['m17', 'zoe', 'chase', 'the glitter header is live and I am weeping tears of 2005 joy', hoursAgo(6), 12.0],
    ['m18', 'chase', 'zoe', 'wait until you see the sparkle cursor', hoursAgo(6), 11.9],
    ['m19', 'zoe', 'chase', 'ALREADY TURNED IT ON', hoursAgo(6), 11.8],
    ['m20', 'sam', 'chase', 'bro the skate clips look crisp on reels', hoursAgo(15), 16.0],
    ['m21', 'chase', 'sam', 'keep landing tricks and breaking shins 🛹', hoursAgo(15), 15.9],
    ['m22', 'kayla', 'chase', 'thank you for bringing the top 8 back, sincerely', hoursAgo(20), 21.0],
  ];
  for (const [id, sender, recipient, text, readAt, h] of seedMessages) {
    await db.run(
      `INSERT INTO messages (id, sender_id, recipient_id, text, read_at, created_at) VALUES ($1,$2,$3,$4,$5,$6)`,
      [id, sender, recipient, text, readAt, hoursAgo(h)]
    );
  }
}

/**
 * Runs on every brand-new user signup:
 * - Mutual friendship with Chase Dillard (everyone's first friend)
 * - Chase placed at Top 8 slot #1
 * - Chase welcome guestbook entry & Chase welcome DM
 * - Default Room Studio theme row
 */
async function onboardNewUser(db, userId, name) {
  const now = new Date().toISOString();
  const first = String(name || 'friend').trim().split(/\s+/)[0];

  await db.run(
    `INSERT INTO room_themes (owner_id, theme_json, updated_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [userId, JSON.stringify(defaultTheme()), now]
  );

  const chase = await db.get('SELECT id FROM users WHERE id = $1', ['chase']);
  if (!chase) return;

  await db.run(
    `INSERT INTO follows (follower_id, followee_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [userId, 'chase', now]
  );
  await db.run(
    `INSERT INTO follows (follower_id, followee_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    ['chase', userId, now]
  );
  await db.run(
    `INSERT INTO top8_slots (owner_id, slot_index, friend_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [userId, 1, 'chase']
  );

  await db.run(
    `INSERT INTO guestbook_entries (id, room_user_id, author_id, text, reply_by, reply_text, created_at)
     VALUES ($1, $2, $3, $4, NULL, NULL, $5)`,
    [
      generateId('gb_'),
      userId,
      'chase',
      `welcome to MyRoom, ${first}. I’m Chase — your first friend. touch the glitter, sign my wall, be weird 👑`,
      now,
    ]
  );

  await db.run(
    `INSERT INTO messages (id, sender_id, recipient_id, text, read_at, created_at)
     VALUES ($1, $2, $3, $4, NULL, $5)`,
    [
      generateId('m_'),
      'chase',
      userId,
      `hey ${first} — Chase here, founder of MyRoom 👑 You are my friend now. Make your room weird, drop a Pin, and sign some guestbooks!`,
      now,
    ]
  );
}

module.exports = { seedDatabase, onboardNewUser, defaultModulesFor };
