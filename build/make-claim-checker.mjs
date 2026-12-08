// Builds /claim-checker/ with the site's header and footer. Safe to re-run; run bump.py afterwards.
// This page reads visitors' files, so it carries NO ads, NO analytics and NO translate links, and its
// Content-Security-Policy blocks other sites' scripts and all script data requests. Keep it that way:
// the build stops if any of that slips back in.
import fs from 'fs';
import { buildPage, faqLd, faqHtml, ROOT } from './page-shell.mjs';

const slug = 'claim-checker';
const title = 'Distributor Claim Checker for Excel and CSV | GM Tools Hub';
const desc = 'Free check of distributor claims against sales: repeat claims, unknown invoices, quantity and amount above sold. Your files stay in your browser.';
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; frame-src 'none'; media-src 'none'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const faqs = [
  ['Are my files uploaded?', 'No. The page reads both files in your browser and does not send them anywhere. This page carries no advertising or analytics scripts, and its security policy blocks scripts from other websites and data requests made by scripts.'],
  ['What should the two files contain?', 'Both need an invoice number column. The claims file also needs a claim amount. Item, quantity and sales amount columns allow more checks.'],
  ['Does a flag mean a claim is false?', 'No. It means the row does not agree with the sales file you gave, or repeats another row. Check the original documents before rejecting or approving anything.'],
  ['Which files work?', 'Excel .xlsx and CSV files up to 5 MB, 20,000 rows and 60 columns each. Old .xls files must be saved as .xlsx first.']
];
const drop = (side, label, hint) => `<div><label class="sc-drop" id="${side}-drop" for="${side}-file"><b>${label}</b><span>${hint}</span><input class="sc-sr" type="file" id="${side}-file" accept=".xlsx,.csv"></label><p class="small muted" id="${side}-name"></p></div>`;
const opt = (id, label) => `<label class="sc-f">${label}<select id="${id}"></select></label>`;
const side = (s, name, amount) => `<h3>${name} file</h3><div class="sc-fields">${opt(s + '-sheet', 'Sheet')}${opt(s + '-invoice', 'Invoice number')}${opt(s + '-item', 'Item')}${opt(s + '-qty', 'Quantity')}${opt(s + '-amount', amount)}</div>`;
const main = `<section class="page-hero"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Distributor Claim Checker</li></ol></nav><h1>Distributor <span class="gradient-text">Claim Checker</span></h1><p class="lead">Compare a claims sheet with a sales sheet and see which claim rows to look at before approving them. It uses fixed rules, not AI, and it does not change your files.</p></div></section>
<section class="section"><div class="container sc-wrap">
<div class="sc-card"><div class="sc-fields">${drop('claims', '1. Choose the claims file', 'Excel (.xlsx) or CSV')}${drop('sales', '2. Choose the sales file', 'Excel (.xlsx) or CSV')}</div><p class="small muted">Up to 5 MB, 20,000 rows and 60 columns each. Your files are read in your browser and are not uploaded.</p><div class="btn-row"><button type="button" class="btn btn-ghost" id="sample">Try with sample data</button><button type="button" class="btn btn-ghost" id="reset">Clear</button></div><p class="sc-err" id="err" role="alert"></p><p class="small muted" id="status" role="status" aria-live="polite"></p><p id="sample-note" hidden><strong>Sample data:</strong> every name, invoice and amount shown is made up.</p><noscript><p class="sc-err">The checker needs JavaScript.</p></noscript></div>
<div class="sc-card" id="setup" hidden><h2>Check these choices</h2>${side('claims', 'Claims', 'Claim amount')}${side('sales', 'Sales', 'Sales amount')}<div class="sc-fields" style="margin-top:14px"><label class="sc-f">Highest claim allowed (% of invoice value)<input id="limit" type="number" min="1" max="100" step="any" value="100" inputmode="decimal" style="font:inherit;padding:9px 11px;border-radius:10px;border:1.5px solid var(--border-strong);background:var(--surface);color:var(--text)"></label></div><p class="small muted">The columns were picked from your headings. Change them if they are wrong. Set the percentage to your own claim policy.</p></div>
<div id="results" hidden>
<div class="sc-card"><h2 id="headline">Results</h2><p class="small muted" id="summary"></p><div class="sc-tiles" id="tiles"></div><ul id="notes"></ul></div>
<div class="sc-card" id="listcard"><h2>Claim rows to check</h2><label class="sc-f sc-filter">Show<select id="filter"></select></label><div class="sc-scroll"><table><thead><tr><th>Row</th><th>Flag</th><th>Invoice</th><th>Item</th><th>Claim amount</th><th>Why it was flagged</th></tr></thead><tbody id="list"></tbody></table></div><p class="small muted" id="more"></p><div class="btn-row"><button type="button" class="btn btn-ghost" id="download">Download this list (CSV)</button></div></div>
<div class="sc-card"><h2>Need a deeper claim check?</h2><p>Request a quote for checking claims against your own rules, schemes and records. The link does not send your files or these results, and no payment is taken. Please do not send private details with your first message.</p><div class="btn-row"><a class="btn btn-primary" href="../services/#excel" target="_blank" rel="noopener noreferrer">Request a quote</a></div></div>
</div>
<h2>What it looks for</h2><ul><li>Claim rows that repeat the same invoice, item, quantity and amount</li><li>Invoice numbers that are not in the sales file</li><li>Items that are not on that invoice</li><li>Claimed quantity above the quantity sold, counted across claim rows</li><li>Claimed amount above your chosen share of the invoice value</li><li>Claims with no invoice number, or an empty or unreadable value</li></ul>
<h2>What it cannot do</h2><p>It compares only the two sheets you choose. It does not check scheme rules, dates, free goods, returns, credit notes, claims settled in earlier files or whether the sales file itself is correct. Item names must be written the same way in both files. A result with no flags does not prove a claim is valid. It is not an audit or accounting advice.</p>
<p>To tidy a sales sheet first, use the <a href="../spreadsheet-checker/">Spreadsheet Checker</a>.</p>
<h2>Questions</h2>${faqHtml(faqs)}</div></section>`;

