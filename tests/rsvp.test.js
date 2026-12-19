import test from 'node:test';
import assert from 'node:assert/strict';
import { RSVP_KEY, validateRSVP, saveRSVP, loadRSVP } from '../src/utils/rsvp.js';

const valid = { name: '  Minh Anh  ', message: '  Chúc mừng bạn!  ', attendance: 'yes' };
test('rejects empty names, unknown attendance and oversized messages', () => {
  const errors = validateRSVP({ name: ' ', attendance: 'unknown', message: 'a'.repeat(1001) });
  assert.deepEqual(Object.keys(errors).sort(), ['attendance', 'message', 'name']);
  for (const attendance of ['yes', 'no', 'maybe']) assert.deepEqual(validateRSVP({ ...valid, attendance }), {});
});
const confirm = async (_url, options) => Response.json({ success: true, submissionId: JSON.parse(options.body).submissionId, savedAt: new Date().toISOString() });
test('posts to server and caches the confirmed response', async () => {
  const data = new Map();
  const storage = { setItem: (key, value) => data.set(key, value), getItem: (key) => data.get(key) };
  const saved = await saveRSVP(valid, { storage, fetcher: confirm });
  assert.equal(saved.name, 'Minh Anh');
  assert.equal(saved.message, 'Chúc mừng bạn!');
  assert.ok(Date.parse(saved.savedAt));
  assert.deepEqual(loadRSVP(storage), saved);
  assert.ok(data.has(RSVP_KEY));
});
test('blocked device storage does not undo a database save', async () => {
  const storage = { setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.ok((await saveRSVP(valid, { storage, fetcher: confirm })).savedAt);
});
test('failed API requests never cache or report success', async () => {
  const storage = { setItem: () => assert.fail('must not cache') };
  for (const fetcher of [async () => { throw Error('offline'); }, async () => new Response('<html>'), async () => Response.json({ error: 'Thử lại' }, { status: 503 }), async () => Response.json({ success: true, submissionId: 'wrong' })]) {
    await assert.rejects(saveRSVP(valid, { storage, fetcher }));
  }
});
test('validates missing fields and wish-only messages', () => {
  assert.equal(Object.keys(validateRSVP({})).length, 3);
  assert.deepEqual(validateRSVP({ ...valid, attendance: 'wish' }), {});
  assert.ok(validateRSVP({ ...valid, attendance: 'wish', message: ' ' }).message);
});
test('ignores corrupt or invalid stored data', () => {
  for (const value of ['{', 'null', '{}', '{"name":"Minh","message":4}']) assert.equal(loadRSVP({ getItem: () => value }), null);
});
