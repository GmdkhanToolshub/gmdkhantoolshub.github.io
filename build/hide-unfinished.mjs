// Takes unfinished offers off the public pages (AdSense wants a finished-looking site). Re-runnable.
//  - GM Embed Pro and Agency plans: cards, prices and wording removed from Home, Pricing and GM Embed.
//  - GM HCM "plans at a glance": replaced by an honest pricing note.
//  - AI App Studio: the "coming soon" AI builder and tile are hidden (the page code stays for later).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const read = f => fs.readFileSync(R + f, 'utf8'), write = (f, s) => fs.writeFileSync(R + f, s, 'utf8');
const log = [];
const edit = (f, fn) => { const o = read(f), n = fn(o); if (n !== o) { write(f, n); log.push(f); } };
const PLAN = /<article class="v2-plan"><span class="v2-chip soon">Planned, not on sale<\/span>.*?<\/article>\n?/gs;

edit('index.html', h => h.replace(PLAN, '').replace(/<p class="small muted" style="margin-top:14px">Pro and Agency prices are planned\..*?<\/p>/s, '<p class="small muted" style="margin-top:14px">All online tools are free. Custom work is quoted before it starts. <a href="pricing/">Full pricing details</a>.</p>')
  .replace(/Free embeds keep a GM Tools Hub credit link\. Domain management and paid licences are planned and not available yet\./, 'Free embeds keep a small GM Tools Hub credit link.'));

edit('pricing/index.html', h => h.replace(PLAN, '')
  .replace(/<div class="v2-note" style="margin:0;max-width:720px">Pro and Agency prices are planned\..*?<\/div>/s, '<div class="v2-note" style="margin:0;max-width:720px">All online tools are free. Custom work is quoted before it starts, and digital products have one-time prices. PKR figures are approximate.</div>')
  .replace(/<details class="faq"><summary>Can I buy Pro or Agency today\?<\/summary>.*?<\/details>/s, '')
  .replace(/\{"@type":"Question","name":"Can I buy Pro or Agency today\?".*?\}\}\s*,\s*/s, '')
  .replace(/planned plans for embedding, /g, ''));

const embedSentences = h => h
  .replace(/GM Embed is an MVP\. The free widgets, generator and loader work today\. Accounts[^<]*?labelled Planned\./, 'GM Embed is an early release. The free widgets, generator and loader work today.')
  .replace(/The free plan works now\. Pro and Agency plans are planned and not yet for sale\. See <a href="pricing\/">Pricing<\/a> for what is available and what is planned\./, 'GM Embed is free. Every widget keeps a small GM Tools Hub credit link.')
  .replace(/ Paid plans \(Pro and Agency\) are planned[^<]*?not available to buy yet\./g, '')
  .replace(/Not on the free plan\. Removing branding[^<]*?stays on every widget\./g, 'The credit link stays on every widget.')
  .replace(/ Pro and Agency plans \([^)]*\)[^<.]*\./g, '')
  .replace(/ Those features belong to the planned licence server\./g, '');
edit('gm-embed/index.html', embedSentences);
edit('gm-embed/docs/index.html', embedSentences);

edit('hcm/pricing/index.html', h => h.replace(/ Annual billing is planned at ten months’ price for twelve months\./g, ''));
edit('pricing/index.html', h => h.replace(/Free Tools, Pro, Agency and Custom/g, 'Free Tools, Custom Work and Products'));
edit('hcm/index.html', h => h.replace(/ Annual billing is planned at ten months’ price for twelve months\./g, ''));
edit('hcm/index.html', h => h.replace(/<h2>Plans at a glance<\/h2><p>Starter, Business and Enterprise plans are planned, with a free demo for everyone\. See <a href="pricing\/">the pricing page<\/a> for details, or <a href="([^"]*)">request a quotation<\/a> for a larger organisation\.<\/p>/,
  '<h2>Pricing</h2><p>GM HCM is being prepared as a paid platform, and prices are not published yet. The demo is free for everyone. You can <a href="$1">request a quotation</a> for your organisation.</p>'));

edit('ai-app-studio/index.html', h => h
  .replace(/ When AI generation is switched on, free members are planned to get 3 generations a month and approved Premium members 100\. No price has been set and no payment is taken\./g, ' No price is set and no payment is taken.'));
let css = read('assets/css/studio.css').replace(/\/\* unfinished: hidden \*\/.*$/s, '').trimEnd();
css += '\n/* unfinished: hidden */\n#st-builder,.st-stat:has(#st-s-ai),.st-jump a[href="#st-builder"]{display:none!important}\n';
write('assets/css/studio.css', css);
console.log('edited', log.join(', '), '+ studio.css');
