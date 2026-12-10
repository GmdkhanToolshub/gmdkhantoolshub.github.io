// Builds /ai-app-studio/ and its full-screen preview page. Safe to re-run; run bump.py afterwards.
// The studio holds visitors' own code, so it carries NO ads, NO analytics and NO translate links.
// If assets/js/account-config.js gets an apiBase, rebuild: the page policy then allows that one address.
import fs from 'fs';
import { buildPage, esc, faqLd, faqHtml, ROOT } from './page-shell.mjs';
import { createRequire } from 'module';
const require = createRequire(ROOT + 'build/x.js');
const DEMOS = require(ROOT + 'assets/js/studio/demos.js');

const slug = 'ai-app-studio';
const title = 'GM AI App Studio: Six Business App Demos You Can Edit and Download';
const desc = 'Preview six working demo apps (CRM, sales, inventory, HR, analytics, portfolio), change their code in your browser and download them as a ZIP. Free.';
const apiBase = (fs.readFileSync(ROOT + 'assets/js/account-config.js', 'utf8').match(/apiBase:\s*'([^']*)'/) || [])[1] || '';
const connect = apiBase ? new URL(apiBase).origin : "'none'";
const CSP = `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src ${connect}; frame-src 'none'; media-src 'none'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`;

const CATEGORIES = [['business', 'Business management'], ['crm', 'CRM application'], ['inventory', 'Inventory management'], ['hr', 'HR management'], ['sales', 'Sales and distribution'], ['bi', 'Business intelligence dashboard'], ['finance', 'Finance and accounting tool'], ['website', 'Website'], ['education', 'Educational application'], ['productivity', 'Productivity application'], ['mobile', 'Mobile-friendly web app'], ['custom', 'Custom software']];
const DESIGNS = [['navy-gold', 'Navy and gold'], ['light', 'Light'], ['dark', 'Dark'], ['colourful', 'Colourful'], ['minimal', 'Minimal']];
const EXAMPLES = [['Stock list', 'An inventory app for a small shop: add items, record stock in and out, show low stock and export CSV.'], ['Sales targets', 'A sales target tracker for five salesmen with daily entry, achievement percentage and a bar chart.'], ['Fee register', 'A school fee register: students, monthly fee, paid and pending list, with search.'], ['Booking diary', 'An appointment diary for a clinic with a day view, add and cancel, and no clashing times.']];
const EDITS = ['Change the application theme', 'Add a dashboard with summary figures', 'Add charts', 'Add CSV export', 'Create a login page screen that explains it needs a server', 'Improve the layout on mobile phones'];
const FILTERS = [['all', 'All demos'], ['selling', 'Sales and customers'], ['operations', 'Stock and staff'], ['reports', 'Reporting'], ['website', 'Website']];

