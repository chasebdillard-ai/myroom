'use strict';

/**
 * Validates and converts real Spotify, Apple Music, YouTube / YouTube Music,
 * and Amazon Music URLs into strict, safe embed URLs.
 * Never accepts arbitrary iframe domains or user-controlled HTML.
 */

const ALLOWED_PROVIDERS = new Set(['spotify', 'apple', 'youtube', 'amazon']);

function parseMusicUrl(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw || raw.length > 500) {
    return { error: 'Paste a valid Spotify, Apple Music, YouTube Music, or Amazon Music link.' };
  }

  // Support Spotify URI shorthand: spotify:track:<22-char-id>
  const uriMatch = raw.match(/^spotify:(track|album|playlist):([A-Za-z0-9]{22})$/i);
  if (uriMatch) {
    const kind = uriMatch[1].toLowerCase();
    const id = uriMatch[2];
    return {
      provider: 'spotify',
      kind,
      sourceUrl: `https://open.spotify.com/${kind}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`,
      defaultTitle: `Spotify ${kind}`,
    };
  }

  let parsed;
  try {
    parsed = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
  } catch {
    return { error: 'That does not look like a valid URL. Paste a share link from Spotify, Apple Music, YouTube Music, or Amazon Music.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { error: 'Only https:// music links are supported.' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // 1) Spotify: open.spotify.com/(intl-xx/)?(track|album|playlist)/<id>
  if (host === 'open.spotify.com' || host === 'play.spotify.com') {
    const m = parsed.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist)\/([A-Za-z0-9]{22})/i);
    if (!m) {
      return { error: 'Paste a Spotify track, album, or playlist share link (e.g. https://open.spotify.com/track/…).' };
    }
    const kind = m[1].toLowerCase();
    const id = m[2];
    return {
      provider: 'spotify',
      kind,
      sourceUrl: `https://open.spotify.com/${kind}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`,
      defaultTitle: `Spotify ${kind}`,
    };
  }

  // 2) YouTube & YouTube Music
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    let vid = null;
    if (host === 'youtu.be') {
      const m = parsed.pathname.match(/^\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      if (m) vid = m[1];
    } else {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) {
        vid = vParam;
      } else {
        const m = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
        if (m) vid = m[1];
      }
    }
    if (!vid) {
      return { error: 'Paste a YouTube or YouTube Music song/video link (e.g. https://music.youtube.com/watch?v=… or https://youtu.be/…).' };
    }
    return {
      provider: 'youtube',
      kind: 'track',
      sourceUrl: `https://music.youtube.com/watch?v=${vid}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?rel=0`,
      defaultTitle: 'YouTube Music track',
    };
  }

  // 3) Apple Music: music.apple.com/<cc>/(album|song|playlist)/...
  if (host === 'music.apple.com' || host === 'embed.music.apple.com') {
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (!/^\/[a-z]{2}\/(album|song|playlist)\/[a-z0-9._%/-]+$/i.test(cleanPath)) {
      return { error: 'Paste an Apple Music song, album, or playlist share link (e.g. https://music.apple.com/us/album/…).' };
    }
    const trackId = parsed.searchParams.get('i');
    const query = trackId && /^\d{4,16}$/.test(trackId) ? `?i=${trackId}` : '';
    const kind = query || cleanPath.includes('/song/') ? 'track' : (cleanPath.includes('/playlist/') ? 'playlist' : 'album');
    const slugMatch = cleanPath.match(/^\/[a-z]{2}\/(?:album|song|playlist)\/([^/]+)/i);
    const guessedTitle = slugMatch
      ? decodeURIComponent(slugMatch[1]).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 80)
      : 'Apple Music';
    return {
      provider: 'apple',
      kind,
      sourceUrl: `https://music.apple.com${cleanPath}${query}`,
      embedUrl: `https://embed.music.apple.com${cleanPath}${query}`,
      defaultTitle: guessedTitle,
    };
  }

  // 4) Amazon Music: music.amazon.com/(albums|tracks|playlists|user-playlists)/<id>
  if (/^music\.amazon\.[a-z.]{2,6}$/.test(host)) {
    const asinMatch = parsed.pathname.match(/^\/(?:embed\/)?(?:albums|tracks|playlists|user-playlists)\/([A-Za-z0-9_-]{8,40})/i);
    const trackAsin = parsed.searchParams.get('trackAsin');
    const targetId = (trackAsin && /^[A-Za-z0-9]{8,20}$/.test(trackAsin)) ? trackAsin : (asinMatch ? asinMatch[1] : null);
    if (!targetId) {
      return { error: 'Paste an Amazon Music track, album, or playlist share link (e.g. https://music.amazon.com/albums/…).' };
    }
    return {
      provider: 'amazon',
      kind: 'track',
      sourceUrl: `https://${host}${parsed.pathname}${trackAsin ? `?trackAsin=${encodeURIComponent(trackAsin)}` : ''}`,
      embedUrl: `https://music.amazon.com/embed/${encodeURIComponent(targetId)}/`,
      defaultTitle: 'Amazon Music track',
    };
  }

  return { error: 'Supported links: Spotify, Apple Music, YouTube / YouTube Music, and Amazon Music.' };
}

/**
 * Best-effort oEmbed title & artist lookup so pasting a bare Spotify or YouTube link
 * auto-populates the real track name. Never fails the request if offline or blocked.
 */
async function fetchTrackMetadata(parsed) {
  if (process.env.NODE_ENV === 'test') return null;
  let oembedUrl = null;
  if (parsed.provider === 'spotify') {
    oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.sourceUrl)}`;
  } else if (parsed.provider === 'youtube') {
    oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.sourceUrl)}&format=json`;
  }
  if (!oembedUrl) return null;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  try {
    const res = await fetch(oembedUrl, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'MyRoom/2.0' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const title = typeof data.title === 'string' ? data.title.trim().slice(0, 100) : '';
    const artist = typeof data.author_name === 'string' ? data.author_name.trim().slice(0, 80) : '';
    return { title, artist };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  ALLOWED_PROVIDERS,
  parseMusicUrl,
  fetchTrackMetadata,
};
