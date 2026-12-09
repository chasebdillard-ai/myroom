/* ============ MyRoom API Client (dual-mode: Live Server / Offline Demo) ============ */
window.MyRoomAPI = (() => {
  const state = {
    live: false,
    config: {
      mode: 'demo',
      allowCustomCss: true,
      enablePhoneLogin: true,
      requireVerified: false,
      moderationEmail: 'safety@myroom.app',
      musicProviders: { spotify: 'demo', apple: 'demo', amazon: 'demo', youtube: 'demo' },
    },
    csrfToken: null,
    user: null,
  };

  async function probe() {
    // Offline single-file (file://) stays 100% zero-network!
    if (location.protocol === 'file:') {
      state.live = false;
      return state;
    }
    try {
      const res = await fetch('/api/config', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        state.live = false;
        return state;
      }
      const data = await res.json();
      if (data && data.mode === 'live') {
        state.live = true;
        state.config = data;
        state.csrfToken = data.csrfToken || null;
        state.user = data.user || null;
      }
    } catch {
      state.live = false;
    }
    return state;
  }

  async function request(method, path, body) {
    const headers = { Accept: 'application/json' };
    if (state.csrfToken && !['GET', 'HEAD'].includes(method)) {
      headers['X-CSRF-Token'] = state.csrfToken;
    }
    let payload;
    if (body instanceof FormData) {
      payload = body;
    } else if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }

    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers,
      body: payload,
    });
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : null;
    if (data && data.csrfToken) {
      state.csrfToken = data.csrfToken;
    }
    if (!res.ok) {
      const err = new Error((data && data.error) || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  return {
    get live() { return state.live; },
    get config() { return state.config; },
    get user() { return state.user; },
    set user(u) { state.user = u; },
    get csrfToken() { return state.csrfToken; },
    set csrfToken(t) { state.csrfToken = t; },
    probe,
    get: (p) => request('GET', p),
    post: (p, b) => request('POST', p, b),
    put: (p, b) => request('PUT', p, b),
    patch: (p, b) => request('PATCH', p, b),
    del: (p, b) => request('DELETE', p, b),
    upload: (file, kind = 'room_bg') => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);
      return request('POST', '/api/uploads', fd);
    },
  };
})();
