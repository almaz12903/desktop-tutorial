// =====================================================================
//  net.js: связь между игроками
//  Основной способ: Supabase Realtime (каналы с сообщениями и «присутствием»).
//  Для проверки на одном компьютере: ?net=local — вкладки браузера
//  общаются между собой через BroadcastChannel, без интернета.
// =====================================================================
const MY_ID = (() => {
  try { let id = sessionStorage.getItem('hanami.id'); if (!id) { id = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('hanami.id', id); } return id; }
  catch (e) { return Math.random().toString(36).slice(2, 10); }
})();
const NET_LOCAL = /[?&]net=local/.test(location.search);

// Открыть канал. handlers: { onMsg(m), onSync(list of states), onStatus(ok) }
function netOpen(name, handlers) {
  return NET_LOCAL ? localChannel(name, handlers) : supaChannel(name, handlers);
}

// ---------- Supabase Realtime ----------
function supaChannel(name, h) {
  const client = window.sbClient;
  if (!client) { setTimeout(() => h.onStatus && h.onStatus(false), 0); return { send() {}, track() {}, untrack() {}, leave() {} }; }
  const ch = client.channel('hanami:' + name, { config: { broadcast: { self: false }, presence: { key: MY_ID } } });
  const list = () => Object.values(ch.presenceState()).map(arr => arr[0]).filter(Boolean);
  ch.on('broadcast', { event: 'm' }, ({ payload }) => h.onMsg && h.onMsg(payload));
  ch.on('presence', { event: 'sync' }, () => h.onSync && h.onSync(list()));
  let tracked = null, ready = false;
  ch.subscribe(status => {
    if (status === 'SUBSCRIBED') { ready = true; if (tracked) ch.track(tracked); h.onStatus && h.onStatus(true); }
    else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') h.onStatus && h.onStatus(false);
  });
  return {
    send(m) { ch.send({ type: 'broadcast', event: 'm', payload: m }); },
    track(state) { tracked = { ...state, id: MY_ID }; if (ready) ch.track(tracked); },
    untrack() { tracked = null; if (ready) ch.untrack(); },
    leave() { try { client.removeChannel(ch); } catch (e) {} }
  };
}

// ---------- Локальная проверка: вкладки одного браузера ----------
function localChannel(name, h) {
  const bc = new BroadcastChannel('hanami:' + name), peers = new Map();
  let tracked = null, alive = true;
  const sync = () => {
    const now = Date.now();
    for (const [k, v] of peers) if (now - v.seen > 3500) peers.delete(k);
    const all = [...peers.values()].map(v => v.state); if (tracked) all.push(tracked);
    h.onSync && h.onSync(all);
  };
  bc.onmessage = ({ data }) => {
    if (data.k === 'm') h.onMsg && h.onMsg(data.m);
    if (data.k === 'p') { const old = peers.get(data.from); peers.set(data.from, { state: data.state, seen: Date.now() }); if (!old || JSON.stringify(old.state) !== JSON.stringify(data.state)) sync(); }
    if (data.k === 'bye') { peers.delete(data.from); sync(); }
    if (data.k === 'hello' && tracked) bc.postMessage({ k: 'p', from: MY_ID, state: tracked });
  };
  const beat = setInterval(() => { if (!alive) return; if (tracked) bc.postMessage({ k: 'p', from: MY_ID, state: tracked }); sync(); }, 1000);
  setTimeout(() => { bc.postMessage({ k: 'hello' }); h.onStatus && h.onStatus(true); }, 50);
  return {
    send(m) { if (alive) bc.postMessage({ k: 'm', m }); },
    track(state) { tracked = { ...state, id: MY_ID }; bc.postMessage({ k: 'p', from: MY_ID, state: tracked }); sync(); },
    untrack() { tracked = null; bc.postMessage({ k: 'bye', from: MY_ID }); sync(); },
    leave() { alive = false; clearInterval(beat); bc.postMessage({ k: 'bye', from: MY_ID }); bc.close(); }
  };
}
