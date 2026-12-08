// Builds /ai-app-studio/ and its full-screen preview page. Safe to re-run; run bump.py afterwards.
// The studio holds visitors' own code, so it carries NO ads, NO analytics and NO translate links.
// If assets/js/account-config.js gets an apiBase, rebuild: the page policy then allows that one address.
import fs from 'fs';
import { buildPage, esc, faqLd, faqHtml, ROOT } from './page-shell.mjs';

const slug = 'ai-app-studio';
const title = 'GM AI Software & App Studio: Build and Preview Web Apps | GM Tools Hub';
const desc = 'Explore demonstration business apps, edit their code, preview on desktop, tablet and mobile, and download a ZIP. AI generation is being prepared.';
const apiBase = (fs.readFileSync(ROOT + 'assets/js/account-config.js', 'utf8').match(/apiBase:\s*'([^']*)'/) || [])[1] || '';
const connect = apiBase ? new URL(apiBase).origin : "'none'";
const CSP = `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src ${connect}; frame-src 'none'; media-src 'none'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`;

const CATEGORIES = [['business', 'Business management'], ['crm', 'CRM application'], ['inventory', 'Inventory management'], ['hr', 'HR management'], ['sales', 'Sales and distribution'], ['bi', 'Business intelligence dashboard'], ['finance', 'Finance and accounting tool'], ['website', 'Website'], ['education', 'Educational application'], ['productivity', 'Productivity application'], ['mobile', 'Mobile-friendly web app'], ['custom', 'Custom software']];
const DESIGNS = [['navy-gold', 'Navy and gold'], ['light', 'Light'], ['dark', 'Dark'], ['colourful', 'Colourful'], ['minimal', 'Minimal']];
const EXAMPLES = [['Stock list', 'An inventory app for a small shop: add items, record stock in and out, show low stock and export CSV.'], ['Sales targets', 'A sales target tracker for five salesmen with daily entry, achievement percentage and a bar chart.'], ['Fee register', 'A school fee register: students, monthly fee, paid and pending list, with search.'], ['Booking diary', 'An appointment diary for a clinic with a day view, add and cancel, and no clashing times.']];
const EDITS = ['Change the application theme', 'Add a dashboard with summary figures', 'Add charts', 'Add CSV export', 'Create a login page screen that explains it needs a server', 'Improve the layout on mobile phones'];
const faqs = [
  ['Can I generate an app with AI today?', 'Not yet unless the page shows your generation count. AI generation needs the site\'s account server and an AI provider key. Demonstrations, code editing, preview, version history and ZIP export work without them.'],
  ['Where are my projects kept?', 'In this browser on this device only. Clearing browser data deletes them, so download a ZIP of anything you want to keep.'],
  ['Is generated code safe?', 'The preview runs it in a sandbox that cannot read this website\'s data and is not given network access. Read any code before using it with real information, and do not put passwords or keys in it.'],
  ['What kind of applications can it make?', 'Applications built from HTML, CSS and JavaScript that run in a browser. It does not host databases, sign-ins or payments for them.']
];
const options = list => list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
const chip = (attr, value, text) => `<button type="button" class="st-btn st-chip" ${attr}="${esc(value)}">${text}</button>`;

