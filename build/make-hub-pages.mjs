// Builds /knowledge-hub/ (curated index of the guides and tools, in five topic clusters) and /editorial-policy/.
// Also adds footer links to both on every page that has the standard footer. Safe to re-run.
import fs from 'fs'; import path from 'path';
import { buildPage, esc, ROOT, faqLd, faqHtml } from './page-shell.mjs';

const rd = f => fs.readFileSync(ROOT + f, 'utf8');
const decode = s => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const postInfo = slug => { const h = rd('blog/' + slug + '/index.html'); return { slug, title: decode((h.match(/<h1[^>]*>([^<]*)<\/h1>/) || [])[1] || slug), desc: decode((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''), date: (h.match(/"dateModified":"([^"]+)"/) || [])[1] || '' }; };
const toolInfo = slug => { const h = rd('tools/' + slug + '/index.html'); return { slug, title: decode((h.match(/<h1[^>]*>([^<]*)<\/h1>/) || [])[1] || slug), desc: decode((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '') }; };

const CLUSTERS = [
  { id: 'excel', name: 'Excel and business intelligence', intro: 'Spreadsheet formulas, dashboards and reporting habits for sales, operations and finance teams. Start here if numbers from different files never quite agree.', posts: ['xlookup-vs-vlookup-vs-index-match', 'excel-formulas-sales-ops', 'excel-dashboard-guide-business-reporting', 'automated-monthly-business-reporting-excel', 'sales-performance-dashboard-measures', 'weighted-kpi-scorecard', 'sales-target-tracking', 'inventory-management-using-excel', 'hr-attendance-dashboard-excel', 'employee-attendance-productivity-tracking-excel', 'business-intelligence-vs-business-analytics', 'check-distributor-sales-file', 'sales-and-finance-totals-differ', 'secondary-vs-primary-sales-fmcg', 'sales-operations-explained', 'prepare-lists-for-new-software', 'digital-transformation-start-with-data'], tools: ['excel-formula-generator', 'kpi-performance-calculator', 'business-report-generator', 'pdf-to-excel', 'sales-target-calculator'], extra: [['../free-templates/', 'Free Excel templates'], ['../portfolio/fmcg-sales-bi/', 'Sample FMCG sales dashboard']] },
  { id: 'career', name: 'Career and resume', intro: 'Resumes that pass screening, interview preparation, cover letters, profile writing and a clear view of what a salary really pays.', posts: ['write-cv-for-jobs-in-pakistan', 'ats-friendly-resume', 'ats-resume-check-free', 'how-to-write-a-cover-letter-in-five-steps', 'common-interview-questions-pakistan', 'linkedin-headline-formula', 'write-a-professional-email', 'gross-vs-net-salary-take-home-pay', 'salary-tax-pakistan-2026-27'], tools: ['resume-builder', 'ats-resume-checker', 'cover-letter-generator', 'linkedin-headline-generator', 'interview-prep', 'salary-calculator'], extra: [['../jobs/', 'Job listings'], ['../interview/', 'Interview practice']] },
  { id: 'ai', name: 'AI, productivity and study skills', intro: 'Safe habits for using AI tools at work, plus focus, meeting and study routines that do not need any special software.', posts: ['use-ai-tools-at-work-safely', 'pomodoro-technique-guide', 'effective-minutes-of-meeting', 'how-to-improve-your-typing-speed', 'gpa-cgpa-calculation-guide', 'how-to-create-a-strong-password'], tools: ['message-writer', 'meeting-minutes-generator', 'pomodoro-timer', 'typing-speed-test', 'gpa-calculator', 'notepad'], extra: [['../assistant/', 'GM Assistant'], ['../academy/', 'Academy lessons']] },
  { id: 'business', name: 'Small business and money', intro: 'Pricing, margins, loans, budgets and everyday calculations explained with worked examples you can repeat on your own numbers.', posts: ['profit-margin-vs-markup', 'percentage-discount-sales-tax-guide', 'qr-codes-small-business', 'loan-emi-formula-excel', 'flat-rate-vs-reducing-balance-loans', 'monthly-budget-50-30-20-pakistan', 'zakat-calculation-guide', 'marla-kanal-and-square-feet-explained'], tools: ['profit-margin-calculator', 'percentage-calculator', 'loan-emi-calculator', 'qr-code-generator', 'zakat-calculator', 'currency-converter'], extra: [['../solutions/', 'Business services'], ['../send-money-to-pakistan/', 'Send money to Pakistan calculator']] },
  { id: 'web', name: 'Website, files and SEO basics', intro: 'Page titles, image formats, accessible colour, PDFs and conversions: the file and web jobs that come up in every office.', posts: ['write-meta-titles-and-descriptions', 'jpg-vs-png-vs-webp', 'resize-images-for-whatsapp-email-and-websites', 'color-contrast-and-accessible-design', 'compress-pdf-without-losing-quality', 'merge-and-split-pdf-files', 'convert-photos-and-scans-into-one-pdf', 'pdf-to-word-and-excel-what-to-expect'], tools: ['word-counter', 'text-case-converter', 'image-compressor', 'image-converter', 'color-contrast-checker', 'pdf-compressor', 'json-formatter'], extra: [['../tools/', 'All 74 free tools']] },
];

// every blog post must belong to a cluster, so nothing is orphaned
const all = fs.readdirSync(ROOT + 'blog', { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
const listed = new Set(CLUSTERS.flatMap(c => c.posts));
const missing = all.filter(s => !listed.has(s)); if (missing.length) throw new Error('posts not in a cluster: ' + missing.join(', '));
for (const s of listed) if (!all.includes(s)) throw new Error('unknown post ' + s);

const NEW = ['xlookup-vs-vlookup-vs-index-match', 'write-a-professional-email', 'use-ai-tools-at-work-safely', 'write-meta-titles-and-descriptions'];
const newest = postInfo(NEW[0]);
const clusterHtml = CLUSTERS.map(c => {
  const ps = c.posts.map(postInfo), ts = c.tools.map(toolInfo);
  return `<section class="kh-cluster" id="${c.id}" data-cluster="${c.id}"><h2>${esc(c.name)}</h2><p class="lead">${esc(c.intro)}</p><div class="grid grid-3">${ps.map(p => `<article class="card hover"><h3><a class="stretch" href="../blog/${p.slug}/">${esc(p.title.replace(/ \| GM Tools Hub$/, ''))}</a></h3><p class="muted">${esc(p.desc)}</p></article>`).join('')}</div><h3 class="kh-sub">Free tools for this topic</h3><ul class="ep-pills">${ts.map(t => `<li><a href="../tools/${t.slug}/">${esc(t.title)}</a></li>`).join('')}${c.extra.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ul></section>`;
}).join('');

const chips = '<div class="kh-chips" role="group" aria-label="Filter by topic"><button type="button" class="rl-chip" data-kh="" aria-pressed="true">All topics</button>' + CLUSTERS.map(c => `<button type="button" class="rl-chip" data-kh="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join('') + '</div>';
const recent = NEW.map(postInfo).map(p => `<li><a href="../blog/${p.slug}/">${esc(p.title)}</a> <span class="small muted">Updated 2 December 2026</span></li>`).join('');

const faqs = [
  ['What is the GM Knowledge Hub?', 'It is a single index of the guides on GM Tools Hub, grouped into five topics, each linked to the free browser tools that go with it. Every guide has a named author, a last-reviewed date and, where facts matter, links to the official sources.'],
  ['Are the guides free?', 'Yes. All guides and the tools they link to are free to read and use. The site shows Google advertising on some pages, as explained in the privacy policy, and ads never decide what a guide says.'],
  ['How often is the hub updated?', 'New guides are added a few at a time rather than in bulk, and each guide shows when it was last reviewed. Time-sensitive pages such as tax slabs and daily rates carry their own update dates.'],
  ['Can I suggest a topic or report a mistake?', 'Yes. Use the contact page. Factual corrections are checked against the original source and the page is updated with a new review date.'],
];

const css = `<style>.kh-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}.kh-cluster{margin:0 0 44px;scroll-margin-top:90px}.kh-cluster[hidden]{display:none}.kh-sub{margin:22px 0 10px;font-size:1rem}.kh-new{list-style:none;padding:0;margin:0;display:grid;gap:8px}.kh-how{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}</style>`;
const js = `<script>(function(){var b=document.querySelectorAll('[data-kh]'),s=document.querySelectorAll('.kh-cluster');function go(v){b.forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-kh')===v))});s.forEach(function(x){x.hidden=!!v&&x.getAttribute('data-cluster')!==v})}b.forEach(function(x){x.addEventListener('click',function(){var v=x.getAttribute('data-kh');go(v);if(v)history.replaceState(null,'','#'+v);else history.replaceState(null,'',location.pathname)})});var h=location.hash.slice(1);if(h&&document.querySelector('[data-kh="'+h+'"]'))go(h)})();</script>`;

const hubMain = `<section class="page-hero"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Knowledge Hub</li></ol></nav><span class="eyebrow">Guides and tools</span><h1>GM Knowledge Hub</h1><p class="lead">Practical guides for office work, careers, spreadsheets, small business and the web, each linked to the free tool that does the job. ${CLUSTERS.reduce((n, c) => n + c.posts.length, 0)} guides in five topics.</p></div></section>
<section class="section"><div class="container">
<div class="ep-note"><p><strong>How the guides are written.</strong> Every guide is written for GM Tools Hub with its own examples, states a direct answer first, shows its working, and lists the official sources used. Names and company details in examples are invented. Read the <a href="../editorial-policy/">editorial policy</a> to see how we check facts, handle corrections and use AI tools.</p></div>
<h2>New and recently updated</h2><ul class="kh-new">${recent}</ul>
<h2 style="margin-top:34px">Browse by topic</h2>${chips}${clusterHtml}
<h2>Questions about the hub</h2>${faqHtml(faqs)}
<p class="small muted">Prefer the full list with filters? See the <a href="../blog/">blog</a>. Looking for a tool instead? Browse <a href="../tools/">all 74 free tools</a>.</p>
</div></section>${js}`;

const ld = [
  { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'GM Knowledge Hub', url: 'https://gmtoolshub.com/knowledge-hub/', description: 'Curated guides and free tools in five topics: Excel and BI, career, AI and productivity, small business, and website and SEO basics.', inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'GM Tools Hub', url: 'https://gmtoolshub.com/' }, mainEntity: { '@type': 'ItemList', itemListElement: CLUSTERS.flatMap(c => c.posts).map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: 'https://gmtoolshub.com/blog/' + s + '/' })) } },
];
buildPage({ slug: 'knowledge-hub', title: 'GM Knowledge Hub: Guides and Free Tools | GM Tools Hub', desc: 'Practical guides on Excel, careers, AI and productivity, small business and website basics, each linked to a free browser tool.', ld, extraHead: '<link rel="stylesheet" href="../assets/css/stage7.css">' + css, main: hubMain, ads: false });

// ---------- editorial policy ----------
const epFaq = [
  ['Do you use AI to write articles?', 'AI tools may be used as drafting and editing support. Nothing is published without being checked against the sources it relies on, and the examples and figures in tool pages and guides are verified by running the calculators or recalculating by hand. We do not publish bulk AI-generated articles.'],
  ['Do advertisers or affiliates influence your content?', 'No. Advertising and any affiliate links are independent of what we write. We do not accept payment for reviews or rankings, and sponsored or affiliate links are labelled. See the affiliate disclosure.'],
  ['How do I report an error?', 'Send the page address and what looks wrong through the contact page. We check it against the original source and correct the page.'],
];
const epMain = `<section class="page-hero"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Editorial policy</li></ol></nav><span class="eyebrow">Trust and standards</span><h1>Editorial policy</h1><p class="lead">How guides and tools on GM Tools Hub are planned, written, checked, updated and corrected.</p></div></section>
<section class="section"><div class="container"><div class="prose">
<h2 id="who">Who publishes this site</h2><p>GM Tools Hub is an independent site created and run by Gmd Khan Niazi (Ghulam Mohiuddin Khan Niazi) in Lahore, Pakistan. Read the <a href="../about/">about page</a> and the <a href="../about/founder/">founder profile</a> for background, and the <a href="../contact/">contact page</a> to reach us.</p>
<h2 id="purpose">What we publish and why</h2><p>We publish free tools and practical guides on productivity, business and office work, Excel and data, careers and resumes, study skills, and website basics. A guide is only added when it answers a question people actually have and when we can add something useful: a worked example, a checklist, a formula that has been tested, or a comparison that saves time.</p>
<h2 id="accuracy">How we check accuracy</h2><ul>
<li><strong>Official sources first.</strong> Rules, rates and software behaviour are checked against the official page (for example a tax authority, a central bank, or the software maker's documentation) and the sources are listed on the page.</li>
<li><strong>Worked examples are tested.</strong> Formulas are tried in a spreadsheet, and tool results are compared with a hand calculation before a page is published.</li>
<li><strong>Invented examples are labelled.</strong> Names, companies and figures used as examples are made up and are not real people or customers. We do not publish fake testimonials, reviews or credentials.</li>
<li><strong>Dates are shown.</strong> Guides show when they were last reviewed. Pages that depend on changing figures, such as tax slabs and daily rates, state their update date and source.</li>
</ul>
<h2 id="ai">Use of AI tools</h2><p>AI tools may help with outlining, drafting or editing. They do not replace checking. Anything that is published has been read, corrected and verified against the sources above, and we do not mass-produce articles with AI. Our guide on <a href="../blog/use-ai-tools-at-work-safely/">using AI tools at work safely</a> sets out the same checks we apply ourselves.</p>
<h2 id="independence">Advertising, affiliates and independence</h2><p>The site is supported by advertising and, in some places, by paid services and products that we clearly label. Advertising does not decide what a guide says or which tool we recommend. Affiliate and sponsored links, where they exist, are marked, as explained in the <a href="../affiliate-disclosure/">affiliate disclosure</a>. Ads are not placed on pages for children, on the Quran pages, or in a way that could be mistaken for a download or a tool control.</p>
<h2 id="advice">Not professional advice</h2><p>Guides and calculators are for general information. Tax, legal, medical, religious, investment and financial decisions should be confirmed with a qualified professional or the official authority. See the <a href="../disclaimer/">disclaimer</a>.</p>
<h2 id="privacy">Your data</h2><p>Most tools run in your browser and do not upload what you type. See the <a href="../privacy-policy/">privacy policy</a> and <a href="../cookie-policy/">cookie policy</a> for details of the cookies and advertising technology used.</p>
<h2 id="updates">Updates and corrections</h2><p>We review guides when the underlying rules or software change, when readers report a problem, and on a regular review schedule. When we correct a factual error we fix the page and update its review date. To report an error or suggest a topic, use the <a href="../contact/">contact page</a>.</p>
<p class="small muted">Last reviewed: 2 December 2026.</p>
<h2 id="faq">Questions</h2>${faqHtml(epFaq)}
</div></div></section>`;
buildPage({ slug: 'editorial-policy', title: 'Editorial Policy and Standards | GM Tools Hub', desc: 'How GM Tools Hub plans, writes, checks, updates and corrects its guides and tools, including sources, AI use, advertising independence and corrections.', ld: [faqLd(epFaq)], main: epMain, ads: false });

// ---------- footer links ----------
let n1 = 0, n2 = 0;
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); const rel = path.relative(ROOT, p).replace(/\\/g, '/'); if (/^(\.git|\.github|node_modules|backend|build|scripts|data)(\/|$)/.test(rel)) continue; if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) {
  let h = fs.readFileSync(p, 'utf8'), o = h;
  h = h.replace(/<li><a href="((?:\.\/|(?:\.\.\/)+))disclaimer\/">Disclaimer<\/a><\/li>(?!<li><a href="[^"]*editorial-policy)/, (m, pre) => { n1++; return m + '<li><a href="' + pre + 'editorial-policy/">Editorial Policy</a></li>'; });
  h = h.replace(/<li><a href="((?:\.\/|(?:\.\.\/)+))blog\/">Blog &amp; Insights<\/a><\/li>(?!<li><a href="[^"]*knowledge-hub)/, (m, pre) => { n2++; return m + '<li><a href="' + pre + 'knowledge-hub/">Knowledge Hub</a></li>'; });
  if (h !== o) fs.writeFileSync(p, h, 'utf8'); } } })(ROOT);
console.log('footer: editorial-policy links', n1, '| knowledge-hub links', n2);
