/* ============ MyRoom app ============ */
(() => {
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* ---------- icons ---------- */
const I = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.5H9v6.5H4.5A1.5 1.5 0 0 1 3 20z"/>',
  reels:'<rect x="2.5" y="4" width="19" height="16" rx="4"/><path d="M2.5 9h19M7.5 4l2.5 5M13.5 4l2.5 5"/><path d="m11 13 4 2.5-4 2.5z" fill="currentColor" stroke="none"/>',
  room:'<path d="M3 21V9.5L12 3l9 6.5V21"/><path d="M9 21v-6h6v6"/><circle cx="18" cy="5.5" r="2"/>',
  explore:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  chat:'<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/><circle cx="8.5" cy="11.5" r=".5" fill="currentColor"/><circle cx="12" cy="11.5" r=".5" fill="currentColor"/><circle cx="15.5" cy="11.5" r=".5" fill="currentColor"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  heart:'<path d="M12 20.5s-8.5-5-8.5-11A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9.5c0 6-8.5 11-8.5 11z"/>',
  comment:'<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
  share:'<path d="m21 3-7 18-4-7-7-4z"/><path d="M21 3 10 14"/>',
  bookmark:'<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  music:'<path d="M9 18V5l12-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="18.5" cy="16" r="2.5"/>',
  send:'<path d="m4 12 16-8-6 16-3-6z"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  camera:'<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="4"/><path d="M8.5 7 10 4h4l1.5 3"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  playlist:'<path d="M4 6h11M4 12h11M4 18h7"/><circle cx="18" cy="17" r="3"/><path d="M21 17V8l-3 1"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.2 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r=".6" fill="currentColor"/><circle cx="15" cy="10" r=".6" fill="currentColor"/>',
  more:'<circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  play:'<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
  pause:'<rect x="6" y="5" width="4.5" height="14" rx="1.5" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.5" fill="currentColor" stroke="none"/>',
  volume:'<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  cast:'<path d="M2 17v3h3a3 3 0 0 0-3-3zM2 13v2a5 5 0 0 1 5 5h2a7 7 0 0 0-7-7zM2 9v2a9 9 0 0 1 9 9h2A11 11 0 0 0 2 9z"/><path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>',
  chevL:'<path d="m15 5-7 7 7 7"/>',
  chevR:'<path d="m9 5 7 7-7 7"/>',
  bell:'<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.36a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"/>',
  verified:'<path d="m12 2 2.4 2.2 3.2-.4 1 3.1 3 1.3-.7 3.1 1.8 2.7-2.3 2.3.3 3.2-3.1 1-1.5 2.9-3-1-3 1-1.5-2.9-3.1-1 .3-3.2L2.7 15l1.7-2.7-.7-3.1 3-1.3 1-3.1 3.2.4z"/><path d="m8.5 12 2.4 2.4 4.6-5" stroke="#fff" stroke-width="2" fill="none"/>',
  arrowUp:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  arrowDown:'<path d="M12 5v14M5 12l7 7 7-7"/>',
  skull:'<circle cx="12" cy="11" r="7"/><circle cx="9.5" cy="10.5" r="1" fill="currentColor"/><circle cx="14.5" cy="10.5" r="1" fill="currentColor"/><path d="M10 18v2M14 18v2M9 15.5h6"/>',
  sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13"/><path d="M12 8C12 4.5 14 3 15.5 3S19 4 19 5.5 17 8 12 8zM12 8C12 4.5 10 3 8.5 3S5 4 5 5.5 7 8 12 8z"/>',
  repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  shuffle:'<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>',
  skipBack:'<path d="M19 20 9 12l10-8z"/><path d="M5 19V5"/>',
  skipFwd:'<path d="m5 4 10 8-10 8z"/><path d="M19 5v14"/>',
  flame:'<path d="M12 22c4.4 0 7-2.8 7-6.5 0-4-2.6-6.7-4.5-9.5C13.6 4.1 13 2 13 2s-1.2 2.1-2.6 4.6c-.9 1.7-2.4 3.4-2.4 6.4 0 .8.2 1.2.6 1.9-.4.1-.7-.3-1.1-1.2C6.6 12.6 5 14.8 5 17c0 3.1 3 5 7 5z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  lock:'<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  family:'<circle cx="8.5" cy="8" r="3.1"/><path d="M3.4 19.2c.6-3.6 2.6-5.4 5.1-5.4s4.5 1.8 5.1 5.4"/><circle cx="16.6" cy="9.4" r="2.5"/><path d="M15.4 13.9c2.6.2 4.2 2 4.8 5.3"/>',
  logout:'<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="m16 17 5-5-5-5M21 12H10"/>',
  eye:'<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  logoMark:'',
};

const svgIcon = (name, size=20, sw=1.9) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name]||''}</svg>`;

/* ---------- logo (generated asset, see logo/build_logo.py) ---------- */
function logoSVG(){
  return `<span class="logo-embed">${window.MYROOM_LOGO_SVG||''}</span>`;
}

const API = window.MyRoomAPI || { live:false, config:{}, probe:async()=>({}) };

/* ---------- state ---------- */
const state = {
  route:'home', liked:new Set(['p3']), saved:new Set(),
  following:new Set(['chase','zoe','dev','kayla','marcus','nia','theo','sam','june']),
  reelIdx:0, reelTimer:null, reelProgress:0, muted:true,
  mood:DB.meProfile.mood, activeConvo:'c0', roomTab:'about', roomUser:'me',
  visitorPreview:false, mePhoto:null, comments:{},
  guestbooks:{ me:[...DB.guestbook], chase:[...DB.chaseGuestbook] },
  family:{}, services:{}, theme:null, profileSong:null, sparkleBound:false,
  tracks:[], profileTrack:null,
  // Live multi-user state
  meId:'me', meUser:null, feedFilter:'all', livePins:[], liveUsers:{},
  liveRooms:{}, liveDirectory:[], liveConvos:[], liveThreads:{},
  gateWired:false, activeLivePartner:null,
};

/* ---------- helpers ---------- */
function registerUser(u){
  if(!u || !u.id) return;
  state.liveUsers[u.id] = Object.assign({}, state.liveUsers[u.id] || {}, u);
}
const user = id => {
  if(!id) return DB.users.zoe;
  if(typeof id === 'object' && id.id) return id;
  if(id === 'me' || id === state.meId){
    return state.meUser ? Object.assign({}, DB.users.me, state.meUser, { id: state.meId }) : DB.users.me;
  }
  return state.liveUsers[id] || DB.users[id] || { id, name:String(id), handle:String(id), tag:'', mood:'', moodEmoji:'🎧' };
};
const avatar = idOrUser => {
  const u = (typeof idOrUser === 'object' && idOrUser) ? idOrUser : user(idOrUser);
  const uid = u?.id || idOrUser;
  if((uid === 'me' || uid === state.meId) && state.mePhoto) return state.mePhoto;
  if(u?.photoUrl) return u.photoUrl;
  if((uid === 'chase' || u?.owner || u?.photo) && window.CHASE_PHOTO) return window.CHASE_PHOTO;
  return Scenes.avatar(DB.users[uid] ? uid : (uid === state.meId ? 'me' : uid));
};
const firstName = () => (DB.meProfile.name||'You').split(' ')[0];
function toast(msg, icon='sparkle'){
  let t = $('#toast');
  if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
  t.innerHTML = svgIcon(icon,16,2) + esc(msg);
  t.classList.add('show');
  clearTimeout(t._to); t._to = setTimeout(()=>t.classList.remove('show'), 2600);
}
function unreadTotal(){
  if(API.live) return state.liveConvos.reduce((s,c)=>s + (c.unreadCount || (c.unread ? 1 : 0)), 0);
  return DB.conversations.filter(c=>c.unread).length;
}
function fmt(n){ return n>=1000 ? (n/1000).toFixed(1).replace('.0','')+'K' : n; }
function timeAgo(){ return 'just now'; }
function sceneDiv(kind, cls='reel-bg'){
  return `<div class="${cls}"><div class="scene" data-kind="${kind}" style="position:absolute;inset:0">${Scenes.make(kind)}</div></div>`;
}
function mountScenes(root=document){
  $$('.scene', root).forEach(el=>{
    if(el.dataset.mounted) return;
    el.innerHTML = Scenes.make(el.dataset.kind);
    el.dataset.mounted = '1';
  });
}

/* ---------- header ---------- */
function renderHeader(){
  const nav = [
    ['home','Home','home'],['reels','Reels','reels'],['room','My Room','room'],['explore','Explore','explore'],['messages','Messages','chat'],
  ];
  const isHttpDemo = !API.live && location.protocol !== 'file:';
  $('#topbar').innerHTML = `
    <div class="topbar-inner">
      <a href="#home" class="logo-link" aria-label="MyRoom home">${logoSVG()}</a>
      ${isHttpDemo ? '<span class="mode-pill" title="Static demo — data stays in this browser">Demo</span>' : ''}
      <div class="search-wrap">
        <label class="searchbar" for="gsearch">
          ${svgIcon('search',17,2.1)}
          <input id="gsearch" type="search" placeholder="Search people, rooms, pins…" autocomplete="off"/>
          <span class="kbd">⌘K</span>
        </label>
        <div class="search-results" id="searchResults" hidden></div>
      </div>
      <span class="topbar-spacer"></span>
      <nav class="topnav">
        ${nav.map(([r,label,ic])=>`<a href="#${r}" data-route="${r}" ${r==='room'?'data-room-user="me"':''} class="${r===state.route?'active':''}">${svgIcon(ic,19,2)}<span class="nav-label">${label}</span>${r==='messages'?`<i class="dot-badge" ${unreadTotal()?'':'hidden'}>${unreadTotal()}</i>`:''}</a>`).join('')}
      </nav>
      <button class="avatar-btn" id="meBtn" aria-label="Your profile" title="Your profile"><img src="${avatar('me')}" alt="" loading="lazy"/></button>
      <button class="avatar-btn logout-btn" data-logout aria-label="Log out" title="Log out of MyRoom">${svgIcon('logout',18,2)}</button>
    </div>`;
  $('#meBtn').onclick = ()=>{ openRoomFor('me'); };

  const gsearch = $('#gsearch');
  const srBox = $('#searchResults');
  if(API.live){
    let stimer = null;
    gsearch.addEventListener('input', ()=>{
      const q = gsearch.value.trim();
      clearTimeout(stimer);
      if(!q){ srBox.hidden = true; return; }
      stimer = setTimeout(async ()=>{
        try{
          const res = await API.get('/api/search?q=' + encodeURIComponent(q));
          (res.users||[]).forEach(registerUser);
          const uHtml = (res.users||[]).map(u=>`<button class="sr-item" data-room-user="${esc(u.id)}"><img src="${avatar(u)}" alt=""/><div><b>${esc(u.name)}</b><span>@${esc(u.handle)} · ${esc(u.tag||'MyRoom member')}</span></div></button>`).join('');
          const pHtml = (res.pins||[]).map(p=>`<button class="sr-item" data-room-user="${esc(p.userId)}"><img src="${avatar(p.author)}" alt=""/><div><b>${esc(p.author.name)}</b><span>${esc(p.text.slice(0,72))}</span></div></button>`).join('');
          srBox.innerHTML = (uHtml || pHtml)
            ? `${uHtml ? `<div class="sr-head">Rooms</div>${uHtml}` : ''}${pHtml ? `<div class="sr-head">Pins</div>${pHtml}` : ''}`
            : '<div class="sr-empty">No rooms or pins matched that search.</div>';
          srBox.hidden = false;
        }catch{ srBox.hidden = true; }
      }, 220);
    });
    document.addEventListener('click', e=>{ if(!e.target.closest('.search-wrap')) srBox.hidden = true; });
  } else {
    gsearch.addEventListener('focus', ()=>toast('Search is demo-only — try tapping anything instead ✨','search'));
  }

  $$('#topbar .topnav a').forEach(a=>{
    a.addEventListener('click', e=>{
      e.preventDefault();
      if(a.dataset.route === 'room'){ openRoomFor('me'); return; }
      navTo(a.dataset.route);
    });
  });
  if(!window._myroomKdown){
    window._myroomKdown = true;
    document.addEventListener('keydown', e=>{
      if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); $('#gsearch')?.focus(); }
    });
  }
}
function renderBottomNav(){
  const el = $('#bottomnav');
  const items = [['home','Home','home'],['reels','Reels','reels'],['room','My Room','room'],['create','','plus'],['explore','Explore','explore'],['messages','Chat','chat']];
  el.innerHTML = `<div class="bottomnav-inner">
    ${items.map(([r,label,ic])=> r==='create'
      ? `<button class="create-fab" data-route="create" aria-label="Create Pin">${svgIcon('plus',26,2.4)}</button>`
      : `<a href="#${r}" data-route="${r}" ${r==='room'?'data-room-user="me"':''}>${svgIcon(ic,22,2)}<span>${label}</span></a>`).join('')}
  </div>`;
  $$('#bottomnav [data-route]').forEach(a=>{
    a.addEventListener('click', e=>{
      e.preventDefault();
      if(a.dataset.route === 'room'){ openRoomFor('me'); return; }
      navTo(a.dataset.route);
    });
  });
}

/* ---------- routing ---------- */
function navTo(route){
  if(route==='create'){
    go('home');
    setTimeout(()=>$('#composerInput')?.focus(), 80);
    return;
  }
  if(location.hash === '#'+route){ go(route); } else { location.hash = '#'+route; }
}
function go(route){
  state.route = route;
  stopReelTimer();
  $$('.view').forEach(v=>v.classList.remove('active'));
  const view = $('#view-'+route);
  if(view) view.classList.add('active');
  $$('[data-route]').forEach(a=>a.classList.toggle('active', a.dataset.route===route));
  window.scrollTo({top:0});
  if(route==='reels'){ startReels(); }
  if(API.live && API.user && route==='home'){ loadFeed(state.feedFilter); }
  if(API.live && API.user && route==='room'){ loadRoom(state.roomUser); }
  if(API.live && API.user && route==='messages'){ loadConversations(); }
}
function applyHashRoute(){
  const raw = location.hash.replace(/^#/,'');
  if(raw.startsWith('room/')){
    const handle = decodeURIComponent(raw.slice(5)).replace(/^@/,'').trim();
    if(handle){ state.roomUser = handle; state.visitorPreview = false; }
    go('room');
    return;
  }
  if(raw.startsWith('reset/') && API.live){
    const tok = decodeURIComponent(raw.slice(6)).trim();
    if(tok){ openResetPasswordModal(tok); }
    return;
  }
  const r = raw || 'home';
  go(['home','reels','room','explore','messages'].includes(r) ? r : 'home');
}
window.addEventListener('hashchange', applyHashRoute);

/* ================= HOME ================= */
async function loadFeed(filter = 'all'){
  state.feedFilter = filter;
  if(!API.live){ renderHome(); return; }
  try{
    const res = await API.get('/api/feed?filter=' + encodeURIComponent(filter));
    state.livePins = res.pins || [];
    state.livePins.forEach(p=>{
      if(p.author) registerUser(p.author);
      (p.likedBy||[]).forEach(registerUser);
    });
    renderHome();
  }catch(err){
    toast(err.message || 'Could not load feed','x');
  }
}

function postCard(p){
  const u = p.author || user(p.user || p.userId);
  const liked = API.live ? Boolean(p.liked) : state.liked.has(p.id);
  const saved = API.live ? Boolean(p.saved) : state.saved.has(p.id);
  const likeCount = API.live ? Number(p.likes || 0) : (p.likes + (liked ? 1 : 0));
  const comCount = API.live ? Number(p.comments || 0) : ((state.comments[p.id]?.length||0) + p.comments);
  const ring = u.ring ? `ring-${u.ring}` : '';
  const likers = p.likedBy || [];
  const firstLiker = likers[0] ? (typeof likers[0] === 'object' ? likers[0] : user(likers[0])) : null;
  return `<article class="post card" data-post="${esc(p.id)}" data-author="${esc(u.id)}">
    <header class="post-head">
      <img class="post-ava ${ring}" src="${avatar(u)}" alt="${esc(u.name)}" loading="lazy" data-room-user="${esc(u.id)}" role="button" tabindex="0"/>
      <div class="post-who">
        <div class="name">${esc(u.name)} ${u.verified?`<span class="verified">${svgIcon('verified',15,1.4)}</span>`:''}</div>
        <div class="meta">
          <span>@${esc(u.handle)}</span><span>·</span><span>${esc(p.time)}</span>
          ${p.mood?`<span>·</span><span class="mood">${esc(p.mood)} <b>${esc(u.moodEmoji||'🎧')}</b></span>`:''}
        </div>
      </div>
      <button class="post-menu" data-act="menu" aria-label="More options">${svgIcon('more',20)}</button>
    </header>
    <p class="post-text">${escapeTags(p.text)}</p>
    ${p.song && DB.songs[p.song]?`<div class="song-pill" data-song="${esc(p.song)}">
        <span class="art" style="background:linear-gradient(135deg,${DB.songs[p.song].art[0]},${DB.songs[p.song].art[1]})">${svgIcon('music',16,2.2)}</span>
        <span class="t"><b>${esc(DB.songs[p.song].title)}</b><span>${esc(DB.songs[p.song].artist)}</span></span>
        <span class="eq"><i></i><i></i><i></i><i></i></span>
      </div>`:''}
    ${p.media && p.media.kind?`<div class="post-media" data-media>${sceneDiv(p.media.kind,'scene-fill')}
        ${p.media.video?`<span class="badge-video">${svgIcon('play',12,2)} ${esc(p.media.len||'0:15')}</span>`:''}
      </div>`:''}
    ${firstLiker?`<div class="reactors">
        <span class="stack">${likers.slice(0,3).map(l=>`<img src="${avatar(l)}" alt="" loading="lazy"/>`).join('')}</span>
        <span class="lbl"><b>${esc(firstLiker.name.split(' ')[0])}</b>${likers.length>1?` and ${likers.length-1} others`:''} vibed with this</span>
      </div>`:''}
    <div class="post-actions">
      <button class="act like ${liked?'liked':''}" data-act="like" aria-label="Like Pin">${svgIcon('heart',19,2)}<span class="count">${fmt(likeCount)}</span></button>
      <button class="act" data-act="comment" aria-label="Comments">${svgIcon('comment',19,2)}<span class="count">${fmt(comCount)}</span></button>
      <button class="act" data-act="share" aria-label="Share Pin">${svgIcon('share',18,2)}<span class="count">${fmt(p.shares||0)}</span></button>
      <span class="act-spacer"></span>
      <button class="act save ${saved?'saved':''}" data-act="save" aria-label="Save Pin">${svgIcon('bookmark',19,2)}</button>
    </div>
  </article>`;
}
function escapeTags(text){
  return esc(text).replace(/#([\w]+)/g, '<span class="tag">#$1</span>');
}

function renderHome(){
  const me = DB.meProfile;
  const curSong = DB.songs[state.profileSong || me.song] || DB.songs.glow;
  const myRoomCache = API.live ? state.liveRooms[state.meId] : null;
  const friends = (myRoomCache && myRoomCache.top8?.length) ? myRoomCache.top8 : DB.top8.map(id=>user(id));
  const pinsToShow = API.live
    ? state.livePins
    : (state.feedFilter === 'saved' ? DB.pins.filter(p=>state.saved.has(p.id)) : DB.pins);
  const friendStat = myRoomCache?.stats?.[0]?.[0] || '482';
  const pinStat = myRoomCache?.stats?.[1]?.[0] || (API.live ? String(state.livePins.filter(p=>p.userId===state.meId).length) : '1.2K');
  const gbStat = myRoomCache?.stats?.[2]?.[0] || '38';

  $('#view-home').innerHTML = `
  <div class="home-grid">
    <aside class="rail rail-left">
      <div class="card mini-me">
        <div class="mini-me-inner">
          <img class="avatar-xl" src="${avatar('me')}" alt="Your avatar" loading="lazy"/>
          <h3>${esc(me.name)}</h3>
          <span class="handle">${esc(me.handle)} · ${esc(me.location||'Anderson, IN')}</span>
          <div class="moodline">mood: <b>${esc(state.mood)}</b></div>
          <button class="btn ghost sm block" data-room-user="me">${svgIcon('room',15,2)} Open my room</button>
          <div class="mini-stats">
            <div><b>${esc(friendStat)}</b><span>friends</span></div>
            <div><b>${esc(pinStat)}</b><span>${API.live?'pins':'visitors'}</span></div>
            <div><b>${esc(gbStat)}</b><span>${API.live?'guestbook':'days'}</span></div>
          </div>
        </div>
      </div>
      <nav class="card side-nav">
        <a href="#home" data-feed-filter="all" class="${state.feedFilter==='all'?'active':''}">${svgIcon('home',19,2)} Home</a>
        <a href="#reels" data-goto="reels">${svgIcon('reels',19,2)} Reels</a>
        <a href="#explore" data-goto="explore">${svgIcon('explore',19,2)} Explore</a>
        <a href="#room" data-room-user="me">${svgIcon('room',19,2)} My Room</a>
        <a href="#messages" data-goto="messages">${svgIcon('chat',19,2)} Messages <span class="count" ${unreadTotal()?'':'hidden'}>${unreadTotal()}</span></a>
        <a href="#home" data-feed-filter="saved" class="${state.feedFilter==='saved'?'active':''}">${svgIcon('bookmark',19,2)} Saved</a>
        <a href="#" data-open-settings>${svgIcon('settings',19,2)} Settings</a>
      </nav>
      <div class="card friends-card">
        <div class="card-title">Top Friends <span style="font-size:11px;color:var(--ink-2);font-weight:800">THE ORIGINAL</span></div>
        <div class="friends-grid">
          ${friends.map((f,i)=>{ const u = user(f); return `<div class="friend-tile ${i===0?'top1':''}" data-room-user="${esc(u.id)}" role="button" tabindex="0" title="Visit ${esc(u.name)}’s room">
            <img src="${avatar(u)}" alt="${esc(u.name)}" loading="lazy"/>
            <span class="rank">${i+1}</span><span class="status-badge"></span>
            ${i===0?`<span class="name">${esc(u.name)}</span>`:''}
          </div>`; }).join('')}
        </div>
      </div>
    </aside>

    <section>
      <div class="card composer">
        <img class="avatar-m" src="${avatar('me')}" alt="" loading="lazy"/>
        <div class="composer-body">
          <textarea class="composer-input" id="composerInput" rows="1" maxlength="500" placeholder="What's on your mind, ${esc(firstName())}? Drop a Pin…"></textarea>
          <div class="composer-actions">
            <button class="tool photo" data-toast="Room backgrounds can be uploaded in Room Studio 🎨">${svgIcon('image',17,2)} <span>Photo</span></button>
            <button class="tool vibe" data-room-user="me">${svgIcon('smile',17,2)} <span>Mood</span></button>
            <button class="tool song" data-toast="Your profile song: ${esc(curSong.title)} 🎵">${svgIcon('music',17,2)} <span>Song</span></button>
            <span class="spacer"></span>
            <button class="btn pink sm" id="postBtn">Pin it 📌</button>
          </div>
        </div>
      </div>
      ${state.feedFilter==='saved' ? `<div class="feed-banner"><span>🔖 Showing your saved Pins</span><button class="btn ghost sm" data-feed-filter="all">Show all Pins</button></div>` : ''}
      <div class="feed" id="feed">
        ${pinsToShow.length ? pinsToShow.map(postCard).join('') : `<div class="card" style="padding:28px;text-align:center;color:var(--ink-2);font-weight:700">${state.feedFilter==='saved' ? 'No saved Pins yet — tap the bookmark icon on any Pin to save it 🔖' : 'No Pins yet — drop the first one above 📌'}</div>`}
      </div>
    </section>

    <aside class="rail rail-right">
      <div class="promo-room chase-card">
        <div class="chase-card-badge">👑 THE FIRST FRIEND</div>
        <div class="chase-card-row">
          <img class="chase-card-photo" src="${avatar('chase')}" alt="Chase Dillard" loading="lazy"/>
          <div>
            <h4>Chase Dillard</h4>
            <p>Founder of MyRoom — and the first friend of every single person here. Yes, including you.</p>
          </div>
        </div>
        <button class="btn" data-room-user="chase">Visit Chase’s room ${svgIcon('chevR',15,2.4)}</button>
      </div>
      <div class="card">
        <div class="card-title">Trending in your orbit</div>
        <div class="trend">
          ${DB.trends.map(t=>`<div class="trend-item" data-trend="${esc(t.why)}"><span class="n"></span><div class="t"><b>${esc(t.t)}</b><span>${esc(t.n)}</span></div></div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-title">Birthdays <span style="font-size:11px;color:var(--ink-2);font-weight:800">2 THIS WEEK</span></div>
        <div class="bday" data-toast="Balloon message sent 🎈">
          <img src="${avatar('theo')}" alt="" loading="lazy"/>
          <div class="t"><b>Theo Lin</b> turns 24 tomorrow 🎂</div>
          ${svgIcon('gift',20,2)}
        </div>
        <div class="bday" style="margin-top:-2px" data-toast="Balloon message sent 🎈">
          <img src="${avatar('nia')}" alt="" loading="lazy"/>
          <div class="t"><b>Nia Okafor</b> on Friday 🎈</div>
          ${svgIcon('gift',20,2)}
        </div>
      </div>
      <div class="card music-widget">
        <div class="card-title" style="padding:0 2px 10px">Now playing in your room</div>
        <div class="cassette">
          ${(() => {
            const pt = state.profileTrack;
            const title = pt ? pt.title : curSong.title;
            const artist = pt ? (pt.artist || pt.provider) : curSong.artist;
            const icon = pt ? serviceGlyph(pt.provider, 22) : svgIcon('music',20,2);
            return `<div class="row1">
              <span class="art">${icon}</span>
              <div class="song"><b>${esc(title)}</b><span>${esc(artist)}</span></div>
              <button class="play" aria-label="Open room music player" data-room-user="me">${svgIcon('play',15,0)}</button>
            </div>
            <div class="progress"><i></i></div>
            <div class="times"><span>${pt ? esc(pt.provider.toUpperCase()) : '1:24'}</span><span>${pt ? 'OPEN ROOM' : esc(curSong.dur)}</span></div>`;
          })()}
        </div>
      </div>
    </aside>
  </div>`;
  mountScenes($('#view-home'));
  wireHome();
}
function wireHome(){
  const inp = $('#composerInput');
  if(inp){
    inp.addEventListener('input', ()=>{ inp.style.height='auto'; inp.style.height=Math.min(inp.scrollHeight,180)+'px'; });
  }
  $('#postBtn')?.addEventListener('click', async ()=>{
    const v = inp.value.trim();
    if(!v){ toast('Give it a thought first ✏️'); inp.focus(); return; }
    if(API.live){
      try{
        const res = await API.post('/api/pins', { text: v });
        state.livePins.unshift(res.pin);
        inp.value=''; inp.style.height='auto';
        state.feedFilter = 'all';
        renderHome();
        toast('Pinned to MyRoom 📌');
      }catch(err){
        toast(err.message || 'Could not post Pin','x');
      }
      return;
    }
    const feed = $('#feed');
    const p = {id:'new'+Date.now(), user:'me', time:'just now', text:v, likes:0, comments:0, shares:0};
    DB.pins.unshift(p);
    feed.insertAdjacentHTML('afterbegin', postCard(p));
    inp.value=''; inp.style.height='auto';
    wirePost(feed.firstElementChild);
    toast('Pinned to your room 📌');
  });
  $$('#feed .post').forEach(wirePost);
  $$('#view-home [data-trend]').forEach(t=>t.addEventListener('click', ()=>toast(t.dataset.trend,'explore')));
  $$('#view-home [data-feed-filter]').forEach(el=>el.addEventListener('click', e=>{
    e.preventDefault();
    loadFeed(el.dataset.feedFilter);
  }));
  $$('#view-home [data-open-settings]').forEach(el=>el.addEventListener('click', e=>{
    e.preventDefault();
    openSettingsModal();
  }));
  $$('#view-home [data-toast]').forEach(el=>el.addEventListener('click', ()=>toast(el.dataset.toast)));
  $$('[data-goto]', $('#view-home')).forEach(el=>{
    el.addEventListener('click', e=>{ e.preventDefault(); navTo(el.dataset.goto); });
  });
}
function wirePost(el){
  if(!el || el._wired) return;
  el._wired = true;
  const id = el.dataset.post;
  const authorId = el.dataset.author;
  el.addEventListener('click', async e=>{
    const act = e.target.closest('[data-act]');
    if(act){
      const kind = act.dataset.act;
      e.stopPropagation();
      if(kind==='like'){
        if(API.live){
          try{
            const res = await API.post(`/api/pins/${encodeURIComponent(id)}/like`);
            const pin = state.livePins.find(p=>p.id===id);
            if(pin){ pin.liked = res.liked; pin.likes = res.likes; }
            act.classList.toggle('liked', res.liked);
            act.querySelector('.count').textContent = fmt(res.likes);
            if(res.liked) toast('Vibed 💖','heart');
          }catch(err){ toast(err.message,'x'); }
          return;
        }
        const on = state.liked.has(id);
        on ? state.liked.delete(id) : state.liked.add(id);
        act.classList.toggle('liked', !on);
        const base = DB.pins.find(p=>p.id===id)?.likes ?? 0;
        act.querySelector('.count').textContent = fmt(base + (state.liked.has(id)?1:0));
        if(!on) toast('Vibed 💖','heart');
      }
      if(kind==='save'){
        if(API.live){
          try{
            const res = await API.post(`/api/pins/${encodeURIComponent(id)}/save`);
            const pin = state.livePins.find(p=>p.id===id);
            if(pin) pin.saved = res.saved;
            act.classList.toggle('saved', res.saved);
            toast(res.saved ? 'Saved for later 🔖' : 'Removed from saved','bookmark');
          }catch(err){ toast(err.message,'x'); }
          return;
        }
        const on = state.saved.has(id);
        on ? state.saved.delete(id) : state.saved.add(id);
        act.classList.toggle('saved', !on);
        toast(on ? 'Removed from saved' : 'Saved for later 🔖','bookmark');
      }
      if(kind==='comment'){ openComments(id); }
      if(kind==='share'){
        if(navigator.clipboard) navigator.clipboard.writeText(location.origin + '/#home').catch(()=>{});
        toast('Link copied — share your room 🔗','share');
      }
      if(kind==='menu'){ openPinMenu(id, authorId); }
      return;
    }
    if(e.target.closest('[data-media]')){ navTo('reels'); toast('Jumping into reels ▶️','reels'); }
    const song = e.target.closest('[data-song]');
    if(song){ toast('Now playing: '+DB.songs[song.dataset.song].title+' 🎵','music'); }
    const goto = e.target.closest('[data-goto]');
    if(goto){ navTo(goto.dataset.goto); }
    const menu = e.target.closest('[data-toast]');
    if(menu){ toast(menu.dataset.toast); }
  });
}

function openPinMenu(pinId, authorId){
  const isMine = authorId === state.meId || authorId === 'me';
  const u = user(authorId);
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Pin options</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <div class="modal-body">
        ${isMine && API.live ? `<button class="btn ghost danger" id="delPinBtn">Delete this Pin</button>` : ''}
        <button class="btn ghost" id="repPinBtn">Report Pin</button>
        ${!isMine && authorId !== 'chase' && API.live ? `<button class="btn ghost danger" id="blkUserBtn">Block @${esc(u.handle)}</button>` : ''}
      </div>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $('#delPinBtn')?.addEventListener('click', async ()=>{
    try{
      await API.del(`/api/pins/${encodeURIComponent(pinId)}`);
      state.livePins = state.livePins.filter(p=>p.id!==pinId);
      close(); renderHome(); toast('Pin deleted');
    }catch(err){ toast(err.message,'x'); }
  });
  $('#repPinBtn')?.addEventListener('click', ()=>{ close(); openReportModal('pin', pinId, `Pin by @${u.handle}`); });
  $('#blkUserBtn')?.addEventListener('click', async ()=>{
    try{
      await API.post(`/api/blocks/${encodeURIComponent(authorId)}`);
      close(); await loadFeed(state.feedFilter); toast(`Blocked @${u.handle}`);
    }catch(err){ toast(err.message,'x'); }
  });
}

/* ---------- comments sheet ---------- */
async function openComments(postId){
  let all = [];
  let totalLabel = 0;
  if(API.live){
    try{
      const res = await API.get(`/api/pins/${encodeURIComponent(postId)}/comments`);
      all = (res.comments||[]).map(c=>{
        if(c.author) registerUser(c.author);
        return { id:c.id, user:c.author||c.userId, text:c.text, t:c.time };
      });
      totalLabel = all.length;
    }catch(err){
      toast(err.message || 'Could not load comments','x');
      return;
    }
  } else {
    const p = DB.pins.find(x=>x.id===postId);
    const mine = state.comments[postId] || [];
    const seed = [
      {user:'zoe', text:'okay but track 4 for the tunnel is genuinely perfect', t:'1h'},
      {user:'dev', text:'sending this to everyone I know immediately', t:'48m'},
      {user:'june', text:'3am crew checking in 🌙', t:'12m'},
    ];
    if(!state.comments[postId]) state.comments[postId] = [];
    all = [...seed, ...mine];
    totalLabel = (p?.comments||0)+mine.length;
  }

  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Vibes (${fmt(totalLabel)})</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <div class="sheet-comments" id="sheetComments">
        ${all.length ? all.map(c=>{ const u = user(c.user); return `<div class="scomment"><img src="${avatar(u)}" alt=""/>
          <div><div class="b"><b>${esc(u.name)}</b><p>${esc(c.text)}</p></div>
          <div class="t"><span>${esc(c.t||'just now')}</span></div></div></div>`; }).join('')
          : '<div style="padding:20px;text-align:center;color:var(--ink-2);font-weight:700">No comments yet — start the vibe ✨</div>'}
      </div>
      <div class="sheet-compose">
        <img src="${avatar('me')}" style="width:34px;height:34px;border-radius:50%" alt=""/>
        <input id="sheetInput" placeholder="Add to the vibe…" maxlength="300" autocomplete="off"/>
        <button class="send" id="sheetSend" aria-label="Send comment">${svgIcon('send',19,2)}</button>
      </div>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  const send = async ()=>{
    const v = $('#sheetInput').value.trim(); if(!v) return;
    if(API.live){
      try{
        await API.post(`/api/pins/${encodeURIComponent(postId)}/comments`, { text: v });
        const pin = state.livePins.find(p=>p.id===postId);
        if(pin) pin.comments = Number(pin.comments||0) + 1;
        await openComments(postId);
        renderHome();
        toast('Comment added 💬','comment');
      }catch(err){ toast(err.message,'x'); }
      return;
    }
    state.comments[postId].push({user:'me', text:v, t:'now'});
    openComments(postId);
    toast('Comment added 💬','comment');
  };
  $('#sheetSend').onclick = send;
  $('#sheetInput').addEventListener('keydown', e=>{ if(e.key==='Enter') send(); });
}

/* ================= REELS ================= */
function renderReels(){
  $('#view-reels').innerHTML = `
  <div class="reels-wrap">
    <div class="reel-stage" id="reelStage">
      <div class="reel-top">
        <button class="reel-icobtn" data-toast="Following feed is demo-only 🫶">${svgIcon('chevL',20,2.2)}</button>
        <div class="reel-tabs"><span>Following</span><span class="active">For You</span></div>
        <button class="reel-icobtn" id="muteBtn" aria-label="Mute">${svgIcon('volume',19,2)}</button>
      </div>
      <div id="reelList">
        ${DB.reels.map((r,i)=>reelHTML(r,i)).join('')}
      </div>
      <button class="reel-nav-btn prev" id="reelPrev" aria-label="Previous">${svgIcon('chevL',22,2.4)}</button>
      <button class="reel-nav-btn next" id="reelNext" aria-label="Next">${svgIcon('chevR',22,2.4)}</button>
      <div class="reel-progress" id="reelProg">${DB.reels.map((_,i)=>`<i data-prog="${i}"></i>`).join('')}</div>
      <div class="dbl-heart" id="dblHeart">❤</div>
    </div>
    <div class="reel-side-hint" style="display:none">${''}</div>
  </div>`;
  mountScenes($('#view-reels'));
  wireReels();
}
function reelHTML(r, i){
  const u = user(r.user);
  const liked = state.liked.has('reel-'+r.id);
  return `<div class="reel ${i===0?'active':''}" data-reel="${i}" data-id="${r.id}">
    ${sceneDiv(r.kind,'reel-bg')}
    <div class="reel-info">
      <div class="reel-user">
        <img src="${avatar(r.user)}" alt=""/>
        <div>
          <div class="nm">${esc(u.name)} ${u.verified?svgIcon('verified',14,1.4):''}</div>
          <div class="sub">@${esc(u.handle)} · ${['2h','4h','6h','8h','10h','12h','1d','2d'][i]}</div>
        </div>
        <button class="follow-mini ${state.following.has(r.user)?'following':''}" data-follow="${r.user}">
          ${state.following.has(r.user)?'Following':'Follow'}
        </button>
      </div>
      <div class="reel-caption">${escapeTags(r.caption)}</div>
      <div class="reel-song">${svgIcon('music',15,2)}<span style="display:flex;gap:6px;align-items:center">${esc(r.song)}</span>
        <span class="note">${svgIcon('music',13,2)}</span>
      </div>
    </div>
    <div class="reel-actions">
      <div class="ra-avatar"><img src="${avatar(r.user)}" alt=""/><button class="plus" data-follow="${r.user}" aria-label="Follow">+</button></div>
      <button class="ra-btn like ${liked?'liked':''}" data-ra="like">${svgIcon('heart',27,2)}<span>${r.likes}</span></button>
      <button class="ra-btn" data-ra="comment">${svgIcon('comment',26,2)}<span>${r.comments}</span></button>
      <button class="ra-btn" data-ra="share">${svgIcon('share',25,2)}<span>${r.shares}</span></button>
      <button class="ra-btn" data-ra="save">${svgIcon('bookmark',25,2)}<span>${r.saves}</span></button>
      <div class="spin-disc" title="${esc(r.song)}">${svgIcon('music',17,2)}</div>
    </div>
  </div>`;
}
function wireReels(){
  const stage = $('#reelStage');
  const list = $$('.reel', stage);

  const show = (idx, dir=1)=>{
    idx = Math.max(0, Math.min(list.length-1, idx));
    if(idx===state.reelIdx && list[idx].classList.contains('active')) { startReelTimer(); return; }
    list[state.reelIdx]?.classList.remove('active');
    state.reelIdx = idx;
    const el = list[idx];
    el.classList.add('active');
    el.style.animation = 'none'; el.offsetHeight; el.style.animation = `reelIn .45s cubic-bezier(.2,.8,.2,1)`;
    $$('#reelProg i').forEach((p,i)=>{
      p.classList.toggle('done', i<idx);
      p.classList.toggle('cur', i===idx);
      p.style.setProperty('--p','0%');
    });
    startReelTimer();
  };
  const next = ()=> show(state.reelIdx+1, 1);
  const prev = ()=> show(state.reelIdx-1, -1);

  $('#reelNext').onclick = next;
  $('#reelPrev').onclick = prev;
  $('#muteBtn').onclick = e=>{
    state.muted = !state.muted;
    e.currentTarget.innerHTML = svgIcon('volume',19,2);
    e.currentTarget.style.opacity = state.muted?'.6':'1';
    toast(state.muted?'Sound off 🔇':'Sound on 🔊');
  };

  // wheel with throttle
  let lastWheel = 0;
  stage.addEventListener('wheel', e=>{
    if(Math.abs(e.deltaY) < 24) return;
    const now = performance.now();
    if(now-lastWheel < 650) { return; }
    lastWheel = now;
    e.preventDefault();
    e.deltaY > 0 ? next() : prev();
  }, {passive:false});

  // touch swipe
  let y0=null;
  stage.addEventListener('touchstart', e=>{ y0 = e.touches[0].clientY; }, {passive:true});
  stage.addEventListener('touchend', e=>{
    if(y0==null) return;
    const dy = y0 - e.changedTouches[0].clientY;
    if(Math.abs(dy) > 56){ dy>0 ? next() : prev(); }
    y0=null;
  }, {passive:true});

  // keyboard
  const keyh = e=>{
    if(state.route!=='reels') return;
    if(['ArrowDown','PageDown','j'].includes(e.key)){ e.preventDefault(); next(); }
    if(['ArrowUp','PageUp','k'].includes(e.key)){ e.preventDefault(); prev(); }
  };
  document.addEventListener('keydown', keyh);

  // double-tap to like (mobile + desktop dblclick)
  let lastTap = 0;
  const dbl = $('#dblHeart');
  const likeReel = (el)=>{
    const id = el.dataset.id;
    const key = 'reel-'+id;
    const on = state.liked.has(key);
    state.liked.add(key);
    el.querySelector('.ra-btn.like')?.classList.add('liked');
    dbl.classList.remove('go'); void dbl.offsetWidth; dbl.classList.add('go');
    if(!on) toast('Vibed 💖','heart');
  };
  stage.addEventListener('click', e=>{
    const reelEl = e.target.closest('.reel');
    if(!reelEl) return;
    // don't double-like when clicking buttons
    if(e.target.closest('button')) return;
    const now = performance.now();
    if(now - lastTap < 320){ likeReel(reelEl); lastTap = 0; }
    else { lastTap = now; }
  });

  // actions
  list.forEach(el=>{
    const id = el.dataset.id;
    const key='reel-'+id;
    el.addEventListener('click', e=>{
      const followBtn = e.target.closest('[data-follow]');
      if(followBtn){
        const uid = followBtn.dataset.follow;
        state.following.has(uid) ? state.following.delete(uid) : state.following.add(uid);
        $$(`[data-follow="${uid}"]`).forEach(b=>{
          const on = state.following.has(uid);
          b.classList.toggle('following', on);
          if(b.classList.contains('follow-mini')) b.textContent = on?'Following':'Follow';
        });
        toast(state.following.has(uid)?`Following @${user(uid).handle} ✨`:`Unfollowed @${user(uid).handle}`);
        return;
      }
      const ra = e.target.closest('[data-ra]');
      if(!ra) return;
      const kind = ra.dataset.ra;
      if(kind==='like'){
        const on = state.liked.has(key);
        on ? state.liked.delete(key) : state.liked.add(key);
        ra.classList.toggle('liked', !on);
        if(!on) dbl.classList.remove('go'), void dbl.offsetWidth, dbl.classList.add('go');
      }
      if(kind==='comment'){ openReelComments(id); }
      if(kind==='share'){ toast('Link copied — send it to the group chat 🔗','share'); }
      if(kind==='save'){ toast('Saved to your collection 🔖','bookmark'); }
    });
  });
  // start progress
  $$('#reelProg i').forEach((p,i)=>{ p.classList.toggle('cur', i===0); });
}
function openReelComments(reelId){
  const r = DB.reels.find(x=>x.id===reelId);
  const seed = [
    {user:'june', text:'this is the content I signed up for honestly', t:'2h'},
    {user:'theo', text:'the algorithm finally understands me', t:'1h'},
    {user:'priya', text:'adding this to the aux rotation immediately 🪩', t:'22m'},
  ];
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Comments (${r?.comments||0})</span><button class="post-menu" data-close>${svgIcon('x',20)}</button></div>
      <div class="sheet-comments">
        ${seed.map(c=>`<div class="scomment"><img src="${avatar(c.user)}" alt=""/>
          <div><div class="b"><b>${esc(user(c.user).name)}</b><p>${esc(c.text)}</p></div>
          <div class="t"><span>${c.t}</span><span>Reply</span><span>❤</span></div></div></div>`).join('')}
      </div>
      <div class="sheet-compose">
        <img src="${avatar('me')}" style="width:34px;height:34px;border-radius:50%" alt=""/>
        <input id="sheetInput" placeholder="Add a comment…" autocomplete="off"/>
        <button class="send" id="sheetSend">${svgIcon('send',19,2)}</button>
      </div>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $('#sheetSend').onclick = ()=>{
    const v=$('#sheetInput').value.trim(); if(!v) return;
    const box = $('.sheet-comments', sheet);
    box.insertAdjacentHTML('beforeend', `<div class="scomment"><img src="${avatar('me')}" alt=""/>
      <div><div class="b"><b>${esc(DB.meProfile.name)}</b><p>${esc(v)}</p></div>
      <div class="t"><span>just now</span><span>Reply</span><span>❤</span></div></div></div>`);
    $('#sheetInput').value=''; box.scrollTop = box.scrollHeight;
    toast('Comment added 💬','comment');
  };
}
function startReels(){
  state.reelIdx = 0;
  $$('.reel').forEach((r,i)=>r.classList.toggle('active', i===0));
  startReelTimer();
}
function startReelTimer(){
  stopReelTimer();
  const DUR = 12000, STEP = 120;
  let t = 0;
  const bar = ()=> $$('#reelProg i')[state.reelIdx];
  state.reelTimer = setInterval(()=>{
    t += STEP;
    const cur = bar();
    if(cur) cur.style.setProperty('--p', Math.min(100, t/DUR*100)+'%');
    if(t>=DUR){
      clearInterval(state.reelTimer);
      const stage = $('#reelStage');
      if(state.reelIdx < DB.reels.length-1){ hideShow(); }
      else { t = 0; }
    }
  }, STEP);
  function hideShow(){
    const list = $$('.reel');
    list[state.reelIdx]?.classList.remove('active');
    state.reelIdx++;
    list[state.reelIdx]?.classList.add('active');
    $$('#reelProg i').forEach((p,i)=>{
      p.classList.toggle('done', i<state.reelIdx);
      p.classList.toggle('cur', i===state.reelIdx);
      p.style.setProperty('--p','0%');
    });
    startReelTimer();
  }
}
function stopReelTimer(){ if(state.reelTimer){ clearInterval(state.reelTimer); state.reelTimer=null; } }

/* ================= ROOM ================= */
const patternDefs = {
  stars:   {s:64, body:'<path d="M32 4l6.5 14L53 24.5 38.5 31 32 45l-6.5-14L11 24.5 25.5 18z" fill="{c}" opacity=".85"/><circle cx="12" cy="52" r="2.4" fill="{c}" opacity=".7"/><circle cx="54" cy="10" r="2" fill="{c}" opacity=".6"/>'},
  hearts:  {s:56, body:'<path d="M28 46C17.5 38.6 9 31 9 21.8 9 15.6 13.8 11 19.7 11c3.7 0 6.3 1.8 8.3 4.3C30 12.8 32.6 11 36.3 11 42.2 11 47 15.6 47 21.8 47 31 38.5 38.6 28 46z" fill="{c}" opacity=".8"/>'},
  dots:    {s:36, body:'<circle cx="9" cy="9" r="3.6" fill="{c}" opacity=".55"/><circle cx="27" cy="27" r="3.6" fill="{c}" opacity=".55"/>'},
  checker: {s:44, body:'<rect width="22" height="22" fill="{c}" opacity=".3"/><rect x="22" y="22" width="22" height="22" fill="{c}" opacity=".3"/>'},
  stripes: {s:40, body:'<path d="M-10 40 L40 -10" stroke="{c}" stroke-width="6" opacity=".3"/><path d="M10 50 L50 10" stroke="{c}" stroke-width="6" opacity=".3"/>'},
  skulls:  {s:64, body:'<g fill="{c}" opacity=".75"><circle cx="32" cy="26" r="11"/><rect x="23" y="32" width="18" height="7.5" rx="2.4"/></g><circle cx="27.6" cy="25.4" r="2.3" fill="#111" opacity=".6"/><circle cx="36.4" cy="25.4" r="2.3" fill="#111" opacity=".6"/>'},
  sparkles:{s:48, body:'<path d="M24 2v12M24 34v12M2 24h12M34 24h12" stroke="{c}" stroke-width="4.4" stroke-linecap="round" opacity=".85"/><circle cx="24" cy="24" r="3.2" fill="{c}" opacity=".85"/>'},
  grid:    {s:44, body:'<path d="M44 .5H.5V44" fill="none" stroke="{c}" stroke-width="1.7" opacity=".45"/>'},
  plaid:   {s:56, body:'<rect x="8" width="10" height="56" fill="{c}" opacity=".4"/><rect y="8" width="56" height="10" fill="{c}" opacity=".4"/><rect x="36" width="3.6" height="56" fill="{c}" opacity=".65"/><rect y="36" width="56" height="3.6" fill="{c}" opacity=".65"/>'},
};
function patternURI(kind, color){
  const d = patternDefs[kind]; if(!d) return 'none';
  const c = color || '#ffffff';
  const body = d.body.split('{c}').join(c);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${d.s}" height="${d.s}" viewBox="0 0 ${d.s} ${d.s}">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const lum = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex||'').trim()); if(!m) return 0;
  const n = parseInt(m[1],16);
  const r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
  const f=v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);
  return .2126*f(r)+.7152*f(g)+.0722*f(b);
};
const sanitizeHTML = (h='') => h
  .replace(/<\s*(script|iframe|object|embed|link|meta|base|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,'')
  .replace(/<\s*(script|iframe|object|embed|link|meta|base|form)[^>]*\/?>/gi,'')
  .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,'');
