// Adds "AI App Studio" to the main menu, right after Solutions, on every page that has the menu. Re-runnable.
// Rerun after any script rebuilds pages.
import fs from 'fs';
import { execSync } from 'child_process';
const R = 'D:/GM_Claude/';
const list = execSync('git ls-files -co --exclude-standard "*.html"', { cwd: R, encoding: 'utf8', maxBuffer: 1 << 24 }).split('\n').filter(Boolean);
const SOLUTIONS = /(<li><a class="nav-link" href="([^"]*)solutions\/"[^>]*>Solutions<\/a><\/li>)(?!<li><a class="nav-link" href="[^"]*ai-app-studio\/")/;
let added = 0, already = 0;
for (const f of list) {
  if (!fs.existsSync(R + f)) continue;
  const h = fs.readFileSync(R + f, 'utf8');
  if (/<li><a class="nav-link" href="[^"]*ai-app-studio\/"/.test(h)) { already++; continue; }
  if (!SOLUTIONS.test(h)) continue;
  const current = f === 'ai-app-studio/index.html' ? ' aria-current="page"' : '';
  fs.writeFileSync(R + f, h.replace(SOLUTIONS, (m, li, up) => `${li}<li><a class="nav-link" href="${up}ai-app-studio/"${current}>AI App Studio</a></li>`), 'utf8');
  added++;
}
console.log('menu item added to', added, 'pages; already there on', already);
