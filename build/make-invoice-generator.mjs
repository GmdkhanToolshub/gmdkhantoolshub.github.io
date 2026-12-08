// Builds /invoice-generator/ with the site's header and footer. Safe to re-run; run bump.py afterwards.
// People type customer and payment details here, so the page carries NO ads, NO analytics and NO translate
// links, and its Content-Security-Policy blocks other sites' scripts and all script data requests.
import fs from 'fs';
import { buildPage, faqLd, faqHtml, ROOT } from './page-shell.mjs';

const slug = 'invoice-generator';
const title = 'Free Invoice Generator: Make and Save as PDF | GM Tools Hub';
const desc = 'Free invoice maker with your logo, discount, tax and balance due. Print or save as PDF. No sign-up; what you type stays in your browser.';
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; frame-src 'none'; media-src 'none'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const faqs = [
  ['How do I save the invoice as a PDF?', 'Press “Print or save as PDF”, then choose “Save as PDF” as the printer in the window that opens. The wording differs between browsers and phones.'],
  ['Is anything I type sent anywhere?', 'No. The page works in your browser and does not send what you type. If you tick “Remember my business details”, they are kept only in this browser until you untick it or clear your browser data.'],
  ['Is this a tax or FBR digital invoice?', 'No. It makes an ordinary invoice document. It does not connect to any tax authority and does not create an FBR invoice number or QR code. Sales-tax-registered businesses should use their approved system for tax invoices.'],
  ['Is it free?', 'Yes, with no sign-up and no watermark.']
];
const input = (id, label, extra = '') => `<label class="ig-f">${label}<input id="${id}" autocomplete="off" ${extra}></label>`;
const area = (id, label, hint) => `<label class="ig-f">${label}<textarea id="${id}" rows="3" maxlength="600" placeholder="${hint}"></textarea></label>`;
const main = `<section class="page-hero"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Invoice Generator</li></ol></nav><h1>Free <span class="gradient-text">Invoice Generator</span></h1><p class="lead">Fill in the form, check the preview, then print or save it as a PDF. No sign-up and no watermark.</p></div></section>
<section class="section ig-section"><div class="container ig-wrap">
<form class="ig-card ig-noprint" id="form" novalidate><h2>Your business and customer</h2>
<div class="ig-grid">${input('from-name', 'Your business name', 'maxlength="100"')}${area('from-details', 'Your address and phone', 'Address, phone, email')}${input('to-name', 'Customer name', 'maxlength="100"')}${area('to-details', 'Customer address and phone', 'Address, phone')}</div>
<label class="ig-check"><input type="checkbox" id="keep"> Remember my business details, currency and payment details in this browser</label>
<div class="ig-grid">${input('number', 'Invoice number', 'maxlength="30" value="INV-001"')}${input('date', 'Invoice date', 'type="date"')}${input('due', 'Due date (optional)', 'type="date"')}<label class="ig-f">Currency<select id="currency"><option>PKR</option><option>USD</option><option>AED</option><option>SAR</option><option>GBP</option><option>EUR</option></select></label><label class="ig-f">Logo (optional, up to 1 MB)<input type="file" id="logo" accept="image/png,image/jpeg,image/webp"></label></div>
<h2>Items</h2><div id="items"></div><p><button type="button" class="btn btn-ghost btn-sm" id="add">Add another item</button></p>
<div class="ig-grid">${input('discount', 'Discount %', 'inputmode="decimal" maxlength="6"')}${input('tax', 'Tax % (if it applies to you)', 'inputmode="decimal" maxlength="6"')}${input('other', 'Delivery or other charges', 'inputmode="decimal" maxlength="15"')}${input('paid', 'Amount already paid', 'inputmode="decimal" maxlength="15"')}</div>
<div class="ig-grid">${area('pay', 'Payment details (optional)', 'How the customer should pay you')}${area('notes', 'Notes (optional)', 'Terms or a thank you')}</div>
<p class="ig-err" id="err" role="alert"></p>
<div class="btn-row"><button type="button" class="btn btn-primary" id="print">Print or save as PDF</button><button type="button" class="btn btn-ghost" id="sample">Fill a sample</button><button type="button" class="btn btn-ghost" id="clear">Clear</button></div>
<noscript><p class="ig-err">The invoice generator needs JavaScript.</p></noscript></form>
<div><h2 class="ig-noprint">Preview</h2><div class="ig-paper" id="paper">
<div class="ig-top"><div><img class="ig-logo" id="p-logo" alt="Business logo" hidden><div id="p-from"></div></div><div><h2>INVOICE</h2><div id="p-meta"></div></div></div>
<div class="ig-to"><small>Bill to</small><div id="p-to"></div></div>
<p class="ig-cur" id="p-cur"></p><table><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody id="p-items"></tbody></table>
<div class="ig-totals" id="p-totals"></div>
<div class="ig-foot"><div id="p-pay"></div><div id="p-notes"></div></div>
</div></div>
<div class="ig-card ig-noprint"><h2>Keeping track of who has paid?</h2><p>The Invoice Generator &amp; Payment Tracker is a paid Excel workbook that makes invoices and keeps track of payments. See what it includes before deciding.</p><div class="btn-row"><a class="btn btn-primary" href="../shop/invoice-payment-tracker/">See the Excel workbook</a></div></div>
<div class="ig-noprint"><h2>Good to know</h2><p>Check every figure before you send an invoice. Tax rules differ by country and business, so enter only a tax rate that applies to you. This tool keeps no copy of your invoices: save the PDF.</p><h2>Questions</h2>${faqHtml(faqs)}</div>
</div></section>`;