const serviceGlyph = (id, size=26) => {
  const glyphs = {
    spotify:'<circle cx="12" cy="12" r="10" fill="#1DB954"/><path d="M8.2 10.4c2.6-.8 5.6-.5 7.8.9M8.9 13.3c2-.6 4.2-.3 6 .9M9.6 16c1.5-.4 3-.2 4.4.6" stroke="#0B2412" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
    apple:'<path fill="#FA243C" d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2z"/><path fill="#fff" d="M15.36 12.55c-.03-2.14 1.75-3.17 1.83-3.22-1-1.46-2.55-1.66-3.1-1.68-1.32-.13-2.58.78-3.24.78-.67 0-1.7-.76-2.8-.74-1.44.02-2.77.84-3.51 2.13-1.5 2.6-.38 6.45 1.08 8.57.71 1.04 1.56 2.2 2.68 2.16 1.08-.04 1.49-.7 2.83-.7s1.7.7 2.86.68c1.18-.02 1.93-1.07 2.6-2.12.82-1.2 1.16-2.36 1.18-2.42-.03-.01-2.32-.9-2.41-3.54zM13.6 6.28c.6-.72.99-1.72.88-2.72-.86.04-1.9.57-2.51 1.29-.55.63-1.03 1.65-.9 2.62.95.07 1.93-.49 2.53-1.19z"/>',
    amazon:'<path fill="#232F3E" d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2z"/><path fill="#25D1DA" d="M6.4 14.6c3.5 2.6 7.6 2.6 11.2-.3.3-.25.6.2.33.43-3.2 2.6-7.6 2.7-11.3.3-.35-.22-.25-.7-.23-.43z"/><path fill="#25D1DA" d="M16.7 14.2l1.9-.3-.4 1.9z"/><path fill="#fff" opacity=".9" d="M8.2 10.4h1.7l1.1 3 1.1-3h1.6l-1.9 4.3h-1.5z"/>',
    youtube:'<path fill="#FF0000" d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8z"/><path fill="#fff" d="M10.5 9.8v4.4l4-2.2z"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${glyphs[id]||''}</svg>`;
};

async function loadRoom(idOrHandle){
  if(!API.live){ renderRoom(); return; }
  const target = (!idOrHandle || idOrHandle === 'me' || idOrHandle === state.meId) ? 'me' : idOrHandle;
  try{
    const data = await API.get('/api/rooms/' + encodeURIComponent(target));
    if(data.user) registerUser(data.user);
    (data.top8||[]).forEach(registerUser);
    (data.top3||[]).forEach(e=>e.user && registerUser(e.user));
    (data.guestbook||[]).forEach(g=>g.author && registerUser(g.author));
    (data.family?.entries||[]).forEach(f=>f.linkedUser && registerUser(f.linkedUser));
    state.liveRooms[data.user.id] = data;
    if(data.isSelf){
      state.liveRooms.me = data;
      state.theme = Object.assign(defaultTheme(), data.theme || {});
      state.services = data.services || {};
      state.tracks = data.tracks || [];
      state.profileTrack = data.profileTrack || null;
      state.profileSong = data.user.profileSongId || state.profileSong;
      state.mood = data.user.mood || state.mood;
      DB.meProfile.mood = state.mood;
      DB.meProfile.location = data.user.location || DB.meProfile.location;
      DB.meProfile.blurb = data.user.blurbHtml || DB.meProfile.blurb;
    }
    if(!state.liveDirectory.length){
      API.get('/api/users').then(r=>{
        state.liveDirectory = r.users || [];
        state.liveDirectory.forEach(registerUser);
      }).catch(()=>{});
    }
    renderRoom();
  }catch(err){
    toast(err.message || 'Could not load room','x');
  }
}

function getLiveRoom(id){
  if(!API.live) return null;
  if(id === 'me' || id === state.meId) return state.liveRooms[state.meId] || state.liveRooms.me || null;
  return state.liveRooms[id] || Object.values(state.liveRooms).find(r=>r.user?.handle === id) || null;
}

function tracksFor(id){
  const live = getLiveRoom(id);
  if(live) return live.tracks || [];
  if(id === 'me' || id === state.meId) return state.tracks || [];
  return [];
}

function profileTrackFor(id){
  const live = getLiveRoom(id);
  if(live) return live.profileTrack || null;
  if(id === 'me' || id === state.meId) return state.profileTrack || null;
  return null;
}

function parseClientMusicUrl(rawInput){
  const raw = String(rawInput || '').trim();
  if(!raw) return { error:'Paste a Spotify, Apple Music, YouTube Music, or Amazon Music link.' };
  const uriM = raw.match(/^spotify:(track|album|playlist):([A-Za-z0-9]{22})$/i);
  if(uriM){
    const kind = uriM[1].toLowerCase(), id = uriM[2];
    return { provider:'spotify', kind, sourceUrl:`https://open.spotify.com/${kind}/${id}`, embedUrl:`https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`, defaultTitle:`Spotify ${kind}` };
  }
  let u;
  try{ u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); }
  catch{ return { error:'That does not look like a valid music URL.' }; }
  const host = u.hostname.toLowerCase().replace(/^www\./,'');
  if(host==='open.spotify.com' || host==='play.spotify.com'){
    const m = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist)\/([A-Za-z0-9]{22})/i);
    if(!m) return { error:'Paste a Spotify track, album, or playlist share link.' };
    const kind = m[1].toLowerCase(), id = m[2];
    return { provider:'spotify', kind, sourceUrl:`https://open.spotify.com/${kind}/${id}`, embedUrl:`https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`, defaultTitle:`Spotify ${kind}` };
  }
  if(host==='youtube.com'||host==='m.youtube.com'||host==='music.youtube.com'||host==='youtu.be'){
    const vid = host==='youtu.be' ? (u.pathname.match(/^\/([A-Za-z0-9_-]{11})/)||[])[1] : (u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/)||[])[1]);
    if(!vid || !/^[A-Za-z0-9_-]{11}$/.test(vid)) return { error:'Paste a YouTube or YouTube Music song link.' };
    return { provider:'youtube', kind:'track', sourceUrl:`https://music.youtube.com/watch?v=${vid}`, embedUrl:`https://www.youtube-nocookie.com/embed/${vid}?rel=0`, defaultTitle:'YouTube Music track' };
  }
  if(host==='music.apple.com'||host==='embed.music.apple.com'){
    const cp = u.pathname.replace(/\/+$/,'');
    if(!/^\/[a-z]{2}\/(album|song|playlist)\/[a-z0-9._%/-]+$/i.test(cp)) return { error:'Paste an Apple Music song, album, or playlist link.' };
    const ti = u.searchParams.get('i');
    const q = ti && /^\d{4,16}$/.test(ti) ? `?i=${ti}` : '';
    return { provider:'apple', kind:'track', sourceUrl:`https://music.apple.com${cp}${q}`, embedUrl:`https://embed.music.apple.com${cp}${q}`, defaultTitle:'Apple Music track' };
  }
  if(/^music\.amazon\.[a-z.]{2,6}$/.test(host)){
    const am = u.pathname.match(/^\/(?:embed\/)?(?:albums|tracks|playlists|user-playlists)\/([A-Za-z0-9_-]{8,40})/i);
    const ta = u.searchParams.get('trackAsin');
    const tid = (ta && /^[A-Za-z0-9]{8,20}$/.test(ta)) ? ta : (am ? am[1] : null);
    if(!tid) return { error:'Paste an Amazon Music track, album, or playlist link.' };
    return { provider:'amazon', kind:'track', sourceUrl:u.href, embedUrl:`https://music.amazon.com/embed/${encodeURIComponent(tid)}/`, defaultTitle:'Amazon Music track' };
  }
  return { error:'Paste a share link from Spotify, Apple Music, YouTube Music, or Amazon Music.' };
}