// Written from what each demonstration actually does (see assets/js/studio/demos.js). Keep the two in step.
const INFO = {
  crm: { group: 'selling', for: 'Small sales teams and freelancers who follow up leads in a notebook or chat.',
    about: 'A one-screen lead tracker. Each lead has a company name, a value and a stage: New, Contacted, Proposal or Won. Three totals at the top show how many leads are open, what the open pipeline is worth and what has been won.',
    can: ['Add a lead with a company name and value', 'Move a lead to the next stage with one button', 'Remove a lead after it is won', 'See pipeline and won totals update at once'],
    use: 'A freelancer with a dozen enquiries can see which proposals are waiting and how much money is still undecided before planning the week.',
    next: 'For real use it needs saved data, a follow-up date on each lead and a sign-in so only your team sees it.',
    related: [['tools/profit-margin-calculator/', 'Profit margin calculator'], ['blog/prepare-lists-for-new-software/', 'Preparing lists for new software']] },
  sales: { group: 'selling', for: 'Sales officers and supervisors who report target against achievement by area.',
    about: 'Three areas, each with a target and an achieved figure. The screen shows total target, total achieved, achievement percentage and a bar for each area.',
    can: ['Record a sale against North, South or Central', 'Watch the percentage and bars change', 'Export area, target and achieved as a CSV file'],
    use: 'A supervisor can enter the day\'s orders and see which area is behind before the morning call.',
    next: 'For real use it needs your own areas and targets, saved daily entries and a date filter.',
    related: [['tools/sales-target-calculator/', 'Sales target calculator'], ['blog/sales-performance-dashboard-measures/', 'Sales dashboard measures'], ['shop/sales-target-tracker/', 'Sales target Excel tracker']] },
  inventory: { group: 'operations', for: 'Shops and small stores that count stock by hand.',
    about: 'A stock list with quantity and unit cost for each item. It totals the number of items, the value of stock at cost and how many items are low (fewer than 10 units).',
    can: ['Add an item with quantity and unit cost', 'Add or remove one unit at a time', 'See low items flagged in red', 'Check the total value of stock'],
    use: 'Before ordering from a supplier, a shopkeeper can see which lines have dropped below ten and what the shelf is worth.',
    next: 'For real use it needs saved data, a stock movement history, supplier details and a reorder level per item.',
    related: [['blog/inventory-management-using-excel/', 'Inventory management in Excel'], ['shop/inventory-sales-tracker/', 'Inventory Excel tracker'], ['invoice-generator/', 'Free invoice generator']] },
  hr: { group: 'operations', for: 'Offices and warehouses that mark attendance on paper.',
    about: 'A staff list with each person\'s role and whether they are present today. Totals show employees, present and absent, and a search box filters by name or role.',
    can: ['Add an employee with a role', 'Switch someone between Present and Absent', 'Search the team by name or role'],
    use: 'A branch manager can mark who has arrived and see the absent count without turning pages.',
    next: 'For real use it needs dated records, leave types, user permissions and care with personal data.',
    related: [['hcm/demo/', 'GM HCM demonstration'], ['blog/employee-attendance-productivity-tracking-excel/', 'Attendance tracking in Excel'], ['shop/hr-attendance-tracker/', 'Attendance Excel tracker']] },
  bi: { group: 'reports', for: 'Owners and analysts who want a monthly picture of revenue and cost.',
    about: 'Six months of revenue and cost with the profit worked out for each month. It shows total revenue, total cost and margin percentage, with a chart you can switch between revenue, cost and profit.',
    can: ['Switch the chart between three measures', 'Read each month in a table', 'See the overall margin percentage'],
    use: 'Changing the chart from revenue to profit shows whether a high-sales month was also a good month.',
    next: 'For real use it needs your own figures imported from a spreadsheet or accounting system and a choice of period.',
    related: [['tools/business-report-generator/', 'Business report generator'], ['blog/weighted-kpi-scorecard/', 'Weighted KPI scorecard'], ['business-calculators/', 'Business calculators']] },
  portfolio: { group: 'website', for: 'Students, freelancers and job seekers who need a simple personal page.',
    about: 'A one-page site with an About section, project cards you can filter by tag, and a message form.',
    can: ['Filter projects by All, Data or Web', 'Type a name and message and see it prepared', 'Replace the placeholder text with your own'],
    use: 'A graduate can swap in two real projects and keep the ZIP ready to put on any static web host.',
    next: 'The form does not send anything. Sending needs a server or an email service.',
    related: [['resume/', 'Resume builder'], ['tools/color-contrast-checker/', 'Colour contrast checker'], ['academy/html-basics/', 'HTML basics lesson']] }
};
for (const d of DEMOS) if (!INFO[d.id]) throw new Error('no description for demo ' + d.id);

