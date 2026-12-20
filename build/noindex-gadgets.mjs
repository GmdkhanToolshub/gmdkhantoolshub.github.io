// Generic gadgets (clocks, timers, random numbers, notepad...) do not fit the site's two subjects and add little of their own.
// They stay usable but are noindex and leave the sitemap. Re-runnable.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const G = ['random-number-generator', 'world-clock', 'stopwatch', 'countdown-timer', 'digital-clock', 'alarm-clock', 'notepad', 'text-case-converter', 'base64-url-encoder', 'barcode-generator', 'pomodoro-timer', 'color-picker'];
let n = 0;
for (const s of G) {
  const f = R + 'tools/' + s + '/index.html'; let h = fs.readFileSync(f, 'utf8'), o = h;
  h = /<meta name="robots"/.test(h) ? h.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,follow">') : h.replace('</head>', '<meta name="robots" content="noindex,follow">\n</head>');
  if (h !== o) { fs.writeFileSync(f, h, 'utf8'); n++; }
}
console.log('gadget pages set to noindex:', n);