function embedPlayerHTML(trk, ownerView){
  const allow = trk.provider === 'spotify'
    ? 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
    : 'autoplay *; encrypted-media *; fullscreen *; clipboard-write';
  const sandbox = trk.provider === 'apple'
    ? 'sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"'
    : '';
  return `<div class="embed-player-wrap">
    <div class="embed-player-head">
      ${serviceGlyph(trk.provider, 24)}
      <div class="t">
        <b>${esc(trk.title)}</b>
        <span>${esc(trk.artist ? trk.artist + ' · ' : '')}${ownerView ? 'your real profile song' : 'room profile song'}</span>
      </div>
    </div>
    <iframe class="embed-frame ${esc(trk.provider)}" src="${esc(trk.embedUrl)}" title="${esc(trk.title)}" loading="lazy" allow="${allow}" ${sandbox} referrerpolicy="strict-origin-when-cross-origin"></iframe>
    <a class="embed-open-link" href="${esc(trk.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open in ${esc(trk.provider === 'youtube' ? 'YouTube Music' : trk.provider === 'apple' ? 'Apple Music' : trk.provider === 'amazon' ? 'Amazon Music' : 'Spotify')} ↗</a>
  </div>`;
}

function roomSubject(id){
  const live = getLiveRoom(id);
  if(live){
    const u = live.user;
    return {
      id: u.id,
      name: u.name,
      handle: '@' + u.handle,
      location: u.location || 'Somewhere nostalgic',
      joined: u.joinedLabel || 'Joined MyRoom',
      mood: u.mood || 'just moved in',
      song: u.profileSongId || 'glow',
      isOwner: live.isSelf,
      owner: Boolean(u.owner),
      blurb: u.blurbHtml || '',
      modules: u.modules || [],
      isFollowing: live.isFollowing,
      isBlocked: live.isBlocked,
      rawUser: u,
    };
  }
  if(id==='me') return { id, ...DB.meProfile, song: state.profileSong || DB.meProfile.song, isOwner:true };
  if(id==='chase') return { id, ...DB.chaseProfile, isOwner:false, owner:true };
  const u = DB.users[id] || DB.users.zoe;
  return {
    id, name:u.name, handle:'@'+u.handle, location:'Anderson, Indiana',
    joined:'Joined March 2026', mood:u.mood, song:'glow', isOwner:false,
    blurb:`<span class="hl">${esc(u.mood)}</span> — that is the current state of this room. ${esc(u.tag)}. <span class="tag">#RoomTour</span>`,
    modules:[
      {emoji:u.moodEmoji||'🎧', label:'Current vibe', value:u.mood, cls:'purple'},
      {emoji:'✨', label:'Room status', value:'vibing responsibly', cls:'amber'},
      {emoji:'🎶', label:'Room soundtrack', value:'Neon Porchlight', cls:'teal'},
      {emoji:'📌', label:'Top Pin', value:'absolute menace', cls:'pink'},
      {emoji:'🗓️', label:'Here since', value:'March 2026', cls:'cloud'},
      {emoji:'🧭', label:'Coordinates', value:'Anderson, IN', cls:'lime'},
    ],
  };
}
function rotationFor(id){ let h=0; for(const c of String(id)) h=(h*31 + c.charCodeAt(0))>>>0; return h%997; }
function roomTop8(id){
  const live = getLiveRoom(id);
  if(live) return (live.top8 || []).map(u=>u.id);
  if(id==='me') return DB.top8;
  if(id==='chase') return ['zoe','sam','kayla','me','dev','nia','theo','marcus'];
  const rest = DB.top8.filter(x=>x!==id && x!=='chase');
  const r = rotationFor(id) % rest.length;
  return ['chase', ...rest.slice(r), ...rest.slice(0,r)].slice(0,8);
}
function roomTop3(id){
  const live = getLiveRoom(id);
  if(live) return (live.top3 || []).map(e=>({ user: e.user?.id || e.userId, userObj: e.user, pings: e.pings }));
  if(id==='me') return DB.top3.me;
  if(id==='chase') return DB.top3.chase;
  const others = DB.top8.filter(x=>x!==id && x!=='chase');
  const r = rotationFor(id);
  return others.slice(0,3).map((uid,i)=>({user:uid, pings:[212,164,110][i] - (r % 29)}));
}
function roomGuestbook(id){
  const live = getLiveRoom(id);
  if(live) return live.guestbook || [];
  if(!state.guestbooks[id]){
    state.guestbooks[id] = [
      {user:'chase', time:'recently', text:'first!! 👑', reply:null},
      {user:'zoe', time:'a while back', text:'your room slaps, no notes', reply:null},
    ];
  }
  return state.guestbooks[id];
}
function familyFor(id){
  const live = getLiveRoom(id);
  if(live) return live.family || { visibility:'public', entries:[] };
  if(!state.family[id]){
    if(id==='me' && state.storedFamily){ state.family[id] = state.storedFamily; }
    else state.family[id] = JSON.parse(JSON.stringify(DB.defaultFamily[id] || {visibility:'private', entries:[]}));
  }
  return state.family[id];
}
function persistFamily(){ if(!API.live && state.family.me) storeSet('myroom-family-v1', state.family.me); }
function servicesFor(id){
  const live = getLiveRoom(id);
  if(live) return live.services || {};
  if(id==='me') return state.services;
  if(id==='chase'){ const all={}; DB.musicServices.forEach(s=>all[s.id]='Everything — it is his room'); return all; }
  return {};
}
function serviceLabel(val){
  if(!val) return null;
  return typeof val === 'object' ? val.label : String(val);
}
function serviceMode(val, providerId){
  if(val && typeof val === 'object' && val.mode) return val.mode;
  if(API.live) return API.config?.musicProviders?.[providerId] || 'demo';
  return 'demo';
}
function badgesHTML(id){
  const s = servicesFor(id);
  const on = DB.musicServices.filter(x=>serviceLabel(s[x.id]));
  if(!on.length) return '';
  return `<div class="svc-badges" title="music badges: ${on.map(x=>esc(x.name)).join(' + ')}">${on.map(x=>serviceGlyph(x.id,18)).join('')}</div>`;
}
function storeGet(k, fb){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; }catch{ return fb; } }
function storeSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{ toast('Storage is full — change not saved 😥','x'); } }
const defaultTheme = () => ({ presetId:'clean', customBg:null, text:null, accent:null, pattern:null, fontId:'fredoka', imgDataUrl:null, imgURL:null, moduleStyle:'rounded', glitter:false, glow:false, sparkleCursor:false, customHTML:'', customCSS:'' });
function themeOf(){
  if(!state.theme){
    state.theme = Object.assign(defaultTheme(), API.live ? {} : storeGet('myroom-room-theme-v1', {}));
  }
  return state.theme;
}

