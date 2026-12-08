/* node build/test-studio.js : studio project rules and demonstration apps. */
const fs = require('fs'), path = require('path'), os = require('os');
const S = require('../assets/js/studio/core.js');
const demos = require('../assets/js/studio/demos.js');
let pass = 0, fail = 0;
function eq(name, got, want) { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log('FAIL', name, 'got', JSON.stringify(got), 'want', JSON.stringify(want)); } }

const files = { 'index.html': '<!doctype html><html><head><link rel="stylesheet" href="style.css"></head><body><script src="./app.js"></script></body></html>', 'style.css': 'body{}', 'app.js': 'var x="</script>";' };
const prev = S.assemble(files, true), plain = S.assemble(files, false);
eq('css and js are placed inside', [prev.includes('<style>'), prev.includes('src="./app.js"'), plain.includes('body{}')], [true, false, true]);
eq('a closing tag inside code cannot break out', (plain.match(/<\/script>/g) || []).length, 1);
eq('preview gets the strict policy first', prev.indexOf('Content-Security-Policy') < prev.indexOf('<style>'), true);
eq('export has no studio code', [plain.includes('Content-Security-Policy'), plain.includes('gmStudio')], [false, false]);
eq('page without head still gets the policy', S.assemble({ 'index.html': '<p>x</p>' }, true).includes('connect-src \'none\''), true);
eq('sandbox never shares the website origin', /allow-same-origin|allow-top-navigation|allow-popups/.test(S.SANDBOX), false);
eq('unsafe paths refused', ['../a.js', '/a.js', 'a.exe', 'a/../b.js', 'ok/b.js'].map(S.validPath), [false, false, false, false, true]);

const p = S.project('p1', 'x'.repeat(200), 'crm', { 'index.html': 'one', '../x.js': 'no' }, 'Edited', 't0');
eq('project name trimmed and bad file dropped', [p.name.length, Object.keys(p.files)], [80, ['index.html']]);
S.snapshot(p, 'first', 't1'); p.files['index.html'] = 'two';
eq('restore brings back and keeps current work', [S.restore(p, 0, 't2'), p.files['index.html'], p.versions[0].files['index.html']], [true, 'one', 'two']);
for (let i = 0; i < 40; i++) S.snapshot(p, 'v' + i, 't');
eq('version history is capped', p.versions.length, S.MAX_VERSIONS);

eq('crc32 known value', S.crc32(new TextEncoder().encode('123456789')).toString(16), 'cbf43926');
const zip = S.zip({ 'index.html': 'hello ہیلو', 'js/app.js': 'x' });
const out = path.join(os.tmpdir(), 'gm-studio-test.zip'); fs.writeFileSync(out, zip);
eq('zip signature', [zip[0], zip[1], zip[2], zip[3]], [80, 75, 3, 4]);

eq('six demonstrations', demos.length, 6);
for (const d of demos) {
  eq(d.id + ': files', Object.keys(d.files).sort(), ['app.js', 'index.html', 'style.css']);
  let syntax = true; try { new Function(d.files['app.js']); } catch (e) { syntax = e.message; }
  eq(d.id + ': script has no syntax errors', syntax, true);
  eq(d.id + ': labelled as a demonstration', d.files['index.html'].includes('Demonstration: made-up data'), true);
  eq(d.id + ': no outside addresses or browser storage', /https?:\/\/|localStorage|sessionStorage|document\.cookie/.test(Object.values(d.files).join('')), false);
}
console.log(`passed ${pass}, failed ${fail}`);
process.exit(fail ? 1 : 0);
