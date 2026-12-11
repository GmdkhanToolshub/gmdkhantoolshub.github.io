// Adds a short answer, a "what to measure" table and questions to each industry page, shortens over-long titles
// and lists the portals in llms.txt. Re-runnable; run after make-intelligence.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = f => fs.readFileSync(R + f, 'utf8');
const write = (f, s) => fs.writeFileSync(R + f, s, 'utf8');

// [heading of the answer, answer, [measure, how to work it out, what it tells you], [question, answer]]
const PAGES = {
  'for-hospitals': ['What should a hospital dashboard show first?',
    'Start with four figures a superintendent can act on the same morning: free beds by ward, today\'s appointments and missed visits, bills raised but not yet collected, and medicines at or below their reorder level. Everything else can follow once those are trusted.',
    [['Bed occupancy', 'Occupied beds ÷ beds available to use, by ward', 'Where admissions will be blocked'], ['Appointment no-show rate', 'Booked patients who did not arrive ÷ all bookings', 'Which clinics waste doctor time'], ['Collection rate', 'Money received ÷ money billed for the same period', 'How much of the work is still unpaid'], ['Days of stock left', 'Units on hand ÷ average units used per day', 'What to order before it runs out']],
    [['Do we have to replace our hospital software?', 'No. A reporting layer can start from exports of the system you already use. Replacing software is a separate decision.'], ['Can beds be tracked if wards still use paper?', 'Yes, if someone records admissions and discharges once a shift in a simple form or sheet. The figure is only as current as that entry.'], ['How should patient information be handled?', 'Management figures rarely need names. Counts by ward, doctor and day are usually enough, which keeps personal data out of the report.']]],
  'for-clinics': ['What does a clinic need to measure?',
    'A clinic usually needs three things every evening: how many booked patients came, how long they waited, and whether the money collected matches the visits seen. A single page that answers those is more useful than a large system nobody fills in.',
    [['Slot utilisation', 'Booked slots used ÷ slots offered, per doctor', 'Whether to open or close sessions'], ['Waiting time', 'Time seen minus time arrived, middle value of the day', 'Where the queue builds up'], ['Missed visits', 'No-shows ÷ bookings, by day and time', 'Which slots need a reminder call'], ['Collection per visit', 'Fees received ÷ patients seen', 'Discounts and unpaid visits']],
    [['We book by phone and a paper diary. Is that enough?', 'It is enough to begin. A short daily entry of booked, arrived and paid gives the first three measures.'], ['How soon do the figures become useful?', 'Daily totals help at once. Comparing weekdays or doctors needs a few weeks of entries so that one unusual day does not mislead.'], ['Will staff need training?', 'The aim is a form with a handful of fields. If an entry takes more than a minute, it should be simplified.']]],
  'for-pharmacies': ['How does a pharmacy reduce expired and missing stock?',
    'Hold three records together: what was sold, what is on the shelf, and each batch\'s expiry date. From those, a weekly list can show what to reorder, what to sell first and what to return to the supplier while a return is still allowed.',
    [['Days of cover', 'Units on hand ÷ average daily sales', 'How soon an item runs out'], ['Near-expiry value', 'Cost value of batches expiring within your chosen window', 'Money at risk of being written off'], ['Stock-out count', 'Items asked for but not available', 'Sales lost and customers sent elsewhere'], ['Gross margin', '(Sales − cost of goods sold) ÷ sales', 'Which categories earn the profit']],
    [['What expiry window should we use?', 'Set it from your supplier\'s return terms. If returns are accepted up to three months before expiry, review items well before that point.'], ['Our till does not record batches. What then?', 'Batch and expiry can be captured when stock is received. Sales still show demand, and the oldest batch should be sold first.'], ['Can several branches be compared?', 'Yes, once every branch uses the same item codes. Without that, the same medicine is counted as different products.']]],
  'for-laboratories': ['How is laboratory turnaround time measured?',
    'Turnaround is the time from sample collection to a released report. Record the time at collection, receipt, result and release, then compare the middle value and the slowest tenth for each test against the time you promise patients.',
    [['Turnaround time', 'Report release time − collection time, by test', 'Whether the promise is being kept'], ['Late reports', 'Reports past target ÷ all reports', 'Which section needs help'], ['Recollection rate', 'Samples taken again ÷ samples collected', 'Problems in collection or transport'], ['Referral mix', 'Fees by referring source ÷ total fees', 'How dependent income is on a few sources']],
    [['Why not use the average turnaround?', 'A few very late reports can hide behind a good average. The middle value shows the usual case, and the slowest tenth shows what complaints are about.'], ['What if timestamps are not recorded?', 'Begin with collection and release times only. They give total turnaround; the other two steps can be added to find where the delay sits.'], ['Does a dashboard replace quality control?', 'No. It shows workload and timing. Analytical quality control remains the laboratory\'s own process.']]],
  'for-retail': ['Which numbers matter most in a shop?',
    'Takings can be broken into three parts: how many receipts there were, how many items were on each, and the average price per item. Seeing which of the three moved tells you whether the change came from footfall, selling or pricing.',
    [['Average basket value', 'Sales ÷ number of receipts', 'Whether customers are buying more each visit'], ['Items per receipt', 'Units sold ÷ number of receipts', 'Effect of displays and staff suggestions'], ['Return rate', 'Value returned ÷ value sold', 'Quality or sizing problems'], ['Sales per staff hour', 'Sales ÷ hours worked on the floor', 'Whether rotas match busy periods']],
    [['Can we compare a large branch with a small one?', 'Yes, with ratios such as basket value, items per receipt and sales per staff hour rather than total takings.'], ['We have no footfall counter. Is that a problem?', 'Receipts are a workable stand-in for visits that bought something. A counter adds the share who left without buying.'], ['How often should figures be reviewed?', 'Takings daily; basket, returns and rota figures weekly, so one unusual day does not drive a decision.']]],
  'for-manufacturing': ['How can a small factory find its biggest losses?',
    'Write down every stoppage with its line, shift, minutes and one reason chosen from a short list. After a few weeks, sorting the reasons by total minutes usually shows which one or two causes deserve maintenance or planning effort first.',
    [['Downtime by cause', 'Total stopped minutes for each reason', 'What to fix first'], ['Output against plan', 'Good units made ÷ planned units', 'Whether the schedule is realistic'], ['First-pass yield', 'Units passing first time ÷ units started', 'Cost hidden in rework'], ['Rate loss', 'Actual units per running hour against the planned rate', 'Slow running that is never logged as a stop']],
    [['Do we need machine sensors?', 'Not to start. A shift log with honest minutes and reasons is enough to rank causes. Sensors can come later where the log shows they are worth it.'], ['How many reason codes should there be?', 'Few enough to choose without hunting, often under a dozen. Add one only when "other" becomes large.'], ['Is this the same as OEE?', 'Overall equipment effectiveness multiplies availability, performance and quality. The measures here supply those three parts without needing the combined score on day one.']]],
  'for-corporate': ['Why do departments report different figures for the same thing?',
    'Usually because each one defines the measure, the cut-off date or the source differently. Write one definition for every figure management uses, name its owner and source, and only then build the charts. The meeting can then discuss the result instead of the arithmetic.',
    [['Headcount', 'People employed on one stated date, with contract types listed', 'A single base for cost and productivity'], ['Overtime share', 'Overtime hours ÷ all hours worked', 'Where staffing and workload do not match'], ['Overdue receivables', 'Amounts past due date, grouped by age', 'Cash that needs chasing'], ['Budget variance', '(Actual − budget) ÷ budget, with a reason for large gaps', 'Where plans need revisiting']],
    [['Can this work with Excel files from each department?', 'Yes. A fixed template and a submission date for each department is often the first step before any system change.'], ['Who should own a KPI definition?', 'One named person in the department that understands the source, with management agreeing the wording once.'], ['How is access controlled?', 'Decide which roles may see pay, finance and personal data before any real data is loaded.']]],
  'international': ['How do you report across several countries and currencies?',
    'Keep every amount in its original currency, add the exchange rate and the date it came from, and calculate the group figure from those. Agree one calendar and one definition per measure, and decide for each country where its data may be stored.',
    [['Local currency result', 'Sales or cost in the currency of the transaction', 'Performance without exchange effects'], ['Group currency result', 'Local amount × agreed rate for the period', 'A total that can be added up'], ['Constant-rate growth', 'Both periods converted at the same rate', 'Real growth, apart from currency movement'], ['Reporting timeliness', 'Entities submitted by the deadline ÷ all entities', 'How soon the group view is complete']],
    [['Which exchange rate should be used?', 'Whichever your finance team already applies, such as a month average for income and a closing rate for balances. State it on the report.'], ['Can data stay inside each country?', 'Often only totals need to leave a country, while detailed records stay where the law requires. Confirm this with whoever advises you on privacy.'], ['What about different working weeks?', 'Compare by working days or by whole months rather than by calendar week.']]]
};
const TITLES = {
  'intelligence-hub/for-clinics': 'Reporting for Clinics and Specialist Practices | GM Tools Hub',
  'intelligence-hub/for-corporate': 'Management Reporting for Finance, HR and Operations',
  'intelligence-hub/for-manufacturing': 'Output, Downtime and Quality Reporting for Factories',
  'intelligence-hub/international': 'Dashboards Across Countries and Currencies | GM Tools Hub',
  'ai-app-studio': 'GM AI App Studio: 6 Business App Demos to Edit and Download',
  'blog/use-ai-tools-at-work-safely': 'Using AI Tools at Work: A Safety Checklist | GM Tools Hub',
  'blog/write-a-professional-email': 'How to Write a Professional Email That Gets a Reply',
  'services': 'Hire Me for Resumes, Excel and Sales Operations | GM Tools Hub'
};