function resolveTheme(th){
  const preset = DB.roomThemes.find(p=>p.id===th.presetId) || null;
  const custom = th.presetId==='custom';
  const bg = th.imgDataUrl ? `url('${th.imgDataUrl}') center/cover fixed no-repeat`
    : th.imgURL ? `url('${th.imgURL}') center/cover no-repeat`
    : custom ? (th.customBg || '#3A1F55')
    : (preset ? preset.bg : '#F4F1EC');
  const text = th.text || (custom ? (lum(th.customBg||'#3A1F55') > .5 ? '#26221F' : '#F5EFFF') : (preset ? preset.text : '#26221F'));
  const accent = th.accent || (custom ? '#FFD166' : (preset ? preset.accent : '#1F6DB5'));
  const pattern = th.pattern != null ? th.pattern : (custom ? 'none' : (preset ? preset.pattern : 'none'));
  const font = (DB.roomFonts.find(f=>f.id===th.fontId) || DB.roomFonts[0]).stack;
  return { bg, text, accent, pattern, font };
}
function roomThemeFor(id){
  const live = getLiveRoom(id);
  if(live){
    if(live.isSelf) return themeOf();
    return Object.assign(defaultTheme(), live.theme || {});
  }
  if(id==='me' || id===state.meId) return themeOf();
  if(id==='chase') return { presetId:'classic', customBg:null, text:null, accent:null, pattern:null, fontId:'fredoka', imgDataUrl:null, imgURL:null, moduleStyle:'rounded', glitter:true, glow:true, sparkleCursor:false, customHTML:'', customCSS:'' };
  return defaultTheme();
}
function applyRoomTheme(){
  const el = $('#view-room'); if(!el) return;
  const th = roomThemeFor(state.roomUser);
  const r = resolveTheme(th);
  el.classList.add('themed');
  el.style.background = r.bg;
  el.style.setProperty('--room-text', r.text);
  el.style.setProperty('--room-accent', r.accent);
  el.style.setProperty('--room-font', r.font);
  let layer = el.querySelector('.room-pattern');
  if(!layer){ layer = document.createElement('div'); layer.className='room-pattern'; el.prepend(layer); }
  layer.style.backgroundImage = r.pattern && r.pattern!=='none' ? patternURI(r.pattern, r.accent) : 'none';
  el.classList.toggle('room-bevel', th.moduleStyle==='bevel');
  el.classList.toggle('room-borderless', th.moduleStyle==='borderless');
  el.classList.toggle('room-glitter', !!th.glitter);
  el.classList.toggle('room-glow', !!th.glow);
  let st = document.getElementById('roomCustomCSS');
  const css = (th.customCSS||'').trim();
  if(css){ if(!st){ st = document.createElement('style'); st.id='roomCustomCSS'; document.head.appendChild(st); } st.textContent = css; }
  else if(st) st.textContent = '';
}

