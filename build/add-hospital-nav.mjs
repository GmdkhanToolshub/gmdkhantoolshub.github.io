// Adds "Hospital Management" to the main menu, right after AI App Studio, on every page that has the menu. Re-runnable.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const list = execSync('git ls-files -co --exclude-standard "*.html"', { cwd: R, encoding: 'utf8', maxBuffer: 1 << 24 }).split('\n').filter(Boolean);
const AFTER = /(<li><a class="nav-link" href="([^"]*)ai-app-studio\/"[^>]*>AI App Studio<\/a><\/li>)(?!<li><a class="nav-link" href="[^"]*hospital-management\/")/;
let added = 0, already = 0;
for (const f of list) {
  if (!fs.existsSync(R + f) || /^(backend|products)\//.test(f)) continue;
  const h = fs.readFileSync(R + f, 'utf8');
  if (/<li><a class="nav-link" href="[^"]*hospital-management\/"/.test(h)) { already++; continue; }
  if (!AFTER.test(h)) continue;
  const current = f === 'hospital-management/index.html' ? ' aria-current="page"' : '';
  fs.writeFileSync(R + f, h.replace(AFTER, (m, li, up) => `${li}<li><a class="nav-link" href="${up}hospital-management/"${current}>Hospital Management</a></li>`), 'utf8');
  added++;
}
console.log('menu item added to', added, 'pages; already there on', already);
