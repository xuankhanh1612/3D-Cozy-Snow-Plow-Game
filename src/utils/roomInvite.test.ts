import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import {
  sanitizeRoomCode,
  generateRoomCode,
  buildRoomInviteUrl,
  extractInviteCodeFromSearch,
  resolveJoinPilotSlot,
} from './roomInvite';
import { generateQrDataUrl } from '../qr';

test('sanitizeRoomCode normalizes and caps length', () => {
  assert.equal(sanitizeRoomCode(' yuki-12345 '), 'YUKI-123');
  assert.equal(sanitizeRoomCode('ab!@#cd'), 'ABCD');
  assert.equal(sanitizeRoomCode(''), 'YUKI');
});

test('generateRoomCode produces 4 valid alphanumeric characters', () => {
  const code = generateRoomCode(4);
  assert.equal(code.length, 4);
  assert.match(code, /^[A-Z0-9]{4}$/);
});

test('buildRoomInviteUrl sets invite param and removes room/autostart', () => {
  const result = buildRoomInviteUrl('https://example.com/?room=OLD&autostart=1&foo=bar', 'ab12');
  const parsed = new URL(result);
  assert.equal(parsed.searchParams.get('invite'), 'AB12');
  assert.equal(parsed.searchParams.get('room'), null);
  assert.equal(parsed.searchParams.get('autostart'), null);
  assert.equal(parsed.searchParams.get('foo'), 'bar');
});

test('extractInviteCodeFromSearch reads invite and falls back to room', () => {
  assert.equal(extractInviteCodeFromSearch('?invite=k9m2'), 'K9M2');
  assert.equal(extractInviteCodeFromSearch('?room=yuki'), 'YUKI');
  assert.equal(extractInviteCodeFromSearch('?foo=1'), '');
});

test('resolveJoinPilotSlot avoids stealing occupied pilot on auto-join', () => {
  assert.equal(resolveJoinPilotSlot([], 0, false), 0);
  assert.equal(resolveJoinPilotSlot([0], 0, false), 1);
  assert.equal(resolveJoinPilotSlot([0, 1], 0, false), 2);
  assert.equal(resolveJoinPilotSlot([0, 1, 2, 3], 0, false), 0);
  assert.equal(resolveJoinPilotSlot([0], 0, true), 0);
});

test('generateQrDataUrl produces a valid PNG data URL for invite link', async () => {
  const inviteUrl = buildRoomInviteUrl('https://cozyplow.app/', 'K9M2');
  const dataUrl = await generateQrDataUrl(inviteUrl, 220);
  assert.ok(dataUrl.startsWith('data:image/png;base64,'));
  assert.ok(dataUrl.length > 200);

  const svg = await QRCode.toString(inviteUrl, { type: 'svg' });
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('<path'));
});
