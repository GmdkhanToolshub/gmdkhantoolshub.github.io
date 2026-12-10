// Premium enforcement and file tests for the Intelligence Hub exports. No network.
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { makeEnv, call, cookieFrom } from './harness.mjs';
import worker from '../src/index.js';
import Catalog from '../../assets/js/intelligence/catalog.js';

const mail = [];
globalThis.fetch = async (url, o) => { mail.push(JSON.parse(o.body)); return new Response('{}'); };
const ORIGIN = 'https://gmtoolshub.com';
const env = makeEnv({ RESEND_API_KEY: 'test-key', MAIL_FROM: 'GM <no-reply@example.test>', SITE_URL: ORIGIN });
const post = (p, json) => call(env, 'POST', p, { json, headers: { Origin: ORIGIN } });
const sql = s => env.DB._raw.prepare(s);
let passed = 0, failed = 0;
async function test(name, fn) { try { await fn(); passed++; } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message.split('\n').slice(0, 3).join('\n       ')); } }
async function member(email) {
  const password = 'correct-horse-battery-9';
  await post('/api/auth/register', { name: 'Test Member', email, password, accept_terms: true });
  const link = [...mail].reverse().find(m => m.to[0] === email).text.match(/#t=([A-Za-z0-9_-]+)/)[1];
  await post('/api/auth/verify', { token: link, password });
  const login = await post('/api/auth/login', { email, password });
  return { cookie: cookieFrom(login), id: sql('SELECT id FROM users WHERE email=?').get(email).id };
}
const free = await member('free@example.test'), premium = await member('premium@example.test');
sql("UPDATE users SET status='approved', plan='annual' WHERE id=?").run(premium.id);
const get = (q, who) => worker.fetch(new Request('https://api.test/api/intelligence/export?' + q, { headers: { Origin: ORIGIN, 'CF-Connecting-IP': '10.2.2.2', ...(who ? { Cookie: who.cookie } : {}) } }), env, { waitUntil() { } });
const out = path.join(os.tmpdir(), 'gm-intel-test'); fs.mkdirSync(out, { recursive: true });

await test('fourteen dashboards, each with data', () => { assert.equal(Catalog.list.length, 14); for (const d of Catalog.list) assert.equal(Catalog.build(d.slug, '2026-12-10').length, d.rows * 2); });
for (const d of Catalog.list) for (const format of ['xlsx', 'pdf']) {
  await test(`${d.slug} ${format}: signed out and free get nothing, premium gets a file`, async () => {
    sql('DELETE FROM rate_limits').run();
    const q = `dashboard=${d.slug}&format=${format}`;
    assert.equal((await get(q)).status, 401);
    assert.equal((await get(q, free)).status, 403);
    const r = await get(q, premium);
    assert.equal(r.status, 200);
    const bytes = Buffer.from(await r.arrayBuffer());
    assert.equal(bytes.subarray(0, format === 'pdf' ? 4 : 2).toString(), format === 'pdf' ? '%PDF' : 'PK');
    fs.writeFileSync(path.join(out, d.slug + '.' + format), bytes);
  });
}
await test('the export follows filters, search, sorting and columns', async () => {
  const { build } = await import('../src/intelligence.js');
  const opts = { from: '2026-09-12', to: '2026-12-10', sort: 'value', dir: '1', cols: 'id,value,status', filter: k => ({ status: 'Return', store: 'Mall branch' })[k] || '' };
  const out2 = build('retail', opts, '2026-12-10'), def = Catalog.get('retail');
  const screen = Catalog.select(def, Catalog.build('retail', '2026-12-10'), { from: opts.from, to: opts.to, filters: { status: 'Return', store: 'Mall branch' }, sort: 'value', dir: 1 });
  assert.ok(screen.length > 0); assert.deepEqual(out2.body.map(r => r[0]), screen.map(r => r.id));
  assert.deepEqual(out2.columns.map(c => c.header), ['Reference', 'Basket value', 'Type']);
  assert.match(out2.filters, /Mall branch/);
  assert.equal(build('retail', { ...opts, filter: () => '=cmd' }, '2026-12-10').filters, 'None');
});
await test('unknown dashboard is refused', async () => { sql('DELETE FROM rate_limits').run(); assert.equal((await get('dashboard=__proto__&format=pdf', premium)).status, 404); });
await test('revoked access stops downloads at once', async () => { sql('DELETE FROM rate_limits').run(); sql("UPDATE users SET status='revoked' WHERE id=?").run(premium.id); const r = await get('dashboard=retail&format=pdf', premium); assert.notEqual(r.status, 200); });
console.log(`${passed} passed, ${failed} failed · files in ${out}`);
process.exit(failed ? 1 : 0);