const ico = d => `<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const I = {
  play: ico('<path d="M7 5l12 7-12 7z"/>'), plus: ico('<path d="M12 5v14M5 12h14"/>'), spark: ico('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
  desk: ico('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'), tab: ico('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>'), phone: ico('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
  run: ico('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>'), out: ico('<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'), zip: ico('<path d="M12 3v12M7 11l5 5 5-5M5 21h14"/>')
};
const stat = (id, label, value) => `<div class="st-stat"><span>${label}</span><b id="${id}">${value}</b></div>`;
const step = (n, h, t) => `<li><i>${n}</i><div><b>${h}</b><span>${t}</span></div></li>`;
const plan = (cls, name, big, items) => `<div class="st-plan ${cls}"><h3>${name}</h3><p class="st-big">${big}</p><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div>`;

const main = `<div class="st">
<div class="st-wrap">
<header class="st-hero">
<div><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">AI App Studio</li></ol></nav>
<p class="st-kicker">${I.spark} GM Software Studio</p>
<h1>GM AI Software <b>&amp; App Studio</b></h1>
<p class="st-lead">Open a working business app, change its code, preview it on any screen size and take the files with you. AI generation from a description is coming.</p>
<div class="st-row"><button type="button" class="st-btn gold big" id="st-hero-demo">${I.play} Try a live demo app</button><button type="button" class="st-btn big" id="st-blank">${I.plus} New blank project</button></div>
<ul class="st-facts"><li>No sign-up for demos and editing</li><li>Projects stay in your browser</li><li>Download as ZIP</li></ul></div>
<div class="st-art" aria-hidden="true"><div class="st-win"><div class="st-winbar"><i></i><i></i><i></i><span>preview</span></div><div class="st-winbody"><div class="st-mkpi"><i></i><i></i><i></i></div><div class="st-mbars"><i style="height:42%"></i><i style="height:68%"></i><i style="height:55%"></i><i style="height:84%"></i><i style="height:63%"></i><i style="height:96%"></i></div><div class="st-mrows"><i></i><i></i><i></i></div></div></div><div class="st-code-chip"><span>&lt;app&gt;</span><em></em><em></em><em></em></div></div>
</header>

<div class="st-stats">${stat('st-s-demos', 'Demo apps', '6')}${stat('st-s-projects', 'Your projects', '0')}${stat('st-s-versions', 'Saved versions', '0')}${stat('st-s-ai', 'AI generation', 'Coming soon')}</div>
<nav class="st-jump" aria-label="On this page"><a href="#st-demos-sec">Demo apps</a><a href="#st-workspace">Workspace</a><a href="#st-builder">AI builder</a><a href="#st-mine">My Projects</a><a href="#st-faq">Questions</a></nav>

<section id="st-demos-sec" aria-labelledby="st-h-demos"><div class="st-head"><h2 id="st-h-demos">Start from a working app</h2><p class="muted">Six demonstrations with made-up data. Opening one uses no AI generations.</p></div><div class="st-cards st-gallery" id="st-demos"></div></section>

<section aria-label="Workspace">
<div class="st-head"><h2>Workspace</h2><p class="st-status" id="st-status" role="status" aria-live="polite"></p></div>
<div class="st-tabs" role="group" aria-label="Workspace panel"><button type="button" class="st-btn" data-show="chat" aria-pressed="false">Requests</button><button type="button" class="st-btn" data-show="preview" aria-pressed="true">Preview</button><button type="button" class="st-btn" data-show="code" aria-pressed="false">Code</button></div>
<div class="st-shell"><div class="st-titlebar"><span class="st-dots" aria-hidden="true"><i></i><i></i><i></i></span><b id="st-name">No project open</b><span class="st-tag" id="st-badge"></span><span class="st-state" id="st-state">No preview</span></div>
<div class="st-space" id="st-workspace" data-panel="preview">
<div class="st-panel st-chatpanel"><h3>Requests and build steps</h3><ul id="st-chat" aria-live="polite"></ul><label for="st-instruction">Change the open project</label><textarea id="st-instruction" rows="3" maxlength="4000" placeholder="Say what to change"></textarea><div class="st-row">${EDITS.map(e => chip('data-instruction', e, e.replace(' screen that explains it needs a server', ''))).join('')}</div><button type="button" class="st-btn gold" id="st-edit" disabled>${I.spark} Apply with AI</button></div>
<button type="button" class="st-split" id="st-split-left" aria-label="Resize requests panel with left and right arrows"></button>
<div class="st-panel st-previewpanel">
<div class="st-toolbar"><div class="st-seg" role="group" aria-label="Preview size"><button type="button" class="st-btn" data-device="desktop" aria-pressed="true" title="Desktop">${I.desk}<span>Desktop</span></button><button type="button" class="st-btn" data-device="tablet" aria-pressed="false" title="Tablet">${I.tab}<span>Tablet</span></button><button type="button" class="st-btn" data-device="mobile" aria-pressed="false" title="Mobile">${I.phone}<span>Mobile</span></button></div><div class="st-row"><button type="button" class="st-btn" id="st-refresh">${I.run} Refresh</button><button type="button" class="st-btn" id="st-newtab">${I.out} New tab</button></div></div>
<div class="st-stage" id="st-stage" data-device="desktop"><iframe id="st-frame" title="Application preview" sandbox="allow-scripts allow-forms allow-modals allow-downloads"></iframe><div class="st-empty" id="st-empty"><b>Nothing open yet</b><span>Pick a demo app above, or start a blank project.</span></div></div>
<div class="st-errwrap" id="st-errwrap" hidden><div class="st-row" style="justify-content:space-between"><b>Preview errors</b><button type="button" class="st-btn" id="st-fix">Ask AI to fix</button></div><ul id="st-errors"></ul></div></div>
<button type="button" class="st-split" id="st-split-right" aria-label="Resize code panel with left and right arrows"></button>
<div class="st-panel st-codepanel"><h3>Project files</h3><div id="st-files" role="group" aria-label="Files"></div><textarea id="st-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code"></textarea><div class="st-actions"><button type="button" class="st-btn gold" id="st-apply">${I.play} Save and run</button><button type="button" class="st-btn" id="st-zip">${I.zip} ZIP</button><button type="button" class="st-btn" id="st-onefile">This file</button><button type="button" class="st-btn" id="st-single">Single HTML</button></div><details><summary>Version history</summary><ul id="st-versions"></ul></details></div>
</div></div></section>