const faqs = [
  ['What is GM AI App Studio?', 'A browser workspace for small web apps made of HTML, CSS and JavaScript. You can open a demonstration, change its code, preview it at desktop, tablet or phone width, and download the files.'],
  ['Can I generate an app with AI today?', 'Not yet unless the page shows your generation count. AI generation needs the site\'s account server and an AI provider key. Demonstrations, code editing, preview, version history and ZIP export work without them.'],
  ['Is it free?', 'Opening demonstrations, editing, previewing and downloading are free and need no account. When AI generation is switched on, free members are planned to get 3 generations a month and approved Premium members 100. No price has been set and no payment is taken.'],
  ['Where are my projects kept?', 'In this browser on this device only. Clearing browser data deletes them, so download a ZIP of anything you want to keep.'],
  ['Can I use the code in my own project?', 'The demonstration code is there for you to learn from and adapt. Test it with your own cases before you rely on it, and do not present the made-up figures as real.'],
  ['Is generated code safe?', 'The preview runs it in a sandbox that cannot read this website\'s data and is not given network access. Read any code before using it with real information, and do not put passwords or keys in it.'],
  ['What can it not do?', 'It does not host databases, sign-ins or payments, and it does not publish your app to the internet. An app that several people share needs a server.'],
  ['Does it work on a phone?', 'Yes. On narrow screens the workspace shows one panel at a time with tabs for requests, preview and code. Long editing is easier on a larger screen.']
];
const options = list => list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
const chip = (attr, value, text) => `<button type="button" class="st-btn st-chip" ${attr}="${esc(value)}">${text}</button>`;

const ico = d => `<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const I = {
  play: ico('<path d="M7 5l12 7-12 7z"/>'), plus: ico('<path d="M12 5v14M5 12h14"/>'), spark: ico('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
  desk: ico('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'), tab: ico('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>'), phone: ico('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
  run: ico('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>'), out: ico('<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'), zip: ico('<path d="M12 3v12M7 11l5 5 5-5M5 21h14"/>'),
  search: ico('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')
};
const stat = (id, label, value) => `<div class="st-stat"><span>${label}</span><b id="${id}">${value}</b></div>`;
const step = (n, h, t) => `<li><i>${n}</i><div><b>${h}</b><span>${t}</span></div></li>`;
const link = ([u, t]) => `<a href="../${u}">${t}</a>`;
const demoCard = d => { const x = INFO[d.id]; return `<article class="st-card st-demo" data-demo="${d.id}" data-group="${x.group}">
<img class="st-shot" src="../assets/img/studio/${d.id}.webp" width="960" height="600" loading="lazy" decoding="async" alt="${esc(d.name)} demonstration running, with made-up data">
<span class="st-tag">Demonstration</span><h3>${esc(d.name)}</h3><p class="st-about">${x.about}</p>
<p class="st-for"><b>Made for:</b> ${x.for}</p>
<details><summary>What you can do, and what it lacks</summary><ul class="st-can">${x.can.map(c => `<li>${c}</li>`).join('')}</ul><p><b>Example:</b> ${x.use}</p><p><b>Before real use:</b> ${x.next}</p><p class="st-rel"><b>Related:</b> ${x.related.map(link).join(' · ')}</p></details>
<div class="st-cardbtns"></div></article>`; };

const main = `<div class="st">
<div class="st-wrap">
<header class="st-hero">
<div><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">AI App Studio</li></ol></nav>
<p class="st-kicker">${I.spark} GM Software Studio</p>
<h1>Preview, edit and download <b>working business apps</b></h1>
<p class="st-lead">GM AI App Studio is a workspace in your browser. Open one of six demonstration apps, change its code, check it on desktop, tablet and phone sizes, and take the files with you. Building from a written description with AI is coming.</p>
<div class="st-row"><button type="button" class="st-btn gold big" id="st-hero-demo">${I.play} Try a live demo app</button><button type="button" class="st-btn big" id="st-blank">${I.plus} Create your own app</button></div>
<ul class="st-facts"><li>No sign-up for demos and editing</li><li>Projects stay in your browser</li><li>Download as ZIP</li></ul></div>
<div class="st-art"><figure class="st-win"><div class="st-winbar" aria-hidden="true"><i></i><i></i><i></i><span>Sales Performance Dashboard</span></div><img src="../assets/img/studio/sales.webp" width="960" height="600" alt="The sales performance demonstration: target, achieved, percentage and a bar for each area"></figure><figure class="st-mini" aria-hidden="true"><img src="../assets/img/studio/inventory.webp" width="960" height="600" alt=""></figure></div>
</header>

<div class="st-stats">${stat('st-s-demos', 'Demo apps', '6')}${stat('st-s-projects', 'Your projects', '0')}${stat('st-s-versions', 'Saved versions', '0')}${stat('st-s-ai', 'AI generation', 'Coming soon')}</div>
<nav class="st-jump" aria-label="On this page"><a href="#st-demos-sec">Demo apps</a><a href="#st-how">How it works</a><a href="#st-workspace">Workspace</a><a href="#st-guide">First-app guide</a><a href="#st-real">Before real use</a><a href="#st-faq">Questions</a></nav>