const extraHead = '<link rel="stylesheet" href="../assets/css/sheet-checker.css?v=00000000">\n';
buildPage({ slug, title, desc, ld: [faqLd(faqs)], main, extraHead, ads: false });

const file = ROOT + slug + '/index.html';
let h = fs.readFileSync(file, 'utf8');
const swap = (re, to, what) => { if (!re.test(h)) throw new Error('not found: ' + what); h = h.replace(re, to); };
swap(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, `<meta http-equiv="Content-Security-Policy" content="${CSP}">`, 'CSP');
swap(/<body /, '<body data-no-track ', 'body');
swap(/<!-- translate:start -->[\s\S]*?<!-- translate:end -->\n?/, '', 'translate block');
swap(/<li><a href="[^"]*#cookie-settings" data-open-consent>Cookie settings<\/a><\/li>/, '', 'cookie settings link');
h = h.replace(/\s*<script src="[^"]*assets\/js\/pwa\.js[^"]*"[^>]*><\/script>/g, '').replace(/<meta name="google-adsense-account"[^>]*>/g, '').replace(/<link rel="(?:preconnect|dns-prefetch)" href="https:[^>]*>\n?/g, '');
swap(/(<script src="\.\.\/assets\/js\/core\.js[^"]*" defer><\/script>)/, '$1' + ['gm-lib.js', 'sheet-checker/core.js', 'sheet-checker/read-xlsx.js', 'claim-checker/core.js', 'claim-checker/page.js'].map(s => `<script src="../assets/js/${s}?v=00000000" defer></script>`).join(''), 'core.js tag');

const banned = h.match(/adsbygoogle|googlesyndication|googletagmanager|google-analytics|translate\.google|data-open-consent|class="ad-slot|<(?:script|img|iframe)[^>]+src="(?:https?:)?\/\/|<link[^>]+rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/);
if (banned) throw new Error('third-party or ad code left on the checker page: ' + banned[0]);
if (!/assets\/js\/tools-data\.js/.test(h)) throw new Error('tools-data.js missing');
const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) throw new Error('duplicate ids: ' + dup.join(', '));
fs.writeFileSync(file, h, 'utf8');
console.log('built /' + slug + '/', h.length, 'bytes');

// sitemaps
for (const name of ['sitemap.xml', 'sitemap-pages.xml']) {
  let s = fs.readFileSync(ROOT + name, 'utf8');
  if (!s.includes('/claim-checker/<')) { s = s.replace('</urlset>', '<url><loc>https://gmtoolshub.com/claim-checker/</loc><lastmod>2026-12-08</lastmod></url>\n</urlset>'); fs.writeFileSync(ROOT + name, s, 'utf8'); }
}