<section class="st-glass st-builder" id="st-builder" aria-labelledby="st-h-ai"><div class="st-head"><h2 id="st-h-ai">${I.spark} AI app builder</h2><span class="st-tag" id="st-aitag">Coming soon</span></div>
<ol class="st-steps">${step(1, 'Describe', 'Say what your business needs')}${step(2, 'Generate', 'The server builds the files')}${step(3, 'Preview and change', 'Check it, then ask for edits')}</ol>
<label for="st-prompt">Describe the application you want</label><textarea id="st-prompt" rows="3" maxlength="4000" placeholder="For example: a stock app for my shop with low-stock warnings"></textarea>
<div class="st-row" style="margin-top:8px">${EXAMPLES.map(([t, p]) => chip('data-example', p, t)).join('')}</div>
<div class="st-selects"><div><label for="st-category">Application type</label><select id="st-category">${options(CATEGORIES)}</select></div><div><label for="st-framework">Framework</label><select id="st-framework"><option>HTML, CSS and JavaScript</option></select></div><div><label for="st-design">Design preference</label><select id="st-design">${options(DESIGNS)}</select></div></div>
<div class="st-row"><button type="button" class="st-btn gold big" id="st-generate" disabled>${I.spark} Generate Application</button><span class="muted" id="st-usage"></span></div>
<p class="st-note" id="st-ainote" hidden></p><div class="st-progress" id="st-progress" hidden></div>
<noscript><p class="st-note">The studio needs JavaScript.</p></noscript></section>

