import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Lightweight in-process WebRTC signaling server for 1:1 / small-group video interviews.
 * Note: For multi-region serverless production, back `rooms` with Redis / Ably / Pusher.
 */
type SignalKind = 'offer' | 'answer' | 'ice';
type SignalMsg = {
  seq: number;
  kind: SignalKind | 'chat' | 'peer-joined' | 'peer-left';
  from: string;
  to?: string;
  name?: string;
  role?: string;
  data?: unknown;
  at: number;
};
type Peer = { id: string; name: string; role: string; lastSeen: number };
type Room = { peers: Map<string, Peer>; queue: SignalMsg[]; seq: number; updatedAt: number };

const g = globalThis as unknown as { __sylRtcRooms?: Map<string, Room> };
const rooms: Map<string, Room> = (g.__sylRtcRooms ??= new Map());

const ROOM_RE = /^[A-Z0-9-]{4,32}$/;
const PEER_RE = /^[a-zA-Z0-9_-]{6,48}$/;
const PEER_TTL_MS = 30_000;
const ROOM_TTL_MS = 3_600_000;
const MAX_QUEUE = 250;

const postLimited = createRateLimiter(120);

function getRoom(code: string): Room {
  const now = Date.now();
  // Prune stale rooms occasionally
  if (rooms.size > 200) {
    for (const [k, r] of rooms) {
      if (now - r.updatedAt > ROOM_TTL_MS) { rooms.delete(k); }
    }
  }
  let room = rooms.get(code);
  if (!room) {
    room = { peers: new Map(), queue: [], seq: 0, updatedAt: now };
    rooms.set(code, room);
  }
  room.updatedAt = now;
  // Prune stale peers
  for (const [pid, p] of room.peers) {
    if (now - p.lastSeen > PEER_TTL_MS) {
      room.peers.delete(pid);
      push(room, { kind: 'peer-left', from: pid, name: p.name, role: p.role, at: now });
    }
  }
  return room;
}

function push(room: Room, msg: Omit<SignalMsg, 'seq'>) {
  room.seq += 1;
  room.queue.push({ ...msg, seq: room.seq });
  if (room.queue.length > MAX_QUEUE) {
    room.queue.splice(0, room.queue.length - MAX_QUEUE);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get('room') ?? '').trim().toUpperCase();
  const peerId = (searchParams.get('peerId') ?? '').trim();
  const since = Number(searchParams.get('since') ?? '0') || 0;

  if (!ROOM_RE.test(code) || !PEER_RE.test(peerId)) {
    return fail('Invalid room or peer identifier.', 400);
  }

  const room = getRoom(code);
  const peer = room.peers.get(peerId);
  if (peer) { peer.lastSeen = Date.now(); }

  const messages = room.queue.filter(
    (m) => m.seq > since && m.from !== peerId && (!m.to || m.to === peerId),
  );
  const peers = [...room.peers.values()].map(({ id, name, role }) => ({ id, name, role }));

  return json({ peers, messages, seq: room.seq });
}

type PostBody = {
  action?: 'join' | 'leave' | 'signal' | 'chat';
  room?: string;
  peerId?: string;
  name?: string;
  role?: string;
  to?: string;
  kind?: SignalKind;
  data?: unknown;
  text?: string;
};

export async function POST(request: Request) {
  if (postLimited(request)) { return fail('Too many signaling requests.', 429); }
  const b = await readJson<PostBody>(request);
  const code = (b?.room ?? '').trim().toUpperCase();
  const peerId = (b?.peerId ?? '').trim();
  if (!b?.action || !ROOM_RE.test(code) || !PEER_RE.test(peerId)) {
    return fail('Invalid signaling payload.', 400);
  }

  const room = getRoom(code);
  const now = Date.now();
  const name = typeof b.name === 'string' && b.name.trim() ? b.name.trim().slice(0, 80) : 'Participant';
  const role = typeof b.role === 'string' && b.role.trim() ? b.role.trim().slice(0, 32) : 'guest';

  if (b.action === 'join') {
    const existing = room.peers.has(peerId);
    room.peers.set(peerId, { id: peerId, name, role, lastSeen: now });
    if (!existing) {
      push(room, { kind: 'peer-joined', from: peerId, name, role, at: now });
    }
    const peers = [...room.peers.values()].map(({ id, name: n, role: r }) => ({ id, name: n, role: r }));
    return json({ ok: true, peers, seq: room.seq });
  }

  if (b.action === 'leave') {
    const p = room.peers.get(peerId);
    room.peers.delete(peerId);
    if (p) {
      push(room, { kind: 'peer-left', from: peerId, name: p.name, role: p.role, at: now });
    }
    return json({ ok: true });
  }

  if (b.action === 'signal') {
    if (!b.to || !PEER_RE.test(b.to) || (b.kind !== 'offer' && b.kind !== 'answer' && b.kind !== 'ice')) {
      return fail('Invalid signal message.', 400);
    }
    const raw = JSON.stringify(b.data ?? null);
    if (raw.length > 64_000) { return fail('Signal payload too large.', 413); }
    push(room, { kind: b.kind, from: peerId, to: b.to, name, role, data: b.data, at: now });
    return json({ ok: true, seq: room.seq });
  }

  if (b.action === 'chat') {
    const text = typeof b.text === 'string' ? b.text.trim().slice(0, 1000) : '';
    if (!text) { return fail('Empty message.', 400); }
    push(room, { kind: 'chat', from: peerId, name, role, data: { text }, at: now });
    return json({ ok: true, seq: room.seq });
  }

  return fail('Unsupported action.', 400);
}
