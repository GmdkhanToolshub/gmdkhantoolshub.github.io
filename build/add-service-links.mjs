// Adds one short, relevant service link at the end of the Excel, KPI, sales and reporting guides. Re-runnable.
import fs from 'fs';
const R = 'D:/GM_Claude/';
const S = {
  'excel-automation': ['Spending hours on the same Excel steps?', 'We can automate the repeat work in your workbook, with a written scope and price before anything starts.', 'See Excel automation'],
  'business-dashboards': ['Want this as a dashboard for your own numbers?', 'We build Excel dashboards from your measures, with a written definition for each one.', 'See dashboard service'],
  'data-analysis': ['Not sure what your figures are telling you?', 'Send your question and a sample of anonymised data, and get a written quote for the analysis.', 'See data analysis'],
  'reporting': ['Is your monthly report rebuilt by hand?', 'We set up a repeatable report so each new period takes fewer steps.', 'See reporting service'],
  'sales-operations': ['Need help with sales targets and distributor reporting?', 'We set up trackers and reviews around the way your sales team works.', 'See sales operations']
};
const PAGES = {
  'blog/automated-monthly-business-reporting-excel': 'reporting',
  'blog/business-intelligence-vs-business-analytics': 'data-analysis',
  'blog/check-distributor-sales-file': 'sales-operations',
  'blog/digital-transformation-start-with-data': 'data-analysis',
  'blog/employee-attendance-productivity-tracking-excel': 'excel-automation',
  'blog/excel-dashboard-guide-business-reporting': 'business-dashboards',
  'blog/excel-formulas-sales-ops': 'excel-automation',
  'blog/hr-attendance-dashboard-excel': 'business-dashboards',
  'blog/inventory-management-using-excel': 'excel-automation',
  'blog/sales-and-finance-totals-differ': 'reporting',
  'blog/sales-operations-explained': 'sales-operations',
  'blog/sales-performance-dashboard-measures': 'business-dashboards',
  'blog/sales-target-tracking': 'sales-operations',
  'blog/secondary-vs-primary-sales-fmcg': 'sales-operations',
  'blog/weighted-kpi-scorecard': 'business-dashboards',
  'blog/xlookup-vs-vlookup-vs-index-match': 'excel-automation',
  'excel-formulas': 'excel-automation'
};
let done = 0;
for (const [dir, key] of Object.entries(PAGES)) {
  const file = R + dir + '/index.html';
  if (!fs.existsSync(file)) { console.log('missing', dir); continue; }
  const up = '../'.repeat(dir.split('/').length);
  const [title, text, button] = S[key];
  let h = fs.readFileSync(file, 'utf8').replace(/<!-- gm:service:start -->[\s\S]*?<!-- gm:service:end -->\r?\n?/g, '');
  const block = `<!-- gm:service:start --><section class="section" style="padding-top:0" aria-label="Related service"><div class="container" style="max-width:860px"><div class="card" style="padding:22px;border-left:5px solid var(--accent)"><h2 style="font-size:1.2rem;margin:0 0 6px">${title}</h2><p style="margin:0 0 14px">${text}</p><div class="btn-row"><a class="btn btn-primary btn-sm" href="${up}solutions/${key}/">${button}</a><a class="btn btn-ghost btn-sm" href="${up}portfolio/fmcg-sales-bi/">View a sample dashboard (sample data)</a></div></div></div></section><!-- gm:service:end -->\n`;
  const at = h.indexOf('</main>');
  if (at < 0) { console.log('no main', dir); continue; }
  fs.writeFileSync(file, h.slice(0, at) + block + h.slice(at), 'utf8');
  done++;
}
console.log('service links added to', done, 'pages');
