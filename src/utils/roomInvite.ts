export const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function sanitizeRoomCode(raw: unknown, fallback = 'YUKI'): string {
  const cleaned = String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 8);
  return cleaned || fallback;
}

export function generateRoomCode(length = 4, rng: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(rng() * ROOM_CODE_CHARS.length);
    code += ROOM_CODE_CHARS[Math.max(0, Math.min(ROOM_CODE_CHARS.length - 1, idx))];
  }
  return code;
}

export function buildRoomInviteUrl(currentHref: string, roomCode: string): string {
  const cleanCode = sanitizeRoomCode(roomCode);
  const url = new URL(currentHref);
  url.searchParams.delete('room');
  url.searchParams.delete('autostart');
  url.searchParams.set('invite', cleanCode);
  return url.toString();
}

export function extractInviteCodeFromSearch(search: string): string {
  const params = new URLSearchParams(search);
  const raw = params.get('invite') || params.get('room') || '';
  if (!raw.trim()) return '';
  return sanitizeRoomCode(raw, '');
}

export function resolveJoinPilotSlot(
  occupiedPilots: Iterable<number>,
  preferredPilot = 0,
  explicitPilot = false,
  maxPilots = 4
): number {
  const target = Number.isFinite(preferredPilot)
    ? ((Math.round(preferredPilot) % maxPilots) + maxPilots) % maxPilots
    : 0;
  const taken = new Set<number>(occupiedPilots);

  if (explicitPilot || !taken.has(target)) {
    return target;
  }

  for (let i = 0; i < maxPilots; i++) {
    if (!taken.has(i)) return i;
  }
  return target;
}
