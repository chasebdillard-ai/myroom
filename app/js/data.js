/* ============ MyRoom demo data ============ */
const DB = (() => {
  const U = (id, name, handle, tag, mood, opts={}) => ({id,name,handle,tag,mood,verified:false,...opts});

  const users = {
    me:      U('me','Riley Quinn','rileyq','🎧 playlist archaeologist','making playlists at 2am',{me:true,moodEmoji:'🎧'}),
    chase:   U('chase','Chase Dillard','chasedillard','👑 founder of MyRoom','building the room I always wanted',{moodEmoji:'👑',owner:true,verified:true,photo:true}),
    zoe:     U('zoe','Zoe Martins','zoemartz','🎨 painting the void','paint on my hands, music on repeat',{moodEmoji:'🎨',ring:'pink'}),
    dev:     U('dev','Dev Patel','devmode','💻 shipping at 3am','refactoring my whole personality',{moodEmoji:'💻',ring:'aqua',verified:true}),
    kayla:   U('kayla','Kayla Reed','kaylaaaa','🌊 beach person (actually)','salt in the air, sand in my car',{moodEmoji:'🌊'}),
    marcus:  U('marcus','Marcus Bloom','marcusb','🎸 band practice tuesdays','new song. new noise. same hoodie.',{moodEmoji:'🎸',ring:'amber'}),
    nia:     U('nia','Nia Okafor','niaspeaks','📚 42 books this year','currently: living in a library',{moodEmoji:'📚'}),
    theo:    U('theo','Theo Lin','theolinn','☕ latte art enjoyer','one more espresso then I stop',{moodEmoji:'☕'}),
    sam:     U('sam','Sam Ellis','sammye','🛹 kickflips & chaos','bruised shins, happy heart',{moodEmoji:'🛹',ring:'pink'}),
    june:    U('june','June Park','junepark','🌙 night owl club','awake for no reason again',{moodEmoji:'🌙',ring:'aqua'}),
    priya:   U('priya','Priya Nair','priyanair','🪩 disco scholar','curating the aux since 2009',{moodEmoji:'🪩'}),
  };

  const songs = {
    drive:  {title:'Drive Home Slow',artist:'Nite Motel',dur:'3:42',art:['#FF9A62','#D6456B']},
    paint:  {title:'Wet Paint',artist:'Zoe Martins',dur:'2:58',art:['#7B4DFF','#C86DD7']},
    quiet:  {title:'quiet, loud',artist:'juno park',dur:'4:05',art:['#37E0C8','#1F6DB5']},
    ember:  {title:'Embers',artist:'The Paper Kites Club',dur:'3:17',art:['#FFB84D','#E2572B']},
    glow:   {title:'Neon Porchlight',artist:'moonchild',dur:'3:51',art:['#9C6BFF','#4B2A6B']},
    velvet: {title:'Velvet Static',artist:'Marcus Bloom',dur:'4:12',art:['#FF5EA8','#7B4DFF']},
    chasetheme: {title:'House Lights',artist:'The Dillards',dur:'3:21',art:['#FFD166','#8A5A00']},
  };

  const pins = [
    {
      id:'c0', user:'chase', time:'1d', mood:'building', song:null,
      text:'welcome to MyRoom. I built this because I missed it — the glitter, the guestbooks, the top friends who actually meant something. You are my friend now. That is how this works here. 👑',
      likes:1204, comments:318, shares:96, likedBy:['zoe','dev','kayla','marcus','nia'],
    },
    {
      id:'c1', user:'chase', time:'3d',
      text:'rule one of MyRoom: your room is YOURS. change the background, change the font, paste whatever HTML your heart desires. we are not here to be boring. #MyRoom #CustomizeEverything',
      likes:892, comments:204, shares:61, likedBy:['june','sam','theo','priya'],
    },
    {
      id:'p1', user:'zoe', time:'2h', mood:'vibing to', song:'paint', ring:'pink',
      text:'spent the whole night building the playlist for our drive up the coast 🚗 every song picked for a specific mile marker. track 4 is for the tunnel. you\u2019ll know when you know.',
      media:{kind:'playlist',cap:'the drive home, vol. 3'},
      likes:184, comments:26, shares:7, likedBy:['dev','kayla','marcus'],
      track:'Drive Home Slow — Nite Motel'
    },
    {
      id:'p2', user:'dev', time:'4h',
      text:'built a tiny app that tells you which of your friends are also awake at 3am. it\u2019s called Lates. it has one button. I have never felt more seen. #buildinpublic #latenight',
      likes:96, comments:18, shares:4, likedBy:['june','zoe','priya'],
    },
    {
      id:'p3', user:'kayla', time:'6h', mood:'missing', song:null,
      text:'golden hour on the pier never misses ✨ took this on my way home and haven\u2019t stopped thinking about it',
      media:{kind:'sunset',cap:'6:47pm, no filter',video:true,len:'0:14'},
      likes:312, comments:41, shares:19, likedBy:['zoe','sam','theo','nia','marcus'],
    },
    {
      id:'p4', user:'marcus', time:'9h', mood:'listening to', song:'velvet',
      text:'track 3 is officially done. it\u2019s about the summer we all worked at the pool and thought we were invincible. playing it live friday at the basement. bring your friends, bring your ex, bring a jacket. #indie #liveMusic',
      media:{kind:'band',cap:'practice space, tuesday 9pm'},
      likes:144, comments:33, shares:11, likedBy:['zoe','dev','priya'],
    },
    {
      id:'p5', user:'nia', time:'12h',
      text:'monthly stack report 📚 7 books, 2 heartbreaks, 1 theory about the epilogue. taking recommendations in the replies — bonus points if it makes me cry on public transit',
      media:{kind:'books',cap:'october, allegedly'},
      likes:88, comments:54, shares:2, likedBy:['theo','june','kayla'],
    },
    {
      id:'p6', user:'sam', time:'15h',
      text:'they said the bank wasn\u2019t a spot. the bank was a spot. shins: destroyed. spirit: unbreakable 🛹 #skateOrDie #landedIt',
      media:{kind:'skate',cap:'47th try, still counts',video:true,len:'0:22'},
      likes:207, comments:29, shares:15, likedBy:['kayla','dev','marcus','zoe'],
    },
  ];

  const reels = [
    {id:'r1',user:'zoe',kind:'paint',caption:'painting the exact color my room was in 2006 🎨 #roomtour #wetPaint',song:'Wet Paint — Zoe Martins',likes:'24.1K',comments:'318',shares:'92',saves:'1.2K'},
    {id:'r2',user:'sam',kind:'skate',caption:'the bank was a spot all along 🛹 #skateOrDie',song:'Loud Kids — The Floorboards',likes:'88.4K',comments:'1,204',shares:'3.1K',saves:'9.8K'},
    {id:'r3',user:'june',kind:'nightdrive',caption:'2am on route 9 with the windows down 🌙 this song is a time machine',song:'Neon Porchlight — moonchild',likes:'56.7K',comments:'742',shares:'1.8K',saves:'4.4K'},
    {id:'r4',user:'marcus',kind:'band',caption:'new song demo. headphones on, lights off, tell me what you feel 🎸 #indie',song:'Velvet Static — Marcus Bloom',likes:'31.9K',comments:'486',shares:'912',saves:'2.6K'},
    {id:'r5',user:'kayla',kind:'sunset',caption:'golden hour on the pier again, sorry not sorry 🌅',song:'Drive Home Slow — Nite Motel',likes:'102.3K',comments:'2.1K',shares:'4.7K',saves:'12.1K'},
    {id:'r6',user:'dev',kind:'desksetup',caption:'finally finished the setup. yes the monitor is for "productivity". yes I only play games 💻 #buildinpublic',song:'Pixel Hearts — 8bitBoi',likes:'47.2K',comments:'839',shares:'1.1K',saves:'6.3K'},
    {id:'r7',user:'theo',kind:'latte',caption:'the swan came out looking like a goose. I\u2019m choosing to be proud ☕',song:'quiet, loud — juno park',likes:'19.8K',comments:'402',shares:'643',saves:'1.9K'},
    {id:'r8',user:'nia',kind:'books',caption:'reading corner tour, feat. the chair that has held me through 40 books 📚 #booktok',song:'pages turning (lofi)',likes:'28.5K',comments:'611',shares:'988',saves:'3.7K'},
  ];

  const trends = [
    {t:'#RoomTour', n:'2.4M posts', why:'Everyone is rebuilding their childhood bedroom'},
    {t:'#MyTop8', n:'890K posts', why:'The top 8 is BACK and people are furious'},
    {t:'#MyTop3', n:'1.1M posts', why:'Top 3 slipped in quietly and broke the internet'},
    {t:'#PlaylistDrop', n:'612K posts', why:'Friday playlists, no skips allowed'},
    {t:'#Latenight', n:'508K posts', why:'For the ones awake at 3am again'},
    {t:'#ThrowbackThursday', n:'455K posts', why:'Emo profile songs are re-entering the chat'},
  ];

  const guestbook = [
    {user:'zoe', time:'2h ago', text:'okay the glitter header is a LOT and I mean that as the highest compliment ✨', reply:null},
    {user:'dev', time:'5h ago', text:'first. also your top 8 is objectively correct and I\u2019m not just saying that because I\u2019m #2', reply:{by:'me', text:'you were #1 in my heart (and on a technicality in the app)'}},
    {user:'kayla', time:'1d ago', text:'your profile song has been stuck in my head for THREE DAYS. I\u2019m holding you personally responsible.', reply:null},
    {user:'sam', time:'2d ago', text:'signed the guestbook at 3am like it\u2019s 2005. some things never change 🛹', reply:{by:'me', text:'as is tradition.'}},
    {user:'nia', time:'3d ago', text:'the new layout is giving \u201cmy dad let me use the good computer\u201d. obsessed.', reply:null},
    {user:'theo', time:'4d ago', text:'left a coffee on your page. well. a virtual one. it\u2019s the thought that counts ☕', reply:null},
  ];

  // (chaseGuestbook is defined with the v2 block above — see top8 area)

  const moods = [
    ['😎','feeling unstoppable'],['😴','running on 3 hours of sleep'],['🎧','making playlists at 2am'],
    ['🥲','nostalgic for a website'],['🪩','disco mode: ON'],['☕','powered by espresso'],
    ['🌙','night owl hours'],['✨','romanticizing everything'],
  ];

  const conversations = [
    {id:'c0',user:'chase',unread:true,msgs:[
      {from:'chase',text:'hey hey — Chase. founder of this whole beautiful circus 👑',time:'Yesterday'},
      {from:'chase',text:'you are my friend now. friend #1, if we\u2019re being honest, I am everyone\u2019s first friend here',time:'Yesterday'},
      {from:'chase',text:'make your room weird. sign guestbooks. that\u2019s the whole job description.',time:'Yesterday'},
    ]},
    {id:'c1',user:'zoe',unread:true,msgs:[
      {from:'zoe',text:'did you SEE the new reels feed?? it scrolls like butter',time:'9:41 PM',img:false},
      {from:'me',text:'I\u2019ve been scrolling for 40 minutes. this is a cry for help',time:'9:42 PM'},
      {from:'zoe',text:'send help to me too. I keep landing on Sam\u2019s skate fails and crying laughing',time:'9:42 PM'},
      {from:'zoe',text:'okay but actually — playlist swap tonight? you owe me track for track 🎧',time:'9:43 PM',img:false},
    ]},
    {id:'c2',user:'dev',unread:true,msgs:[
      {from:'dev',text:'bro the Lates app blew up overnight, 4K downloads',time:'8:12 PM'},
      {from:'me',text:'were any of them my mom. be honest',time:'8:14 PM'},
      {from:'dev',text:'your mom was actually user #3. she messaged me about you being online too late',time:'8:15 PM'},
    ]},
    {id:'c3',user:'kayla',unread:false,msgs:[
      {from:'kayla',text:'pier photos are UP. the sunset one is going to ruin my notifications',time:'6:58 PM'},
      {from:'me',text:'as it should. it\u2019s criminal how good that one is',time:'7:02 PM'},
    ]},
    {id:'c4',user:'marcus',unread:false,msgs:[
      {from:'marcus',text:'friday. basement. bring people. it\u2019s gonna be loud',time:'4:20 PM'},
      {from:'me',text:'I\u2019ll bring my earplugs and my favorite ex',time:'4:21 PM'},
      {from:'marcus',text:'perfect. we wrote a song about them',time:'4:22 PM'},
    ]},
    {id:'c5',user:'june',unread:false,msgs:[
      {from:'june',text:'you awake',time:'2:04 AM'},
      {from:'me',text:'unfortunately yes. what are we doing',time:'2:06 AM'},
      {from:'june',text:'nothing. just vibes. same as always',time:'2:06 AM'},
    ]},
  ];

  const autoReplies = [
    'wait, really?? tell me everything',
    'okay this is why you\u2019re my favorite',
    'LMAO I\u2019m crying at my desk',
    'adding it to the playlist immediately',
    '3am. you, me, the reels feed. it\u2019s a date',
    'I just sent this to the group chat btw',
  ];

  const explore = [
    {id:'e1',user:'kayla',kind:'sunset',views:'412K',tag:'roomtour'},
    {id:'e2',user:'sam',kind:'skate',views:'1.2M',tag:'skateordie'},
    {id:'e3',user:'zoe',kind:'paint',views:'288K',tag:'wetpaint'},
    {id:'e4',user:'dev',kind:'desksetup',views:'96K',tag:'buildinpublic'},
    {id:'e5',user:'june',kind:'nightdrive',views:'741K',tag:'latenight'},
    {id:'e6',user:'theo',kind:'latte',views:'58K',tag:'gooserules'},
    {id:'e7',user:'nia',kind:'books',views:'133K',tag:'booktok'},
    {id:'e8',user:'marcus',kind:'band',views:'204K',tag:'indie'},
    {id:'e9',user:'priya',kind:'disco',views:'377K',tag:'discoscholar'},
    {id:'e10',user:'june',kind:'clouds',views:'89K',tag:'skycore'},
    {id:'e11',user:'kayla',kind:'campfire',views:'522K',tag:'summer'},
    {id:'e12',user:'dev',kind:'synthwave',views:'1.8M',tag:'retrowave'},
  ];

  const exploreTags = ['For You','#RoomTour','#MyTop8','#Latenight','#Indie','#SkateOrDie','#BookTok','#SkyCore','#Retrowave'];

  // Chase is everyone's first friend — like Tom. He is always #1 here.
  const top8 = ['chase','zoe','dev','kayla','marcus','nia','theo','sam'];

  /* ============ v2: pins, owner, top 3, music, family ============ */

  const chaseProfile = {
    name:'Chase Dillard', handle:'@chasedillard', location:'Anderson, Indiana',
    joined:'Founder · EST. 2004 (in spirit)', mood:'building the room I always wanted',
    song:'chasetheme',
    blurb:'hey hey. I\u2019m Chase — I made MyRoom because the internet got too serious and too corporate and I miss the glitter. <span class="hl">everyone is somebody\u2019s first friend here. that\u2019s the whole point.</span> sign the guestbook, wreck your room, be weird, be kind. <span class="tag">#WelcomeToMyRoom</span> <span class="tag">#Founder</span>',
    modules:[
      {emoji:'\u{1F451}',label:'Role',value:'founder of MyRoom',cls:'purple'},
      {emoji:'\u{1F3D7}\uFE0F',label:'Currently',value:'rebuilding the internet',cls:'amber'},
      {emoji:'\u{1F36A}',label:'Bakes',value:'emotional support cookies',cls:'pink'},
      {emoji:'\u{1F4FB}',label:'Station',value:'MyRoom Radio, all day',cls:'teal'},
      {emoji:'\u{1F46A}',label:'First friend to',value:'everyone (yes, you)',cls:'lime'},
      {emoji:'\u{1F4FC}',label:'Status',value:'online since 2004',cls:'cloud'},
    ]
  };

  const chaseGuestbook = [
    {user:'zoe', time:'3h ago', text:'first!! also your top 8 is alphabetical, I checked. Bold choice.', reply:null},
    {user:'dev', time:'9h ago', text:'signing the founder wall like it\u2019s sacred ground', reply:{by:'chase', text:'it kind of is?? thank you dev'}},
    {user:'sam', time:'1d ago', text:'chase is the Tom of MyRoom and I will not be taking questions', reply:null},
    {user:'nia', time:'2d ago', text:'the house lights are on and the doors are open. very good owner energy 👑', reply:{by:'chase', text:'sign the wall, touch the glitter, make my day'}},
  ];

  // Top 3 — the people you actually talk to (by pings this month)
  const top3 = {
    me:    [{user:'zoe',pings:212},{user:'dev',pings:187},{user:'kayla',pings:96}],
    chase: [{user:'zoe',pings:88},{user:'sam',pings:64},{user:'kayla',pings:51}],
  };

  /* ---- music service connections ---- */
  const musicServices = [
    {id:'spotify', name:'Spotify',       color:'#1DB954', desc:'Sync your profile song + on-repeat tracks', tag:'Free & Premium'},
    {id:'apple',   name:'Apple Music',   color:'#FA243C', desc:'Pipe your library straight into your room', tag:'Subscription'},
    {id:'amazon',  name:'Amazon Music',  color:'#25D1DA', desc:'HD streams for anyone visiting your room',  tag:'Unlimited'},
    {id:'youtube', name:'YouTube Music', color:'#FF0000', desc:'Mixtape energy, auto-curated daily',        tag:'Premium'},
  ];
  const defaultServices = { spotify:'rileyq@', apple:null, amazon:null, youtube:null };

  /* ---- MyFamily ---- */
  const familyRoles = ['Mom','Dad','Stepmom','Stepdad','Sister','Brother','Half-Sister','Half-Brother','Grandma','Grandpa','Aunt','Uncle','Cousin','Best Friend','Partner','Spouse','Roommate','Chosen Family','Mentor'];
  const roleClass = (role) => {
    if(/mom|dad|stepmom|stepdad/i.test(role)) return 'fam-parent';
    if(/sister|brother/i.test(role)) return 'fam-sibling';
    if(/grand/i.test(role)) return 'fam-grand';
    if(/best friend|partner|spouse|chosen/i.test(role)) return 'fam-friend';
    return 'fam-other';
  };
  const defaultFamily = {
    me: { visibility:'public', entries:[
      {id:'f1', name:'Denise Quinn', role:'Mom'},
      {id:'f2', name:'Trevor Quinn', role:'Brother'},
      {id:'f3', name:'Zoe Martins',  role:'Best Friend', user:'zoe'},
      {id:'f4', name:'Dev Patel',    role:'Brother',     user:'dev'},
      {id:'f5', name:'Rose Delacroix', role:'Grandma'},
    ]},
    chase: { visibility:'public', entries:[
      {id:'cf1', name:'Denise Dillard', role:'Mom'},
      {id:'cf2', name:'Dana Dillard',   role:'Sister'},
      {id:'cf3', name:'Zoe Martins',    role:'Best Friend', user:'zoe'},
      {id:'cf4', name:'Sam Ellis',      role:'Roommate',    user:'sam'},
      {id:'cf5', name:'The internet',   role:'Chosen Family'},
    ]},
  };

  /* ---- freeform room themes (the MySpace way) ---- */
  const roomThemes = [
    {id:'clean',    name:'Clean Slate',     desc:'warm paper, modern default',  bg:'linear-gradient(180deg,#F7F4EE,#EDE8DE)', text:'#26221F', accent:'#1F6DB5', pattern:'none',     swatch:['#F7F4EE','#E7E4E3']},
    {id:'classic',  name:'Classic 2006 ✦',  desc:'deep purple + stars, baby',   bg:'#2A1238', text:'#F3E8FF', accent:'#FF9FF3', pattern:'stars',    swatch:['#4B2A6B','#2A1238']},
    {id:'glitter',  name:'Glitter Bomb',    desc:'hot pink mayhem',             bg:'#FF5EA8', text:'#FFFFFF', accent:'#FFE066', pattern:'sparkles', swatch:['#FF5EA8','#FFB3D9']},
    {id:'aqua',     name:'Aqua Bliss',      desc:'2004 pool club',              bg:'#063F3A', text:'#D8FFF4', accent:'#37E0C8', pattern:'dots',     swatch:['#0A6E63','#063F3A']},
    {id:'sunset',   name:'Sunset Blvd',     desc:'the drive-home gradient',     bg:'linear-gradient(160deg,#FFB35C 0%,#D6456B 55%,#5B2E86 100%)', text:'#FFF3E2', accent:'#FFD166', pattern:'none', swatch:['#FFB35C','#D6456B','#5B2E86']},
    {id:'midnight', name:'Midnight Chrome', desc:'for the night owls',          bg:'#0D0B14', text:'#E8E4FF', accent:'#37E0C8', pattern:'grid',     swatch:['#221B30','#0D0B14']},
    {id:'lime',     name:'Lime Sherbet',    desc:'chaos, but fresh',            bg:'#B4F461', text:'#123B0A', accent:'#1F6DB5', pattern:'checker',  swatch:['#B4F461','#7FE05A']},
    {id:'hottopic', name:'Hot Topic 2005',  desc:'black + crimson',             bg:'#0B0507', text:'#FFD9D9', accent:'#FF3B3B', pattern:'skulls',   swatch:['#FF3B3B','#0B0507']},
    {id:'bubblegum',name:'Bubblegum MySpace',desc:'maximalist pink',            bg:'#FFD3EA', text:'#5B0F3A', accent:'#E2439B', pattern:'hearts',   swatch:['#FFD3EA','#FF9CCD']},
  ];
  const roomFonts = [
    {id:'fredoka', name:'Fredoka Round',  stack:"'Fredoka',sans-serif"},
    {id:'nunito',  name:'Nunito Sans',    stack:"'Nunito',sans-serif"},
    {id:'comic',   name:'Comic Sans MS',  stack:"'Comic Sans MS','Comic Sans','Chalkboard SE',cursive"},
    {id:'impact',  name:'Impact',         stack:"Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif"},
    {id:'georgia', name:'Georgia Serif',  stack:"Georgia,'Times New Roman',serif"},
    {id:'courier', name:'Courier Type',   stack:"'Courier New',Courier,monospace"},
    {id:'verdana', name:'Verdana',        stack:"Verdana,Geneva,sans-serif"},
    {id:'trebuchet',name:'Trebuchet MS',  stack:"'Trebuchet MS','Lucida Grande',sans-serif"},
  ];


  const interests = ['🎹 piano','📼 VHS','🛹 skating','🌙 night drives','🎨 art','🧩 puzzles','🍜 ramen','📷 film cams','🎸 indie','🪩 disco','🐈 cats','🗺️ road trips','☕ oat lattes','🎮 retrogaming','📚 litfic','🌊 oceanside'];

  const meProfile = {
    name:'Riley Quinn', handle:'@rileyq', location:'Anderson, Indiana',
    joined:'Joined June 2004 (spiritually)', mood:'making playlists at 2am',
    song:'glow',
    blurb:'hi welcome to my room ✿ I make playlists for drives that haven\u2019t happened yet, collect cassette tapes that don\u2019t play anymore, and believe the top 8 should have never left. <span class="hl">currently: 2am, one lamp on, one more song.</span> say hi in the guestbook — I read every one. <span class="tag">#roomTour</span> <span class="tag">#MyTop8</span>',
    modules:[
      {emoji:'🎧',label:'Currently looping',value:'Neon Porchlight',cls:'purple'},
      {emoji:'📍',label:'Local weather',value:'Clear, 41°F',cls:'cloud'},
      {emoji:'🍜',label:'Eating',value:'ramen, again',cls:'amber'},
      {emoji:'😴',label:'Sleep schedule',value:'theoretical',cls:'pink'},
      {emoji:'🎸',label:'Go-to genre',value:'indie / emo revival',cls:'teal'},
      {emoji:'✨',label:'Aura',value:'nostalgic + feral',cls:'lime'},
    ]
  };

  const blings = [
    {icon:'⭐',label:'Top 8 Survivor'},
    {icon:'📼',label:'VHS Certified'},
    {icon:'🪩',label:'Disco Scholar'},
    {icon:'🌙',label:'Night Owl'},
    {icon:'🛹',label:'Concrete Poet'},
    {icon:'🎨',label:'Wet Paint Society'},
  ];

  const playlists = [
    {name:'drive home, vol. 3',songs:['Drive Home Slow','Neon Porchlight','quiet, loud','Embers']},
    {name:'house lights (chase\u2019s mix)',songs:['House Lights','Embers','Velvet Static','Neon Porchlight']},
  ];

  return {users,songs,pins,reels,trends,guestbook,chaseGuestbook,moods,conversations,autoReplies,explore,exploreTags,top8,top3,interests,meProfile,chaseProfile,blings,playlists,musicServices,defaultServices,familyRoles,roleClass,defaultFamily,roomThemes,roomFonts};
})();