function renderRoom(){
  const subj = roomSubject(state.roomUser);
  const live = getLiveRoom(state.roomUser);
  const first = subj.name.split(' ')[0];
  const song = DB.songs[subj.song] || DB.songs.glow;
  const isMeViewer = state.roomUser === 'me' || state.roomUser === state.meId || Boolean(live?.isSelf);
  const ownerView = isMeViewer && !state.visitorPreview;
  const t8 = roomTop8(subj.id), t3 = roomTop3(subj.id);
  const fam = familyFor(subj.id);
  const familyVisible = fam.visibility==='public' || ownerView;
  const gb = roomGuestbook(subj.id);
  const t3max = Math.max(1, ...t3.map(e=>e.pings));
  const stats = live?.stats
    ? live.stats
    : (subj.id==='me' ? [['482','Friends'],['1,204','Visitors'],['38','Guestbook'],['6','Playlists']]
      : subj.id==='chase' ? [['EVERYONE','Friends'],['4.7M','Visitors'],['∞','Guestbook'],['1','Playlist']]
      : [[String(160 + rotationFor(subj.id) % 220),'Friends'],[fmt(840 + rotationFor(subj.id) * 13),'Visitors'],['12','Guestbook'],['2','Playlists']]);
  const tabs = [
    ['about','About','smile'],['friends','Top 8','heart'],['music','Playlists','music'],['photos','Photo wall','image'],['family','MyFamily','family'],['guestbook','Guestbook','comment'],
  ];
  if(ownerView) tabs.push(['customize','Customize','sparkle']);
  if(!tabs.some(([id])=>id===state.roomTab)) state.roomTab = 'about';
  const th = roomThemeFor(state.roomUser);
  const dirUsers = API.live && state.liveDirectory.length ? state.liveDirectory : Object.values(DB.users);

  $('#view-room').innerHTML = `
  <div class="room-head">
    <div class="room-cover">
      <div class="room-cover-bg"></div>
      <div class="tiles"></div>
      <div class="glitter">
        <svg viewBox="0 0 900 210" preserveAspectRatio="xMidYMid slice">
          ${[...Array(40)].map((_,i)=>{const x=(i*97)%900,y=(i*53)%210,r=(i%3)+1.2;return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${.3+((i*13)%40)/100}"/>`;}).join('')}
        </svg>
      </div>
      <div class="cover-text">welcome to ${ownerView?'my':esc(first)+'’s'} room ✿<small>EST. 2004 · REBUILT FOR NOW</small></div>
    </div>
    ${state.visitorPreview && isMeViewer ? `<div class="visitor-banner">${svgIcon('smile',15,2)} Visitor preview — this is what others see when they wander in. <button data-end-visitor>Turn preview off</button></div>` : ''}
    <div class="room-body">
      <div class="room-idrow">
        <div class="room-ava"><img src="${avatar(subj.rawUser || subj.id)}" style="width:100%;height:100%;border-radius:30px;object-fit:cover" alt="${esc(subj.name)}"/> <span class="online"></span></div>
        <div class="room-id">
          <h1>${esc(subj.name)} ${subj.owner ? '<span class="owner-crown" title="Founder of MyRoom">👑</span>' : '<span style="color:var(--blue-500)">'+svgIcon('verified',20,1.4)+'</span>'}</h1>
          <div class="handle">${esc(subj.handle)} · ${esc(subj.location)} · ${esc(subj.joined)}</div>
          <div class="mood-chip">mood: <b id="moodText">${esc(subj.mood)}</b> ${svgIcon('smile',14,2)}</div>
        </div>
        <div class="room-cta">
          <button class="btn ghost sm label-hide" data-toast="Room link copied 🔗">${svgIcon('share',15,2)} Share</button>
          ${ownerView
            ? `<button class="btn pink sm" id="editRoomBtn">${svgIcon('sparkle',15,2)} Customize</button>`
            : `<button class="btn pink sm" id="addFriendBtn">${svgIcon('plus',15,2.4)} Add friend</button>${API.live && !subj.owner ? `<button class="btn ghost sm" id="roomSafetyBtn" aria-label="Report or block user">${svgIcon('more',16,2)}</button>` : ''}`}
        </div>
      </div>
      <div class="room-stats">
        ${stats.map(([n,l])=>`<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}
      </div>
      <div class="room-tabs">
        ${tabs.map(([id,label,ic])=>`<button class="room-tab ${state.roomTab===id?'active':''}" data-tab="${id}">${svgIcon(ic,16,2)} ${label}</button>`).join('')}
      </div>
      ${th.customHTML && th.customHTML.trim() ? `<div class="custom-html" id="customHTMLZone">${sanitizeHTML(th.customHTML)}</div>` : ''}
    </div>
  </div>

  <div class="room-grid">
    <section>
      <div class="room-panels ${state.roomTab==='about'?'active':''}" data-panel="about">
        <div class="card">
          <div class="card-title">The vibe right now</div>
          <div class="about-mods">
            ${subj.modules.map(m=>`<div class="mod ${esc(m.cls||'purple')}"><span class="emoji">${esc(m.emoji||'✨')}</span><b>${esc(m.label)}</b><span>${esc(m.value)}</span></div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title">About me <span class="muted-link">since 2004</span></div>
          <p class="blurb">${subj.blurb}</p>
          <div class="card-title" style="padding-top:4px">Interests <span class="muted-link">tap to add</span></div>
          <div class="chipgrid">
            ${DB.interests.map(t=>`<button class="chip" data-interest="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title">Profile bling</div>
          <div class="bling">
            ${(subj.owner ? [...DB.blings, {icon:'👑',label:'Founder of MyRoom'}] : DB.blings).map(b=>`<span class="badge">${b.icon} ${esc(b.label)}</span>`).join('')}
            ${ownerView ? `<span class="badge" style="background:#fff;border-style:dashed">+ add a badge</span>` : ''}
          </div>
        </div>
      </div>

      <div class="room-panels ${state.roomTab==='friends'?'active':''}" data-panel="friends">
        <div class="card top3-card">
          <div class="card-title">Top 3 ${svgIcon('flame',15,2)} <span class="muted-link">the people ${ownerView?'you':esc(first)} actually talk to · this month</span></div>
          <div class="top3-list">
            ${t3.length ? t3.map((e,i)=>{ const u = e.userObj || user(e.user); const w = Math.round(e.pings/t3max*100); return `
              <div class="top3-row">
                <span class="top3-rank${i===0?' first':''}">${i+1}</span>
                <img class="top3-ava" src="${avatar(u)}" alt="${esc(u.name)}" data-room-user="${esc(u.id)}" role="button" tabindex="0"/>
                <div class="top3-info">
                  <div class="top3-line"><b>${esc(u.name)}</b><button class="top3-ping" data-msg="${esc(u.id)}" title="Message ${esc(u.name.split(' ')[0])}">${svgIcon('chat',13,2)} ${e.pings}</button></div>
                  <div class="top3-bar"><i style="width:${w}%"></i></div>
                </div>
              </div>`;}).join('')
            : '<div style="padding:18px;text-align:center;color:var(--ink-2);font-weight:700">No pings yet this month — send a message or sign a guestbook to climb the Top 3 ✨</div>'}
          </div>
          <p class="top3-note">${svgIcon('sparkle',12,2)} ranked by actual pings + replies — the Top 8 is who you <i>show off</i>; these are who you <i>talk to</i>.</p>
        </div>
        <div class="card">
          <div class="card-title">${subj.owner ? 'Chase’s Top 8' : (ownerView ? 'My Top 8' : esc(first)+'’s Top 8')} <span class="muted-link">the original algorithm</span></div>
          <div class="top8">
            ${t8.map((id,i)=>{ const u = user(id); return `<div class="slot" data-room-user="${esc(u.id)}" role="button" tabindex="0" title="Visit ${esc(u.name)}’s room">
              <img src="${avatar(u)}" alt="${esc(u.name)}" loading="lazy"/>
              <span class="nm">${esc(u.name)}</span>
              ${i===0?'<span class="crown">👑</span>':''}
            </div>`; }).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title">Recently visited ${ownerView?'your':esc(first)+'’s'} room</div>
          <div class="friends-grid" style="grid-template-columns:repeat(6,1fr)">
            ${['priya','june','sam','theo','nia','dev'].map(id=>`<div class="friend-tile" data-room-user="${id}" role="button" tabindex="0"><img src="${avatar(id)}" alt="" loading="lazy"/><span class="rank" style="display:none"></span></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="room-panels ${state.roomTab==='music'?'active':''}" data-panel="music">
        ${(() => {
          const rTracks = tracksFor(subj.id);
          const pTrack = profileTrackFor(subj.id);
          return `
          ${ownerView ? `
          <div class="card">
            <div class="card-title">Add your real music ${svgIcon('music',16,2.2)} <span class="muted-link">spotify · apple music · youtube · amazon</span></div>
            <p class="services-sub">Paste any song, album, or playlist share link from <b>Spotify</b>, <b>Apple Music</b>, <b>YouTube / YouTube Music</b>, or <b>Amazon Music</b> — it embeds a real playable player right in your room.</p>
            <form class="track-add-form" id="addTrackForm" autocomplete="off">
              <input id="trackUrlInput" type="url" placeholder="Paste share link — e.g. https://open.spotify.com/track/… or https://music.apple.com/…" required aria-label="Music share URL"/>
              <div class="track-add-row">
                <input id="trackTitleInput" type="text" maxlength="100" placeholder="Song title (optional — auto-fills for Spotify & YouTube)" aria-label="Song title"/>
                <input id="trackArtistInput" type="text" maxlength="80" placeholder="Artist (optional)" aria-label="Artist name"/>
              </div>
              <div class="track-add-foot">
                <label class="track-check"><input type="checkbox" id="trackAsProfile" checked/> Set as my room’s profile song</label>
                <button type="submit" class="btn pink sm" id="addTrackBtn">${svgIcon('plus',14,2.4)} Add real song</button>
              </div>
            </form>
          </div>` : ''}

          ${rTracks.length ? `
          <div class="card">
            <div class="card-title">${ownerView ? 'Your Real Music' : esc(first)+'’s Real Music'} <span class="muted-link">${rTracks.length} ${rTracks.length===1?'track':'tracks'}</span></div>
            <div id="realTrackList">
              ${rTracks.map(t => `<div class="real-track-row ${t.isProfileSong ? 'active-profile' : ''}">
                ${serviceGlyph(t.provider, 28)}
                <div class="real-track-meta">
                  <b>${esc(t.title)}</b>
                  <span>${t.artist ? esc(t.artist) + ' · ' : ''}${esc(t.provider)}${t.isProfileSong ? ' <em class="active-pill">Profile Song</em>' : ''}</span>
                </div>
                <div class="real-track-acts">
                  ${ownerView && !t.isProfileSong ? `<button type="button" class="btn ghost sm" data-set-track="${esc(t.id)}">Set profile song</button>` : ''}
                  <a class="btn ghost sm" href="${esc(t.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open track">↗</a>
                  ${ownerView ? `<button type="button" class="track-del-btn" data-del-track="${esc(t.id)}" aria-label="Remove ${esc(t.title)}">${svgIcon('x',14,2.2)}</button>` : ''}
                </div>
              </div>`).join('')}
            </div>
          </div>` : ''}

          ${ownerView ? `
          <div class="card services-card">
            <div class="card-title">Music Badges &amp; Connectors <span class="muted-link">apple · spotify · amazon · youtube</span></div>
            <p class="services-sub">Show what you listen on in your room — ${API.live && API.config?.musicProviders?.spotify==='oauth' ? 'Spotify uses real OAuth; others are badge connectors.' : 'paste any real link above to play music immediately, or add service badges below.'}</p>
            <div class="services-list" id="servicesList">${servicesHTML()}</div>
          </div>` : `
          <div class="card services-card visitor">
            <div class="card-title">Listening on <span class="muted-link">${badgesHTML(subj.id) || pTrack ? '' : 'a proudly offline mixtape'}</span></div>
            <div class="services-visitor-badges">${badgesHTML(subj.id) || (pTrack ? serviceGlyph(pTrack.provider, 22) : '<span class="svc-offline">📼 no linked service — just raw tape deck energy</span>')}</div>
            <p class="services-sub" style="margin-bottom:4px">${esc(first)} is vibing with ${esc(pTrack ? pTrack.title : song.title)} this week. Respect.</p>
          </div>`}
          `;
        })()}
        <div class="card">
          <div class="card-title">Classic MyRoom Mixtapes <span class="muted-link">${ownerView ? 'tap any song to switch back to a built-in tape' : DB.playlists.length+' public'}</span></div>
          ${DB.playlists.map(pl=>`
            <div style="padding:6px 18px 4px;font-weight:800;font-size:13px;color:var(--ink-2)">📼 ${esc(pl.name)}</div>
            <div class="songlist">
              ${pl.songs.map((s,i)=>{const sg=Object.values(DB.songs).find(x=>x.title===s) || DB.songs.glow; const key=Object.keys(DB.songs).find(k=>DB.songs[k].title===s);
                return `<div class="songrow" data-play-song="${key||''}" ${ownerView?'role="button" tabindex="0"':''}>
                  <span class="idx">${i+1}</span>
                  <span class="art" style="background:linear-gradient(135deg,${sg.art[0]},${sg.art[1]})">${svgIcon('music',15,2)}</span>
                  <span class="t"><b>${esc(s)}</b><span>${esc(sg.artist)}</span></span>
                  <span class="dur">${sg.dur}</span>
                  <span class="pl">${ownerView?'▶':'♪'}</span>
                </div>`;}).join('')}
            </div>`).join('')}
        </div>
      </div>

      <div class="room-panels ${state.roomTab==='photos'?'active':''}" data-panel="photos">
        <div class="card">
          <div class="card-title">Photo wall <span class="muted-link">disposable cam, 2026</span></div>
          <div class="photowall">
            ${[['sunset','pier at 6:47'],['paint','wet paint era'],['nightdrive','route 9, 2am'],['latte','goose latte'],['books','october stack'],['campfire','friends + fire']].map(([k,cap])=>`
              <div class="ph">${sceneDiv(k,'scene-fill')}<span class="cap">${cap}</span></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="room-panels ${state.roomTab==='family'?'active':''}" data-panel="family">
        <div class="card family-card">
          <div class="card-title">MyFamily 👪 <span class="muted-link">${fam.visibility==='public' ? 'public — anyone visiting sees this' : 'private — visible only to '+(ownerView?'you':'the owner')}</span></div>
          ${ownerView ? `
          <div class="fam-visibility">
            <div class="seg" id="famVisSeg" role="tablist" aria-label="MyFamily visibility">
              <button class="${fam.visibility==='public'?'active':''}" data-vis="public" role="tab">${svgIcon('globe',14,2)} Public</button>
              <button class="${fam.visibility==='private'?'active':''}" data-vis="private" role="tab">${svgIcon('lock',14,2)} Private</button>
            </div>
            <p class="fam-vis-note">${fam.visibility==='public'
              ? '🌐 Your family is on display — everyone who visits your room sees them.'
              : '🔒 Your family is yours alone. Visitors see a locked note instead of names.'}</p>
          </div>` : fam.visibility==='public' ? `<p class="fam-visitor-note">🌐 ${esc(first)} shares their family with the world. Say hi, gently.</p>` : ''}
          ${familyVisible ? (fam.entries.length ? `
            <div class="fam-grid" id="famGrid">${fam.entries.map(m=>famMemberHTML(m, ownerView)).join('')}</div>`
            : `<div class="fam-empty">no family yet, ${esc(firstName())} — add your people below 👪</div>`)
          : `<div class="fam-locked">${svgIcon('lock',34,1.6)}<b>This MyFamily is private</b><span>${esc(first)} only shows this to ${ownerView?'…you':'themselves'}.<br/>Respect the room.</span></div>`}
          ${ownerView ? `
          <form class="fam-add" id="famAddForm" autocomplete="off">
            <input id="famName" placeholder="Name — e.g. Denise Quinn" maxlength="48" required aria-label="Family member name"/>
            <select id="famRole" aria-label="Role">${DB.familyRoles.map(r=>`<option>${r}</option>`).join('')}</select>
            <input id="famLink" placeholder="Link a MyRoom handle (optional)" list="famMembers" aria-label="Link a MyRoom handle"/>
            <datalist id="famMembers">${dirUsers.map(u=>`<option value="${esc(u.handle)} — ${esc(u.name)}"></option>`).join('')}</datalist>
            <button class="btn sm fam-add-btn" type="submit">${svgIcon('plus',14,2.4)} Add to MyFamily</button>
          </form>` : ''}
        </div>
      </div>

      <div class="room-panels ${state.roomTab==='guestbook'?'active':''}" data-panel="guestbook">
        <div class="card">
          <div class="card-title">Sign the guestbook ✏️ <span class="muted-link">${gb.length} entries</span></div>
          <div class="guestbook" id="gbList">
            ${gb.map(g=>{ const au = g.author || user(g.user || g.userId); return `<div class="gb" data-gb-id="${esc(g.id||'')}">
              <img src="${avatar(au)}" alt="${esc(au.name)}" loading="lazy" data-room-user="${esc(au.id)}" role="button" tabindex="0"/>
              <div class="b">
                <b>${esc(au.name)} <time>${esc(g.time)}</time></b>
                <p>${esc(g.text)}</p>
                ${g.reply?`<div class="reply"><b>${esc(g.reply.byName || user(g.reply.by)?.name || first)} replied:</b>${esc(g.reply.text)}</div>`:''}
                ${API.live && g.id ? `<div class="gb-actions">
                  ${ownerView && !g.reply ? `<button type="button" data-gb-reply="${esc(g.id)}">Reply</button>` : ''}
                  ${(ownerView || au.id === state.meId) ? `<button type="button" data-gb-del="${esc(g.id)}">Delete</button>` : `<button type="button" data-gb-report="${esc(g.id)}">Report</button>`}
                </div>` : ''}
              </div>
            </div>`; }).join('')}
          </div>
          <div style="padding:0 16px 16px">
            <div class="gb-input">
              <input id="gbInput" placeholder="Leave a little something…" maxlength="200" autocomplete="off"/>
              <button class="btn sm" id="gbSend">Sign it</button>
            </div>
          </div>
        </div>
      </div>

      ${ownerView ? `
      <div class="room-panels ${state.roomTab==='customize'?'active':''}" data-panel="customize">
        ${customizeHTML(th)}
      </div>` : ''}
    </section>

    <aside class="rail room-rail">
      ${subj.owner ? `
      <div class="card chase-rail">
        <img src="${avatar('chase')}" alt="Chase Dillard" loading="lazy"/>
        <b>👑 Chase built this place</b>
        <span>Founder of MyRoom · your first friend · professional sign-greeter</span>
      </div>` : `
      <div class="card mood-card">
        <div class="row">
          <span class="face">${subj.id==='me' || isMeViewer ? (state.meUser?.moodEmoji || '😊') : (user(subj.id)?.moodEmoji||'🎧')}</span>
          <div class="t"><b>Current mood</b><span id="moodSide">${esc(subj.mood)}</span></div>
        </div>
        ${ownerView ? `
        <div class="row2">
          <button id="moodBtn">Change mood</button>
          <button data-toast="Mood history: chaotic since 2004 📼">Mood history</button>
        </div>` : ''}
      </div>`}
      <div class="card player-card">
        ${(() => {
          const pTrack = profileTrackFor(subj.id);
          if(pTrack) return embedPlayerHTML(pTrack, ownerView);
          return `<div class="player-cover">
            <div class="bg" style="background:linear-gradient(135deg,${song.art[0]},${song.art[1]})"></div>
            <div class="disc"></div>
          </div>
          <div class="player-body">
            <b>${esc(song.title)}</b>
            <span>${esc(song.artist)} · ${ownerView?'your profile song':'profile song'}</span>
            ${badgesHTML(subj.id)}
            <div class="player-ctrl">
              <button aria-label="Shuffle" data-toast="Shuffling your room 🎲">${svgIcon('shuffle',17,2)}</button>
              <button aria-label="Previous track">${svgIcon('skipBack',17,2)}</button>
              <button class="main" aria-label="Play profile song" ${ownerView ? 'data-goto-tab="music"' : `data-toast="Now playing in ${esc(first)}’s room 🎵"`}>${svgIcon('play',15,0)}</button>
              <button aria-label="Next track">${svgIcon('skipFwd',17,2)}</button>
              <button aria-label="Repeat" data-toast="Loop forever 🔁">${svgIcon('repeat',17,2)}</button>
            </div>
            <div class="player-progress" style="margin:10px 0 0"><i></i></div>
            ${ownerView ? `<button type="button" class="btn ghost sm block" style="margin-top:10px" data-goto-tab="music">${svgIcon('plus',14,2.2)} Add a real song</button>` : ''}
          </div>`;
        })()}
      </div>
      <div class="card">
        <div class="card-title">Sign the wall</div>
        <div class="bday" data-goto-tab="guestbook" style="background:var(--paper);border:1px dashed var(--line);cursor:pointer">
          <span style="font-size:24px">✏️</span>
          <div class="t">Tell ${esc(first)} what you think of the room</div>
          ${svgIcon('chevR',18,2)}
        </div>
      </div>
    </aside>
  </div>`;
  mountScenes($('#view-room'));
  applyRoomTheme();
  wireRoom();
}

/* ---------- room helpers: family, services, themes, studio ---------- */
function hashHue(str){
  let h = 0; for(const c of String(str)) h = (h*31 + c.charCodeAt(0)) >>> 0;
  return `linear-gradient(135deg,hsl(${h%360} 70% 55%),hsl(${(h*7)%360} 70% 42%))`;
}
function famMemberHTML(m, ownerView){
  const initials = m.name.trim().split(/\s+/).slice(0,2).map(w=>(w[0]||'').toUpperCase()).join('');
  const linkedObj = m.linkedUser || (m.user && (state.liveUsers[m.user] || DB.users[m.user]));
  const chip = esc(m.role);
  return `<div class="fam-card ${DB.roleClass(m.role)} ${linkedObj?'linked':''}" ${linkedObj?`data-room-user="${esc(linkedObj.id)}" role="button" tabindex="0" title="Visit ${esc(linkedObj.name)}’s room"`:''}>
    ${linkedObj
      ? `<img src="${avatar(linkedObj)}" alt="" loading="lazy"/>`
      : `<span class="fam-initials" style="background:${hashHue(m.name)}">${esc(initials)}</span>`}
    <div class="fam-meta">
      <b>${esc(m.name)}</b>
      <span class="fam-role">${chip}</span>
      ${linkedObj ? `<span class="fam-link">${svgIcon('verified',11,2)} @${esc(linkedObj.handle)}</span>` : `<span class="fam-off">not on MyRoom yet</span>`}
    </div>
    ${ownerView?`<button class="fam-remove" data-fam-remove="${esc(m.id)}" aria-label="Remove ${esc(m.name)} from MyFamily">${svgIcon('x',14,2.2)}</button>`:''}
  </div>`;
}
function servicesHTML(){
  return DB.musicServices.map(s=>{
    const raw = state.services[s.id];
    const acct = serviceLabel(raw);
    const on = !!acct;
    const mode = serviceMode(raw, s.id);
    const isRealOauth = mode === 'oauth';
    const tagText = on
      ? (isRealOauth ? '✓ OAuth linked' : 'Demo badge')
      : (isRealOauth ? 'Real OAuth' : 'Demo connect');
    return `<div class="service-row ${on?'on':''}" style="--svc:${s.color}">
      <span class="svc-logo">${serviceGlyph(s.id, 30)}</span>
      <div class="svc-meta"><b>${esc(s.name)}</b><span>${on ? (isRealOauth ? 'Connected · ' : 'Demo badge · ')+esc(acct) : esc(s.desc)}</span></div>
      <span class="svc-tag ${!isRealOauth && on ? 'demo-badge' : ''}">${tagText}</span>
      <button class="btn ${on?'ghost':''} sm svc-toggle" data-svc="${s.id}">${on?'Disconnect':'Connect'}</button>
    </div>`;
  }).join('');
}
function openServiceModal(id){
  const svc = DB.musicServices.find(s=>s.id===id); if(!svc) return;
  if(API.live && id === 'spotify' && API.config?.musicProviders?.spotify === 'oauth'){
    window.location.href = '/api/music/spotify/start';
    return;
  }
  const handle = (DB.meProfile.handle||'@rileyq').replace('@','');
  const suggested = { spotify: handle+'@', apple: handle+'@icloud.com', amazon: handle+'@amazon.com', youtube: handle+'@gmail.com' }[id] || handle;
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel svc-modal" style="--svc:${svc.color}">
      <div class="svc-modal-hero">
        <span class="svc-modal-glyph">${serviceGlyph(id, 52)}</span>
        <div><b>Connect ${esc(svc.name)} (Demo)</b><span>${esc(svc.desc)}</span></div>
        <button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button>
      </div>
      <form class="svc-modal-body" id="svcForm" novalidate>
        <label>Your ${esc(svc.name)} display label<input id="svcLabel" type="text" value="${esc(suggested)}" maxlength="64" autocomplete="off" spellcheck="false"/></label>
        <div class="svc-perms">
          <b>How Demo Connect works:</b>
          <ul><li>Shows a clearly labeled “${esc(svc.name)} (demo)” badge on your room</li><li>Lets you pick a profile song from MyRoom playlists</li><li>Does not contact ${esc(svc.name)} or request real OAuth credentials</li></ul>
        </div>
        <p class="svc-fine">Simulated demo connector — no external music account is accessed. Real OAuth can be enabled when provider keys are configured.</p>
        <div class="svc-actions"><button type="button" class="btn ghost sm" data-close>Not yet</button><button type="submit" class="btn sm svc-cta">Save demo badge ${svgIcon('chevR',15,2.4)}</button></div>
      </form>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $('#svcForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const label = $('#svcLabel').value.trim();
    if(label.length < 3){ $('#svcLabel').focus(); toast('Give the account at least 3 characters 🙂'); return; }
    if(API.live){
      try{
        const res = await API.post(`/api/me/music/${encodeURIComponent(id)}`, { label });
        state.services[id] = res.connection;
        if(state.liveRooms[state.meId]) state.liveRooms[state.meId].services = Object.assign({}, state.services);
      }catch(err){ toast(err.message,'x'); return; }
    } else {
      state.services[id] = label;
      storeSet('myroom-services-v1', state.services);
    }
    close();
    state.roomTab = 'music'; renderRoom();
    toast(`${svc.name} demo badge saved 🎧`,'music');
    renderHome();
  });
}

function customizeHTML(th){
  const resolved = resolveTheme(th);
  const curPattern = th.pattern != null ? th.pattern : ((DB.roomThemes.find(p=>p.id===th.presetId)||{}).pattern || 'none');
  const swatchBg = p => p.swatch.length>2 ? `linear-gradient(135deg,${p.swatch.join(',')})` : `linear-gradient(135deg,${p.swatch[0]},${p.swatch[1]||p.swatch[0]})`;
  const allowCss = !API.live || API.config?.allowCustomCss !== false;
  return `
  <div class="card customize-hero">
    <div class="customize-hero-row">
      <div>
        <div class="card-title" style="padding-bottom:4px">The Room Studio 🎨 <span class="muted-link">make it unmistakably yours</span></div>
        <p class="customize-sub">The MySpace you remember, dialed to 11 — presets, freeform everything, and safe scoped custom HTML/CSS.</p>
      </div>
      <div class="customize-preview" style="background:${resolved.bg};color:${resolved.text};font-family:${resolved.font}">
        <span class="cp-name">${esc(firstName())}’s Room</span>
        <span class="cp-blurb">welcome in ✿ vibes: immaculate</span>
      </div>
    </div>
  </div>

  <div class="card customize-section">
    <div class="card-title">1 · Background <span class="muted-link">pick a preset, a color, or your own image</span></div>
    <div class="theme-grid" id="themeGrid">
      ${DB.roomThemes.map(p=>`<button class="theme-swatch ${th.presetId===p.id?'active':''}" data-preset="${p.id}" style="background:${swatchBg(p)}" title="${esc(p.name)} — ${esc(p.desc)}"><span>${esc(p.name)}</span></button>`).join('')}
      <button class="theme-swatch freeform ${th.presetId==='custom'?'active':''}" data-preset="custom" style="background:${th.customBg||'#3A1F55'}" title="Freeform — any color, any image"><span>Freeform</span></button>
    </div>
    <div class="freeform-row">
      <label class="ff-field"><span>Base color</span><input type="color" id="customBase" value="${th.customBg||'#3A1F55'}"/></label>
      <label class="ff-field grow"><span>Or paste an HTTPS image URL</span><input type="text" id="customImgURL" placeholder="https://…/glitter-bg.gif" value="${esc(th.imgURL||'')}" autocomplete="off" spellcheck="false"/></label>
      <label class="ff-btn" for="customImgFile">${svgIcon('image',15,2)} Upload<input type="file" id="customImgFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden/></label>
      ${(th.imgDataUrl||th.imgURL) ? `<button class="ff-clear" id="clearImgBtn">${svgIcon('x',14,2.2)} Clear image</button>` : ''}
    </div>
    <label class="ff-field" style="margin-top:12px"><span>Tile pattern overlay</span>
      <select id="patternSelect">${['none','stars','hearts','dots','checker','stripes','skulls','sparkles','grid','plaid'].map(p=>`<option value="${p}" ${curPattern===p?'selected':''}>${p}</option>`).join('')}</select>
    </label>
  </div>

  <div class="card customize-section">
    <div class="card-title">2 · Text, accent &amp; type</div>
    <div class="freeform-row">
      <label class="ff-field"><span>Text color</span><input type="color" id="customText" value="${/^#[0-9a-f]{6}$/i.test(resolved.text)?resolved.text:'#26221F'}"/></label>
      <label class="ff-field"><span>Accent (links &amp; titles)</span><input type="color" id="customAccent" value="${/^#[0-9a-f]{6}$/i.test(resolved.accent)?resolved.accent:'#1F6DB5'}"/></label>
      <button class="ff-clear" id="resetColorsBtn" title="Back to preset colors">↺ preset colors</button>
    </div>
    <div class="font-grid" id="fontGrid">
      ${DB.roomFonts.map(f=>`<button class="font-opt ${th.fontId===f.id?'active':''}" data-font="${f.id}" style="font-family:${f.stack}">${esc(f.name)}</button>`).join('')}
    </div>
    <div class="seg module-style" id="moduleStyleSeg">
      ${[['rounded','Rounded'],['bevel','Bevel ’04'],['borderless','Borderless']].map(([id,label])=>`<button class="${th.moduleStyle===id?'active':''}" data-module-style="${id}">${label}</button>`).join('')}
    </div>
    <div class="toggles">
      ${[['glitter','Glitter modules ✨'],['glow','Glow text 💫'],['sparkleCursor','Sparkle cursor ✦']].map(([id,label])=>`
      <label class="switch-row"><input type="checkbox" class="switch" data-toggle="${id}" ${th[id]?'checked':''}/><span class="switch-ui"></span><span class="switch-lbl">${label}</span></label>`).join('')}
    </div>
  </div>

  <div class="card customize-section">
    <div class="card-title">3 · Layout extras <span class="muted-link">the 2006 special — safely sanitized &amp; scoped</span></div>
    <label class="ff-field"><span>Custom HTML <em>(server-side allowlist — scripts &amp; handlers stripped)</em></span>
      <textarea id="customHTMLInput" rows="3" spellcheck="false" autocomplete="off" placeholder="&lt;div style=&quot;text-align:center&quot;&gt;&lt;b&gt;★ ${esc(firstName())} was here ★&lt;/b&gt;&lt;/div&gt;">${esc(th.customHTML||'')}</textarea></label>
    ${allowCss ? `<label class="ff-field" style="margin-top:12px"><span>Custom CSS <em>(${API.live ? 'strictly allowlisted & scoped to your room' : 'demo mode — runs locally'})</em></span>
      <textarea id="customCSSInput" rows="3" spellcheck="false" autocomplete="off" placeholder=".blurb { letter-spacing:.03em } .room-id h1 { text-shadow: 2px 2px #000 }">${esc(th.customCSS||'')}</textarea></label>` : ''}
  </div>

  <div class="customize-actions">
    <button class="btn pink" id="saveRoomBtn">${svgIcon('sparkle',16,2)} Save my room</button>
    <button class="btn ghost" id="previewVisitorBtn">${svgIcon('eye',16,2)} Preview as visitor</button>
    <button class="btn ghost danger" id="resetRoomBtn">${svgIcon('x',16,2.2)} Reset everything</button>
  </div>
  <p class="customize-fine">${API.live ? 'saved to your account · custom HTML & CSS are sanitized and scoped to #view-room server-side' : 'saved in this browser only · scripts get quietly escorted out'}</p>`;
}

function bindSparkleCursor(){
  const el = $('#view-room'); if(!el || el._sparkBound) return;
  el._sparkBound = true;
  let last = 0;
  el.addEventListener('mousemove', e=>{
    const th = roomThemeFor(state.roomUser);
    if(!th.sparkleCursor) return;
    const now = performance.now(); if(now - last < 55) return; last = now;
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = ['✦','✧','⋆','✩','﹡'][Math.floor(Math.random()*5)];
    const rect = el.getBoundingClientRect();
    s.style.left = (e.clientX - rect.left) + 'px';
    s.style.top = (e.clientY - rect.top + el.scrollTop) + 'px';
    s.style.color = ['#FF5EA8','#FFD166','#37E0C8','#9C6BFF','#FF9FF3'][Math.floor(Math.random()*5)];
    el.appendChild(s);
    setTimeout(()=>s.remove(), 850);
  }, {passive:true});
}

function wireRoom(){
  const live = getLiveRoom(state.roomUser);
  const isMeViewer = state.roomUser === 'me' || state.roomUser === state.meId || Boolean(live?.isSelf);
  const ownerView = isMeViewer && !state.visitorPreview;
  const subj = roomSubject(state.roomUser);

  $$('.room-tab').forEach(t=>t.addEventListener('click', ()=>{
    state.roomTab = t.dataset.tab;
    $$('.room-tab').forEach(x=>x.classList.toggle('active', x===t));
    $$('.room-panels').forEach(p=>p.classList.toggle('active', p.dataset.panel===state.roomTab));
  }));
  $('#editRoomBtn')?.addEventListener('click', ()=>{ state.roomTab='customize'; renderRoom(); toast('Welcome to the Room Studio 🎨','sparkle'); });
  $('[data-end-visitor]')?.addEventListener('click', ()=>{ state.visitorPreview=false; state.roomTab='customize'; renderRoom(); toast('Back to owner view — touch nothing, it’s precious ✨'); });

  // Visitor room safety button (Report / Block)
  $('#roomSafetyBtn')?.addEventListener('click', ()=>{
    const sheet = $('#sheet');
    sheet.innerHTML = `
      <div class="sheet-backdrop" data-close></div>
      <div class="sheet-panel">
        <div class="sheet-head"><span>Room options · ${esc(subj.name)}</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
        <div class="modal-body">
          <button class="btn ghost" id="repRoomUserBtn">Report ${esc(subj.handle)}</button>
          <button class="btn ghost danger" id="blkRoomUserBtn">${subj.isBlocked ? 'Unblock' : 'Block'} ${esc(subj.handle)}</button>
        </div>
      </div>`;
    sheet.classList.add('open');
    const close = ()=>sheet.classList.remove('open');
    $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
    $('#repRoomUserBtn')?.addEventListener('click', ()=>{ close(); openReportModal('user', subj.id, `Room ${subj.handle}`); });
    $('#blkRoomUserBtn')?.addEventListener('click', async ()=>{
      try{
        if(subj.isBlocked) await API.del(`/api/blocks/${encodeURIComponent(subj.id)}`);
        else await API.post(`/api/blocks/${encodeURIComponent(subj.id)}`);
        close();
        toast(subj.isBlocked ? `Unblocked ${subj.handle}` : `Blocked ${subj.handle}`);
        await loadRoom(subj.id);
      }catch(err){ toast(err.message,'x'); }
    });
  });

  // add-friend / following toggle (visitors)
  const addFriend = $('#addFriendBtn');
  if(addFriend){
    const target = subj.id;
    let isFollowing = API.live ? Boolean(live?.isFollowing) : state.following.has(target);
    const paint = ()=>{
      addFriend.innerHTML = isFollowing ? `${svgIcon('verified',15,2)} Following` : `${svgIcon('plus',15,2.4)} Add friend`;
      addFriend.classList.toggle('following-on', isFollowing);
    };
    addFriend.addEventListener('click', async ()=>{
      if(API.live){
        try{
          if(isFollowing){
            await API.del(`/api/follows/${encodeURIComponent(target)}`);
            isFollowing = false;
            if(live) live.isFollowing = false;
            toast(`Unfollowed ${subj.handle}`);
          } else {
            await API.post(`/api/follows/${encodeURIComponent(target)}`);
            isFollowing = true;
            if(live) live.isFollowing = true;
            toast(`Following ${subj.handle} ✨`);
          }
          paint();
        }catch(err){
          toast(err.message,'heart');
        }
        return;
      }
      isFollowing ? state.following.delete(target) : state.following.add(target);
      isFollowing = state.following.has(target);
      paint();
      if(target==='chase') toast(!isFollowing ? 'You unfollowed the founder. Bold move.' : 'Chase added YOU back 👑 — obviously');
      else toast(!isFollowing ? `Unfollowed @${user(target).handle}` : `Friend request sent to @${user(target).handle} ✨`);
    });
    paint();
  }

  // mood (owner only)
  $('#moodBtn')?.addEventListener('click', async ()=>{
    const idx = Math.floor(Math.random()*DB.moods.length);
    const [emoji, text] = DB.moods[idx];
    state.mood = text; DB.meProfile.mood = text;
    if(API.live){
      try{
        const res = await API.patch('/api/me', { mood: text, moodEmoji: emoji });
        state.meUser = res.user;
        if(state.liveRooms[state.meId]) state.liveRooms[state.meId].user.mood = text;
      }catch(err){ toast(err.message,'x'); return; }
    }
    const a=$('#moodText'), b=$('#moodSide'); if(a) a.textContent=text; if(b) b.textContent=text;
    toast(`Mood updated: ${emoji} ${text}`,'smile');
  });

  $$('[data-interest]').forEach(c=>c.addEventListener('click', ()=>c.classList.toggle('active')));
  $$('[data-goto-tab]').forEach(el=>el.addEventListener('click', ()=>{
    state.roomTab = el.getAttribute('data-goto-tab') || 'guestbook';
    renderRoom();
  }));

  // guestbook sign
  const gbInput = $('#gbInput');
  const sendGB = async ()=>{
    const v = gbInput?.value.trim(); if(!v) return;
    if(API.live){
      try{
        const res = await API.post(`/api/rooms/${encodeURIComponent(subj.id)}/guestbook`, { text: v });
        if(live){ live.guestbook = [res.entry, ...(live.guestbook||[])]; }
        state.roomTab='guestbook'; renderRoom();
        toast('Signed the guestbook ✏️','comment');
      }catch(err){ toast(err.message,'x'); }
      return;
    }
    roomGuestbook(state.roomUser).unshift({user:'me', time:'just now', text:v, reply:null});
    state.roomTab='guestbook'; renderRoom();
    toast('Signed the guestbook ✏️','comment');
  };
  $('#gbSend')?.addEventListener('click', sendGB);
  gbInput?.addEventListener('keydown', e=>{ if(e.key==='Enter') sendGB(); });

  // guestbook reply / delete / report (live mode)
  $$('[data-gb-reply]').forEach(btn=>btn.addEventListener('click', ()=>{
    const gid = btn.dataset.gbReply;
    const reply = window.prompt('Reply to this guestbook note:');
    if(!reply || !reply.trim()) return;
    API.post(`/api/guestbook/${encodeURIComponent(gid)}/reply`, { text: reply.trim() })
      .then(()=>loadRoom(subj.id))
      .then(()=>toast('Reply posted ✏️','comment'))
      .catch(err=>toast(err.message,'x'));
  }));
  $$('[data-gb-del]').forEach(btn=>btn.addEventListener('click', ()=>{
    const gid = btn.dataset.gbDel;
    API.del(`/api/guestbook/${encodeURIComponent(gid)}`)
      .then(()=>loadRoom(subj.id))
      .then(()=>toast('Guestbook entry removed'))
      .catch(err=>toast(err.message,'x'));
  }));
  $$('[data-gb-report]').forEach(btn=>btn.addEventListener('click', ()=>{
    openReportModal('guestbook', btn.dataset.gbReport, 'Guestbook entry');
  }));

  // top 3 quick-message buttons
  $$('[data-msg]').forEach(b=>b.addEventListener('click', ()=>{
    const uid = b.dataset.msg;
    if(API.live){
      state.activeLivePartner = uid;
      go('messages');
      loadThread(uid);
      return;
    }
    const convo = DB.conversations.find(c=>c.user===uid);
    if(convo){ convo.unread=false; state.activeConvo=convo.id; go('messages'); renderMessages(); }
    else toast(`${user(uid).name.split(' ')[0]} hasn’t joined myroom yet — but they will ✨`);
  }));

  // real music track composer (Spotify / Apple Music / YouTube Music / Amazon Music)
  const addTrackForm = $('#addTrackForm');
  if(addTrackForm) addTrackForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const url = ($('#trackUrlInput')?.value || '').trim();
    const title = ($('#trackTitleInput')?.value || '').trim();
    const artist = ($('#trackArtistInput')?.value || '').trim();
    const setAsProfileSong = Boolean($('#trackAsProfile')?.checked);
    if(!url){ toast('Paste a music link first 🎵','music'); return; }

    if(API.live){
      const btn = $('#addTrackBtn');
      if(btn) btn.disabled = true;
      try{
        const res = await API.post('/api/me/tracks', { url, title, artist, setAsProfileSong });
        const trk = res.track;
        if(trk.isProfileSong){
          state.tracks.forEach(t => t.isProfileSong = false);
          state.profileTrack = trk;
        }
        state.tracks.unshift(trk);
        if(state.liveRooms[state.meId]){
          state.liveRooms[state.meId].tracks = state.tracks;
          state.liveRooms[state.meId].profileTrack = state.profileTrack;
        }
        state.roomTab = 'music';
        renderRoom();
        renderHome();
        toast(`Added "${trk.title}" to your room 🎵`,'music');
      }catch(err){
        toast(err.message || 'Could not add that music link','x');
      }finally{
        if(btn) btn.disabled = false;
      }
      return;
    }

    const parsed = parseClientMusicUrl(url);
    if(parsed.error){ toast(parsed.error,'x'); return; }
    const trk = {
      id: 'trk_' + Date.now().toString(36),
      provider: parsed.provider,
      kind: parsed.kind,
      title: title || parsed.defaultTitle,
      artist,
      sourceUrl: parsed.sourceUrl,
      embedUrl: parsed.embedUrl,
      isProfileSong: setAsProfileSong || state.tracks.length === 0,
    };
    if(trk.isProfileSong){
      state.tracks.forEach(t => t.isProfileSong = false);
      state.profileTrack = trk;
    }
    state.tracks.unshift(trk);
    storeSet('myroom-tracks-v1', state.tracks);
    state.roomTab = 'music';
    renderRoom(); renderHome();
    toast(`Added "${trk.title}" to your room 🎵`,'music');
  });

  // set real track as profile song
  $$('[data-set-track]').forEach(btn=>btn.addEventListener('click', async ()=>{
    const tid = btn.dataset.setTrack;
    if(API.live){
      try{
        const res = await API.patch(`/api/me/tracks/${encodeURIComponent(tid)}/profile`);
        state.tracks.forEach(t => t.isProfileSong = (t.id === tid));
        state.profileTrack = res.profileTrack;
        if(state.liveRooms[state.meId]){
          state.liveRooms[state.meId].tracks = state.tracks;
          state.liveRooms[state.meId].profileTrack = state.profileTrack;
        }
        state.roomTab='music'; renderRoom(); renderHome();
        toast(`Profile song: ${res.profileTrack.title} 🎵`,'music');
      }catch(err){ toast(err.message,'x'); }
      return;
    }
    state.tracks.forEach(t => t.isProfileSong = (t.id === tid));
    state.profileTrack = state.tracks.find(t => t.id === tid) || null;
    storeSet('myroom-tracks-v1', state.tracks);
    state.roomTab='music'; renderRoom(); renderHome();
    if(state.profileTrack) toast(`Profile song: ${state.profileTrack.title} 🎵`,'music');
  }));

  // delete real track
  $$('[data-del-track]').forEach(btn=>btn.addEventListener('click', async ()=>{
    const tid = btn.dataset.delTrack;
    if(API.live){
      try{
        await API.del(`/api/me/tracks/${encodeURIComponent(tid)}`);
        state.tracks = state.tracks.filter(t => t.id !== tid);
        if(state.profileTrack?.id === tid) state.profileTrack = null;
        if(state.liveRooms[state.meId]){
          state.liveRooms[state.meId].tracks = state.tracks;
          state.liveRooms[state.meId].profileTrack = state.profileTrack;
        }
        state.roomTab='music'; renderRoom(); renderHome();
        toast('Track removed from your room');
      }catch(err){ toast(err.message,'x'); }
      return;
    }
    state.tracks = state.tracks.filter(t => t.id !== tid);
    if(state.profileTrack?.id === tid) state.profileTrack = null;
    storeSet('myroom-tracks-v1', state.tracks);
    state.roomTab='music'; renderRoom(); renderHome();
    toast('Track removed from your room');
  }));

  // classic playlist rows -> set profile song (owner), vibes (visitor)
  $$('[data-play-song]').forEach(b=>b.addEventListener('click', async ()=>{
    const key = b.getAttribute('data-play-song'); if(!key || !DB.songs[key]) return;
    if(ownerView){
      state.profileSong = key;
      state.profileTrack = null;
      state.tracks.forEach(t => t.isProfileSong = false);
      if(API.live){
        try{
          const res = await API.patch('/api/me', { profileSongId: key });
          state.meUser = res.user;
          if(state.liveRooms[state.meId]){
            state.liveRooms[state.meId].user.profileSongId = key;
            state.liveRooms[state.meId].profileTrack = null;
            (state.liveRooms[state.meId].tracks || []).forEach(t => t.isProfileSong = false);
          }
        }catch(err){ toast(err.message,'x'); return; }
      } else {
        storeSet('myroom-profile-song-v1', key);
        storeSet('myroom-tracks-v1', state.tracks);
      }
      state.roomTab='music'; renderRoom(); renderHome();
      toast(`Profile song: ${DB.songs[key].title} 🎵`,'music');
    } else {
      toast(`${DB.songs[key].title} — honestly, good taste 🎵`,'music');
    }
  }));

  // music service connect / disconnect
  $$('[data-svc]').forEach(b=>b.addEventListener('click', async ()=>{
    const id = b.dataset.svc;
    if(serviceLabel(state.services[id])){
      if(API.live){
        try{
          await API.del(`/api/me/music/${encodeURIComponent(id)}`);
          delete state.services[id];
          if(state.liveRooms[state.meId]) state.liveRooms[state.meId].services = Object.assign({}, state.services);
        }catch(err){ toast(err.message,'x'); return; }
      } else {
        state.services[id] = null;
        storeSet('myroom-services-v1', state.services);
      }
      state.roomTab='music'; renderRoom(); renderHome();
      toast(`Disconnected ${DB.musicServices.find(s=>s.id===id)?.name||id}`,'music');
    } else openServiceModal(id);
  }));

  // myfamily visibility segmented control
  $$('#famVisSeg [data-vis]').forEach(b=>b.addEventListener('click', async ()=>{
    const vis = b.dataset.vis;
    if(API.live){
      try{
        await API.patch('/api/me/family/visibility', { visibility: vis });
        if(live) live.family.visibility = vis;
        if(state.meUser) state.meUser.familyVisibility = vis;
      }catch(err){ toast(err.message,'x'); return; }
    } else {
      const fam = familyFor(state.roomUser);
      fam.visibility = vis;
      persistFamily();
    }
    state.roomTab='family'; renderRoom();
    toast(vis==='public' ? 'MyFamily is public — the world sees your people 🌐' : 'MyFamily is private — yours alone 🔒','lock');
  }));

  // myfamily add
  const famForm = $('#famAddForm');
  if(famForm) famForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const nameInput = $('#famName'), linkInput = $('#famLink');
    let name = nameInput.value.trim();
    const role = $('#famRole').value;
    const link = linkInput.value.trim();
    if(API.live){
      try{
        const res = await API.post('/api/me/family', { name, role, linkedHandle: link || null });
        if(res.entry.linkedUser) registerUser(res.entry.linkedUser);
        if(live) live.family.entries.push(res.entry);
        nameInput.value=''; linkInput.value='';
        state.roomTab='family'; renderRoom();
        toast(`${res.entry.name.split(' ')[0]} added to your MyFamily — ${role} 👪`);
      }catch(err){ toast(err.message,'x'); }
      return;
    }
    let linked = null;
    if(link){
      const h = link.split('—')[0].trim().replace(/^@/,'').toLowerCase();
      const u = Object.values(DB.users).find(u=>u.handle===h);
      if(u){ linked = u.id; if(!name) name = u.name; }
      else if(h && !name){ toast('No one on myroom with that handle — saving as a name only','sparkle'); }
    }
    if(!name){ toast('Give them a name first 👪'); return; }
    const fam = familyFor(state.roomUser);
    fam.entries.push({ id:'f'+Date.now().toString(36), name, role, user:linked||undefined });
    persistFamily();
    nameInput.value=''; linkInput.value='';
    state.roomTab='family'; renderRoom();
    toast(`${name.split(' ')[0]} added to your MyFamily — ${role} 👪`);
  });

  // myfamily remove
  $$('[data-fam-remove]').forEach(b=>b.addEventListener('click', async ()=>{
    const fid = b.dataset.famRemove;
    if(API.live){
      try{
        await API.del(`/api/me/family/${encodeURIComponent(fid)}`);
        if(live) live.family.entries = live.family.entries.filter(e=>e.id!==fid);
        state.roomTab='family'; renderRoom();
        toast('Removed from MyFamily','heart');
      }catch(err){ toast(err.message,'x'); }
      return;
    }
    const fam = familyFor(state.roomUser);
    const m = fam.entries.find(e=>e.id===fid);
    fam.entries = fam.entries.filter(e=>e.id!==fid);
    persistFamily();
    state.roomTab='family'; renderRoom();
    toast(`${m ? m.name.split(' ')[0] : 'They'} removed from MyFamily — that had to hurt`,'heart');
  }));

  // toasts passthrough
  $$('[data-toast]', $('#view-room')).forEach(el=>{
    if(el.closest('.gb')) return;
    el.addEventListener('click', ()=>toast(el.dataset.toast));
  });

  bindSparkleCursor();
  wireCustomize(ownerView);
}