<section id="st-demos-sec" aria-labelledby="st-h-demos"><div class="st-head"><h2 id="st-h-demos">Six demonstration apps</h2><p class="muted">All names and figures are made up. Previewing or opening one uses no AI generations.</p></div>
<div class="st-find"><label class="st-search" for="st-q">${I.search}<input type="search" id="st-q" placeholder="Search demos: stock, leads, attendance…" autocomplete="off" aria-label="Search demonstration apps"></label>
<div class="st-filters" role="group" aria-label="Category">${FILTERS.map(([v, t], i) => `<button type="button" class="st-btn st-chip" data-filter="${v}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></div>
<p class="st-count muted" id="st-count" role="status" aria-live="polite"></p>
<div class="st-cards st-gallery" id="st-demos">
${DEMOS.map(demoCard).join('\n')}
</div>
<div class="st-none" id="st-none" hidden><b>No demonstration matches that search</b><p>Try a shorter word such as “stock” or “sales”, or start your own.</p><button type="button" class="st-btn gold" id="st-clear">Show all demos</button></div></section>

<section class="st-glass" id="st-how" aria-labelledby="st-h-how"><h2 id="st-h-how">How it works</h2>
<ol class="st-flow">${step(1, 'Preview', 'Press Preview on a demo to try it without saving anything.')}${step(2, 'Open a copy', 'A copy is saved in this browser and opens in the workspace.')}${step(3, 'Change the code', 'Edit HTML, CSS or JavaScript, then press Save and run.')}${step(4, 'Check three sizes', 'Switch the preview between desktop, tablet and mobile.')}${step(5, 'Download', 'Take the project as a ZIP, one file or a single HTML page.')}</ol>
<p class="muted">Every save keeps the earlier code in version history, so you can restore it if a change goes wrong.</p></section>

<section aria-label="Workspace">
<div class="st-head"><h2>Workspace</h2><p class="st-status" id="st-status" role="status" aria-live="polite"></p></div>
<div class="st-tabs" role="group" aria-label="Workspace panel"><button type="button" class="st-btn" data-show="chat" aria-pressed="false">Requests</button><button type="button" class="st-btn" data-show="preview" aria-pressed="true">Preview</button><button type="button" class="st-btn" data-show="code" aria-pressed="false">Code</button></div>
<div class="st-shell"><div class="st-titlebar"><span class="st-dots" aria-hidden="true"><i></i><i></i><i></i></span><b id="st-name">No project open</b><span class="st-tag" id="st-badge"></span><span class="st-state" id="st-state">No preview</span></div>
<div class="st-space" id="st-workspace" data-panel="preview">
<div class="st-panel st-chatpanel"><h3>Requests and build steps</h3><ul id="st-chat" aria-live="polite"></ul><label for="st-instruction">Change the open project</label><textarea id="st-instruction" rows="3" maxlength="4000" placeholder="Say what to change"></textarea><div class="st-row">${EDITS.map(e => chip('data-instruction', e, e.replace(' screen that explains it needs a server', ''))).join('')}</div><button type="button" class="st-btn gold" id="st-edit" disabled>${I.spark} Apply with AI</button></div>
<button type="button" class="st-split" id="st-split-left" aria-label="Resize requests panel with left and right arrows"></button>
<div class="st-panel st-previewpanel">
<div class="st-toolbar"><div class="st-seg" role="group" aria-label="Preview size"><button type="button" class="st-btn" data-device="desktop" aria-pressed="true" title="Desktop">${I.desk}<span>Desktop</span></button><button type="button" class="st-btn" data-device="tablet" aria-pressed="false" title="Tablet">${I.tab}<span>Tablet</span></button><button type="button" class="st-btn" data-device="mobile" aria-pressed="false" title="Mobile">${I.phone}<span>Mobile</span></button></div><div class="st-row"><button type="button" class="st-btn" id="st-refresh">${I.run} Refresh</button><button type="button" class="st-btn" id="st-newtab">${I.out} New tab</button></div></div>
<div class="st-stage" id="st-stage" data-device="desktop"><iframe id="st-frame" title="Application preview" sandbox="allow-scripts allow-forms allow-modals allow-downloads"></iframe><div class="st-empty" id="st-empty"><b>Nothing open yet</b><span>Open a copy of a demo above, or create your own app.</span></div></div>
<div class="st-errwrap" id="st-errwrap" hidden><div class="st-row" style="justify-content:space-between"><b>Preview errors</b><button type="button" class="st-btn" id="st-fix">Ask AI to fix</button></div><ul id="st-errors"></ul></div></div>
<button type="button" class="st-split" id="st-split-right" aria-label="Resize code panel with left and right arrows"></button>
<div class="st-panel st-codepanel"><h3>Project files</h3><div id="st-files" role="group" aria-label="Files"></div><textarea id="st-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code"></textarea><div class="st-actions"><button type="button" class="st-btn gold" id="st-apply">${I.play} Save and run</button><button type="button" class="st-btn" id="st-zip">${I.zip} ZIP</button><button type="button" class="st-btn" id="st-onefile">This file</button><button type="button" class="st-btn" id="st-single">Single HTML</button></div><details><summary>Version history</summary><ul id="st-versions"></ul></details></div>
</div></div></section>

<section class="st-glass st-article" id="st-guide" aria-labelledby="st-h-guide"><h2 id="st-h-guide">Make your first change in ten minutes</h2>
<p>You do not need to install anything. These steps use the Inventory demo, and the lines quoted are the ones in its files.</p>
<ol>
<li><b>Open a copy.</b> In the demo list, press <i>Open a copy</i> on Inventory Management System.</li>
<li><b>Change the colour.</b> In the code panel choose <code>style.css</code> and find <code>--brand:#202c46</code> near the top. Replace the value with <code>#0f766e</code> and press <i>Save and run</i>. The header and buttons turn teal.</li>
<li><b>Change the sample stock.</b> Choose <code>app.js</code> and find the line starting <code>let items =</code>. Each item has a name <code>n</code>, a quantity <code>q</code> and a unit cost <code>c</code>. Type three things from your own shelf.</li>
<li><b>Change the low-stock level.</b> The demo marks an item low when <code>q &lt; 10</code>. The same test appears in three places in <code>app.js</code>; change all three to <code>q &lt; 20</code> so the flag and the count agree.</li>
<li><b>Check the phone size.</b> Press <i>Mobile</i> above the preview. The table scrolls sideways inside its card.</li>
<li><b>Keep it.</b> Press <i>ZIP</i>. Unzip it and open <code>index.html</code> in your browser.</li>
</ol>
<h3>What the three files do</h3>
<div class="st-tablewrap"><table><thead><tr><th>File</th><th>Holds</th><th>Change it when</th></tr></thead><tbody><tr><td><code>index.html</code></td><td>The structure: headings, forms, tables</td><td>You want a new field or section</td></tr><tr><td><code>style.css</code></td><td>Colours, spacing and layout</td><td>You want it to look different</td></tr><tr><td><code>app.js</code></td><td>The behaviour: adding, totalling, filtering</td><td>You want it to do something different</td></tr></tbody></table></div>
<p>New to code? Start with the <a href="../academy/html-basics/">HTML basics</a> and <a href="../academy/javascript-basics/">JavaScript basics</a> lessons, or try small experiments in the <a href="../developer-playground/">Developer Playground</a>.</p></section>

<section class="st-glass st-article" id="st-real" aria-labelledby="st-h-real"><h2 id="st-h-real">From a demo to a system your business can trust</h2>
<p>A demonstration shows how a screen should behave. It is not yet business software. The demos keep their data in memory, so reloading the preview starts again. Before real records go into any app, check these points.</p>
<div class="st-tablewrap"><table><thead><tr><th>Question</th><th>Why it matters</th><th>What it needs</th></tr></thead><tbody>
<tr><td>Is the data still there tomorrow?</td><td>Orders and attendance cannot disappear on refresh</td><td>A database</td></tr>
<tr><td>Who can see it?</td><td>Salaries and customer numbers are private</td><td>Sign-in and permissions</td></tr>
<tr><td>Can two people use it?</td><td>Two phones must not keep two versions</td><td>A server</td></tr>
<tr><td>What if a device is lost?</td><td>Records may be the only copy</td><td>Backups</td></tr>
<tr><td>Who fixes it?</td><td>Tax rates, prices and staff change</td><td>A named person and a written process</td></tr></tbody></table></div>
<p>If you only need figures for one person, a well-built spreadsheet is often enough: see the <a href="../shop/">Excel templates</a>. If several people share records, <a href="../solutions/">talk to us about a proper system</a>. The article on <a href="../blog/prepare-lists-for-new-software/">preparing lists before new software</a> helps with the first step.</p></section>

<section class="st-glass st-builder" id="st-builder" aria-labelledby="st-h-ai"><div class="st-head"><h2 id="st-h-ai">${I.spark} AI app builder</h2><span class="st-tag" id="st-aitag">Coming soon</span></div>
<ol class="st-steps">${step(1, 'Describe', 'Say what your business needs')}${step(2, 'Generate', 'The server builds the files')}${step(3, 'Preview and change', 'Check it, then ask for edits')}</ol>
<label for="st-prompt">Describe the application you want</label><textarea id="st-prompt" rows="3" maxlength="4000" placeholder="For example: a stock app for my shop with low-stock warnings"></textarea>
<div class="st-row" style="margin-top:8px">${EXAMPLES.map(([t, p]) => chip('data-example', p, t)).join('')}</div>
<div class="st-selects"><div><label for="st-category">Application type</label><select id="st-category">${options(CATEGORIES)}</select></div><div><label for="st-framework">Framework</label><select id="st-framework"><option>HTML, CSS and JavaScript</option></select></div><div><label for="st-design">Design preference</label><select id="st-design">${options(DESIGNS)}</select></div></div>
<div class="st-row"><button type="button" class="st-btn gold big" id="st-generate" disabled>${I.spark} Generate Application</button><span class="muted" id="st-usage"></span></div>
<p class="st-note" id="st-ainote" hidden></p><div class="st-progress" id="st-progress" hidden></div>
<noscript><p class="st-note">The studio needs JavaScript.</p></noscript></section>

<section id="st-mine" aria-labelledby="st-h-mine"><div class="st-head"><h2 id="st-h-mine">My Projects</h2><p class="muted">Saved in this browser on this device only.</p></div><div class="st-cards" id="st-library"></div></section>
<section class="st-glass" id="st-faq"><h2>Questions</h2>${faqHtml(faqs)}</section>
</div>
<dialog id="st-peek" aria-labelledby="st-peek-title"><div class="st-peekbar"><h2 id="st-peek-title">Preview</h2><div class="st-row"><button type="button" class="st-btn gold" id="st-peek-open">Open a copy</button><button type="button" class="st-btn" id="st-peek-close">Close</button></div></div><div class="st-peekbody" id="st-peek-body"></div><p class="muted">A live demonstration with made-up data. Nothing you type here is saved.</p></dialog>
<dialog id="st-upgrade" aria-labelledby="st-up-title"><h2 id="st-up-title">Monthly limit reached</h2><p>You have used all your AI generations for this month. Your projects stay available to edit and download.</p><p>Premium membership includes more generations and is approved by the site owner.</p><div class="st-row"><a class="st-btn gold" href="../premium/">See Premium</a><button type="button" class="st-btn" id="st-upgrade-close">Close</button></div></dialog>
</div>`;

const URL_ = 'https://gmtoolshub.com/' + slug + '/';
const appLd = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'GM AI App Studio', url: URL_, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any modern web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: desc };
const listLd = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Demonstration apps in GM AI App Studio', itemListElement: DEMOS.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, description: INFO[d.id].about })) };
const extraHead = '<link rel="stylesheet" href="../assets/css/studio.css?v=00000000">\n';
buildPage({ slug, title, desc, ld: [appLd, listLd, faqLd(faqs)], main, extraHead, ads: false });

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
