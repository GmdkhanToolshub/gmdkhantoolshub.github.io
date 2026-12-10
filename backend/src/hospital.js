// GM Hospital Intelligence: Premium Excel and PDF export. Access is checked here, on the server, before any file is made.
// The data comes from the shared synthetic generator, never from the request, so a download cannot contain real patient data.
import HospitalData from '../../assets/js/hospital/data.js';
import { workbook } from './xlsx.js';
import { report as pdf } from './pdf.js';

const FEATURE = 'hospital-export';
const CURRENCIES = ['PKR', 'SAR', 'AED', 'QAR', 'OMR', 'BHD', 'KWD', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'MYR', 'SGD'];
const T = (header, width = 18) => ({ header, width, type: 'text' }), N = (header, width = 12) => ({ header, width, type: 'number' }), M = (header, width = 16) => ({ header, width, type: 'money' }), D = (header, width = 14) => ({ header, width, type: 'date' });

// which list each report shows, the field its filter box uses, its date field and the columns its search looks at (as on screen)
const LIST = {
  patients: ['patients', 'department', 'registered', ['id', 'name', 'gender', 'age', 'city', 'department', 'registered']],
  appointments: ['appointments', 'status', 'date', ['patientId', 'patient', 'doctor', 'department', 'date', 'time', 'status']],
  doctors: ['doctors', 'status', null, ['id', 'name', 'department', 'days', 'hours', 'fee', 'status']],
  departments: ['departments', 'status', null, ['id', 'name', 'floor', 'head', 'status']],
  beds: ['beds', 'ward', null, ['number', 'ward', 'patient', 'since', 'status']],
  billing: ['invoices', 'status', 'date', ['id', 'patient', 'service', 'date', 'amount', 'status']],
  pharmacy: ['pharmacy', 'level', null, ['id', 'name', 'form', 'stock', 'reorder', 'price', 'expiry', 'level']],
  inventory: ['inventory', 'level', null, ['id', 'name', 'category', 'quantity', 'reorder', 'cost', 'level']]
};
LIST.inventory[1] = 'category';
const level = r => r.stock !== undefined ? (r.stock <= r.reorder ? 'Low' : 'OK') : r.quantity !== undefined ? (r.quantity <= r.reorder ? 'Low' : 'OK') : undefined;

export function narrow(report, db, { q = '', f = '', from = '', to = '' }) {
  if (!Object.prototype.hasOwnProperty.call(LIST, report)) return { db, applied: '' };
  const [list, field, day, keys] = LIST[report], needle = q.toLowerCase(), dated = report === 'patients' ? false : day;
  const rows = db[list].filter(row => {
    const r = { ...row, level: level(row) };
    return (!f || String(r[field]) === f) && (!dated || ((!from || r[dated] >= from) && (!to || r[dated] <= to))) && (!needle || keys.some(k => String(r[k] ?? '').toLowerCase().includes(needle)));
  });
  const applied = [f && `${field}: ${f}`, needle && `search: ${q}`, dated && from && `from ${from}`, dated && to && `to ${to}`].filter(Boolean).join(', ');
  return { db: { ...db, [list]: rows }, applied };
}

function performance(db, from, to) {
  const inRange = x => x.date >= from && x.date <= to, ap = db.appointments.filter(inRange), inv = db.invoices.filter(inRange);
  const share = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
  const doctors = new Map(), depts = new Map();
  for (const a of ap) {
    const d = doctors.get(a.doctor) || { department: a.department, n: 0, done: 0 }; d.n++; if (a.status === 'Completed') d.done++; doctors.set(a.doctor, d);
    const p = depts.get(a.department) || { n: 0, done: 0, billed: 0 }; p.n++; if (a.status === 'Completed') p.done++; depts.set(a.department, p);
  }
  for (const i of inv) { const p = depts.get(i.department) || { n: 0, done: 0, billed: 0 }; p.billed += i.amount; depts.set(i.department, p); }
  return [
    { name: 'Doctor performance', title: `Doctor performance, ${from} to ${to} (SAMPLE DATA)`, columns: [T('Doctor', 26), T('Department', 22), N('Appointments', 15), N('Completed %', 14)], rows: [...doctors].sort((a, b) => b[1].n - a[1].n).map(([n, d]) => [n, d.department, d.n, share(d.done, d.n)]) },
    { name: 'Department performance', title: `Department performance, ${from} to ${to} (SAMPLE DATA)`, columns: [T('Department', 24), N('Appointments', 15), N('Completed %', 14), M('Billed')], rows: [...depts].sort((a, b) => b[1].n - a[1].n).map(([n, d]) => [n, d.n, share(d.done, d.n), d.billed]) }
  ];
}

