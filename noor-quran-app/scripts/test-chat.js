'use strict';
const assert = require('node:assert/strict');
const { createHandler } = require('../api/chat');

function harness(handler, req) {
  const headers = {};
  const res = {
    statusCode: 200,
    setHeader(key, value) { headers[key.toLowerCase()] = value; },
    end(body) { this.body = body; }
  };
  return Promise.resolve(handler(req, res)).then(() => ({ status: res.statusCode, headers, body: JSON.parse(res.body || 'null') }));
}

async function main() {
  let called = 0;
  const fetchMock = async (_url, options) => {
    called++;
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer test-secret');
    const payload = JSON.parse(options.body);
    assert.equal(payload.model, 'test-model');
    assert.equal(payload.store, false);
    assert.match(payload.instructions, /only from the provided Noor al-Quran passages/);
    assert.match(payload.input.at(-1).content, /SOURCE 1[\s\S]*2:255/);
    return { ok: true, json: async () => ({ output_text: 'A grounded test answer.' }) };
  };
  const handler = createHandler({ env: {}, fetch: fetchMock, now: () => 1 });
  let result = await harness(handler, { method: 'GET', headers: {} });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { configured: false, provider: 'openai' });
  result = await harness(handler, { method: 'POST', headers: {}, body: { message: 'hello' } });
  assert.equal(result.status, 503);
  assert.equal(called, 0);

  const configured = createHandler({ env: { OPENAI_API_KEY: 'test-secret', OPENAI_MODEL: 'test-model' }, fetch: fetchMock, now: () => 1 });
  result = await harness(configured, { method: 'POST', headers: {}, body: { message: 'What does this verse say?', language: 'English', history: [{ role: 'user', content: 'Earlier question' }], sources: [{ title: 'Ayat al-Kursi', text: 'Test source text', source: 'Quran', refs: ['2:255', 'not a reference'] }] } });
  assert.equal(result.status, 200);
  assert.equal(result.body.answer, 'A grounded test answer.');
  assert.deepEqual(result.body.sources[0].refs, ['2:255']);
  assert.equal(called, 1);

  result = await harness(configured, { method: 'POST', headers: {}, body: { message: 'x'.repeat(1601) } });
  assert.equal(result.status, 413);
  result = await harness(configured, { method: 'DELETE', headers: {} });
  assert.equal(result.status, 405);
  result = await harness(configured, { method: 'POST', headers: { origin: 'https://attacker.example', host: 'noor.example' }, body: { message: 'hello' } });
  assert.equal(result.status, 403);
  console.log('Ask Noor API checks passed');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
