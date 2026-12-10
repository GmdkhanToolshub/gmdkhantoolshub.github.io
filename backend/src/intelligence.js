// GM Intelligence Hub: Premium Excel and PDF export. Access is checked here, before any file is made.
// Records come from the shared demo generator, never from the request.
import Catalog from '../../assets/js/intelligence/catalog.js';
import { workbook } from './xlsx.js';
import { report } from './pdf.js';

const FEATURE = 'intelligence-export';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// opts come from the query string, so every value is checked against what the dashboard actually has
export function build(slug, opts, today) {
  const def = Catalog.get(slug);
  if (!def) return null;
  const all = Catalog.columns(def), filters = {}, applied = [];
  for (const c of def.cols) {
    const value = opts.filter ? opts.filter(c[0]) : '';
    const allowed = c[2] === 'pick' ? c[3] : c[2] === 'status' ? c[3].map(x => x[0]) : [];
    if (value && allowed.includes(value)) { filters[c[0]] = value; applied.push(`${c[1]}: ${value}`); }
  }
  const q = String(opts.q || '').slice(0, 40), sort = all.some(c => c[0] === opts.sort) ? opts.sort : 'date';
  if (q) applied.push(`Search: ${q}`);
  const rows = Catalog.select(def, Catalog.build(slug, today), { from: opts.from, to: opts.to, filters, q, sort, dir: opts.dir === '1' ? 1 : -1 });
  const wanted = String(opts.cols || '').split(',');
  const chosen = all.filter(c => wanted.includes(c[0])), shown = chosen.length ? chosen : all;
  const columns = shown.map(c => ({ header: c[1], key: c[0], width: c[2] === 'id' ? 14 : c[2] === 'pick' ? 24 : 15, type: c[2] === 'num' ? 'number' : c[2] === 'money' ? 'money' : c[2] === 'date' ? 'date' : 'text' }));
  const body = rows.map(r => shown.map(c => r[c[0]]));
  const figures = def.kpis.map(k => { const v = Catalog.measure(rows, k); return [k[0], k[3] === 'money' ? 'PKR ' + Math.round(v).toLocaleString('en-US') : k[1] === 'share' ? v + '%' : v.toLocaleString('en-US')]; });
  return { def, rows, columns, body, figures, filters: applied.join(', ') || 'None' };
}

export function hubExport(h) {
  async function publicRoutes(req, env, url, path, m) {
    if (path !== '/api/intelligence/export' || m !== 'GET') return null;
    const user = await h.requireFeature(req, env, FEATURE, false);
    await h.rateLimit(env, req, 'intel-export', 20);
    const q = n => (url.searchParams.get(n) || '').slice(0, 40);
    const format = q('format') === 'pdf' ? 'pdf' : 'xlsx';
    const today = new Date().toISOString().slice(0, 10);
    const from = DAY.test(q('from')) ? q('from') : Catalog.addDays(today, -89), to = DAY.test(q('to')) ? q('to') : today;
    const data = build(q('dashboard'), { from, to, q: q('q'), sort: q('sort'), dir: q('dir'), cols: (url.searchParams.get('cols') || '').slice(0, 300), filter: k => q('f_' + k) }, today);
    if (!data) throw h.bad('unknown_report', 'No such dashboard.', 404);
    const { def } = data, period = `${from} to ${to}`;
    let bytes;
    if (format === 'pdf') bytes = report({ title: def.name, subtitle: `Period ${period}  |  Filters: ${data.filters}  |  SAMPLE DATA`, figures: data.figures, columns: data.columns.map((c, i) => ({ header: c.header, width: i === 0 ? 1.1 : c.width / 14 })), rows: data.body.map(r => r.map((v, i) => data.columns[i].type === 'money' ? v.toLocaleString('en-US') : v)) });
    else bytes = workbook([
      { name: 'Summary', title: `${def.name}: summary`, filter: false, columns: [{ header: 'Measure', width: 34 }, { header: 'Value', width: 26 }], rows: [['Period', period], ['Filters', data.filters], ['Data', 'SAMPLE DATA, not real records'], ...data.figures, ['Records', String(data.rows.length)]] },
      { name: 'Records', title: def.record, columns: data.columns, rows: data.body }
    ], 'PKR');
    await h.audit(env, user.id, 'intelligence.export', 'report', def.slug, format);
    const origin = req.headers.get('Origin') || '';
    const headers = { 'Content-Type': format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="gm-${def.slug}-${today}.${format}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
    if (h.origins(env).includes(origin)) { headers['Access-Control-Allow-Origin'] = origin; headers['Access-Control-Allow-Credentials'] = 'true'; }
    return new Response(bytes, { status: 200, headers });
  }
  return { publicRoutes };
}
