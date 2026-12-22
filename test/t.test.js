import test from 'node:test'; import assert from 'node:assert/strict'; import { SSEParser, events, json } from '../index.js';
test('split chunks', () => { const p = new SSEParser(); assert.deepEqual(p.push('data: he'), []); const r = p.push('llo\n\ndata: x\n\n'); assert.equal(r.length, 2); assert.equal(r[0].data, 'hello'); });
test('event + multi data + comment + crlf', () => { const p = new SSEParser(); const r = p.push(': hi\r\nevent: delta\r\ndata: a\r\ndata: b\r\n\r\n'); assert.deepEqual(r, [{ event: 'delta', data: 'a\nb', id: undefined }]); });
test('stream json', async () => {
  const enc = new TextEncoder(); const body = new ReadableStream({ start(c) { c.enqueue(enc.encode('data: {"a":1}\n\nda')); c.enqueue(enc.encode('ta: {"a":2}\n\ndata: [DONE]\n\ndata: {"a":3}\n\n')); c.close(); } });
  const got = []; for await (const j of json(new Response(body))) got.push(j.a); assert.deepEqual(got, [1, 2]);
});
test('async iterable + trailing no blank line', async () => { async function* g() { yield 'data: z'; } const got = []; for await (const e of events(g())) got.push(e.data); assert.deepEqual(got, ['z']); });
