/* Super Speller Arcade room server: a tiny WebSocket relay, one room per 3-picture code.
   Seat 0 is the host (it runs the shared world), seats 1 and 2 are the friends who join.
   It only passes messages along. No names are sent and nothing about the kids is stored. */
import { DurableObject } from 'cloudflare:workers';

const CODE = /^\/room\/((?:[0-9]|1[01])-(?:[0-9]|1[01])-(?:[0-9]|1[01]))$/;
const ID = /^[a-z0-9]{8,40}$/;
const HOLD_MS = 10 * 60 * 1000; // a room waits this long for its host to come back
const STALE_MS = 25 * 1000; // no ping for this long: the socket is dead
const MAX_MSG = 32 * 1024;

function originOk(origin) {
  return origin === 'https://izzopro.github.io' || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') return new Response('Super Speller Arcade room server is up.');
    const m = CODE.exec(url.pathname);
    if (!m) return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    if (!originOk(request.headers.get('Origin'))) return new Response('Not allowed', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(request);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Pings are answered without waking the room.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  live() {
    const now = Date.now();
    const out = [];
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (!a || a.gone) continue;
      const ping = this.ctx.getWebSocketAutoResponseTimestamp(ws);
      if (now - Math.max(a.at, ping ? ping.getTime() : 0) > STALE_MS) { this.drop(ws, 4002); continue; }
      out.push({ ws, a });
    }
    return out;
  }

  drop(ws, code) {
    const a = ws.deserializeAttachment();
    if (a) ws.serializeAttachment({ ...a, gone: true });
    try { ws.close(code, 'bye'); } catch (e) { /* already closed */ }
  }

  send(ws, obj) {
    try { ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); } catch (e) { /* closing */ }
  }

  async fetch(request) {
    const q = new URL(request.url).searchParams;
    const role = q.get('role') === 'host' ? 'host' : 'guest';
    const id = q.get('id') || '';
    const v = q.get('v') || '';
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const refuse = (why) => {
      server.accept();
      this.send(server, { t: 'err', why });
      server.close(4001, why);
      return new Response(null, { status: 101, webSocket: client });
    };
    if (!ID.test(id)) return refuse('bad');

    const host = await this.ctx.storage.get('host');
    const seats = (await this.ctx.storage.get('seats')) || {};
    let peers = this.live();
    const hostPeer = peers.find((p) => p.a.seat === 0);
    const reserved = host && (hostPeer || Date.now() - host.at < HOLD_MS);
    let seat;

    if (role === 'host') {
      if (reserved && host.id !== id) return refuse('taken');
      if (!reserved) for (const k in seats) delete seats[k]; // a new party starts with empty seats
      seat = 0;
      await this.ctx.storage.put('host', { id, v, at: Date.now() });
    } else {
      if (!reserved) return refuse('nohost');
      if (host.v !== v) return refuse('version');
      const busy = (s) => peers.some((p) => p.a.seat === s && p.a.id !== id);
      seat = seats[id];
      if (!seat || busy(seat)) {
        const kept = Object.values(seats);
        seat = [1, 2].find((s) => !busy(s) && !kept.includes(s)) || [1, 2].find((s) => !busy(s));
      }
      if (!seat) return refuse('full');
      for (const k in seats) if (seats[k] === seat) delete seats[k];
      seats[id] = seat;
    }
    await this.ctx.storage.put('seats', seats);
    await this.ctx.storage.setAlarm(Date.now() + HOLD_MS * 2);

    peers = this.live();
    for (const p of peers) if (p.a.id === id || p.a.seat === seat) this.drop(p.ws, 4003); // same device reconnecting
    peers = this.live();

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, seat, at: Date.now() });
    this.send(server, { t: 'welcome', seat, peers: peers.map((p) => p.a.seat) });
    for (const p of peers) {
      if (seat === 0) this.send(p.ws, { t: 'host', on: true });
      else if (p.a.seat === 0) this.send(p.ws, { t: 'join', seat });
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    const a = ws.deserializeAttachment();
    if (!a || a.gone) return;
    if (typeof message !== 'string' || message.length > MAX_MSG) { this.drop(ws, 4004); return; }
    let m;
    try { m = JSON.parse(message); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    const peers = this.ctx.getWebSockets().map((s) => ({ ws: s, a: s.deserializeAttachment() })).filter((p) => p.a && !p.a.gone);
    if (a.seat === 0) {
      for (const p of peers) if (p.a.seat !== 0 && (m.to == null || m.to === p.a.seat)) this.send(p.ws, message);
    } else {
      m.from = a.seat;
      for (const p of peers) if (p.a.seat === 0) this.send(p.ws, m);
    }
  }

  async webSocketClose(ws) { await this.left(ws); }
  async webSocketError(ws) { await this.left(ws); }

  async left(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.gone) return;
    this.drop(ws, 1000);
    if (a.seat === 0) {
      const host = await this.ctx.storage.get('host');
      if (host && host.id === a.id) await this.ctx.storage.put('host', { ...host, at: Date.now() });
    }
    for (const p of this.live()) {
      if (a.seat === 0) this.send(p.ws, { t: 'host', on: false });
      else if (p.a.seat === 0) this.send(p.ws, { t: 'leave', seat: a.seat });
    }
  }

  async alarm() {
    if (this.live().length) await this.ctx.storage.setAlarm(Date.now() + HOLD_MS * 2);
    else await this.ctx.storage.deleteAll(); // empty room: forget it
  }
}
