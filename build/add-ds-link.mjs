// Loads the GM design system (assets/css/gm-ds.css) after gm-v2.css on every page that has it, and preloads Inter instead of Plus Jakarta Sans.
// Re-runnable. Run bump.py afterwards.
import fs from 'fs';
import { execSync } from 'child_process';
const R = 'D:/GM_Claude/';
const list = execSync('git ls-files -co --exclude-standard "*.html"', { cwd: R, encoding: 'utf8', maxBuffer: 1 << 24 }).split('\n').filter(Boolean);
let added = 0, fonts = 0;
for (const f of list) {
  if (!fs.existsSync(R + f) || /^(backend|products|node_modules)\//.test(f)) continue;
  let h = fs.readFileSync(R + f, 'utf8'), o = h;
  const m = h.match(/<link rel="stylesheet" href="((?:\.\.\/)*|\.\/)assets\/css\/gm-v2\.css(\?v=[0-9a-f]{8})?">/);
  if (!m) continue;
  if (!h.includes('assets/css/gm-ds.css')) { h = h.replace(m[0], m[0] + `<link rel="stylesheet" href="${m[1]}assets/css/gm-ds.css?v=00000000">`); added++; }
  const before = h;
  h = h.replace(/(<link rel="preload" href="(?:\.\.\/)*(?:\.\/)?assets\/fonts\/)plus-jakarta-sans\.woff2(" as="font")/, '$1inter.woff2$2');
  if (h !== before) fonts++;
  if (h !== o) fs.writeFileSync(R + f, h, 'utf8');
}
console.log('design system linked on', added, 'pages; font preload switched on', fonts);
