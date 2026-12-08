// Quota, security and provider tests for GM AI App Studio. The AI service is replaced by a stand-in; no network, no key.
import assert from 'node:assert/strict';
import { makeEnv, call, cookieFrom } from './harness.mjs';
import { readProject } from '../src/studio.js';

const mail = [];
globalThis.fetch = async (url, o) => { if (!String(url).startsWith('https://api.resend.com/')) throw new Error('unexpected network call ' + url); mail.push(JSON.parse(o.body)); return new Response('{}'); };

const good = { summary: 'A list app', plan: ['Make a list'], files: [{ path: 'index.html', content: '<!doctype html><html><body><div id="a"></div><script src="app.js"></script></body></html>' }, { path: 'app.js', content: 'document.getElementById("a").textContent="ok";' }] };
let reply = () => ({ stop_reason: 'end_turn', model: 'stand-in', usage: { input_tokens: 100, output_tokens: 200 }, content: [{ type: 'text', text: JSON.stringify(good) }] });
const sent = [];
const client = { beta: { messages: { stream: params => { sent.push(params); return { finalMessage: async () => reply() }; } } } };

const ORIGIN = 'https://gmtoolshub.com';
const base = { RESEND_API_KEY: 'test-key', MAIL_FROM: 'GM <no-reply@example.test>', ADMIN_NOTIFY_EMAIL: 'owner@example.test', SITE_URL: ORIGIN };
const env = makeEnv({ ...base, ANTHROPIC_API_KEY: 'test-secret-key-never-returned', ANTHROPIC_CLIENT: client });
const post = (path, json, headers = {}, e = env) => call(e, 'POST', path, { json, headers: { Origin: ORIGIN, ...headers } });
const get = (path, headers = {}, e = env) => call(e, 'GET', path, { headers });
const sql = s => env.DB._raw.prepare(s);

