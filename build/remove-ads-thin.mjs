// Removes the AdSense loader (and its consent flag script) from thin and utility pages. Keeps the google-adsense-account meta tag.
// Owner authorised 2026-12-02. Safe to re-run.
import fs from 'fs';
const P = ['inspiration','partners','membership','academy','academy/javascript-basics','academy/javascript-dom','academy/css-basics','academy/git-and-github-pages','academy/html-basics','academy/prompt-writing-for-work','assistant','media-kit','developer-playground','contact','affiliate-disclosure','security','updates','tech-briefing','advertise','get-expert-help','rates','convert','portfolio','electricity','shop','tools/random-number-generator','tools/stopwatch','tools/world-clock','tools/unit-converter','tools/qr-code-scanner','tools/pdf-merge-split'];
let n = 0;
for (const d of P) { const f = 'D:/GM_Claude/' + d + '/index.html'; let h = fs.readFileSync(f, 'utf8'); const o = h;
  h = h.replace(/<script>\(window\.adsbygoogle=window\.adsbygoogle\|\|\[\]\)\.requestNonPersonalizedAds=[\s\S]*?<\/script>/, '').replace(/<script async[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>/, '');
  if (h !== o) { fs.writeFileSync(f, h, 'utf8'); n++; } else console.log('unchanged', d); }
console.log('pages changed', n);