function liveRestyle(){ applyRoomTheme(); }

function wireCustomize(ownerView){
  if(!ownerView) return;
  const th = themeOf();
  let saveTimer = null;
  const saveServerTheme = async (immediate = false) => {
    if(!API.live){
      storeSet('myroom-room-theme-v1', th);
      return;
    }
    const run = async ()=>{
      try{
        const res = await API.put('/api/me/theme', th);
        Object.assign(th, res.theme);
        if(state.liveRooms[state.meId]) state.liveRooms[state.meId].theme = Object.assign({}, th);
        applyRoomTheme();
      }catch(err){
        toast(err.message || 'Could not save theme','x');
      }
    };
    clearTimeout(saveTimer);
    if(immediate) await run();
    else saveTimer = setTimeout(run, 350);
  };
  const persist = (immediate = false) => saveServerTheme(immediate);
  const stay = ()=>{ state.roomTab='customize'; renderRoom(); };

  // preset swatches
  $('#themeGrid')?.addEventListener('click', async e=>{
    const b = e.target.closest('[data-preset]'); if(!b) return;
    th.presetId = b.dataset.preset; th.pattern = null; th.text = null; th.accent = null;
    await persist(true); stay();
    toast(`${b.querySelector('span')?.textContent||'Theme'} it is 🎨`,'sparkle');
  });

  // freeform base color
  const base = $('#customBase');
  base?.addEventListener('input', e=>{ th.customBg = e.target.value; th.presetId='custom'; liveRestyle(); });
  base?.addEventListener('change', async ()=>{ await persist(true); stay(); });

  // image url
  $('#customImgURL')?.addEventListener('change', async e=>{
    th.imgURL = e.target.value.trim() || null;
    if(th.imgURL) th.imgDataUrl = null;
    await persist(true); stay();
  });

  async function compressImageForUpload(file, maxDim = 1280, quality = 0.82){
    if(!file || file.type === 'image/gif') return file;
    return new Promise((resolve) => {
      const rd = new FileReader();
      rd.onerror = () => resolve(file);
      rd.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(file);
        img.onload = () => {
          const sc = Math.min(1, maxDim / Math.max(img.width, img.height));
          if(sc >= 1 && file.size < 450 * 1024) return resolve(file);
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * sc));
          c.height = Math.max(1, Math.round(img.height * sc));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          c.toBlob((blob) => {
            if(!blob) return resolve(file);
            resolve(new File([blob], 'upload.jpg', { type: 'image/jpeg' }));
          }, 'image/jpeg', quality);
        };
        img.src = rd.result;
      };
      rd.readAsDataURL(file);
    });
  }

  // image upload (server multipart upload in live mode; canvas downscale in offline demo)
  $('#customImgFile')?.addEventListener('change', async e=>{
    const f = e.target.files && e.target.files[0]; if(!f) return;
    if(API.live){
      try{
        const ready = await compressImageForUpload(f, 1280, 0.82);
        const up = await API.upload(ready, 'room_bg');
        th.imgURL = up.url; th.imgDataUrl = null;
        await persist(true); stay();
        toast('Background image uploaded 🖼️','image');
      }catch(err){ toast(err.message || 'Image upload failed','x'); }
      return;
    }
    const rd = new FileReader();
    rd.onload = ()=>{
      const img = new Image();
      img.onload = ()=>{
        const max = 1280, sc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width*sc)); c.height = Math.max(1, Math.round(img.height*sc));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        th.imgDataUrl = c.toDataURL('image/jpeg', 0.82); th.imgURL = null;
        persist(true); stay();
        toast('Background image locked in 🖼️','image');
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
  $('#clearImgBtn')?.addEventListener('click', async ()=>{ th.imgDataUrl=null; th.imgURL=null; await persist(true); stay(); });

  // pattern overlay
  $('#patternSelect')?.addEventListener('change', e=>{ th.pattern = e.target.value; persist(true); applyRoomTheme(); });

  // text & accent colors
  const txt = $('#customText'), acc = $('#customAccent');
  txt?.addEventListener('input', e=>{ th.text = e.target.value; applyRoomTheme(); });
  txt?.addEventListener('change', ()=>persist(true));
  acc?.addEventListener('input', e=>{ th.accent = e.target.value; applyRoomTheme(); });
  acc?.addEventListener('change', ()=>persist(true));
  $('#resetColorsBtn')?.addEventListener('click', async ()=>{ th.text=null; th.accent=null; await persist(true); stay(); toast('Back to preset colors ↺'); });

  // fonts
  $('#fontGrid')?.addEventListener('click', async e=>{
    const b = e.target.closest('[data-font]'); if(!b) return;
    th.fontId = b.getAttribute('data-font'); await persist(true); stay();
    toast(`Font: ${b.textContent.trim()} ✦`,'sparkle');
  });

  // module style
  $('#moduleStyleSeg')?.addEventListener('click', async e=>{
    const b = e.target.closest('[data-module-style]'); if(!b) return;
    th.moduleStyle = b.getAttribute('data-module-style'); await persist(true); stay();
  });

  // toggles
  $$('[data-toggle]').forEach(sw=>sw.addEventListener('change', ()=>{
    th[sw.getAttribute('data-toggle')] = sw.checked;
    persist(true); applyRoomTheme();
    toast(sw.checked ? '✦ enabled — the glitter flows' : 'toggled off, temporarily respectable', 'sparkle');
  }));

  // custom html / css live
  const htmlIn = $('#customHTMLInput'), cssIn = $('#customCSSInput');
  const syncCustomHTML = ()=>{
    const v = (th.customHTML||'').trim();
    let zone = $('#customHTMLZone');
    if(v){
      if(!zone){
        zone = document.createElement('div');
        zone.id='customHTMLZone'; zone.className='custom-html';
        $('#view-room .room-tabs')?.after(zone);
      }
      zone.innerHTML = sanitizeHTML(th.customHTML);
    } else zone?.remove();
  };
  const debounce = (fn, ms=250) => { let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), ms); }; };
  const debSyncHtml = debounce(syncCustomHTML, 250);
  htmlIn?.addEventListener('input', e=>{ th.customHTML = e.target.value; persist(false); debSyncHtml(); });
  cssIn?.addEventListener('input', e=>{ th.customCSS = e.target.value; persist(false); if(!API.live) applyRoomTheme(); });

  // actions
  $('#saveRoomBtn')?.addEventListener('click', async ()=>{
    await persist(true);
    syncCustomHTML();
    toast('Room saved — it looks like you ✨','sparkle');
  });
  $('#previewVisitorBtn')?.addEventListener('click', ()=>{ state.visitorPreview = true; state.roomTab='about'; renderRoom(); toast('Visitor preview on — this is what others see 👁','smile'); });
  $('#resetRoomBtn')?.addEventListener('click', async ()=>{
    if(API.live){
      try{
        const res = await API.del('/api/me/theme');
        state.theme = Object.assign(defaultTheme(), res.theme);
        if(state.liveRooms[state.meId]) state.liveRooms[state.meId].theme = Object.assign({}, state.theme);
      }catch(err){ toast(err.message,'x'); return; }
    } else {
      try{ localStorage.removeItem('myroom-room-theme-v1'); }catch{}
      state.theme = defaultTheme();
    }
    state.roomTab='customize'; renderRoom();
    toast('Room reset to factory settings 🧽','sparkle');
  });
}