let passed = 0, failed = 0;
async function test(name, fn) { try { await fn(); passed++; console.log('  PASS ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message.split('\n').slice(0, 4).join('\n       ')); } }

await call(env, 'POST', '/api/admin/setup', { json: { token: 'test-setup-token-123456', email: 'owner@example.test', password: 'owner-password-123456' } });
const al = await post('/api/admin/login', { email: 'owner@example.test', password: 'owner-password-123456' });
const admin = { Cookie: cookieFrom(al), 'X-CSRF-Token': al.data.csrf };

const EMAIL = 'member@example.test', PASS = 'correct-horse-battery-9';
await post('/api/auth/register', { name: 'Test Member', email: EMAIL, password: PASS, accept_terms: true });
const link = [...mail].reverse().find(m => m.to[0] === EMAIL).text.match(/#t=([A-Za-z0-9_-]+)/)[1];
await post('/api/auth/verify', { token: link, password: PASS });
const login = await post('/api/auth/login', { email: EMAIL, password: PASS });
const me = { Cookie: cookieFrom(login), 'X-CSRF-Token': login.data.csrf };
const userId = sql('SELECT id FROM users WHERE email=?').get(EMAIL).id;
const generate = (body = { prompt: 'Make me a simple stock list app' }, headers = me, e = env) => post('/api/studio/generate', body, headers, e);
const used = async () => (await get('/api/studio/usage', { Cookie: me.Cookie })).data;
const clearRate = () => sql('DELETE FROM rate_limits').run();

await test('status says whether AI is set up and never returns the key', async () => {
  const r = await get('/api/studio/status'); assert.equal(r.data.enabled, true); assert.ok(!r.text.includes('test-secret'));
  const off = makeEnv(base); assert.equal((await get('/api/studio/status', {}, off)).data.enabled, false);
});
await test('signed-out visitors cannot generate', async () => { assert.equal((await generate(undefined, {})).status, 401); assert.equal(sent.length, 0); });
await test('a request without the CSRF token or from another site is refused', async () => {
  assert.equal((await generate(undefined, { Cookie: me.Cookie })).status, 403);
  assert.equal((await generate(undefined, { ...me, Origin: 'https://evil.example' })).status, 403);
  assert.equal(sent.length, 0);
});
await test('short and oversized prompts and unsafe file paths are refused without using quota', async () => {
  assert.equal((await generate({ prompt: 'hi' })).data.error.code, 'invalid_prompt');
  assert.equal((await generate({ prompt: 'x'.repeat(4001) })).data.error.code, 'invalid_prompt');
  assert.equal((await generate({ prompt: 'change the theme please', files: { '../secret.js': 'x' } })).data.error.code, 'invalid_files');
  assert.equal((await used()).used, 0); assert.equal(sent.length, 0);
});
await test('a free member gets a validated project and usage counts up', async () => {
  clearRate();
  const r = await generate({ prompt: 'Make me a simple stock list app', category: 'inventory', design: 'light' });
  assert.equal(r.status, 200, r.text); assert.ok(r.data.files['index.html']); assert.deepEqual([r.data.usage.used, r.data.usage.limit, r.data.usage.remaining], [1, 3, 2]);
  const p = sent.at(-1); assert.equal(p.model, 'claude-opus-5-5'); assert.equal(p.fallbacks, 'default'); assert.equal(p.output_config.format.type, 'json_schema'); assert.ok(p.messages[0].content.includes('inventory'));
});
await test('the fourth free generation is refused on the server, even when many arrive together', async () => {
  clearRate();
  const all = await Promise.all([generate(), generate(), generate(), generate()]);
  assert.equal(all.filter(r => r.status === 200).length, 2); assert.ok(all.filter(r => r.status !== 200).every(r => r.data.error.code === 'quota_exceeded'));
  assert.equal((await used()).used, 3);
});
await test('a browser cannot raise its own limit', async () => {
  clearRate();
  const r = await generate({ prompt: 'Make me a simple stock list app', monthly_limit: 999, plan: 'premium', used: 0 });
  assert.equal(r.data.error.code, 'quota_exceeded');
  assert.equal((await call(env, 'PUT', '/api/admin/studio/limits/' + userId, { json: { monthly_limit: 999 }, headers: { Origin: ORIGIN, ...me } })).status, 401);
});
await test('the owner can raise one member\'s limit and see usage and tokens', async () => {
  const set = await call(env, 'PUT', '/api/admin/studio/limits/' + userId, { json: { monthly_limit: 20 }, headers: { Origin: ORIGIN, ...admin } });
  assert.equal(set.status, 200, set.text);
  assert.equal((await used()).limit, 20);
  const u = (await get('/api/admin/studio/usage', { Cookie: admin.Cookie })).data;
  assert.equal(u.totals.generations, 3); assert.equal(u.totals.output_tokens, 600); assert.equal(u.users[0].email, EMAIL);
});
await test('failures are not charged to the member', async () => {
  const before = (await used()).used, ok = reply;
  for (const [bad, code] of [[() => ({ stop_reason: 'refusal', content: [] }), 'refused'], [() => ({ stop_reason: 'max_tokens', content: [] }), 'too_large'], [() => ({ stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'sorry' }] }), 'bad_output'], [() => { throw Object.assign(new Error('x'), { status: 429 }); }, 'provider_busy']]) {
    clearRate(); reply = bad; const r = await generate(); assert.equal(r.data.error.code, code);
  }
  reply = ok; assert.equal((await used()).used, before);
});
await test('a suspended member cannot generate', async () => {
  clearRate(); sql("UPDATE users SET status='suspended' WHERE id=?").run(userId);
  assert.ok([401, 403].includes((await generate()).status));
  sql("UPDATE users SET status='pending' WHERE id=?").run(userId);
});
await test('the site-wide daily cap stops spending', async () => {
  clearRate(); env.STUDIO_DAILY_CAP = '1';
  assert.equal((await generate()).data.error.code, 'daily_cap'); delete env.STUDIO_DAILY_CAP;
});
await test('with no provider configured nothing is generated or counted', async () => {
  clearRate(); const key = env.ANTHROPIC_API_KEY; delete env.ANTHROPIC_API_KEY;
  const before = (await used()).used, r = await generate();
  assert.equal(r.status, 503); assert.equal(r.data.error.code, 'ai_not_configured'); assert.equal((await used()).used, before);
  env.ANTHROPIC_API_KEY = key;
});
await test('generation requests are rate limited', async () => {
  clearRate(); let limited = false;
  for (let i = 0; i < 8; i++) { const r = await call(env, 'POST', '/api/studio/generate', { json: { prompt: 'short' }, headers: { Origin: ORIGIN, ...me }, ip: '9.9.9.9' }); if (r.status === 429) limited = true; }
  assert.ok(limited);
});
await test('unsafe or incomplete AI output is rejected', async () => {
  const j = files => JSON.stringify({ summary: '', plan: [], files });
  for (const bad of ['not json', j([]), j([{ path: 'app.js', content: 'x' }]), j([{ path: '/etc/x.html', content: '<html>' }]), j([{ path: 'a/../index.html', content: '<html>' }]), j([{ path: 'index.html', content: '<html>' }, { path: 'run.exe', content: 'x' }]), j([{ path: 'index.html', content: '<html>' + 'x'.repeat(400001) }])]) assert.throws(() => readProject(bad));
  assert.ok(readProject('```json\n' + JSON.stringify(good) + '\n```').files['app.js']);
});
console.log(`\n  ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