const extraHead = '<link rel="stylesheet" href="../assets/css/invoice-generator.css?v=00000000">\n';
buildPage({ slug, title, desc, ld: [faqLd(faqs)], main, extraHead, ads: false });

const file = ROOT + slug + '/index.html';
let h = fs.readFileSync(file, 'utf8');
const swap = (re, to, what) => { if (!re.test(h)) throw new Error('not found: ' + what); h = h.replace(re, to); };
swap(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, `<meta http-equiv="Content-Security-Policy" content="${CSP}">`, 'CSP');
swap(/<body /, '<body data-no-track ', 'body');
swap(/<!-- translate:start -->[\s\S]*?<!-- translate:end -->\n?/, '', 'translate block');
swap(/<li><a href="[^"]*#cookie-settings" data-open-consent>Cookie settings<\/a><\/li>/, '', 'cookie settings link');
h = h.replace(/\s*<script src="[^"]*assets\/js\/pwa\.js[^"]*"[^>]*><\/script>/g, '').replace(/<meta name="google-adsense-account"[^>]*>/g, '').replace(/<link rel="(?:preconnect|dns-prefetch)" href="https:[^>]*>\n?/g, '');
swap(/(<script src="\.\.\/assets\/js\/core\.js[^"]*" defer><\/script>)/, '$1' + ['invoice-generator/core.js', 'invoice-generator/page.js'].map(s => `<script src="../assets/js/${s}?v=00000000" defer></script>`).join(''), 'core.js tag');

const banned = h.match(/adsbygoogle|googlesyndication|googletagmanager|google-analytics|translate\.google|data-open-consent|class="ad-slot|<(?:script|img|iframe)[^>]+src="(?:https?:)?\/\/|<link[^>]+rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/);
if (banned) throw new Error('third-party or ad code left on the invoice page: ' + banned[0]);
const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) throw new Error('duplicate ids: ' + dup.join(', '));
fs.writeFileSync(file, h, 'utf8');
console.log('built /' + slug + '/', h.length, 'bytes');

// sitemaps
for (const name of ['sitemap.xml', 'sitemap-pages.xml']) {
  let s = fs.readFileSync(ROOT + name, 'utf8');
  if (!s.includes('/invoice-generator/<')) { s = s.replace('</urlset>', '<url><loc>https://gmtoolshub.com/invoice-generator/</loc><lastmod>2026-12-08</lastmod></url>\n</urlset>'); fs.writeFileSync(ROOT + name, s, 'utf8'); }
}
