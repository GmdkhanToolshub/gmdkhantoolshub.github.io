// Enquiry capture and admin follow-up. No network.
import assert from 'node:assert/strict';
import { makeEnv, call, cookieFrom } from './harness.mjs';

globalThis.fetch = async () => new Response('{}');
const ORIGIN = 'https://gmtoolshub.com';
const env = makeEnv({ SITE_URL: ORIGIN, ADMIN_SETUP_TOKEN: 'k'.repeat(40) });
const sql = s => env.DB._raw.prepare(s);
let passed = 0, failed = 0;
async function test(name, fn) { try { await fn(); passed++; console.log('  PASS ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message.split('\n').slice(0, 4).join('\n       ')); } }
const good = { type: 'Custom dashboard', name: 'Test Person', organisation: 'Example Clinic', industry: 'Clinic', country: 'Pakistan', contact: 'person@example.test', message: 'We want a dashboard for appointments.', consent: true };
const send = (body, origin = ORIGIN, ip = '10.0.0.1') => call(env, 'POST', '/api/intelligence/inquiry', { json: body, headers: origin ? { Origin: origin } : {}, ip });
const count = () => sql('SELECT COUNT(*) n FROM inquiries').get().n;

await test('a complete enquiry is stored', async () => { const r = await send(good); assert.equal(r.status, 201, r.text); assert.equal(count(), 1); });
await test('another website or no origin is refused', async () => { assert.equal((await send(good, 'https://evil.example')).status, 403); assert.equal((await send(good, '')).status, 403); assert.equal(count(), 1); });
await test('without consent nothing is stored', async () => { assert.equal((await send({ ...good, consent: false }, ORIGIN, '10.0.0.2')).status, 400); assert.equal(count(), 1); });
await test('bad or oversized fields are refused', async () => { assert.equal((await send({ ...good, message: 'short' }, ORIGIN, '10.0.0.3')).status, 400); assert.equal((await send({ ...good, type: 'Anything' }, ORIGIN, '10.0.0.3')).status, 400); assert.equal((await send({ ...good, name: 'x'.repeat(500) }, ORIGIN, '10.0.0.3')).status, 400); assert.equal((await send({ ...good, message: 'x'.repeat(9000) }, ORIGIN, '10.0.0.3')).status, 413); assert.equal(count(), 1); });
await test('the honeypot swallows bots', async () => { assert.equal((await send({ ...good, website: 'spam' }, ORIGIN, '10.0.0.4')).status, 201); assert.equal(count(), 1); });
await test('floods are slowed down', async () => { let last; for (let i = 0; i < 7; i++) last = await send(good, ORIGIN, '10.0.0.9'); assert.equal(last.status, 429); });
await test('nobody can read enquiries without an admin session', async () => { const r = await call(env, 'GET', '/api/admin/leads', { headers: { Origin: ORIGIN } }); assert.equal(r.status, 401); assert.ok(!r.text.includes('Example Clinic')); });

const setup = await call(env, 'POST', '/api/admin/setup', { json: { token: 'k'.repeat(40), email: 'owner@example.test', password: 'a-long-owner-password-1' }, headers: { Origin: ORIGIN } });
const login = await call(env, 'POST', '/api/admin/login', { json: { email: 'owner@example.test', password: 'a-long-owner-password-1' }, headers: { Origin: ORIGIN } });
const admin = { Cookie: cookieFrom(login), 'X-CSRF-Token': login.data && login.data.csrf, Origin: ORIGIN };
const id = () => sql('SELECT id FROM inquiries LIMIT 1').get().id;
await test('the admin sees the enquiry', async () => { const r = await call(env, 'GET', '/api/admin/leads', { headers: admin }); assert.equal(r.status, 200, setup.text + ' / ' + login.text); assert.ok(r.data.leads.some(l => l.organisation === 'Example Clinic')); });
await test('follow-up needs the security token', async () => { const r = await call(env, 'PUT', '/api/admin/leads/' + id(), { json: { status: 'contacted' }, headers: { Cookie: admin.Cookie, Origin: ORIGIN } }); assert.equal(r.status, 403); });
await test('the admin records a follow-up', async () => { const r = await call(env, 'PUT', '/api/admin/leads/' + id(), { json: { status: 'contacted', follow_up_on: '2026-12-20', note: 'Called' }, headers: admin }); assert.equal(r.status, 200, r.text); assert.equal(sql('SELECT status FROM inquiries WHERE id=?').get(id()).status, 'contacted'); });
await test('the owner can delete an enquiry', async () => { const before = count(), r = await call(env, 'DELETE', '/api/admin/leads/' + id(), { headers: admin }); assert.equal(r.status, 200, r.text); assert.equal(count(), before - 1); });
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