export function sheetsFor(report, db, range) {
  if (report === 'performance') return performance(db, range.from, range.to);
  const sum = HospitalData.summary(db);
  const S = {
    patients: () => ({ name: 'Patients', title: 'Patient records (synthetic)', columns: [T('Patient ID', 13), T('Name', 24), T('Gender', 10), N('Age', 8), T('City', 14), T('Department', 22), D('Registered')], rows: db.patients.map(p => [p.id, p.name, p.gender, p.age, p.city, p.department, p.registered]) }),
    appointments: () => ({ name: 'Appointments', title: 'Appointment report', columns: [T('Appointment', 13), T('Patient ID', 13), T('Patient', 24), T('Doctor', 22), T('Department', 22), D('Date'), T('Time', 8), T('Status', 13)], rows: db.appointments.map(a => [a.id, a.patientId, a.patient, a.doctor, a.department, a.date, a.time, a.status]) }),
    doctors: () => ({ name: 'Doctors', title: 'Doctor report', columns: [T('Doctor ID', 11), T('Doctor', 26), T('Department', 22), T('Days', 18), T('Hours', 16), M('Fee'), T('Status', 11)], rows: db.doctors.map(d => [d.id, d.name, d.department, d.days, d.hours, d.fee, d.status]) }),
    departments: () => ({ name: 'Departments', title: 'Department report', columns: [T('Department', 24), T('Location', 12), T('Lead doctor', 26), N('Patients'), N('Doctors'), N('Appointments', 15)], rows: db.departments.map(d => [d.name, d.floor, d.head, db.patients.filter(p => p.department === d.name).length, db.doctors.filter(x => x.department === d.name).length, db.appointments.filter(a => a.department === d.name).length]) }),
    beds: () => ({ name: 'Bed occupancy', title: 'Ward and bed occupancy', columns: [T('Bed', 10), T('Ward', 18), T('Status', 12), T('Patient', 24), D('Since')], rows: db.beds.map(b => [b.number, b.ward, b.status, b.patient, b.since]) }),
    billing: () => ({ name: 'Billing', title: 'Billing summary', columns: [T('Invoice', 12), T('Patient', 24), T('Service', 18), D('Date'), M('Amount'), T('Status', 15)], rows: db.invoices.map(i => [i.id, i.patient, i.service, i.date, i.amount, i.status]) }),
    pharmacy: () => ({ name: 'Pharmacy', title: 'Pharmacy stock', columns: [T('Code', 10), T('Medicine', 26), T('Form', 10), N('In stock'), N('Reorder at'), M('Unit price'), D('Expiry'), M('Stock value')], rows: db.pharmacy.map((m, n) => [m.id, m.name, m.form, m.stock, m.reorder, m.price, m.expiry, { f: `D${n + 5}*F${n + 5}`, v: m.stock * m.price, type: 'money' }]) }),
    inventory: () => ({ name: 'Inventory', title: 'Inventory report', columns: [T('Code', 10), T('Item', 26), T('Category', 14), N('Quantity'), N('Reorder at'), M('Unit cost'), M('Value')], rows: db.inventory.map((m, n) => [m.id, m.name, m.category, m.quantity, m.reorder, m.cost, { f: `D${n + 5}*F${n + 5}`, v: m.quantity * m.cost, type: 'money' }]) })
  };
  const summary = () => {
    const last = n => n + 4, billed = db.invoices.reduce((a, i) => a + i.amount, 0), paid = db.invoices.filter(i => i.status === 'Paid').reduce((a, i) => a + i.amount, 0);
    const F = (f, v, type = 'number') => ({ f, v, type });
    const P = db.patients.length, A = db.appointments.length, I = db.invoices.length, B = db.beds.length;
    const rows = [
      ['Patients on record', F(`COUNTA(Patients!A5:A${last(P)})`, P)],
      ['Appointments today', F(`COUNTIFS(Appointments!F5:F${last(A)},B20)`, sum.appointments)],
      ['Appointments completed today', F(`COUNTIFS(Appointments!F5:F${last(A)},B20,Appointments!H5:H${last(A)},"Completed")`, sum.status.Completed)],
      ['Active doctors', F(`COUNTIF(Doctors!G5:G${last(db.doctors.length)},"Active")`, sum.doctors)],
      ['Beds', F(`COUNTA('Bed occupancy'!A5:A${last(B)})`, B)],
      ['Beds occupied', F(`COUNTIF('Bed occupancy'!C5:C${last(B)},"Occupied")`, sum.occupied)],
      ['Bed occupancy %', F('ROUND(B10/B9*100,1)', Math.round(sum.occupied / B * 1000) / 10)],
      ['Total billed', F(`SUM(Billing!E5:E${last(I)})`, billed, 'money')],
      ['Fully paid', F(`SUMIF(Billing!F5:F${last(I)},"Paid",Billing!E5:E${last(I)})`, paid, 'money')],
      ['Not fully paid', F('B12-B13', billed - paid, 'money')]
    ];
    while (rows.length < 15) rows.push(['', '']);
    rows.push(['Report date', db.today]);
    return { name: 'Summary', title: 'Management summary', filter: false, columns: [T('Measure', 34), { header: 'Value', width: 22, type: 'date' }], rows };
  };
  if (report === 'consolidated') return [summary(), S.patients(), S.appointments(), S.doctors(), S.departments(), S.beds(), S.billing(), S.pharmacy(), S.inventory()];
  return Object.prototype.hasOwnProperty.call(S, report) ? [S[report]()] : null;
}