/* ================= AUTH ================= */
const ACCT_KEY = 'myroom-accounts-v1', SESS_KEY = 'myroom-session-v1';
function hashPass(p){ let h=5381; for(let i=0;i<p.length;i++) h=((h<<5)+h+p.charCodeAt(i))>>>0; return 'h'+h.toString(36)+'.'+String(p).length; }
function normalizePhone(p){ const d=String(p||'').replace(/\D/g,''); return d.length===11 && d[0]==='1' ? d.slice(1) : d; }
function fmtPhone(v){ const d=String(v||'').replace(/\D/g,'').slice(0,10); if(d.length>6) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`; if(d.length>3) return `(${d.slice(0,3)}) ${d.slice(3)}`; if(d.length>0) return `(${d}`; return ''; }
function slugify(s){ return String(s||'').toLowerCase().trim().replace(/[^a-z0-9_]+/g,'').slice(0,18); }
function emailOK(e){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e||'').trim()); }
function passScore(p){ let s=0; if(p.length>=8)s++; if(p.length>=12)s++; if(/\d/.test(p)&&/[a-zA-Z]/.test(p))s++; if(/[^a-zA-Z0-9]/.test(p)||/[A-Z]/.test(p))s++; return Math.min(4,s); }
function demoAccount(){ return { id:'demo-riley', name:'Riley Quinn', handle:'rileyq', email:'riley@myroom.app', phone:'3175550134', pass:hashPass('demo-2004'), created:Date.UTC(2004,5,1), demo:true }; }
function accounts(){ const a = storeGet(ACCT_KEY, null); return Array.isArray(a) && a.length ? a : [demoAccount()]; }
function applyAccountToWorld(a){
  if(!a) return;
  state.meId = API.live ? a.id : 'me';
  state.meUser = API.live ? a : null;
  if(API.live) registerUser(a);
  DB.users.me.name = a.name; DB.users.me.handle = a.handle; DB.users.me.tag = a.tag || 'new room, fresh paint';
  DB.meProfile.name = a.name; DB.meProfile.handle = '@' + String(a.handle||'').replace(/^@/,'');
  if(a.location) DB.meProfile.location = a.location;
  if(a.mood){ state.mood = a.mood; DB.meProfile.mood = a.mood; }
  if(a.profileSongId){ state.profileSong = a.profileSongId; DB.meProfile.song = a.profileSongId; }
  if(a.blurbHtml) DB.meProfile.blurb = a.blurbHtml;
  state.mePhoto = a.photoUrl || a.photo || null;
}
function openRoomFor(id){
  const resolved = (!id || id === 'me' || id === state.meId) ? 'me' : id;
  state.roomUser = resolved;
  state.visitorPreview = false;
  state.roomTab = 'about';
  navTo('room');
  if(API.live) loadRoom(resolved);
  else renderRoom();
  window.scrollTo({top:0});
}
async function doLogout(){
  if(API.live){
    try{ await API.post('/api/auth/logout'); }catch{}
    API.user = null;
    API.csrfToken = null;
    state.meUser = null;
    state.meId = 'me';
    state.livePins = [];
    state.liveRooms = {};
    state.liveConvos = [];
    state.liveThreads = {};
    state.tracks = [];
    state.profileTrack = null;
    state.activeLivePartner = null;
  } else {
    try{ localStorage.removeItem(SESS_KEY); }catch{}
  }
  document.body.classList.remove('authed');
  state.roomUser='me'; state.visitorPreview=false; state.activeConvo='c0';
  showGate();
}
function authError(msg){ const e=$('#authError'); if(!e) return; e.textContent=msg; e.hidden=false; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
function clearAuthError(){ const e=$('#authError'); if(e){ e.hidden=true; } }
function showGate(){
  const gate = $('#authGate'); if(!gate) return;
  gate.hidden = false;
  const logo = $('#authLogo'); if(logo && !logo.innerHTML.trim()) logo.innerHTML = window.MYROOM_LOGO_SVG || '';
  configureGateMode();
  wireGate();
  requestAnimationFrame(()=>$('#suName')?.focus({preventScroll:true}));
}
function hideGate(){
  const gate = $('#authGate'); if(!gate) return;
  gate.classList.add('closing');
  setTimeout(()=>{ gate.hidden = true; gate.classList.remove('closing'); clearAuthError(); }, 340);
}
function configureGateMode(){
  const ageLbl = $('#suAgeLabel');
  const phoneHint = $('#suPhoneHint');
  const signupFine = $('#signupFine');
  const loginFine = $('#loginFine');
  const loginModes = $('#loginModes');
  const demoBtn = $('#demoLoginBtn');
  if(API.live){
    if(ageLbl) ageLbl.hidden = false;
    if(demoBtn) demoBtn.hidden = !API.config.demoLoginEnabled;
    if(phoneHint) phoneHint.textContent = API.config.enablePhoneLogin
      ? '(optional — profile field & phone login)'
      : '(optional — profile field only)';
    if(signupFine) signupFine.textContent = 'Real MyRoom account — passwords are salted & hashed server-side with scrypt.';
    if(loginFine){
      loginFine.innerHTML = `<button type="button" class="linklike" id="liveForgotBtn">Forgot password?</button> · Need help? <a href="/contact" class="linklike">${esc(API.config.moderationEmail || 'safety@myroom.app')}</a>`;
      $('#liveForgotBtn')?.addEventListener('click', openForgotPasswordModal);
    }
    if(loginModes){
      loginModes.hidden = !API.config.enablePhoneLogin;
      if(!API.config.enablePhoneLogin){
        $('#loginEmailLabel').hidden = false;
        $('#loginPhoneLabel').hidden = true;
      }
    }
  } else {
    if(ageLbl) ageLbl.hidden = true;
    if(demoBtn) demoBtn.hidden = false;
    if(loginModes) loginModes.hidden = false;
  }
}

function openForgotPasswordModal(){
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Reset your password</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <form class="modal-body" id="forgotForm">
        <p style="margin:0;font-size:13px;color:var(--ink-2)">Enter the email on your MyRoom account and we’ll send a 1-hour password reset link.</p>
        <label class="modal-field">Email<input id="fpEmail" type="email" required placeholder="you@example.com" autocomplete="email"/></label>
        <div class="modal-row">
          <button type="button" class="btn ghost sm" data-close>Cancel</button>
          <button type="submit" class="btn sm">Send reset link</button>
        </div>
      </form>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $('#forgotForm').addEventListener('submit', async e=>{
    e.preventDefault();
    try{
      const res = await API.post('/api/auth/forgot', { email: $('#fpEmail').value.trim() });
      close();
      toast(res.message || 'Check your email for the reset link ✉️');
    }catch(err){ toast(err.message,'x'); }
  });
}

function openResetPasswordModal(token){
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Choose a new password</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <form class="modal-body" id="resetPassForm">
        <label class="modal-field">New password (8+ chars, one number)<input id="rpPass" type="password" required minlength="8" autocomplete="new-password"/></label>
        <label class="modal-field">Confirm new password<input id="rpConfirm" type="password" required minlength="8" autocomplete="new-password"/></label>
        <div class="modal-row">
          <button type="button" class="btn ghost sm" data-close>Cancel</button>
          <button type="submit" class="btn pink sm">Update password</button>
        </div>
      </form>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $('#resetPassForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const p1 = $('#rpPass').value, p2 = $('#rpConfirm').value;
    if(p1 !== p2){ toast('Passwords do not match','x'); return; }
    try{
      const res = await API.post('/api/auth/reset', { token, password: p1 });
      close();
      location.hash = '#home';
      toast(res.message || 'Password updated — log in now ✨');
    }catch(err){ toast(err.message,'x'); }
  });
}
function wireGate(){
  if(state.gateWired) return;
  state.gateWired = true;
  const gate = $('#authGate');
  const q = (s,el=gate)=>el.querySelector(s);
  const qa = (s,el=gate)=>[...el.querySelectorAll(s)];
  qa('.auth-tab').forEach(t=>t.addEventListener('click', ()=>{
    qa('.auth-tab').forEach(x=>x.classList.toggle('active', x===t));
    const signup = t.dataset.authTab==='signup';
    q('#signupForm').hidden = !signup; q('#loginForm').hidden = signup; clearAuthError();
    setTimeout(()=> (signup ? q('#suName') : q('#liEmail'))?.focus(), 50);
  }));
  const p = q('#suPass');
  p?.addEventListener('input', ()=>{
    const s = passScore(p.value);
    const bar = q('#strengthBar i');
    if(bar){ bar.style.width = (s*25)+'%'; bar.style.background = ['#FF5C5C','#FFA94D','#FFD166','#3ECB8F','#22C55E'][s]; }
    const lbl = q('#strengthLbl');
    if(lbl) lbl.textContent = ['strength: lol no','strength: getting there','strength: decent','strength: strong','strength: velvet rope'][s];
  });
  let handleTouched = false;
  let handleTimer = null;
  const checkHandleLive = (val) => {
    const st = q('#handleStatus');
    if(!API.live || !st) return;
    const slug = slugify(val);
    clearTimeout(handleTimer);
    if(slug.length < 3){ st.hidden = true; return; }
    handleTimer = setTimeout(async ()=>{
      try{
        const r = await API.get('/api/auth/check-handle?handle=' + encodeURIComponent(slug));
        st.hidden = false;
        st.className = 'handle-status ' + (r.available ? 'ok' : 'bad');
        st.textContent = r.available ? `@${slug} is available ✓` : `@${slug} is already taken`;
      }catch{ st.hidden = true; }
    }, 260);
  };
  q('#suHandle')?.addEventListener('input', e=>{ handleTouched = true; checkHandleLive(e.target.value); });
  q('#suName')?.addEventListener('input', e=>{
    if(!handleTouched){
      const s = slugify(e.target.value);
      q('#suHandle').value = s;
      checkHandleLive(s);
    }
  });
  ['#suPhone','#liPhone'].forEach(sel=>{ const el=q(sel); el?.addEventListener('input', ()=>{ el.value = fmtPhone(el.value); }); });
  q('#signupForm')?.addEventListener('submit', onSignup);
  q('#loginForm')?.addEventListener('submit', onLogin);
  qa('.login-mode').forEach(b=>b.addEventListener('click', ()=>{
    qa('.login-mode').forEach(x=>x.classList.toggle('active', x===b));
    const email = b.dataset.loginMode==='email';
    q('#loginEmailLabel').hidden = !email; q('#loginPhoneLabel').hidden = email; clearAuthError();
    (email ? q('#liEmail') : q('#liPhone'))?.focus();
  }));
  q('#demoLoginBtn')?.addEventListener('click', ()=>{
    qa('.login-mode').forEach(x=>x.classList.toggle('active', x.dataset.loginMode==='email'));
    q('#loginEmailLabel').hidden = false; q('#loginPhoneLabel').hidden = true;
    q('#liEmail').value = 'riley@myroom.app'; q('#liPass').value = 'demo-2004';
    q('#loginForm').requestSubmit();
  });
  q('#forgotBtn')?.addEventListener('click', ()=>toast('it’s a demo — your password is whatever you made it 😅'));
}
async function afterAuth(isNew, acct){
  document.body.classList.add('authed');
  hideGate();
  state.roomUser='me'; state.visitorPreview=false; state.activeConvo = DB.conversations[0]?.id || 'c0'; state.roomTab='about';
  state.feedFilter = 'all';
  if(API.live){
    await Promise.all([
      loadRoom('me'),
      loadFeed('all'),
      loadConversations(),
    ]);
  }
  renderHeader(); renderBottomNav(); renderHome(); renderReels(); renderRoom(); renderExplore(); renderMessages();
  go('home');
  const first = DB.meProfile.name.split(' ')[0];
  if(isNew){
    setTimeout(()=>toast(`welcome to myroom, ${first} 🎉`), 380);
    setTimeout(()=>toast('Chase Dillard added you as a friend 👑','heart'), 1400);
  } else {
    toast(`welcome back, ${first} ✨`);
  }
}
async function onSignup(e){
  e.preventDefault(); clearAuthError();
  const name = $('#suName').value.trim();
  const handle = slugify($('#suHandle').value);
  const email = $('#suEmail').value.trim().toLowerCase();
  const phone = normalizePhone($('#suPhone').value);
  const pass = $('#suPass').value, confirm = $('#suConfirm').value;
  if(name.length < 2) return authError('give us at least a couple letters of name 🙂');
  if(!/^[a-z0-9_]{3,18}$/.test(handle)) return authError('handle needs 3–18 letters, numbers or underscores');
  if(!emailOK(email)) return authError('that email looks off — double-check it');
  if($('#suPhone').value.trim() && phone.length!==10) return authError('phone should be 10 digits — like (317) 555-0134');
  if(pass.length < 8 || !/\d/.test(pass)) return authError('password needs 8+ characters and at least one number');
  if(pass !== confirm) return authError('those passwords don’t match — one more time');
  if(!$('#suConsent').checked) return authError('you must accept your first friend 👑 — it’s the law of the land');

  if(API.live){
    if(!$('#suAge')?.checked) return authError('please confirm you are 13 or older and accept the Terms & Privacy Policy');
    try{
      const res = await API.post('/api/auth/signup', {
        name, handle, email, phone: phone || null, password: pass,
        chaseConsent: true, ageConfirmed: true,
      });
      API.user = res.user;
      applyAccountToWorld(res.user);
      await afterAuth(true, res.user);
    }catch(err){
      authError(err.message || 'Could not create account.');
    }
    return;
  }

  const accts = accounts();
  if(accts.find(a=>a.email===email)) return authError('an account with that email exists — try logging in');
  if(phone && accts.find(a=>a.phone===phone)) return authError('that phone is already claimed — log in instead?');
  if(accts.find(a=>a.handle===handle)) return authError('that handle is taken — try another');
  const acct = { id:'u'+Date.now().toString(36), name, handle, email, phone: phone||null, pass: hashPass(pass), created: Date.now() };
  storeSet(ACCT_KEY, [...accts, acct]);
  storeSet(SESS_KEY, { id: acct.id });
  applyAccountToWorld(acct);
  state.services = { spotify:null, apple:null, amazon:null, youtube:null };
  state.guestbooks.me = [{ user:'chase', time:'just now', text:`welcome to myroom, ${name.split(' ')[0]}. I’m Chase — your first friend. touch the glitter, sign my wall, be weird 👑`, reply:null }, ...state.guestbooks.me];
  afterAuth(true, acct);
}
async function onLogin(e){
  e.preventDefault(); clearAuthError();
  const mode = (API.live && !API.config.enablePhoneLogin) ? 'email' : ($('.login-mode.active')?.dataset.loginMode || 'email');
  const pass = $('#liPass').value;

  if(API.live){
    const body = { mode, password: pass };
    if(mode === 'email'){
      const em = $('#liEmail').value.trim().toLowerCase();
      if(!emailOK(em)) return authError('that email looks off — double-check it');
      body.email = em;
    } else {
      const ph = normalizePhone($('#liPhone').value);
      if(ph.length !== 10) return authError('10 digits, like (317) 555-0134');
      body.phone = ph;
    }
    try{
      const res = await API.post('/api/auth/login', body);
      API.user = res.user;
      applyAccountToWorld(res.user);
      await afterAuth(false, res.user);
    }catch(err){
      authError(err.message || 'Invalid credentials.');
    }
    return;
  }

  const accts = accounts();
  let acct = null;
  if(mode==='email'){
    const em = $('#liEmail').value.trim().toLowerCase();
    if(!emailOK(em)) return authError('that email looks off — double-check it');
    acct = accts.find(a=>a.email===em);
  } else {
    const ph = normalizePhone($('#liPhone').value);
    if(ph.length !== 10) return authError('10 digits, like (317) 555-0134');
    acct = accts.find(a=>a.phone===ph);
  }
  if(!acct) return authError(mode==='email' ? 'no account with that email — sign up? it’s free (it’s all free)' : 'no account with that phone — sign up?');
  if(acct.pass !== hashPass(pass)) return authError('wrong password — or right password, wrong person. relatable.');
  storeSet(SESS_KEY, { id: acct.id });
  applyAccountToWorld(acct);
  afterAuth(false, acct);
}

/* ================= EXPLORE ================= */
function renderExplore(){
  $('#view-explore').innerHTML = `
  <div class="explore-head">
    <h1>Explore</h1>
    <p>Rooms, reels and rabbit holes — curated by people, not robots (mostly).</p>
  </div>
  <div class="explore-tags">
    ${DB.exploreTags.map((t,i)=>`<button class="chip ${i===0?'active':''}" data-etag>${esc(t)}</button>`).join('')}
  </div>
  <div class="explore-grid">
    ${DB.explore.map((e,i)=>`
      <div class="tile ${i===0?'wide':''}" data-toast="Opening @${esc(user(e.user).handle)}'s reel ▶️">
        ${sceneDiv(e.kind,'scene-fill')}
        <span class="play-badge">${svgIcon('play',11,2)} ${e.views}</span>
        <div class="info">
          <div class="u"><img src="${avatar(e.user)}" alt="" loading="lazy"/>${esc(user(e.user).name)}</div>
          <div class="v">${svgIcon('play',12,2)} ${e.views} views · #${esc(e.tag)}</div>
        </div>
      </div>`).join('')}
  </div>`;
  mountScenes($('#view-explore'));
  $$('[data-etag]', $('#view-explore')).forEach(ch=>ch.addEventListener('click', ()=>{
    $$('[data-etag]').forEach(x=>x.classList.toggle('active', x===ch));
    toast(`Filtering: ${ch.textContent}`);
  }));
  $$('.tile', $('#view-explore')).forEach(t=>t.addEventListener('click', ()=>toast(t.dataset.toast||'Opening reel ▶️','reels')));
}

/* ================= MESSAGES ================= */
async function loadConversations(){
  if(!API.live) return;
  try{
    const res = await API.get('/api/messages/conversations');
    state.liveConvos = res.conversations || [];
    state.liveConvos.forEach(c=>c.partner && registerUser(c.partner));
    if(!state.activeLivePartner && state.liveConvos.length){
      state.activeLivePartner = state.liveConvos[0].partnerId;
    }
    renderHeader();
    renderMessages();
    if(state.activeLivePartner && state.route === 'messages'){
      await loadThread(state.activeLivePartner);
    }
  }catch(err){
    toast(err.message || 'Could not load messages','x');
  }
}

async function loadThread(partnerId){
  if(!API.live || !partnerId) return;
  try{
    const res = await API.get('/api/messages/' + encodeURIComponent(partnerId));
    if(res.partner) registerUser(res.partner);
    state.liveThreads[partnerId] = res;
    const conv = state.liveConvos.find(c=>c.partnerId===partnerId);
    if(conv){ conv.unread = false; conv.unreadCount = 0; }
    renderHeader();
    renderChat();
  }catch(err){
    toast(err.message || 'Could not load chat','x');
  }
}

function openNewMessageModal(){
  const list = (API.live && state.liveDirectory.length ? state.liveDirectory : Object.values(DB.users))
    .filter(u=>u.id !== state.meId && u.id !== 'me');
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>New message</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <div class="modal-body">
        ${list.map(u=>`<button class="sr-item" data-start-dm="${esc(u.id)}"><img src="${avatar(u)}" alt=""/><div><b>${esc(u.name)}</b><span>@${esc(u.handle)}</span></div></button>`).join('')}
      </div>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $$('[data-start-dm]', sheet).forEach(b=>b.addEventListener('click', async ()=>{
    const pid = b.dataset.startDm;
    close();
    if(API.live){
      state.activeLivePartner = pid;
      await loadThread(pid);
    } else {
      const existing = DB.conversations.find(c=>c.user===pid);
      if(existing){ state.activeConvo = existing.id; renderMessages(); }
      else toast('Start a conversation with a seeded friend in demo mode ✨');
    }
  }));
}

function renderMessages(){
  const convosHTML = API.live
    ? (state.liveConvos.length ? state.liveConvos.map(c=>`<button class="convo ${c.partnerId===state.activeLivePartner?'active':''}" data-partner="${esc(c.partnerId)}">
        <img src="${avatar(c.partner)}" alt="" loading="lazy"/>
        <div class="t"><b>${esc(c.partner.name)}<time>${esc(c.lastTime)}</time></b>
          <p>${esc(c.lastText)}</p></div>
        ${c.unread?'<span class="unread"></span>':''}
      </button>`).join('') : '<div style="padding:18px;color:var(--ink-2);font-size:13px;font-weight:700">No conversations yet — tap + to message someone ✏️</div>')
    : DB.conversations.map(c=>`<button class="convo ${c.id===state.activeConvo?'active':''}" data-convo="${c.id}">
        <img src="${avatar(c.user)}" alt="" loading="lazy"/>
        <div class="t"><b>${esc(user(c.user).name)}<time>${c.msgs[c.msgs.length-1].time}</time></b>
          <p>${esc(c.msgs[c.msgs.length-1].text)}</p></div>
        ${c.unread?'<span class="unread"></span>':''}
      </button>`).join('');

  $('#view-messages').innerHTML = `
  <div class="msg-wrap">
    <div class="convos">
      <div class="convos-head"><h2>Messages</h2><button class="post-menu" id="newMsgBtn" aria-label="New message">${svgIcon('plus',19,2)}</button></div>
      <input class="convo-search" id="convoSearch" placeholder="Filter conversations…"/>
      <div class="convo-list">${convosHTML}</div>
    </div>
    <div class="chat" id="chatPane"></div>
  </div>`;
  renderChat();

  $('#newMsgBtn')?.addEventListener('click', ()=>{
    if(API.live && !state.liveDirectory.length){
      API.get('/api/users').then(r=>{ state.liveDirectory = r.users||[]; state.liveDirectory.forEach(registerUser); openNewMessageModal(); }).catch(()=>{});
    } else openNewMessageModal();
  });

  $('#convoSearch')?.addEventListener('input', e=>{
    const q = e.target.value.trim().toLowerCase();
    $$('.convo', $('#view-messages')).forEach(el=>{
      el.style.display = !q || el.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });

  if(API.live){
    $$('.convo[data-partner]').forEach(c=>c.addEventListener('click', ()=>{
      state.activeLivePartner = c.dataset.partner;
      $$('.convo').forEach(x=>x.classList.toggle('active', x===c));
      c.querySelector('.unread')?.remove();
      loadThread(state.activeLivePartner);
    }));
  } else {
    $$('.convo[data-convo]').forEach(c=>c.addEventListener('click', ()=>{
      state.activeConvo = c.dataset.convo;
      const conv = DB.conversations.find(x=>x.id===state.activeConvo);
      conv.unread = false;
      $$('.convo').forEach(x=>x.classList.toggle('active', x===c));
      c.querySelector('.unread')?.remove();
      renderChat();
    }));
  }
}
function renderChat(){
  const pane = $('#chatPane');
  if(!pane) return;

  if(API.live){
    const pid = state.activeLivePartner;
    const thread = pid ? state.liveThreads[pid] : null;
    if(!pid || !thread){
      pane.innerHTML = `<div style="margin:auto;padding:32px;text-align:center;color:var(--ink-2);font-weight:700">Pick a friend on the left or tap + to start chatting 💬</div>`;
      return;
    }
    const partner = thread.partner || user(pid);
    const msgs = thread.messages || [];
    pane.innerHTML = `
      <div class="chat-head">
        <img src="${avatar(partner)}" alt="" data-room-user="${esc(partner.id)}" role="button" tabindex="0"/>
        <div class="t"><b>${esc(partner.name)}</b><span>@${esc(partner.handle)}</span></div>
        <span style="flex:1"></span>
        <button class="post-menu" data-room-user="${esc(partner.id)}" aria-label="Visit room">${svgIcon('room',19,2)}</button>
      </div>
      <div class="chat-msgs" id="chatMsgs">
        ${msgs.map(m=>{
          const mine = m.from==='me';
          return `<div class="msg ${mine?'mine':''}">
            <img src="${avatar(mine?'me':partner)}" alt=""/>
            <div class="b">${esc(m.text)}</div>
            <span class="time">${esc(m.time)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="chat-input">
        <img src="${avatar('me')}" style="width:36px;height:36px;border-radius:50%" alt=""/>
        <input id="chatBox" placeholder="Message ${esc(partner.name.split(' ')[0])}…" maxlength="1000" autocomplete="off"/>
        <button class="send" id="chatSend" aria-label="Send message" style="width:44px;height:44px;border-radius:50%;background:var(--blue-600);color:#fff;display:flex;align-items:center;justify-content:center">${svgIcon('send',19,2)}</button>
      </div>`;
    scrollChat();
    const send = async ()=>{
      const v = $('#chatBox').value.trim(); if(!v) return;
      $('#chatBox').value = '';
      try{
        const res = await API.post(`/api/messages/${encodeURIComponent(partner.id)}`, { text: v });
        thread.messages.push(res.message);
        if(res.autoReply) thread.messages.push(res.autoReply);
        renderChat();
        loadConversations();
      }catch(err){ toast(err.message,'x'); }
    };
    $('#chatSend').onclick = send;
    $('#chatBox').addEventListener('keydown', e=>{ if(e.key==='Enter') send(); });
    return;
  }

  const conv = DB.conversations.find(x=>x.id===state.activeConvo);
  if(!conv) return;
  pane.innerHTML = `
    <div class="chat-head">
      <img src="${avatar(conv.user)}" alt=""/>
      <div class="t"><b>${esc(user(conv.user).name)}</b><span>active now</span></div>
      <span style="flex:1"></span>
      <button class="post-menu" aria-label="Voice call" data-toast="Call started (demo) 📞">${svgIcon('volume',19,2)}</button>
      <button class="post-menu" aria-label="Conversation info" data-toast="Conversation info">${svgIcon('more',19,2)}</button>
    </div>
    <div class="chat-msgs" id="chatMsgs">
      <div class="msg" style="align-self:center;margin-bottom:4px">
        <span style="font-size:10.5px;font-weight:800;color:var(--ink-2);background:var(--paper);padding:3px 10px;border-radius:999px">Today</span>
      </div>
      ${conv.msgs.map(m=>{
        const mine = m.from==='me';
        return `<div class="msg ${mine?'mine':''}">
          <img src="${avatar(m.from==='me'?'me':conv.user)}" alt=""/>
          <div class="b">${esc(m.text)}</div>
          <span class="time">${m.time}</span>
        </div>`;
      }).join('')}
    </div>
    <div class="chat-input">
      <img src="${avatar('me')}" style="width:36px;height:36px;border-radius:50%" alt=""/>
      <input id="chatBox" placeholder="Message ${esc(user(conv.user).name.split(' ')[0])}…" autocomplete="off"/>
      <button class="send" id="chatSend" aria-label="Send message" style="width:44px;height:44px;border-radius:50%;background:var(--blue-600);color:#fff;display:flex;align-items:center;justify-content:center">${svgIcon('send',19,2)}</button>
    </div>`;
  scrollChat();
  const send = ()=>{
    const v = $('#chatBox').value.trim(); if(!v) return;
    const time = new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
    conv.msgs.push({from:'me', text:v, time});
    $('#chatBox').value = '';
    renderChat();
    setTimeout(()=>{
      conv.msgs.push({from:conv.user, text:DB.autoReplies[Math.floor(Math.random()*DB.autoReplies.length)], time});
      if(state.route==='messages') renderChat();
    }, 1400);
  };
  $('#chatSend').onclick = send;
  $('#chatBox').addEventListener('keydown', e=>{ if(e.key==='Enter') send(); });
  $('#chatBox').focus();
}
function scrollChat(){
  const m = $('#chatMsgs'); if(m) m.scrollTop = m.scrollHeight;
}

/* ================= SETTINGS, SAFETY & LEGAL MODALS ================= */
function openReportModal(targetType, targetId, label){
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Report ${esc(label || targetType)}</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <form class="modal-body" id="reportForm">
        <label class="modal-field">Reason
          <select id="repCat">
            <option value="Harassment or hate speech">Harassment or hate speech</option>
            <option value="Spam or scam">Spam or scam</option>
            <option value="Inappropriate or unsafe content">Inappropriate or unsafe content</option>
            <option value="Impersonation">Impersonation</option>
            <option value="Other safety concern">Other safety concern</option>
          </select>
        </label>
        <label class="modal-field">Details (optional)
          <textarea id="repNote" rows="3" maxlength="320" placeholder="Add context for our moderation team…"></textarea>
        </label>
        <div class="modal-row">
          <button type="button" class="btn ghost sm" data-close>Cancel</button>
          <button type="submit" class="btn pink sm">Submit report</button>
        </div>
      </form>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));
  $('#reportForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const cat = $('#repCat').value;
    const note = $('#repNote').value.trim();
    const reason = note ? `${cat}: ${note}` : cat;
    if(API.live){
      try{
        await API.post('/api/reports', { targetType, targetId, reason });
        close();
        toast('Report submitted — thank you for keeping MyRoom safe 🛡️');
      }catch(err){ toast(err.message,'x'); }
    } else {
      close();
      toast('Report logged (offline demo mode) 🛡️');
    }
  });
}

