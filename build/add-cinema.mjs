// Puts the cinematic photograph behind the hero of each portal that has its own picture. Re-runnable; run after the page builders.
// Only the hero section is touched: no ads, analytics, links or text are changed.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const ALT = {
  hospital: 'A doctor and a nurse reviewing a tablet in a modern hospital at dusk',
  business: 'A management team meeting in a boardroom above a city at night',
  hr: 'A job interview in a bright modern office',
  sales: 'An analyst studying a wall of sales charts and a regional map',
  clinic: 'A doctor and a child at the reception desk of a private clinic', pharmacy: 'A pharmacist checking stock on a tablet between lit medicine shelves',
  laboratory: 'A laboratory scientist examining a sample beside a microscope', 'supply-chain': 'A supervisor in a safety vest at warehouse loading docks at dusk',
  retail: 'A store manager with a tablet in a lit clothing and homeware store', manufacturing: 'An engineer inspecting a part beside robotic arms',
  financial: 'An accountant reviewing charts in a finance office at night', hotel: 'A concierge welcoming guests in a luxury hotel lobby',
  restaurant: 'A chef plating a dish in an open restaurant kitchen', 'real-estate': 'A property consultant showing a couple a villa terrace at sunset',
  education: 'Students studying together in a university library', ecommerce: 'A shop owner packing an online order beside a laptop',
  'ai-tech': 'A specialist studying a glowing network of connected points in an AI lab',
  'developer': 'A software developer working late at two monitors',
  'career': 'A young professional preparing a CV on a laptop in a bright lounge',
  'templates': 'A laptop showing a colourful spreadsheet dashboard beside printed reports',
  'rates': 'Gold bars and silver coins in front of a rising line chart',
  'money': 'A woman planning a household budget with a notebook and a laptop',
  'creative': 'A designer drawing with a stylus on a large screen of colour',
  'blog': 'A quiet writing desk with a notebook and a cup beside a tall window',
  'community': 'Three colleagues talking and laughing in a warmly lit lounge',
  'learning': 'An adult learner taking notes while following a lesson on a tablet',
  'services': 'Two consultants discussing a plan across a glass table',
  'pricing': 'A tidy desk with a closed laptop, a stack of documents and a small plant',
  'about': 'Modern office towers lit at dusk beside the water'
};
const PAGES = {
  'hospital-management': 'hospital', 'intelligence-hub/for-hospitals': 'hospital',
  'intelligence-hub': 'business', 'intelligence-hub/for-corporate': 'business', 'intelligence-hub/international': 'business', solutions: 'business',
  hcm: 'hr', 'intelligence-hub/hr-workforce': 'hr',
  'bi-studio': 'sales', 'intelligence-hub/sales-performance': 'sales',
  'intelligence-hub/clinic': 'clinic',
  'intelligence-hub/pharmacy': 'pharmacy',
  'intelligence-hub/laboratory': 'laboratory',
  'intelligence-hub/supply-chain': 'supply-chain',
  'intelligence-hub/retail': 'retail',
  'intelligence-hub/manufacturing': 'manufacturing',
  'intelligence-hub/financial': 'financial',
  'intelligence-hub/hotel': 'hotel',
  'intelligence-hub/restaurant': 'restaurant',
  'intelligence-hub/real-estate': 'real-estate',
  'intelligence-hub/education': 'education',
  'intelligence-hub/ecommerce': 'ecommerce',
  'intelligence-hub/for-clinics': 'clinic', 'intelligence-hub/for-pharmacies': 'pharmacy', 'intelligence-hub/for-laboratories': 'laboratory',
  'intelligence-hub/for-retail': 'retail', 'intelligence-hub/for-manufacturing': 'manufacturing',
  'assistant': 'ai-tech', 'tech-briefing': 'ai-tech',
  'developer-playground': 'developer',
  'career-studio': 'career', 'resume': 'career', 'jobs': 'career',
  'free-templates': 'templates', 'excel-formulas': 'templates', 'shop': 'templates',
  'gold-rate': 'rates', 'silver-rate': 'rates', 'rates': 'rates',
  'loan-emi': 'money', 'salary-tax': 'money', 'business-calculators': 'money', 'send-money-to-pakistan': 'money', 'invoice-generator': 'money',
  'creative-studio': 'creative',
  'blog': 'blog', 'knowledge-hub': 'blog',
  'people-success-hub': 'community',
  'academy': 'learning', 'learn': 'learning',
  'services': 'services', 'get-expert-help': 'services',
  'pricing': 'pricing',
  'about': 'about', 'portfolio': 'about'
};
const css = fs.statSync(R + 'assets/css/cinema.css') && 'assets/css/cinema.css';
let done = 0;
for (const [dir, key] of Object.entries(PAGES)) {
  const file = R + dir + '/index.html', up = '../'.repeat(dir.split('/').length);
  let h = fs.readFileSync(file, 'utf8');
  // remove an earlier insert, so the script can be run again
  h = h.replace(/<picture class="gm-cine-bg">.*?<\/picture>/s, '').replace(/ gm-cine(?=["\s])/g, '').replace(/<link rel="stylesheet" href="[^"]*assets\/css\/cinema\.css[^"]*">\n?/g, '');
  const img = n => up + 'assets/img/cine/' + key + '-' + n;
  const picture = `<picture class="gm-cine-bg"><source media="(max-width:640px)" type="image/webp" srcset="${img('720.webp')}"><source type="image/avif" srcset="${img('1200.avif')} 1200w, ${img('1920.avif')} 1920w" sizes="100vw"><img src="${img('1200.webp')}" srcset="${img('1200.webp')} 1200w, ${img('1920.webp')} 1920w" sizes="100vw" width="1920" height="1000" alt="${ALT[key]}" fetchpriority="high" decoding="async"></picture>`;
  const section = h.match(/<section class="page-hero[^"]*">/);
  if (!section) { console.log('no hero on', dir); continue; }
  h = h.replace(section[0], () => section[0].replace('class="page-hero', 'class="page-hero gm-cine') + picture);
  h = h.replace('</head>', () => `<link rel="stylesheet" href="${up}${css}?v=00000000">\n</head>`);
  fs.writeFileSync(file, h, 'utf8');
  done++;
}
console.log('cinematic heroes on', done, 'pages');
