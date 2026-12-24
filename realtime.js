/* =========================================================================
   BOOKMARKED — Realtime Presence & World Sync (realtime.js)
   Supports:
   1. Global Supabase Realtime (when BOOKMARKED_REALTIME.supabaseUrl + anonKey set)
   2. Global WebSocket server (when BOOKMARKED_REALTIME.wsUrl set)
   3. Zero-config Local Multi-Tab Realtime (BroadcastChannel + heartbeat)
      so opening 2+ tabs lets real players enter, walk, grab books, place
      them on tables, order coffee, chat, and leave in realtime.
   ========================================================================= */

const CHANNEL_NAME = 'bookmarked-virtual-world-v1';

export class RealtimeWorld {
  constructor(config = {}) {
    this.room = config.room || 'bookmarked-tiu-main';
    this.supabaseUrl = (config.supabaseUrl || '').trim();
    this.supabaseAnonKey = (config.supabaseAnonKey || '').trim();
    this.wsUrl = (config.wsUrl || '').trim();

    this.clientId = `p-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36).slice(-4)}`;
    this.mode = 'local';
    this.bc = null;
    this.ws = null;
    this.supaChannel = null;
    this.peers = new Map(); // id -> { ...state, lastSeen }
    this.handlers = {};
    this.localState = null;
    this.heartbeatTimer = null;
    this.pruneTimer = null;
    this.connected = false;
  }

  on(event, fn) {
    if (!this.handlers[event]) this.handlers[event] = [];
    this.handlers[event].push(fn);
  }

  emit(event, payload) {
    const list = this.handlers[event] || [];
    list.forEach((fn) => {
      try { fn(payload); } catch (err) { console.error('[realtime handler]', event, err); }
    });
  }

  getStatusLabel() {
    if (this.mode === 'supabase') return 'Live · Global';
    if (this.mode === 'ws') return 'Live · Global WS';
    return 'Live · Multi-tab';
  }

  getPeerCount() {
    return this.peers.size;
  }

  async connect(initialState) {
    this.localState = { ...initialState, id: this.clientId };

    // Always attach BroadcastChannel as fast zero-latency fallback
    if (this.supabaseUrl && this.supabaseAnonKey) {
      const ok = await this._connectSupabase();
      if (ok) return;
    }

    if (this.wsUrl) {
      const ok = await this._connectWebSocket();
      if (ok) return;
    }

    this._connectLocal();
  }

