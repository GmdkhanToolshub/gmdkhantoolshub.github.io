// Regroups the footer links of every page into five structured columns (Tools, Business, Learn & create, Company, Legal)
// with the brand block above. Every link is kept; the script checks that each page still has exactly the same set of links. Re-runnable.
import fs from 'fs';
import { execSync } from 'child_process';
const R = 'D:/GM_Claude/';
const list = execSync('git ls-files -co --exclude-standard "*.html"', { cwd: R, encoding: 'utf8', maxBuffer: 1 << 24 }).split('\n').filter(Boolean);
const norm = href => href.replace(/^(\.\.\/|\.\/)+/, '').replace(/^\//, '');
const BUSINESS = /^(hcm|services|solutions|gm-embed|free-templates|shop|membership|portfolio|advertise|partners|media-kit|affiliate-disclosure|pricing)\//;
const COMPANY = /^(about|contact|feedback|ur)\/$|^(about|contact)\//;
const LEGAL_COL = /^(privacy-policy|terms-and-conditions|subscription-policy|refund-policy|disclaimer|editorial-policy|cookie-policy|security)\/|#cookie-settings/;

function divEnd(h, start) { // index just after the </div> matching the <div at start
  let depth = 0; const re = /<div\b|<\/div>/g; re.lastIndex = start; let m;
  while ((m = re.exec(h))) { if (m[0] === '</div>') { if (--depth === 0) return m.index + 6; } else depth++; }
  return -1;
}
function children(h, innerStart, innerEnd) {
  const out = []; let i = innerStart;
  while (true) { const s = h.indexOf('<div', i); if (s < 0 || s >= innerEnd) break; const e = divEnd(h, s); out.push([s, e]); i = e; }
  return out;
}
const hrefsOf = s => [...s.matchAll(/href="([^"]*)"/g)].map(m => m[1]).sort();

let changed = 0, skipped = 0, problems = [];
for (const f of list) {
  if (/^(backend|products|node_modules)\//.test(f) || !fs.existsSync(R + f)) continue;
  const h = fs.readFileSync(R + f, 'utf8');
  if (h.includes('gm-foot-brand')) { skipped++; continue; }
  const gs = h.indexOf('<div class="footer-grid">'); if (gs < 0) continue;
  const ge = divEnd(h, gs), innerStart = gs + '<div class="footer-grid">'.length, innerEnd = ge - 6;
  const kids = children(h, innerStart, innerEnd);
  if (kids.length !== 4) { problems.push(f + ' has ' + kids.length + ' footer columns'); continue; }
  const brand = h.slice(kids[0][0], kids[0][1]);
  const lis = [];
  for (const k of kids.slice(1)) for (const m of h.slice(k[0], k[1]).matchAll(/<li>[\s\S]*?<\/li>/g)) lis.push(m[0]);
  const col = { tools: [], business: [], learn: [], company: [], legal: [] }, seen = new Set();
  for (const li of lis) {
    const href = norm((li.match(/href="([^"]*)"/) || [])[1] || '');
    if (seen.has(href) && href !== '') continue; seen.add(href);
    const key = LEGAL_COL.test(href) ? 'legal' : /^tools\//.test(href) || /^(convert|rates|gold-rate|silver-rate|electricity|loan-emi|salary-tax)\//.test(href) ? 'tools' : BUSINESS.test(href) ? 'business' : COMPANY.test(href) ? 'company' : 'learn';
    col[key].push(li);
  }
  const block = (title, items) => `<div><p class="footer-h">${title}</p><ul>${items.join('')}</ul></div>`;
  const newBrand = `<div class="gm-foot-brand">${brand.replace(/^<div>/, '<div class="gm-foot-id">')}</div>`;
  const grid = `<div class="footer-grid">\n${block('Tools', col.tools)}\n${block('Business', col.business)}\n${block('Learn &amp; create', col.learn)}\n${block('Company', col.company)}\n${block('Legal', col.legal)}\n</div>`;
  const out = h.slice(0, gs) + newBrand + '\n' + grid + h.slice(ge);
  // safety: the same links before and after, within the footer
  const a = hrefsOf(h.slice(gs, ge)).filter((x, i, arr) => arr.indexOf(x) === i), b = hrefsOf(out.slice(gs, gs + newBrand.length + 1 + grid.length)).filter((x, i, arr) => arr.indexOf(x) === i);
  if (JSON.stringify(a) !== JSON.stringify(b)) { if (process.env.DBG === f) console.log('lost', a.filter(x => !b.includes(x)), 'new', b.filter(x => !a.includes(x))); problems.push(f + ' links differ'); continue; }
  fs.writeFileSync(R + f, out, 'utf8'); changed++;
}
console.log('footer regrouped on', changed, 'pages; already done', skipped, '; problems', problems.length, problems.slice(0, 5).join(' | '));
