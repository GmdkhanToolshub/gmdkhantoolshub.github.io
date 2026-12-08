// Adds one short link to the Distributor Claim Checker on related pages. Re-runnable.
// Rerun after make-sheet-checker.mjs or add-service-links.mjs rebuilds one of these pages.
import fs from 'fs';
const R = 'D:/GM_Claude/';
const PAGES = {
  'spreadsheet-checker': 'Checking distributor claims against sales?',
  'solutions/sales-operations': 'Want to look at distributor claims yourself first?',
  'blog/check-distributor-sales-file': 'Also checking distributor claims?'
};
for (const [dir, lead] of Object.entries(PAGES)) {
  const file = R + dir + '/index.html';
  if (!fs.existsSync(file)) { console.log('missing', dir); continue; }
  const up = '../'.repeat(dir.split('/').length);
  const block = `<!-- gm:claim:start --><section class="section" style="padding-top:0" aria-label="Related tool"><div class="container prose" style="max-width:860px"><p><strong>${lead}</strong> The free <a href="${up}claim-checker/">Distributor Claim Checker</a> compares a claims sheet with a sales sheet in your browser and lists the rows to look at.</p></div></section><!-- gm:claim:end -->\n`;
  const h = fs.readFileSync(file, 'utf8').replace(/<!-- gm:claim:start -->[\s\S]*?<!-- gm:claim:end -->\r?\n?/g, '');
  const at = h.indexOf('</main>');
  if (at < 0) { console.log('no main', dir); continue; }
  fs.writeFileSync(file, h.slice(0, at) + block + h.slice(at), 'utf8');
  console.log('linked from', dir);
}