  async _connectSupabase() {
    try {
      const mod = await import('https://esm.sh/@supabase/supabase-js@2');
      const client = mod.createClient(this.supabaseUrl, this.supabaseAnonKey, {
        realtime: { params: { eventsPerSecond: 10 } }
      });
      const channel = client.channel(this.room, {
        config: { broadcast: { self: false }, presence: { key: this.clientId } }
      });

      channel
        .on('broadcast', { event: 'world' }, ({ payload }) => {
          if (payload && payload.from !== this.clientId) this._handleIncoming(payload);
        })
        .on('presence', { event: 'leave' }, ({ key }) => {
          if (key && key !== this.clientId) this._removePeer(key);
        });

      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Supabase timeout')), 6000);
        channel.subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            clearTimeout(timeout);
            await channel.track({ joinedAt: Date.now() });
            resolve();
          }
        });
      });

      this.supaChannel = channel;
      this.mode = 'supabase';
      this.connected = true;
      this._startLoops();
      this.send('join', this.localState);
      this.emit('status', this.getStatusLabel());
      return true;
    } catch (err) {
      console.warn('[BOOKMARKED] Supabase Realtime unavailable, falling back to multi-tab mode:', err);
      return false;
    }
  }

  async _connectWebSocket() {
    try {
      const ws = new WebSocket(this.wsUrl);
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('WS timeout')), 4500);
        ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
        ws.addEventListener('error', (e) => { clearTimeout(timer); reject(e); }, { once: true });
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg && msg.from !== this.clientId) this._handleIncoming(msg);
        } catch {}
      });
      ws.addEventListener('close', () => {
        this.connected = false;
      });

      this.ws = ws;
      this.mode = 'ws';
      this.connected = true;
      this._startLoops();
      this.send('join', this.localState);
      this.emit('status', this.getStatusLabel());
      return true;
    } catch (err) {
      console.warn('[BOOKMARKED] WebSocket unavailable, falling back to multi-tab mode:', err);
      return false;
    }
  }

  _connectLocal() {
    this.mode = 'local';
    if ('BroadcastChannel' in window) {
      this.bc = new BroadcastChannel(CHANNEL_NAME);
      this.bc.addEventListener('message', (ev) => {
        const msg = ev.data;
        if (msg && msg.from !== this.clientId) this._handleIncoming(msg);
      });
    }
    window.addEventListener('storage', (ev) => {
      if (ev.key === `${CHANNEL_NAME}-evt` && ev.newValue) {
        try {
          const msg = JSON.parse(ev.newValue);
          if (msg && msg.from !== this.clientId) this._handleIncoming(msg);
        } catch {}
      }
    });

    this.connected = true;
    this._startLoops();
    this.send('join', this.localState);
    this.emit('status', this.getStatusLabel());
  }

  _startLoops() {
    clearInterval(this.heartbeatTimer);
    clearInterval(this.pruneTimer);

    // Periodic presence heartbeat so newcomers learn about existing players
    this.heartbeatTimer = setInterval(() => {
      if (this.localState) this.send('heartbeat', this.localState);
    }, 3000);

    // Prune peers silent for > 9s
    this.pruneTimer = setInterval(() => {
      const now = Date.now();
      for (const [id, peer] of this.peers.entries()) {
        if (now - peer.lastSeen > 9000) this._removePeer(id);
      }
    }, 2500);

    window.addEventListener('beforeunload', () => this.disconnect(), { once: true });
  }

  updateLocal(patch) {
    if (!this.localState) this.localState = { id: this.clientId };
    Object.assign(this.localState, patch);
  }

  send(type, data = {}) {
    const packet = {
      type,
      from: this.clientId,
      ts: Date.now(),
      data
    };

    if (this.mode === 'supabase' && this.supaChannel) {
      this.supaChannel.send({ type: 'broadcast', event: 'world', payload: packet });
      return;
    }

    if (this.mode === 'ws' && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(packet));
      return;
    }

    if (this.bc) {
      this.bc.postMessage(packet);
    }
    try {
      localStorage.setItem(`${CHANNEL_NAME}-evt`, JSON.stringify(packet));
    } catch {}
  }

  _handleIncoming(packet) {
    const { type, from, data } = packet;
    if (!from) return;

    if (type === 'join') {
      const isNew = !this.peers.has(from);
      this.peers.set(from, { ...data, id: from, lastSeen: Date.now() });
      if (isNew) {
        this.emit('peer_join', this.peers.get(from));
        // Greet newcomer with our state + any placed books
        this.send('welcome', this.localState);
      } else {
        this.emit('peer_update', this.peers.get(from));
      }
      return;
    }

    if (type === 'welcome' || type === 'heartbeat') {
      const isNew = !this.peers.has(from);
      this.peers.set(from, { ...(this.peers.get(from) || {}), ...data, id: from, lastSeen: Date.now() });
      if (isNew) this.emit('peer_join', this.peers.get(from));
      else this.emit('peer_update', this.peers.get(from));
      return;
    }

    if (type === 'move' || type === 'style' || type === 'drink') {
      const prev = this.peers.get(from) || { id: from };
      const merged = { ...prev, ...data, id: from, lastSeen: Date.now() };
      this.peers.set(from, merged);
      this.emit('peer_update', merged);
      if (type === 'drink') this.emit('drink', { from, ...data });
      return;
    }

    if (type === 'leave') {
      this._removePeer(from);
      return;
    }

    if (type === 'chat' || type === 'book_grab' || type === 'book_place' || type === 'book_return' || type === 'checkin' || type === 'screen_slide') {
      if (this.peers.has(from)) this.peers.get(from).lastSeen = Date.now();
      this.emit(type, { from, ...data });
    }
  }

  _removePeer(id) {
    const peer = this.peers.get(id);
    if (!peer) return;
    this.peers.delete(id);
    this.emit('peer_leave', peer);
  }

  disconnect() {
    if (this.connected) {
      this.send('leave', { name: this.localState?.name || 'Reader' });
    }
    clearInterval(this.heartbeatTimer);
    clearInterval(this.pruneTimer);
    if (this.bc) { this.bc.close(); this.bc = null; }
    if (this.ws) { this.ws.close(); this.ws = null; }
    this.connected = false;
  }
}
