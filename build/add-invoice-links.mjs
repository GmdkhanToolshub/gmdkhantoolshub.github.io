// Adds one short link to the free Invoice Generator on related pages. Re-runnable.
// Rerun after another script rebuilds one of these pages.
import fs from 'fs';
const R = 'D:/GM_Claude/';
const PAGES = {
  'shop/invoice-payment-tracker': 'Only need one invoice today?',
  'tools/amount-in-words': 'Writing an invoice?',
  'free-templates': 'Need an invoice without a spreadsheet?',
  'business-calculators': 'Billing a customer?'
};
for (const [dir, lead] of Object.entries(PAGES)) {
  const file = R + dir + '/index.html';
  if (!fs.existsSync(file)) { console.log('missing', dir); continue; }
  const up = '../'.repeat(dir.split('/').length);
  const block = `<!-- gm:invoice:start --><section class="section" style="padding-top:0" aria-label="Related tool"><div class="container prose" style="max-width:860px"><p><strong>${lead}</strong> The free <a href="${up}invoice-generator/">Invoice Generator</a> works in your browser and lets you print or save the invoice as a PDF.</p></div></section><!-- gm:invoice:end -->\n`;
  const h = fs.readFileSync(file, 'utf8').replace(/<!-- gm:invoice:start -->[\s\S]*?<!-- gm:invoice:end -->\r?\n?/g, '');
  const at = h.indexOf('</main>');
  if (at < 0) { console.log('no main', dir); continue; }
  fs.writeFileSync(file, h.slice(0, at) + block + h.slice(at), 'utf8');
  console.log('linked from', dir);
}