function toPdf(sheets, currency, today) {
  const cell = (c, v) => { const raw = v && typeof v === 'object' ? v.v : v; return c.type === 'money' && typeof raw === 'number' ? raw.toLocaleString('en-US') : raw; };
  return pdf({ title: 'GM Hospital Intelligence', subtitle: `Report date ${today}  |  Amounts in ${currency}  |  SAMPLE DATA`,
    sections: sheets.map(s => ({ title: s.title, columns: s.columns.map(c => ({ header: c.header, width: (c.width || 14) / 14 })), rows: s.rows.map(r => s.columns.map((c, i) => cell(c, r[i]))) })) });
}

export function hospital(h) {
  async function publicRoutes(req, env, url, path, m) {
    if (path !== '/api/hospital/export' || m !== 'GET') return null;
    const user = await h.requireFeature(req, env, FEATURE, false); // 401 when signed out, 403 when not Premium
    await h.rateLimit(env, req, 'hospital-export', 20);
    const report = (url.searchParams.get('report') || 'consolidated').slice(0, 20);
    const currency = CURRENCIES.includes(url.searchParams.get('currency')) ? url.searchParams.get('currency') : 'PKR';
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date());
    const format = url.searchParams.get('format') === 'pdf' ? 'pdf' : 'xlsx';
    const param = n => (url.searchParams.get(n) || '').slice(0, 40), day = n => /^\d{4}-\d{2}-\d{2}$/.test(param(n)) ? param(n) : '';
    const filters = { q: param('q'), f: param('f'), from: day('from'), to: day('to') };
    const { db, applied } = narrow(report, HospitalData.build(today), filters);
    const sheets = sheetsFor(report, db, { from: filters.from || HospitalData.addDays(today, -29), to: filters.to || today });
    if (!sheets) throw h.bad('unknown_report', 'No such report.', 404);
    if (applied) sheets[0].title += ` (filtered: ${applied})`;
    await h.audit(env, user.id, 'hospital.export', 'report', report, `${format} ${currency}`);
    const origin = req.headers.get('Origin') || '', allowed = h.origins(env);
    const headers = { 'Content-Type': format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="gm-hospital-${report}-${today}.${format}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
    if (allowed.includes(origin)) { headers['Access-Control-Allow-Origin'] = origin; headers['Access-Control-Allow-Credentials'] = 'true'; }
    return new Response(format === 'pdf' ? toPdf(sheets, currency, today) : workbook(sheets, currency), { status: 200, headers });
  }
  return { publicRoutes };
}
