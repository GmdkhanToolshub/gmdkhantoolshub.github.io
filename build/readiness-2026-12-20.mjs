// AdSense readiness changes of 2026-12-20. Re-runnable. Run after the page builders, then build/bump.py and make-sitemap.mjs.
//  1. Ad code off tool pages with under 500 words of their own text (a tool screen is not publisher content).
//  2. A "how the figures are calculated" section on seven shop pages, written from each real workbook's own formulas.
//  3. The eight templated industry pages of the Intelligence Hub are noindex (still reachable, no longer in the sitemap or llms files).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const read = f => fs.readFileSync(R + f, 'utf8'), write = (f, s) => fs.writeFileSync(R + f, s, 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 1. ads off thin tool pages (the account meta tag and ads.txt stay)
const THIN = ['bmi-calculator', 'color-contrast-checker', 'ecat-aggregate-calculator', 'excel-to-pdf', 'gpa-calculator', 'image-converter', 'image-resizer', 'images-to-pdf', 'nust-net-aggregate-calculator', 'pdf-compressor', 'pdf-rotator', 'pdf-to-excel', 'pdf-to-jpg', 'pdf-to-word', 'typing-speed-test', 'urdu-keyboard', 'word-to-pdf'];
let ads = 0;
for (const s of THIN) {
  const f = 'tools/' + s + '/index.html'; let h = read(f), o = h;
  h = h.replace(/<script>\(window\.adsbygoogle=window\.adsbygoogle\|\|\[\]\)\.requestNonPersonalizedAds=[\s\S]*?<\/script>/, '').replace(/<script async[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>/, '');
  if (h !== o) { write(f, h); ads++; }
}

// 2. shop pages: [slug, intro, [figure, what it tells you, how the workbook works it out], worked example]
const SHOP = {
  'recruitment-hiring-tracker': ['The Dashboard sheet reads the Candidates and Positions sheets. Nothing is typed into it.', [
    ['Total candidates', 'How many applicants are on file', 'Counts the filled names on the Candidates sheet'],
    ['In process', 'Applicants still moving through the stages', 'Adds the candidates in Applied, Screening, Interview, Final interview and Offer'],
    ['Hired', 'People who have accepted', 'Counts candidates whose stage is Hired'],
    ['Openings still to fill', 'How many positions are still open', 'Adds the openings left on every row of the Positions sheet'],
    ['Offer acceptance', 'How many offers turned into hires', 'Hired divided by (Offer plus Hired); shows a dash until there is at least one']],
    'With 2 candidates at the Offer stage and 6 marked Hired, offer acceptance is 6 ÷ (2 + 6) = 75%.'],
  'sales-leads-pipeline-tracker': ['Each lead carries a stage, and each stage has a win probability that you can change on the Lists sheet. The example setup uses 10% for New lead, 20% Contacted, 40% Meeting / demo, 60% Proposal sent, 80% Negotiation, 100% Won and 0% Lost.', [
    ['Open pipeline (value)', 'Money still in play', 'Adds the deal value of every lead that is not Won or Lost'],
    ['Weighted forecast', 'A cautious guess of what will close', 'Adds deal value × stage probability for open leads'],
    ['Won (value)', 'Business already closed', 'Adds the deal value of leads marked Won'],
    ['Win rate', 'How often closed deals are won', 'Won divided by (Won plus Lost); open leads are not counted'],
    ['Follow-ups overdue / due today', 'Who needs a call now', 'Counts the Follow-up status column, which compares the next follow-up date with today']],
    'A lead with a deal value of 450,000 at the Proposal sent stage adds 450,000 × 60% = 270,000 to the weighted forecast.'],
  'inventory-sales-tracker': ['Three sheets feed the Dashboard: Products (your list), Stock In and Sales. Current stock is worked out, never typed.', [
    ['Current stock', 'What is on the shelf', 'Opening stock plus everything in Stock In, minus everything sold'],
    ['Status', 'What to do about each product', 'Out of stock at zero or below; Reorder at or below the reorder level; otherwise OK'],
    ['Stock value (at cost)', 'Money tied up in stock', 'Current stock × cost price, added over all products'],
    ['Total profit', 'What the sales earned', 'Adds the profit column of the Sales sheet'],
    ['Profit margin', 'Profit as a share of sales', 'Total profit divided by total sales revenue']],
    'In the example row, a 5 kg rice bag costs 1,450 and sells for 1,700, so each unit earns 250. With 40 in opening stock, 15 received and 30 sold, current stock is 40 + 15 − 30 = 25, which is above the reorder level of 10, so its status is OK.'],
  'invoice-payment-tracker': ['Every invoice is one row of the Payment Register. The balance, status and days overdue are worked out for you.', [
    ['Balance', 'What the customer still owes', 'Invoice amount minus amount paid'],
    ['Status', 'Paid, part-paid, unpaid or overdue', 'Paid when the balance is zero; Overdue when the due date has passed and a balance remains'],
    ['Due date', 'When payment is expected', 'Invoice date plus the number of payment days you set on the Settings sheet'],
    ['Outstanding / Overdue amount', 'Cash still to collect, and how much of it is late', 'Adds the balances; the overdue figure adds only invoices with Overdue status'],
    ['Collection rate', 'How much of what you invoiced has arrived', 'Total received divided by total invoiced']],
    'If you have invoiced 500,000 and received 400,000, the collection rate is 80% and the outstanding amount is 100,000.'],
  'team-kpi-scorecard': ['You choose up to eight KPIs, their weights, which direction is better and the target. The sheet then scores each person.', [
    ['KPI score', 'How close a person came to one target', 'Result against target (or target against result where lower is better), capped at 120% by default'],
    ['Weighted score', 'One number per person', 'Each KPI score × its weight, added up, then divided by the weights actually used'],
    ['Rating', 'A plain-words band', 'Looks the weighted score up in the rating bands on Setup'],
    ['Rank', 'Position in the team', 'Ranks the weighted scores from highest to lowest'],
    ['Average score by KPI', 'Which KPI drags the team down', 'Averages each KPI column on Team Scores']],
    'The example setup weights four KPIs 40%, 25%, 20% and 15%. A person scoring 110%, 100%, 90% and 80% gets 0.44 + 0.25 + 0.18 + 0.12 = 99%, which falls in the "Close to target" band (90% up to 100%).'],
  'budget-planner': ['You enter transactions once; the Annual and Dashboard sheets summarise them by month.', [
    ['Income / Expenses', 'What came in and went out in the chosen month', 'Reads the month totals on the Annual sheet for the month you select'],
    ['Net savings', 'What was left', 'Income minus expenses'],
    ['Savings rate', 'How much of income you kept', 'Net savings divided by income'],
    ['Budget used', 'How much of the planned budget is gone', 'Expenses divided by the total budget set on the Setup sheet']],
    'With income of 100,000 and expenses of 70,000, net savings are 30,000 and the savings rate is 30%.'],
  'hr-attendance-tracker': ['Attendance is typed once into the Attendance Log. The Monthly Summary, Leave Balance and Dashboard sheets are calculated from it.', [
    ['Employees', 'Headcount in the file', 'Counts the names on the Setup sheet (room for 50)'],
    ['Attendance rate', 'Share of working days attended', 'Read from the total row of the Monthly Summary for the month you choose'],
    ['Absences, leave days, sick days, late arrivals', 'The month at a glance', 'Totals of the matching columns on the Monthly Summary'],
    ['Monthly table', 'Absent, annual leave, sick leave, half days and late, month by month', 'Counts log entries by type and by month of the year chosen on Setup']],
    'The Attendance Log holds up to 2,000 entries, which is roughly 40 entries per employee a year for a team of 50.']
};
let shop = 0;
for (const [slug, [intro, rows, example]] of Object.entries(SHOP)) {
  const f = 'shop/' + slug + '/index.html'; let h = read(f);
  h = h.replace(/<!--calc:start-->.*?<!--calc:end-->/s, '');
  const at = h.indexOf('<h2 id="s-limits');
  if (at < 0) { console.log('no limits heading on', slug); continue; }
  const block = `<!--calc:start--><h2 id="s-how-the-figures-are-calculated">How the figures are calculated</h2><p>${esc(intro)}</p><div style="overflow-x:auto"><table><thead><tr><th>Figure</th><th>What it tells you</th><th>How the workbook works it out</th></tr></thead><tbody>${rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('')}</tbody></table></div><p><b>Worked example.</b> ${esc(example)}</p><p class="small muted">Taken from the formulas inside the workbook. The example rows in the file are sample data for you to replace.</p><!--calc:end-->`;
  write(f, h.slice(0, at) + block + h.slice(at)); shop++;
}

// 3. the eight templated industry pages become noindex
const IND = ['for-hospitals', 'for-clinics', 'for-pharmacies', 'for-laboratories', 'for-retail', 'for-manufacturing', 'for-corporate', 'international'];
let noidx = 0;
for (const s of IND) {
  const f = 'intelligence-hub/' + s + '/index.html'; let h = read(f), o = h;
  h = h.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,follow">');
  if (h !== o) { write(f, h); noidx++; }
}
for (const f of ['llms.txt', 'llms-full.txt']) {
  const s = read(f).replace(/\r\n/g, '\n').split('\n').filter(l => !/gmtoolshub\.com\/intelligence-hub\/(for-|international)/.test(l)).join('\n');
  write(f, s);
}
console.log('ad code removed from', ads, 'tool pages | shop pages enriched', shop, '| industry pages set to noindex', noidx);
