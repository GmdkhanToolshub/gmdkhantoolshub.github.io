// Adds "Intelligence Hub" to the main menu, before Hospital Management, on every page that has the menu. Re-runnable.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let added = 0, already = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name), rel = path.relative(R, p).replace(/\\/g, '/');
    if (/^(\.git|\.github|products|node_modules|backend|embed|scripts|build|data|assets)(\/|$)/.test(rel)) continue;
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    const before = fs.readFileSync(p, 'utf8');
    let h = before.replace(/<a class="nm-link" href="[^"]*intelligence-hub\/"><b>GM Intelligence Hub<\/b>.*?<\/a>/g, '');
    const m = h.match(/<li><a class="nav-link" href="([^"]*)hospital-management\/"/);
    if (m && !/<li><a class="nav-link" href="[^"]*intelligence-hub\/"/.test(h)) {
      const current = rel === 'intelligence-hub/index.html' ? ' aria-current="page"' : '';
      h = h.replace(m[0], () => `<li><a class="nav-link" href="${m[1]}intelligence-hub/"${current}>Intelligence Hub</a></li>` + m[0]);
    }
    if (h !== before) { fs.writeFileSync(p, h, 'utf8'); added++; } else if (m) already++;
  }
})(R);
console.log('menu updated on', added, 'pages; already right on', already);