async function openSettingsModal(){
  let blockedList = [];
  if(API.live){
    try{
      const r = await API.get('/api/blocks');
      blockedList = r.blocked || [];
    }catch{}
  }
  const me = state.meUser || DB.meProfile;
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>Settings &amp; Account Data</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <div class="modal-body">
        ${API.live ? `
        <form id="settingsForm" style="display:flex;flex-direction:column;gap:11px">
          <label class="modal-field">Display name<input id="setName" value="${esc(me.name||'')}" maxlength="48" required/></label>
          <label class="modal-field">Location<input id="setLoc" value="${esc(me.location||'')}" maxlength="64"/></label>
          <label class="modal-field">Phone (optional profile field)<input id="setPhone" value="${esc(me.phone||'')}" maxlength="24" placeholder="(317) 555-0134"/></label>
          <label class="modal-field">About blurb<textarea id="setBlurb" rows="2" maxlength="1000">${esc(me.blurbHtml||'')}</textarea></label>
          <label class="modal-field">Profile photo<input type="file" id="setAvatarFile" accept="image/png,image/jpeg,image/webp,image/gif"/></label>
          <div class="modal-row"><button type="submit" class="btn sm">Save profile</button></div>
        </form>
        <hr class="settings-divider"/>
        <form id="changePassForm" style="display:flex;flex-direction:column;gap:9px">
          <b style="font-size:13px">Change password</b>
          <label class="modal-field">Current password<input type="password" id="curPassIn" autocomplete="current-password" required/></label>
          <label class="modal-field">New password (8+ chars, one number)<input type="password" id="newPassIn" minlength="8" autocomplete="new-password" required/></label>
          <div class="modal-row"><button type="submit" class="btn ghost sm">Update password</button></div>
        </form>
        <hr class="settings-divider"/>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <div><b>Your data (GDPR)</b><div style="font-size:12px;color:var(--ink-2)">Download all your Pins, guestbook, family, music, messages &amp; room theme as JSON.</div></div>
          <a class="btn ghost sm" href="/api/me/export" download>Export JSON</a>
        </div>
        ${blockedList.length ? `
        <hr class="settings-divider"/>
        <div><b style="font-size:13px">Blocked users</b>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
            ${blockedList.map(b=>`<div class="blocked-row"><span>${esc(b.name)} (@${esc(b.handle)})</span><button class="btn ghost sm" data-unblock="${esc(b.id)}">Unblock</button></div>`).join('')}
          </div>
        </div>` : ''}
        <hr class="settings-divider"/>
        <div class="danger-zone">
          <b>Danger zone — Delete account</b>
          <p>Permanently deletes your account, sessions, Pins, room theme, MyFamily list, and messages. This cannot be undone.</p>
          <input type="password" id="delAcctPass" placeholder="Enter your current password to confirm"/>
          <div class="modal-row"><button type="button" class="btn ghost danger sm" id="delAcctBtn">Delete my account permanently</button></div>
        </div>` : `
        <p style="margin:0;color:var(--ink-2);font-size:13.5px">You’re viewing MyRoom in <b>offline / static demo mode</b>. Everything is stored locally in this browser’s <code>localStorage</code>.</p>
        <div class="modal-row">
          <button type="button" class="btn ghost danger sm" id="wipeDemoBtn">Reset local demo data</button>
        </div>`}
      </div>
    </div>`;
  sheet.classList.add('open');
  const close = ()=>sheet.classList.remove('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', close));

  $('#wipeDemoBtn')?.addEventListener('click', ()=>{
    try{ localStorage.clear(); }catch{}
    location.reload();
  });

  $('#setAvatarFile')?.addEventListener('change', async e=>{
    const f = e.target.files?.[0]; if(!f) return;
    try{
      const up = await API.upload(f, 'avatar');
      state.mePhoto = up.url;
      if(state.meUser) state.meUser.photoUrl = up.url;
      renderHeader(); renderHome(); renderRoom();
      toast('Profile photo updated 🖼️');
    }catch(err){ toast(err.message,'x'); }
  });

  $('#settingsForm')?.addEventListener('submit', async e=>{
    e.preventDefault();
    try{
      const res = await API.patch('/api/me', {
        name: $('#setName').value.trim(),
        location: $('#setLoc').value.trim(),
        phone: $('#setPhone').value.trim() || null,
        blurbHtml: $('#setBlurb').value,
      });
      applyAccountToWorld(res.user);
      close();
      await loadRoom('me');
      renderHeader(); renderHome();
      toast('Profile updated ✨');
    }catch(err){ toast(err.message,'x'); }
  });

  $('#changePassForm')?.addEventListener('submit', async e=>{
    e.preventDefault();
    try{
      const res = await API.post('/api/me/password', {
        currentPassword: $('#curPassIn').value,
        newPassword: $('#newPassIn').value,
      });
      $('#curPassIn').value = '';
      $('#newPassIn').value = '';
      toast(res.message || 'Password updated ✨');
    }catch(err){ toast(err.message,'x'); }
  });

  $$('[data-unblock]', sheet).forEach(b=>b.addEventListener('click', async ()=>{
    try{
      await API.del(`/api/blocks/${encodeURIComponent(b.dataset.unblock)}`);
      toast('User unblocked');
      openSettingsModal();
    }catch(err){ toast(err.message,'x'); }
  }));

  $('#delAcctBtn')?.addEventListener('click', async ()=>{
    const password = $('#delAcctPass').value;
    if(!password){ toast('Enter your password to confirm deletion'); return; }
    try{
      await API.del('/api/me', { password });
      close();
      toast('Account permanently deleted');
      API.user = null; API.csrfToken = null;
      document.body.classList.remove('authed');
      showGate();
    }catch(err){ toast(err.message,'x'); }
  });
}

function openOfflineLegalModal(kind){
  const copy = {
    privacy: 'MyRoom collects only what is needed to run your room. In offline demo mode, nothing ever leaves your browser. In live mode, passwords are salted & hashed with scrypt, Private MyFamily lists are enforced server-side, and you can export or permanently delete your data anytime in Settings.',
    terms: 'MyRoom is for users 13+. Be weird, be kind — no harassment, illegal content, or attempts to bypass Room Studio sanitization. Everyone starts with founder Chase Dillard (@chasedillard) as their first friend.',
    contact: 'Use the in-app Report & Block tools on any Pin, Room, or Guestbook entry, or email safety@myroom.app for Trust & Safety, privacy, or moderation requests.',
  };
  const titles = { privacy:'Privacy Policy', terms:'Terms of Service', contact:'Contact & Safety' };
  const sheet = $('#sheet');
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-panel">
      <div class="sheet-head"><span>${titles[kind]||'MyRoom'}</span><button class="post-menu" data-close aria-label="Close">${svgIcon('x',20)}</button></div>
      <div class="modal-body"><p style="margin:0;line-height:1.6">${esc(copy[kind]||'')}</p></div>
    </div>`;
  sheet.classList.add('open');
  $$('[data-close]', sheet).forEach(b=>b.addEventListener('click', ()=>sheet.classList.remove('open')));
}

function setupCookieBanner(){
  const banner = $('#cookieBanner');
  if(!banner || !API.live) return;
  if(storeGet('myroom-cookie-ok', false)) return;
  banner.hidden = false;
  $('#cookieAcceptBtn')?.addEventListener('click', ()=>{
    storeSet('myroom-cookie-ok', true);
    banner.hidden = true;
  });
}

/* ================= init ================= */
async function init(){
  await API.probe();

  // delegation: room links, logout, legal links (offline fallback)
  document.addEventListener('click', e=>{
    const t = e.target.closest('[data-room-user]');
    if(t){ e.preventDefault(); openRoomFor(t.getAttribute('data-room-user')); return; }
    const lo = e.target.closest('[data-logout]');
    if(lo){ e.preventDefault(); doLogout(); return; }
    const leg = e.target.closest('[data-legal]');
    if(leg && !API.live){
      e.preventDefault();
      openOfflineLegalModal(leg.getAttribute('data-legal'));
    }
  });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape') $('#sheet')?.classList.remove('open');
  });

  if(API.live){
    setupCookieBanner();
    const me = API.user;
    if(me){
      applyAccountToWorld(me);
      document.body.classList.add('authed');
      await Promise.all([loadRoom('me'), loadFeed('all'), loadConversations()]);
    }
    renderHeader(); renderBottomNav(); renderHome(); renderReels(); renderRoom(); renderExplore(); renderMessages();
    if(me){
      applyHashRoute();
    } else {
      go('home');
      showGate();
      if(location.hash.startsWith('#reset/')) applyHashRoute();
    }
    return;
  }

  // Offline / static demo mode (preserves myroom-app.html & GitHub Pages demo 100%)
  let accts = storeGet(ACCT_KEY, null);
  if(!Array.isArray(accts)){ accts = []; }
  if(!accts.find(a=>a.email==='riley@myroom.app')){ accts = [...accts.filter(a=>a.email!=='riley@myroom.app'), demoAccount()]; storeSet(ACCT_KEY, accts); }

  state.services = Object.assign({}, DB.defaultServices, storeGet('myroom-services-v1', {}));
  state.storedFamily = storeGet('myroom-family-v1', null);
  state.profileSong = storeGet('myroom-profile-song-v1', null);
  state.tracks = storeGet('myroom-tracks-v1', []);
  state.profileTrack = state.tracks.find(t => t.isProfileSong) || null;
  state.theme = Object.assign(defaultTheme(), storeGet('myroom-room-theme-v1', {}));

  const sess = storeGet(SESS_KEY, null);
  const acct = sess ? accts.find(a=>a.id===sess.id) : null;
  if(acct){ applyAccountToWorld(acct); document.body.classList.add('authed'); }

  renderHeader(); renderBottomNav(); renderHome(); renderReels(); renderRoom(); renderExplore(); renderMessages();

  if(acct){
    const r = location.hash.replace('#','') || 'home';
    go(['home','reels','room','explore','messages'].includes(r) ? r : 'home');
  } else {
    go('home');
    showGate();
  }
}
document.addEventListener('DOMContentLoaded', init);
})();