let n = 0;
for (const [slug, [q, a, rows, faqs]] of Object.entries(PAGES)) {
  const f = 'intelligence-hub/' + slug + '/index.html';
  let h = read(f).replace(/<!--rich:start-->.*?<!--rich:end-->/s, '').replace(/<script type="application\/ld\+json" data-rich>.*?<\/script>\n?/s, '');
  const block = `<!--rich:start--><section class="section"><div class="container"><div class="prose" style="max-width:860px"><h2>${esc(q)}</h2><p>${esc(a)}</p><h2>What to measure first</h2><div style="overflow-x:auto"><table><thead><tr><th>Measure</th><th>How to work it out</th><th>What it tells you</th></tr></thead><tbody>${rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('')}</tbody></table></div><h2>Common questions</h2>${faqs.map(([x, y]) => `<details class="faq"><summary>${esc(x)}</summary><p>${esc(y)}</p></details>`).join('')}</div></div></section><!--rich:end-->`;
  const form = h.search(/<section class="section alt" id="request"/);
  if (form < 0) throw new Error('no request section on ' + slug);
  h = h.slice(0, form) + block + h.slice(form);
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [[q, a], ...faqs].map(([x, y]) => ({ '@type': 'Question', name: x, acceptedAnswer: { '@type': 'Answer', text: y } })) };
  h = h.replace('</head>', () => `<script type="application/ld+json" data-rich>${JSON.stringify(ld)}</script>\n</head>`);
  write(f, h); n++;
}
for (const [dir, title] of Object.entries(TITLES)) {
  const f = dir + '/index.html';
  write(f, read(f).replace(/<title>.*?<\/title>/s, () => `<title>${esc(title)}</title>`).replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, (m, a, b) => a + esc(title) + b));
}
const MARK = '## Business portals and dashboard demos';
const list = [MARK,
  '- [Hospital Management portal](https://gmtoolshub.com/hospital-management/): demonstration of patients, appointments, beds, billing, pharmacy and laboratory views, with made-up data',
  '- [GM Intelligence Hub](https://gmtoolshub.com/intelligence-hub/): fifteen interactive dashboard demos with made-up data; custom work is quoted per project',
  ...Object.entries(PAGES).map(([s, [q]]) => `- [${q}](https://gmtoolshub.com/intelligence-hub/${s}/)`)].join('\n');
for (const f of ['llms.txt', 'llms-full.txt']) {
  let s = read(f).replace(/\r\n/g, '\n').replace(new RegExp('\\n*' + MARK + '[\\s\\S]*?(?=\\n## |$)'), '').trimEnd();
  const at = s.indexOf('\n## ', s.indexOf('\n## ') + 1);
  s = at < 0 ? s + '\n\n' + list : s.slice(0, at).trimEnd() + '\n\n' + list + '\n' + s.slice(at);
  write(f, s + '\n');
}
console.log('industry pages enriched:', n, '| titles shortened:', Object.keys(TITLES).length, '| llms files updated');
