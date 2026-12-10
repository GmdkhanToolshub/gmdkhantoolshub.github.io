// Checks that every internal link in the header, footer and homepage points to a file that exists. node build/check-ds-links.mjs
import fs from 'fs'; import path from 'path';
import { execSync } from 'child_process';
const R = 'D:/GM_Claude/';
const list = execSync('git ls-files -co --exclude-standard "*.html"', { cwd: R, encoding: 'utf8', maxBuffer: 1 << 24 }).split('\n').filter(f => f && !/^(backend|products|node_modules)\//.test(f));
const bad = new Map(); let checked = 0;
function exists(from, href) {
  href = href.split('#')[0].split('?')[0]; if (!href) return true;
  const base = href.startsWith('/') ? R : path.dirname(R + from) + '/';
  let p = path.normalize(base + href.replace(/^\//, ''));
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
}
for (const f of list) {
  if (!fs.existsSync(R + f)) continue;
  const h = fs.readFileSync(R + f, 'utf8');
  const parts = [(h.match(/<header[\s\S]*?<\/header>/) || [''])[0], (h.match(/<footer[\s\S]*?<\/footer>/) || [''])[0]];
  if (f === 'index.html') parts.push(h.slice(h.indexOf('<main'), h.indexOf('</main>')));
  for (const part of parts) for (const m of part.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
    const href = m[1]; if (/^(https?:|mailto:|tel:|javascript:|#|data:|sms:|whatsapp:)/i.test(href) || href.startsWith('//')) continue;
    checked++; if (!exists(f, href)) { const k = href; bad.set(k, (bad.get(k) || 0) + 1); }
  }
}
console.log('internal links checked:', checked, '| missing targets:', bad.size, [...bad].slice(0, 12).map(([k, n]) => k + ' x' + n).join(' | '));
