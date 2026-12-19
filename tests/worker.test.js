import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const valid = { submissionId: crypto.randomUUID(), name: ' Minh Anh ', message: ' Chúc mừng! ', attendance: 'wish' };
const request = (body = valid, headers = {}) => new Request('https://invite.example/api/rsvp', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://invite.example', ...headers }, body: JSON.stringify(body),
});
function environment() {
  const records = new Map();
  return { records, ASSETS: { fetch: async () => new Response('asset') }, RSVP_RATE_LIMITER: { limit: async () => ({ success: true }) }, DB: { prepare: () => ({ bind: (...args) => ({ run: async () => { if (!records.has(args[0])) records.set(args[0], args); } }) }) } };
}
test('writes trimmed values; repeated submission ID is idempotent', async () => {
  const env = environment();
  for (let i = 0; i < 2; i++) {
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).success, true);
  }
  assert.equal(env.records.size, 1);
  assert.deepEqual(env.records.get(valid.submissionId).slice(1, 4), ['Minh Anh', 'Chúc mừng!', 'wish']);
});
test('rejects malformed, oversized and cross-origin requests without writing', async () => {
  const env = environment();
  const cases = [
    [request({ ...valid, name: null }), 400], [request(null), 400],
    [request({ ...valid, submissionId: 'bad' }), 400],
    [request({ ...valid, attendance: 'wish', message: '' }), 400],
    [request(valid, { Origin: 'https://other.example' }), 403],
    [request(valid, { 'Content-Type': 'text/plain' }), 415],
    [request({ ...valid, extra: 'a'.repeat(9000) }), 413],
    [new Request('https://invite.example/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' }), 400],
  ];
  for (const [req, status] of cases) assert.equal((await worker.fetch(req, env)).status, status);
  assert.equal(env.records.size, 0);
});
test('database errors and absent bindings return failure', async () => {
  const env = environment();
  env.DB.prepare = () => { throw Error('database unavailable'); };
  assert.equal((await worker.fetch(request(), env)).status, 503);
  assert.equal((await worker.fetch(request(), {})).status, 503);
});
test('rate limits submissions and exposes no public response list', async () => {
  const env = environment();
  env.RSVP_RATE_LIMITER.limit = async () => ({ success: false });
  assert.equal((await worker.fetch(request(), env)).status, 429);
  assert.equal((await worker.fetch(new Request('https://invite.example/api/rsvp'), env)).status, 405);
  assert.equal((await worker.fetch(new Request('https://invite.example/api/missing'), env)).status, 404);
  assert.equal(await (await worker.fetch(new Request('https://invite.example/'), env)).text(), 'asset');
});

test('public wishes use a bounded cursor and select only public message fields', async () => {
  const env = environment();
  let boundCursor;
  env.DB.prepare = (sql) => {
    assert.match(sql, /is_public = 1/);
    assert.match(sql, /length\(trim\(message\)\) > 0/);
    assert.doesNotMatch(sql, /attendance|submissionId/);
    return { bind: (cursor) => { boundCursor = cursor; return { all: async () => ({ results: Array.from({ length: 11 }, (_, index) => ({ id: 20 - index, name: 'Minh', message: 'Chúc mừng!', created_at: '2026-12-15T00:00:00Z' })) }) }; } };
  };
  const result = await (await worker.fetch(new Request('https://invite.example/api/wishes?before=30'), env)).json();
  assert.equal(boundCursor, 30);
  assert.equal(result.wishes.length, 10);
  assert.equal(result.nextCursor, 11);
  for (const cursor of ['bad', '0', '-3', '1.2']) assert.equal((await worker.fetch(new Request(`https://invite.example/api/wishes?before=${cursor}`), env)).status, 400);
});

test('publishing is explicit; private and blank messages stay hidden', async () => {
  for (const [extra, expected] of [[{}, 0], [{ publishMessage: false }, 0], [{ publishMessage: true }, 1], [{ publishMessage: true, message: '', attendance: 'yes' }, 0]]) {
    const env = environment();
    await worker.fetch(request({ ...valid, ...extra }), env);
    assert.equal(env.records.get(valid.submissionId)[5], expected);
  }
  assert.equal((await worker.fetch(request({ ...valid, publishMessage: 'yes' }), environment())).status, 400);
});
