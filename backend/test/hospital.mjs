// Premium enforcement and workbook tests for the hospital Excel export. Runs the real Worker code with a local database; no network.
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { makeEnv, call, cookieFrom } from './harness.mjs';

const mail = [];
globalThis.fetch = async (url, o) => { if (!String(url).startsWith('https://api.resend.com/')) throw new Error('unexpected network call ' + url); mail.push(JSON.parse(o.body)); return new Response('{}'); };
const ORIGIN = 'https://gmtoolshub.com';
const env = makeEnv({ RESEND_API_KEY: 'test-key', MAIL_FROM: 'GM <no-reply@example.test>', ADMIN_NOTIFY_EMAIL: 'owner@example.test', SITE_URL: ORIGIN });
const post = (p, json, headers = {}) => call(env, 'POST', p, { json, headers: { Origin: ORIGIN, ...headers } });
const sql = s => env.DB._raw.prepare(s);
let passed = 0, failed = 0;
async function test(name, fn) { try { await fn(); passed++; console.log('  PASS ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message.split('\n').slice(0, 3).join('\n       ')); } }

const PASS = 'correct-horse-battery-9';
async function member(email) {
  await post('/api/auth/register', { name: 'Test Member', email, password: PASS, accept_terms: true });
  const link = [...mail].reverse().find(m => m.to[0] === email).text.match(/#t=([A-Za-z0-9_-]+)/)[1];
  await post('/api/auth/verify', { token: link, password: PASS });
  const login = await post('/api/auth/login', { email, password: PASS });
  return { cookie: cookieFrom(login), id: sql('SELECT id FROM users WHERE email=?').get(email).id };
}
const download = (report, who, origin = ORIGIN) => call(env, 'GET', '/api/hospital/export?report=' + report + '&currency=PKR', { headers: { Origin: origin, ...(who ? { Cookie: who.cookie } : {}) } });

const free = await member('free@example.test');
const premium = await member('premium@example.test');
sql("UPDATE users SET status='approved', plan='annual' WHERE id=?").run(premium.id);

await test('signed-out visitors get no file', async () => { const r = await download('consolidated'); assert.equal(r.status, 401); assert.ok(!r.text.startsWith('PK')); });
await test('a free account gets no file', async () => { const r = await download('patients', free); assert.equal(r.status, 403); assert.equal(r.data.error.code, 'premium_required'); });
await test('asking for premium in the address changes nothing', async () => { const r = await call(env, 'GET', '/api/hospital/export?report=patients&premium=true&plan=lifetime', { headers: { Cookie: free.cookie } }); assert.equal(r.status, 403); });
await test('an expired premium account gets no file', async () => {
  sql("UPDATE users SET access_expires_at='2020-01-01T00:00:00.000Z' WHERE id=?").run(premium.id);
  assert.equal((await download('patients', premium)).status, 403);
  sql('UPDATE users SET access_expires_at=NULL WHERE id=?').run(premium.id);
});
const out = path.join(os.tmpdir(), 'gm-hospital-test'); fs.mkdirSync(out, { recursive: true });
for (const report of ['patients', 'appointments', 'doctors', 'departments', 'beds', 'billing', 'pharmacy', 'inventory', 'consolidated']) {
  await test('premium account downloads ' + report, async () => {
    sql('DELETE FROM rate_limits').run();
    const req = new Request('https://api.test/api/hospital/export?report=' + report + '&currency=PKR', { headers: { Cookie: premium.cookie, Origin: ORIGIN, 'CF-Connecting-IP': '10.1.1.1' } });
    const { default: worker } = await import('../src/index.js');
    const res = await worker.fetch(req, env, { waitUntil() { } });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('Content-Type'), /spreadsheetml/);
    assert.match(res.headers.get('Content-Disposition'), /attachment/);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
    const bytes = Buffer.from(await res.arrayBuffer());
    assert.equal(bytes.subarray(0, 2).toString(), 'PK');
    fs.writeFileSync(path.join(out, report + '.xlsx'), bytes);
  });
}
const raw = async q => { sql('DELETE FROM rate_limits').run(); const { default: worker } = await import('../src/index.js'); const r = await worker.fetch(new Request('https://api.test/api/hospital/export?' + q, { headers: { Cookie: premium.cookie, Origin: ORIGIN, 'CF-Connecting-IP': '10.1.1.2' } }), env, { waitUntil() { } }); return { status: r.status, type: r.headers.get('Content-Type'), bytes: Buffer.from(await r.arrayBuffer()) }; };
for (const report of ['patients', 'appointments', 'doctors', 'departments', 'beds', 'billing', 'pharmacy', 'inventory', 'consolidated', 'performance']) {
  await test('premium PDF of ' + report, async () => { const r = await raw('report=' + report + '&format=pdf'); assert.equal(r.status, 200); assert.equal(r.type, 'application/pdf'); assert.equal(r.bytes.subarray(0, 4).toString(), '%PDF'); fs.writeFileSync(path.join(out, report + '.pdf'), r.bytes); });
}
await test('a filtered export holds only matching rows', async () => {
  const { narrow } = await import('../src/hospital.js'); const HD = (await import('../../assets/js/hospital/data.js')).default; const db = HD.build('2026-12-10');
  const f = narrow('appointments', db, { f: 'Cancelled', from: '2026-12-10', to: '2026-12-10' }).db.appointments;
  assert.equal(f.length, 6); assert.ok(f.every(a => a.status === 'Cancelled'));
  assert.ok(narrow('patients', db, { q: 'zzzz' }).db.patients.length === 0);
  assert.ok(narrow('pharmacy', db, { f: 'Low' }).db.pharmacy.every(m => m.stock <= m.reorder));
  const all = await raw('report=billing&format=pdf'), unpaid = await raw('report=billing&format=pdf&f=Unpaid'); assert.ok(unpaid.bytes.length < all.bytes.length);
  fs.writeFileSync(path.join(out, 'performance.xlsx'), (await raw('report=performance')).bytes);
});
await test('an unknown report is refused', async () => { sql('DELETE FROM rate_limits').run(); assert.equal((await download('__proto__', premium)).status, 404); });
await test('another website cannot read the file', async () => { sql('DELETE FROM rate_limits').run(); const r = await download('billing', premium, 'https://evil.example'); assert.equal(r.headers.get('Access-Control-Allow-Origin'), null); });
await test('too many downloads are slowed down', async () => { sql('DELETE FROM rate_limits').run(); let last; for (let i = 0; i < 25; i++) last = await call(env, 'GET', '/api/hospital/export?report=beds', { headers: { Cookie: premium.cookie }, ip: '10.9.9.9' }); assert.equal(last.status, 429); });
console.log(`\n${passed} passed, ${failed} failed · files in ${out}`);
process.exit(failed ? 1 : 0);