<section id="st-mine" aria-labelledby="st-h-mine"><div class="st-head"><h2 id="st-h-mine">My Projects</h2><p class="muted">Saved in this browser on this device only.</p></div><div class="st-cards" id="st-library"></div></section>
<section aria-labelledby="st-h-plans"><div class="st-head"><h2 id="st-h-plans">Planned AI allowances</h2><p class="muted">These apply once AI generation is switched on. No payment is taken and no price has been set.</p></div><div class="st-plans">${plan('', 'Free', '3 <small>AI generations a month</small>', ['Signed-in members with a verified email', 'Demos, editor, preview and ZIP stay free', 'Limit counted by the server'])}${plan('premium', 'Premium', '100 <small>AI generations a month</small>', ['Members approved by the site owner', 'Each AI build or edit uses one generation', 'Limit counted by the server'])}</div></section>
<section class="st-glass" id="st-faq"><h2>Questions</h2>${faqHtml(faqs)}</section>
</div>
<dialog id="st-upgrade" aria-labelledby="st-up-title"><h2 id="st-up-title">Monthly limit reached</h2><p>You have used all your AI generations for this month. Your projects stay available to edit and download.</p><p>Premium membership includes more generations and is approved by the site owner.</p><div class="st-row"><a class="st-btn gold" href="../premium/">See Premium</a><button type="button" class="st-btn" id="st-upgrade-close">Close</button></div></dialog>
</div>`;

const extraHead = '<link rel="stylesheet" href="../assets/css/studio.css?v=00000000">\n';
buildPage({ slug, title, desc, ld: [faqLd(faqs)], main, extraHead, ads: false });

const file = ROOT + slug + '/index.html';
let h = fs.readFileSync(file, 'utf8');
const swap = (re, to, what) => { if (!re.test(h)) throw new Error('not found: ' + what); h = h.replace(re, to); };
swap(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, `<meta http-equiv="Content-Security-Policy" content="${CSP}">`, 'CSP');
swap(/<body /, '<body data-no-track ', 'body');
swap(/<!-- translate:start -->[\s\S]*?<!-- translate:end -->\n?/, '', 'translate block');
swap(/<li><a href="[^"]*#cookie-settings" data-open-consent>Cookie settings<\/a><\/li>/, '', 'cookie settings link');
h = h.replace(/\s*<script src="[^"]*assets\/js\/pwa\.js[^"]*"[^>]*><\/script>/g, '').replace(/<meta name="google-adsense-account"[^>]*>/g, '').replace(/<link rel="(?:preconnect|dns-prefetch)" href="https:[^>]*>\n?/g, '');
swap(/(<script src="\.\.\/assets\/js\/core\.js[^"]*" defer><\/script>)/, '$1' + ['account-config.js', 'studio/core.js', 'studio/demos.js', 'studio/app.js'].map(s => `<script src="../assets/js/${s}?v=00000000" defer></script>`).join(''), 'core.js tag');
const banned = h.match(/adsbygoogle|googlesyndication|googletagmanager|google-analytics|translate\.google|data-open-consent|class="ad-slot|<(?:script|img|iframe)[^>]+src="(?:https?:)?\/\/|<link[^>]+rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/);
if (banned) throw new Error('third-party or ad code left on the studio page: ' + banned[0]);
const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) throw new Error('duplicate ids: ' + dup.join(', '));
fs.writeFileSync(file, h, 'utf8');

// full-screen preview: reads the project from this browser and runs it in the same sandbox, never directly in this website's origin
fs.mkdirSync(ROOT + slug + '/preview', { recursive: true });
fs.writeFileSync(ROOT + slug + '/preview/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="robots" content="noindex, nofollow">
<title>Project preview | GM AI App Studio</title>
<style>html,body{margin:0;height:100%;font-family:system-ui,sans-serif}iframe{width:100%;height:100%;border:0}p{padding:24px}</style>
</head>
<body>
<script src="../../assets/js/studio/core.js?v=00000000"></script>
<script>
(function () {
  var p = null;
  try { p = (JSON.parse(localStorage.getItem('niazi.studio.projects')) || []).filter(function (x) { return x.id === decodeURIComponent(location.hash.slice(1)); })[0]; } catch (e) {}
  if (!p) { var t = document.createElement('p'); t.textContent = 'This project is not saved in this browser. Go back to the studio and open it again.'; document.body.appendChild(t); return; }
  var f = document.createElement('iframe'); f.title = p.name; f.setAttribute('sandbox', Studio.SANDBOX); f.srcdoc = Studio.assemble(p.files, true); document.body.appendChild(f);
})();
</script>
</body>
</html>
`, 'utf8');
console.log('built /' + slug + '/', h.length, 'bytes');

for (const name of ['sitemap.xml', 'sitemap-pages.xml']) {
  let s = fs.readFileSync(ROOT + name, 'utf8');
  if (!s.includes('/ai-app-studio/<')) { s = s.replace('</urlset>', '<url><loc>https://gmtoolshub.com/ai-app-studio/</loc><lastmod>2026-12-08</lastmod></url>\n</urlset>'); fs.writeFileSync(ROOT + name, s, 'utf8'); }
}
