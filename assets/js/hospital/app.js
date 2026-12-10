/* GM Hospital Intelligence: demonstration dashboard. Data is synthetic and stays in this browser.
   Excel files are made only by the server after it has checked Premium access; no spreadsheet code exists here. */
(function () {
  'use strict';
  var HD = window.HospitalData, KEY = 'gm.hospital.demo', SKEY = 'gm.hospital.settings';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, text, cls) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var svg = function (tag, attrs) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; };
  var api = ((window.GM_ACCOUNT && window.GM_ACCOUNT.apiBase) || '').replace(/\/+$/, '');

  var DEFAULTS = { hospital: 'GM Demo Hospital', branch: 'Main branch', branches: 'Main branch', currency: 'PKR', locale: 'en-PK', timezone: 'Asia/Karachi', phonecode: '+92' };
  var settings = Object.assign({}, DEFAULTS, read(SKEY) || {});
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('This browser could not save. Changes last until you close the page.'); return false; } }
  function todayInZone() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: settings.timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return HD.iso(new Date()); } }
  var db = read(KEY);
  if (!db || db.version !== 3 || db.today !== todayInZone()) db = HD.build(todayInZone());
  function save() { write(KEY, db); }

  var money = function (v) { try { return new Intl.NumberFormat(settings.locale, { style: 'currency', currency: settings.currency, maximumFractionDigits: 0 }).format(v); } catch (e) { return settings.currency + ' ' + v; } };
  var num = function (v) { try { return new Intl.NumberFormat(settings.locale).format(v); } catch (e) { return String(v); } };
  var date = function (d) { if (!d) return ''; var p = d.split('-'); try { return new Intl.DateTimeFormat(settings.locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(+p[0], +p[1] - 1, +p[2])); } catch (e) { return d; } };
  var time = function (t) { if (!t) return ''; var p = t.split(':'), h = +p[0]; return ((h + 11) % 12 + 1) + ':' + p[1] + (h < 12 ? ' AM' : ' PM'); };
  var weekday = function (d) { var p = d.split('-'); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; };

  var ICON = {
    dashboard: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', patients: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5"/><path d="M16 5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3 2.5 3 5"/>',
    appointments: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', doctors: '<path d="M6 4v5a4 4 0 0 0 8 0V4"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
    departments: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>', beds: '<path d="M3 18V6M3 14h18v4M21 14a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="11" r="2"/>',
    billing: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>', pharmacy: '<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-45 12 12.5)"/><path d="M9.5 10l5 5"/>', labs: '<path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 3h8M8 15h8"/>',
    inventory: '<path d="M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>', staff: '<circle cx="12" cy="8" r="3"/><path d="M6 20c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/>', reports: '<path d="M4 20h16M6 20v-7M11 20V8M16 20v-9M5 8l5-4 4 3 5-4"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>', plus: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6 2 0 3.5.5 4.6 1.4M18 9v8M14 13h8"/>', refresh: '<path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/>', excel: '<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 11l6 7M14 11l-6 7"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', calplus: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>'
  };
  function icon(n) { var s = svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false', class: 'h-ico' }); s.innerHTML = ICON[n] || ''; return s; }
  function button(text, fn, cls, ic) { var b = el('button', undefined, 'h-btn' + (cls ? ' ' + cls : '')); b.type = 'button'; if (ic) b.appendChild(icon(ic)); b.appendChild(el('span', text)); b.addEventListener('click', fn); return b; }
  var toastTimer; function toast(t) { var n = $('#h-toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { n.classList.remove('on'); }, 3500); }

  /* ---------- module definitions: one engine drives search, filter, sort, pages, add, edit and delete ---------- */
  function names(list) { return db[list].map(function (x) { return x.name; }); }
  var BADGE = { Completed: 'good', Ready: 'good', Paid: 'good', Active: 'good', Available: 'good', 'In Progress': 'info', 'In progress': 'info', Occupied: 'info', 'Sample collected': 'warn', Scheduled: 'warn', 'Partially paid': 'warn', 'On leave': 'warn', Unpaid: 'bad', Cancelled: 'bad', Low: 'bad', OK: 'good', Inactive: 'bad' };
  var MODULES = {
    patients: { title: 'Patients', one: 'Patient', list: 'patients', prefix: 'PT-', filter: 'department', cols: [['id', 'Patient ID'], ['name', 'Name'], ['gender', 'Gender'], ['age', 'Age'], ['city', 'City'], ['department', 'Department'], ['registered', 'Registered', 'date']],
      fields: [['name', 'Full name'], ['gender', 'Gender', ['Female', 'Male']], ['age', 'Age', 'number'], ['phone', 'Phone'], ['city', 'City'], ['department', 'Department', function () { return names('departments'); }], ['registered', 'Registered on', 'date']] },
    appointments: { title: 'Appointments', one: 'Appointment', list: 'appointments', prefix: 'APT-', filter: 'status', range: 'date', cols: [['patientId', 'Patient ID'], ['patient', 'Patient'], ['doctor', 'Doctor'], ['department', 'Department'], ['date', 'Date', 'date'], ['time', 'Time', 'time'], ['status', 'Status', 'badge']],
      fields: [['patient', 'Patient name'], ['doctor', 'Doctor', function () { return names('doctors'); }], ['date', 'Date', 'date'], ['time', 'Time', 'time'], ['status', 'Status', ['Scheduled', 'In Progress', 'Completed', 'Cancelled']]],
      before: function (row, old) {
        var doc = db.doctors.filter(function (d) { return d.name === row.doctor; })[0]; if (doc) row.department = doc.department;
        var clash = db.appointments.some(function (a) { return a !== old && a.doctor === row.doctor && a.date === row.date && a.time === row.time && a.status !== 'Cancelled'; });
        if (clash && row.status !== 'Cancelled') return row.doctor + ' already has an appointment at that time. Choose another time.';
        var p = db.patients.filter(function (x) { return x.name.toLowerCase() === row.patient.toLowerCase(); })[0]; row.patientId = old && old.patient === row.patient ? old.patientId : (p ? p.id : 'New patient');
      } },
    doctors: { title: 'Doctors', one: 'Doctor', list: 'doctors', prefix: 'DOC-', filter: 'status', cols: [['id', 'ID'], ['name', 'Doctor'], ['department', 'Department'], ['days', 'Days'], ['hours', 'Hours'], ['fee', 'Fee', 'money'], ['status', 'Status', 'badge']],
      fields: [['name', 'Name'], ['department', 'Department', function () { return names('departments'); }], ['days', 'Available days'], ['hours', 'Hours'], ['fee', 'Consultation fee', 'number'], ['status', 'Status', ['Active', 'On leave']]] },
    departments: { title: 'Departments', one: 'Department', list: 'departments', prefix: 'DEP-', filter: 'status', cols: [['id', 'ID'], ['name', 'Department'], ['floor', 'Location'], ['head', 'Lead doctor'], ['patients', 'Patients', 'calc'], ['status', 'Status', 'badge']],
      calc: { patients: function (d) { return db.patients.filter(function (p) { return p.department === d.name; }).length; } },
      fields: [['name', 'Name'], ['floor', 'Location'], ['head', 'Lead doctor'], ['status', 'Status', ['Active', 'Inactive']]] },
    beds: { title: 'Ward & Beds', one: 'Bed', list: 'beds', prefix: 'BED-', filter: 'ward', cols: [['number', 'Bed'], ['ward', 'Ward'], ['patient', 'Patient'], ['since', 'Since', 'date'], ['status', 'Status', 'badge']],
      fields: [['number', 'Bed number'], ['ward', 'Ward', ['General Ward', 'Private Rooms', 'ICU', 'Maternity', 'Children']], ['patient', 'Patient (leave empty to free the bed)']],
      before: function (row) { row.patient = (row.patient || '').trim(); row.status = row.patient ? 'Occupied' : 'Available'; row.since = row.patient ? (row.since || db.today) : ''; }, optional: ['patient'] },
    billing: { title: 'Billing', one: 'Invoice', list: 'invoices', prefix: 'INV-', filter: 'status', range: 'date', cols: [['id', 'Invoice'], ['patient', 'Patient'], ['service', 'Service'], ['date', 'Date', 'date'], ['amount', 'Amount', 'money'], ['status', 'Status', 'badge']],
      fields: [['patient', 'Patient name'], ['service', 'Service', ['Consultation', 'Laboratory tests', 'Radiology', 'Room charges', 'Pharmacy', 'Procedure']], ['date', 'Date', 'date'], ['amount', 'Amount', 'number'], ['status', 'Status', ['Unpaid', 'Partially paid', 'Paid']]], print: true },
    pharmacy: { title: 'Pharmacy Stock', one: 'Medicine', list: 'pharmacy', prefix: 'MED-', filter: 'level', cols: [['id', 'Code'], ['name', 'Medicine'], ['form', 'Form'], ['stock', 'In stock'], ['reorder', 'Reorder at'], ['price', 'Unit price', 'money'], ['expiry', 'Expiry', 'date'], ['level', 'Level', 'badge']],
      calc: { level: function (r) { return +r.stock <= +r.reorder ? 'Low' : 'OK'; } }, stock: 'stock',
      fields: [['name', 'Medicine'], ['form', 'Form'], ['stock', 'In stock', 'number'], ['reorder', 'Reorder level', 'number'], ['price', 'Unit price', 'number'], ['expiry', 'Expiry date', 'date']] },
    labs: { title: 'Lab Reports', one: 'Lab report', list: 'labs', prefix: 'LAB-', filter: 'status', range: 'date', cols: [['id', 'Report'], ['patient', 'Patient'], ['test', 'Test'], ['date', 'Date', 'date'], ['result', 'Result note'], ['status', 'Status', 'badge']],
      fields: [['patient', 'Patient name'], ['test', 'Test'], ['date', 'Date', 'date'], ['result', 'Result note'], ['status', 'Status', ['Sample collected', 'In progress', 'Ready']]], optional: ['result'], print: true },
    inventory: { title: 'Inventory', one: 'Item', list: 'inventory', prefix: 'ITM-', filter: 'category', cols: [['id', 'Code'], ['name', 'Item'], ['category', 'Category'], ['quantity', 'Quantity'], ['reorder', 'Reorder at'], ['cost', 'Unit cost', 'money'], ['level', 'Level', 'badge']],
      calc: { level: function (r) { return +r.quantity <= +r.reorder ? 'Low' : 'OK'; } }, stock: 'quantity',
      fields: [['name', 'Item'], ['category', 'Category'], ['quantity', 'Quantity', 'number'], ['reorder', 'Reorder level', 'number'], ['cost', 'Unit cost', 'number']] },
    staff: { title: 'Staff', one: 'Staff member', list: 'staff', prefix: 'EMP-', filter: 'role', cols: [['id', 'ID'], ['name', 'Name'], ['role', 'Role'], ['department', 'Department'], ['shift', 'Shift'], ['status', 'Status', 'badge']],
      fields: [['name', 'Full name'], ['role', 'Role'], ['department', 'Department', function () { return names('departments'); }], ['shift', 'Shift', ['Morning', 'Evening', 'Night']], ['phone', 'Phone'], ['status', 'Status', ['Active', 'On leave']]] }
  };
  var NAV = [['dashboard', 'Dashboard'], ['patients', 'Patients'], ['appointments', 'Appointments'], ['doctors', 'Doctors'], ['departments', 'Departments'], ['beds', 'Ward & Beds'], ['billing', 'Billing'], ['pharmacy', 'Pharmacy'], ['labs', 'Lab Reports'], ['inventory', 'Inventory'], ['staff', 'Staff'], ['reports', 'Reports & Analytics'], ['settings', 'Settings']];
  var state = {};
  function st(k) { return state[k] || (state[k] = { q: '', f: '', sort: '', dir: 1, page: 0, from: '', to: '' }); }
  function value(def, row, key) { return def.calc && def.calc[key] ? def.calc[key](row) : row[key]; }
  function cell(def, row, c) {
    var v = value(def, row, c[0]), td = el('td');
    if (c[2] === 'money') td.textContent = money(v); else if (c[2] === 'date') td.textContent = date(v); else if (c[2] === 'time') td.textContent = time(v);
    else if (c[2] === 'badge') td.appendChild(el('span', v, 'h-badge ' + (BADGE[v] || ''))); else td.textContent = v === undefined || v === '' ? '—' : v;
    td.setAttribute('data-label', c[1]); return td;
  }

  /* ---------- add / edit ---------- */
  function form(key, row, preset) {
    var def = MODULES[key], dlg = $('#h-dialog'), f = $('#h-form'); f.textContent = '';
    f.appendChild(el('h2', (row ? 'Edit ' : 'Add ') + def.one.toLowerCase()));
    var inputs = {};
    def.fields.forEach(function (fd) {
      var lab = el('label'), name = fd[0], type = fd[2], input;
      lab.appendChild(el('span', fd[1]));
      if (Array.isArray(type) || typeof type === 'function') { input = el('select'); (typeof type === 'function' ? type() : type).forEach(function (o) { var op = el('option', o); op.value = o; input.appendChild(op); }); }
      else { input = el('input'); input.type = type || 'text'; if (type === 'number') { input.min = '0'; input.step = '1'; } if (!type) input.maxLength = 80; }
      input.name = name; input.required = !(def.optional && def.optional.indexOf(name) >= 0);
      var v = row ? row[name] : (preset && preset[name] !== undefined ? preset[name] : (type === 'date' ? db.today : ''));
      if (v !== '' && v !== undefined) input.value = v;
      inputs[name] = input; lab.appendChild(input); f.appendChild(lab);
    });
    var err = el('p', '', 'h-error'); err.setAttribute('role', 'alert'); f.appendChild(err);
    var bar = el('div', undefined, 'h-row'); var ok = el('button', 'Save', 'h-btn primary'); ok.type = 'submit'; bar.appendChild(ok); bar.appendChild(button('Cancel', function () { dlg.close(); })); f.appendChild(bar);
    f.onsubmit = function (e) {
      e.preventDefault();
      var next = Object.assign({}, row || {});
      def.fields.forEach(function (fd) { var v = inputs[fd[0]].value.trim(); next[fd[0]] = fd[2] === 'number' ? Number(v) : v; });
      var problem = def.before && def.before(next, row);
      if (problem) { err.textContent = problem; return; }
      if (row) Object.assign(row, next);
      else { var top = db[def.list].reduce(function (m, x) { return Math.max(m, +String(x.id).replace(/\D/g, '') || 0); }, 0); next.id = def.prefix + String(top + 1).padStart(def.prefix === 'PT-' ? 5 : 3, '0'); db[def.list].unshift(next); }
      save(); dlg.close(); render(); toast(def.one + (row ? ' updated.' : ' added.'));
    };
    dlg.showModal();
  }
  function remove(key, row) {
    var def = MODULES[key];
    if (!window.confirm('Delete this ' + def.one.toLowerCase() + ' from the demonstration data?')) return;
    db[def.list].splice(db[def.list].indexOf(row), 1); save(); render(); toast(def.one + ' deleted.');
  }

  /* ---------- table view ---------- */
  function filtered(key) {
    var def = MODULES[key], s = st(key), q = s.q.toLowerCase();
    var rows = db[def.list].filter(function (r) {
      if (s.f && String(value(def, r, def.filter)) !== s.f) return false;
      if (def.range) { if (s.from && r[def.range] < s.from) return false; if (s.to && r[def.range] > s.to) return false; }
      return !q || def.cols.some(function (c) { return String(value(def, r, c[0])).toLowerCase().indexOf(q) >= 0; });
    });
    if (s.sort) rows.sort(function (a, b) { var x = value(def, a, s.sort), y = value(def, b, s.sort); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * s.dir; });
    return rows;
  }
  function module(key, root) {
    var def = MODULES[key], s = st(key);
    var tools = el('div', undefined, 'h-tools');
    var q = el('input'); q.type = 'search'; q.placeholder = 'Search ' + def.title.toLowerCase(); q.value = s.q; q.setAttribute('aria-label', 'Search ' + def.title); tools.appendChild(q);
    var sel = el('select'); sel.setAttribute('aria-label', 'Filter by ' + def.filter); var all = el('option', 'All ' + def.filter + (def.filter.slice(-1) === 's' ? '' : 's')); all.value = ''; sel.appendChild(all);
    Array.from(new Set(db[def.list].map(function (r) { return String(value(def, r, def.filter)); }))).sort().forEach(function (v) { var o = el('option', v); o.value = v; sel.appendChild(o); }); sel.value = s.f; tools.appendChild(sel);
    if (def.range) [['from', 'From'], ['to', 'To']].forEach(function (d) { var l = el('label', d[1] + ' ', 'h-date'), i = el('input'); i.type = 'date'; i.value = s[d[0]]; i.addEventListener('change', function () { s[d[0]] = i.value; s.page = 0; draw(); }); l.appendChild(i); tools.appendChild(l); });
    tools.appendChild(el('span', undefined, 'h-grow'));
    tools.appendChild(button('Add ' + def.one.toLowerCase(), function () { form(key); }, 'primary'));
    if (['patients', 'appointments', 'doctors', 'departments', 'beds', 'billing', 'pharmacy', 'inventory'].indexOf(key) >= 0) [['xlsx', 'Excel'], ['pdf', 'PDF']].forEach(function (f) { tools.appendChild(button(f[1], function () { exportReport(key, f[0], { q: s.q, f: s.f, from: s.from, to: s.to }); }, 'excel', 'excel')); });
    root.appendChild(tools);
    var count = el('p', '', 'h-count'); count.setAttribute('role', 'status'); root.appendChild(count);
    var wrap = el('div', undefined, 'h-tablewrap'); root.appendChild(wrap);
    var pager = el('div', undefined, 'h-pager'); root.appendChild(pager);
    function draw() {
      var rows = filtered(key), pages = Math.max(1, Math.ceil(rows.length / 10)); s.page = Math.min(s.page, pages - 1);
      var table = el('table', undefined, 'h-table'), tr = el('tr');
      def.cols.forEach(function (c) { var th = el('th'), b = el('button', c[1] + (s.sort === c[0] ? (s.dir > 0 ? ' ↑' : ' ↓') : '')); b.type = 'button'; b.addEventListener('click', function () { s.dir = s.sort === c[0] ? -s.dir : 1; s.sort = c[0]; draw(); }); th.appendChild(b); th.setAttribute('aria-sort', s.sort === c[0] ? (s.dir > 0 ? 'ascending' : 'descending') : 'none'); tr.appendChild(th); });
      tr.appendChild(el('th', 'Actions')); var head = el('thead'); head.appendChild(tr); table.appendChild(head);
      var body = el('tbody');
      rows.slice(s.page * 10, s.page * 10 + 10).forEach(function (r) {
        var line = el('tr'); def.cols.forEach(function (c) { line.appendChild(cell(def, r, c)); });
        var act = el('td', undefined, 'h-act');
        act.appendChild(button('Edit', function () { form(key, r); }, 'small'));
        if (def.stock) { act.appendChild(button('+10', function () { r[def.stock] = +r[def.stock] + 10; save(); draw(); }, 'small')); act.appendChild(button('−10', function () { r[def.stock] = Math.max(0, +r[def.stock] - 10); save(); draw(); }, 'small')); }
        if (key === 'beds' && r.status === 'Occupied') act.appendChild(button('Discharge', function () { r.patient = ''; r.since = ''; r.status = 'Available'; save(); draw(); toast('Bed ' + r.number + ' is now available.'); }, 'small'));
        if (def.print) act.appendChild(button('Print', function () { printOne(def, r); }, 'small'));
        act.appendChild(button('Delete', function () { remove(key, r); }, 'small danger'));
        line.appendChild(act); body.appendChild(line);
      });
      table.appendChild(body); wrap.textContent = ''; wrap.appendChild(table);
      if (!rows.length) wrap.appendChild(el('p', 'Nothing matches. Clear the search or add a new record.', 'h-empty'));
      count.textContent = num(rows.length) + ' record' + (rows.length === 1 ? '' : 's');
      pager.textContent = ''; var prev = button('Previous', function () { s.page--; draw(); }), nxt = button('Next', function () { s.page++; draw(); }); prev.disabled = s.page === 0; nxt.disabled = s.page >= pages - 1;
      pager.appendChild(prev); pager.appendChild(el('span', 'Page ' + (s.page + 1) + ' of ' + num(pages))); pager.appendChild(nxt);
    }
    q.addEventListener('input', function () { s.q = q.value; s.page = 0; draw(); });
    sel.addEventListener('change', function () { s.f = sel.value; s.page = 0; draw(); });
    draw();
  }
  function printOne(def, r) {
    var box = $('#h-print'); box.textContent = '';
    box.appendChild(el('h1', settings.hospital)); box.appendChild(el('p', def.one + ' · demonstration data'));
    var t = el('table'); def.cols.forEach(function (c) { var tr = el('tr'); tr.appendChild(el('th', c[1])); tr.appendChild(cell(def, r, c)); t.appendChild(tr); }); box.appendChild(t);
    document.body.classList.add('printing'); window.print(); document.body.classList.remove('printing');
  }

  /* ---------- charts ---------- */
  function card(title, cls) { var c = el('section', undefined, 'h-card' + (cls ? ' ' + cls : '')); c.appendChild(el('h2', title)); return c; }
  function donut(parts, big, small, label) {
    var total = parts.reduce(function (a, p) { return a + p.value; }, 0) || 1, wrap = el('div', undefined, 'h-donut');
    var s = svg('svg', { viewBox: '0 0 120 120', role: 'img', 'aria-label': label + ': ' + parts.map(function (p) { return p.name + ' ' + p.value; }).join(', ') }), at = 0, C = 2 * Math.PI * 46;
    parts.forEach(function (p) { var len = p.value / total * C; var c = svg('circle', { cx: 60, cy: 60, r: 46, fill: 'none', stroke: p.color, 'stroke-width': 16, 'stroke-dasharray': len + ' ' + (C - len), 'stroke-dashoffset': -at, transform: 'rotate(-90 60 60)' }); var tt = svg('title', {}); tt.textContent = p.name + ': ' + p.value; c.appendChild(tt); s.appendChild(c); at += len; });
    var t = svg('text', { x: 60, y: small ? 57 : 66, 'text-anchor': 'middle', class: 'h-donut-big' }); t.textContent = big; s.appendChild(t);
    if (small) { var u = svg('text', { x: 60, y: 76, 'text-anchor': 'middle', class: 'h-donut-small' }); u.textContent = small; s.appendChild(u); }
    wrap.appendChild(s);
    var ul = el('ul', undefined, 'h-legend'); parts.forEach(function (p) { var li = el('li'); var dot = el('i'); dot.style.background = p.color; li.appendChild(dot); li.appendChild(el('span', p.name)); li.appendChild(el('b', num(p.value))); ul.appendChild(li); }); wrap.appendChild(ul);
    return wrap;
  }
  var COLORS = ['#6726E8', '#1677FF', '#13B8D6', '#F5A623', '#F45B9A'];
  function hbars(rows) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.count; }).concat(1)), ul = el('ul', undefined, 'h-bars');
    rows.forEach(function (r, i) { var li = el('li'); li.appendChild(el('span', r.name)); var track = el('div'), bar = el('i'); bar.style.width = (r.count / max * 100) + '%'; bar.style.background = COLORS[i % COLORS.length]; track.appendChild(bar); track.appendChild(el('b', num(r.count))); li.appendChild(track); ul.appendChild(li); });
    return ul;
  }
  function line(points) {
    var W = 460, H = 190, L = 36, B = 24, T = 10, max = Math.max(100, Math.ceil(Math.max.apply(null, points.map(function (p) { return p.count; })) / 100) * 100);
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'h-line', role: 'img', 'aria-label': 'Patient visits for seven days: ' + points.map(function (p) { return weekday(p.date) + ' ' + p.count; }).join(', ') });
    var x = function (i) { return L + 14 + i * (W - L - 28) / (points.length - 1); }, y = function (v) { return T + (H - T - B) * (1 - v / max); };
    for (var g = 0; g <= 4; g++) { var v = max / 4 * g; s.appendChild(svg('line', { x1: L, x2: W - 4, y1: y(v), y2: y(v), class: 'h-grid' })); var t = svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'h-axis' }); t.textContent = v; s.appendChild(t); }
    var d = points.map(function (p, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(p.count); }).join(' ');
    var defs = svg('defs', {}), gr = svg('linearGradient', { id: 'h-fill', x1: 0, y1: 0, x2: 0, y2: 1 }); gr.appendChild(svg('stop', { offset: '0', 'stop-color': '#6726E8', 'stop-opacity': '.5' })); gr.appendChild(svg('stop', { offset: '1', 'stop-color': '#6726E8', 'stop-opacity': '.04' })); defs.appendChild(gr); s.appendChild(defs);
    s.appendChild(svg('path', { d: d + ' L' + x(points.length - 1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + ' Z', fill: 'url(#h-fill)' }));
    s.appendChild(svg('path', { d: d, fill: 'none', stroke: '#5B21D6', 'stroke-width': 2.5 }));
    var tip = el('p', 'Point at a day to see its visits.', 'h-tip');
    points.forEach(function (p, i) {
      var c = svg('circle', { cx: x(i), cy: y(p.count), r: 5, fill: '#fff', stroke: '#5B21D6', 'stroke-width': 2.5, tabindex: 0, role: 'button', 'aria-label': date(p.date) + ': ' + p.count + ' visits' });
      var show = function () { tip.textContent = weekday(p.date) + ', ' + date(p.date) + ': ' + num(p.count) + ' visits'; };
      c.addEventListener('pointerenter', show); c.addEventListener('focus', show); c.addEventListener('click', show); s.appendChild(c);
      var t = svg('text', { x: x(i), y: H - 6, 'text-anchor': 'middle', class: 'h-axis' }); t.textContent = weekday(p.date); s.appendChild(t);
    });
    var w = el('div'); w.appendChild(s); w.appendChild(tip); return w;
  }
  function charts(sum, into) {
    var a = card('Bed Occupancy', 'span5'); a.classList.add('h-bed'); a.appendChild(donut([{ name: 'Occupied', value: sum.occupied, color: '#6726E8' }, { name: 'Available', value: sum.available, color: '#38BDF8' }], Math.round(sum.occupied / (sum.beds || 1) * 100) + '%', '', 'Bed occupancy')); into.appendChild(a);
    var b = card('Patients by Department', 'span7'); b.appendChild(hbars(sum.byDept.slice(0, 5))); into.appendChild(b);
    var c = card('Patient Trend (Last 7 Days)', 'span7'); c.classList.add('h-week'); c.appendChild(line(sum.trend)); into.appendChild(c);
    var d = card('Appointment Status', 'span5'); d.appendChild(donut([{ name: 'Completed', value: sum.status.Completed || 0, color: '#16B85A' }, { name: 'Scheduled', value: sum.status.Scheduled || 0, color: '#1E9BF0' }, { name: 'In Progress', value: sum.status['In Progress'] || 0, color: '#F5A623' }, { name: 'Cancelled', value: sum.status.Cancelled || 0, color: '#F45B9A' }], num(sum.appointments), 'Today', 'Appointment status today')); into.appendChild(d);
  }

  /* ---------- operations view: month chart, month table, status tiles, averages ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var monthName = function (m) { return MONTHS[+m.slice(5) - 1] + ' ' + m.slice(2, 4); };
  function areaChart(points, label) {
    var W = 460, H = 230, L = 44, max = Math.max.apply(null, points.map(function (p) { return p.v; }).concat(1)), x = function (i) { return L + 8 + i * (W - L - 18) / (points.length - 1); }, y = function (v) { return 10 + (H - 36) * (1 - v / max); };
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'h-line h-area', role: 'img', 'aria-label': label + ': ' + points.map(function (p) { return p.label + ' ' + p.v; }).join(', ') });
    for (var g = 0; g <= 4; g++) { var v = Math.round(max / 4 * g); s.appendChild(svg('line', { x1: L, x2: W - 4, y1: y(v), y2: y(v), class: 'h-grid' })); var t = svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'h-axis' }); t.textContent = num(v); s.appendChild(t); }
    var d = points.map(function (p, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(p.v); }).join(' ');
    s.appendChild(svg('path', { d: d + ' L' + x(points.length - 1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + 'Z', fill: '#7C4DFF', opacity: '.42' })); s.appendChild(svg('path', { d: d, fill: 'none', stroke: '#B79BFF', 'stroke-width': 3 }));
    points.forEach(function (p, i) { var c = svg('circle', { cx: x(i), cy: y(p.v), r: 4, fill: '#fff', stroke: '#8B5CF6', 'stroke-width': 2 }), tt = svg('title', {}); tt.textContent = p.label + ': ' + num(p.v); c.appendChild(tt); s.appendChild(c); if (i % 2 === 0) { var l = svg('text', { x: x(i), y: H - 6, 'text-anchor': 'middle', class: 'h-axis' }); l.textContent = p.label.slice(0, 3); s.appendChild(l); } });
    return s;
  }
  function tiles(list, total) {
    var box = el('div', undefined, 'h-tiles'), kinds = [['good', 'Completed'], ['info', 'In Progress'], ['warn', 'Scheduled']];
    kinds.forEach(function (k) { var d = el('div', undefined, k[0]), n = list[k[1]] || 0; d.appendChild(el('span', k[1])); d.appendChild(el('b', num(n))); d.appendChild(el('small', '(' + (total ? (n / total * 100).toFixed(1) : 0) + '%)')); box.appendChild(d); });
    return box;
  }
  function operations(grid) {
    var a = card('Monthly Admissions vs Discharges', 'span7'); a.appendChild(columnsChart(db.monthly.map(function (m) { return { label: monthName(m.month).slice(0, 3), a: m.admissions, d: m.discharges }; }), [['a', 'Admissions'], ['d', 'Discharges']], num, 'Monthly admissions and discharges')); grid.appendChild(a);
    var b = card('Monthly Patient Visits', 'span5'); b.appendChild(areaChart(db.monthly.map(function (m) { return { label: monthName(m.month), v: m.visits }; }), 'Monthly patient visits')); grid.appendChild(b);
    var t = card('Month-wise Operations', 'span7'); var tbl = plainTable(['Month', 'Visits', 'Admissions', 'Discharges', 'Net change', 'Discharge ratio'], db.monthly.map(function (m) { return [monthName(m.month), num(m.visits), num(m.admissions), num(m.discharges), '+' + num(m.admissions - m.discharges), (m.discharges / m.admissions * 100).toFixed(1) + '%']; }));
    [].forEach.call(tbl.querySelectorAll('tbody tr td:last-child'), function (td) { var p = el('span', td.textContent, 'h-pct'); td.textContent = ''; td.appendChild(p); }); t.appendChild(tbl); grid.appendChild(t);
  }
  function averages(grid) {
    var c = card('Key Insights (monthly average)', 'span12 h-insights'), row = el('div'), n = db.monthly.length;
    [['patients', 'Avg. visits', 'visits', '#38A5FF'], ['beds', 'Avg. admissions', 'admissions', '#34E58A'], ['reports', 'Avg. discharges', 'discharges', '#A98BFF']].forEach(function (x) {
      var d = el('div'), ic = icon(x[0]); ic.style.color = x[3]; d.appendChild(ic); var s = el('span'); s.appendChild(el('small', x[1])); var b = el('b', num(Math.round(db.monthly.reduce(function (a2, m) { return a2 + m[x[2]]; }, 0) / n))); b.appendChild(el('i', ' / month')); s.appendChild(b); d.appendChild(s); row.appendChild(d);
    });
    c.appendChild(row); grid.appendChild(c);
  }

  /* ---------- dashboard ---------- */
  function change(now, was) { if (!was) return ''; var p = Math.round((now - was) / was * 100); return (p >= 0 ? '↑ +' : '↓ ') + p + '%'; }
  function kpi(label, big, extra, ic, tone, hint, go) {
    var b = el('button', undefined, 'h-kpi'); b.type = 'button'; var i = el('i', undefined, tone); i.appendChild(icon(ic)); b.appendChild(i); b.appendChild(el('span', label));
    var v = el('strong'); v.appendChild(typeof big === 'string' ? document.createTextNode(big) : big); if (extra) v.appendChild(el('em', extra, extra.charAt(0) === '↓' ? 'down' : '')); b.appendChild(v);
    b.title = hint; b.addEventListener('click', function () { location.hash = go; }); return b;
  }
  function dashboard(root) {
    var s = HD.summary(db), kp = el('div', undefined, 'h-kpis');
    kp.appendChild(kpi('Total Patients', num(s.patients), change(s.newPatients30, s.newPatientsPrev30), 'patients', 'blue', 'Change in new registrations: last 30 days against the 30 before', 'patients'));
    kp.appendChild(kpi("Today's Appointments", num(s.appointments), change(s.appointments, s.appointmentsYesterday), 'appointments', 'pink', 'Change against yesterday', 'appointments'));
    kp.appendChild(kpi('Active Doctors', num(s.doctors), '', 'doctors', 'sky', 'Doctors marked Active', 'doctors'));
    var beds = document.createDocumentFragment(); beds.appendChild(el('b', num(s.available), 'h-free')); beds.appendChild(document.createTextNode(' / ' + num(s.beds)));
    kp.appendChild(kpi('Available Beds', beds, '', 'beds', 'violet', 'Free beds of all beds', 'beds'));
    root.appendChild(kp);
    var stay = function (type) { return db.stays.filter(function (x) { return x.date === db.today && x.type === type; }).length; };
    var since = HD.addDays(db.today, -29), revenue = db.invoices.filter(function (x) { return x.date >= since; }).reduce(function (a, x) { return a + x.amount; }, 0);
    var kp2 = el('div', undefined, 'h-kpis');
    kp2.appendChild(kpi('Admissions Today', num(stay('Admission')), '', 'patients', 'sky', 'Sample admissions recorded today', 'reports'));
    kp2.appendChild(kpi('Discharges Today', num(stay('Discharge')), '', 'beds', 'violet', 'Sample discharges recorded today', 'reports'));
    kp2.appendChild(kpi('Revenue, 30 days', money(revenue), '', 'billing', 'blue', 'Sample billing in the last 30 days', 'billing'));
    kp2.appendChild(kpi('Bed Occupancy', Math.round(s.occupied / (s.beds || 1) * 100) + '%', '', 'reports', 'pink', 'Occupied beds as a share of all beds', 'beds'));
    root.appendChild(kp2);
    var grid = el('div', undefined, 'h-grid12'); operations(grid); charts(s, grid); var tl = card('Operations Status (today)'); tl.appendChild(tiles(s.status, s.appointments));
    var k = [].slice.call(grid.children), side = el('div', undefined, 'h-stack span5'); side.appendChild(k[3]); side.appendChild(k[6]); side.appendChild(tl); k[3].classList.remove('span5'); k[6].classList.remove('span5'); grid.insertBefore(side, k[4]);
    k[4].classList.replace('span7', 'span6'); k[5].classList.replace('span7', 'span6');
    var t = card("Today's Appointments", 'span8'); var all = el('a', 'View All →', 'h-all'); all.href = '#appointments'; t.appendChild(all);
    var tools = el('div', undefined, 'h-tools'), q = el('input'), f = el('select'), st2 = st('today');
    q.type = 'search'; q.placeholder = 'Search patient, ID or doctor'; q.value = st2.q; q.setAttribute('aria-label', "Search today's appointments");
    ['All statuses', 'Completed', 'In Progress', 'Scheduled', 'Cancelled'].forEach(function (o, i) { var op = el('option', o); op.value = i ? o : ''; f.appendChild(op); }); f.value = st2.f; f.setAttribute('aria-label', 'Filter by status');
    tools.appendChild(q); tools.appendChild(f); t.appendChild(tools);
    var wrap = el('div', undefined, 'h-tablewrap'), pager = el('div', undefined, 'h-pager'); t.appendChild(wrap); t.appendChild(pager);
    var cols = [['patientId', 'Patient ID'], ['patient', 'Patient'], ['doctor', 'Doctor'], ['department', 'Department'], ['time', 'Time', 'time'], ['status', 'Status', 'badge']];
    function draw() {
      var rows = db.appointments.filter(function (a) { return a.date === db.today && (!st2.f || a.status === st2.f) && (!st2.q || (a.patient + ' ' + a.patientId + ' ' + a.doctor).toLowerCase().indexOf(st2.q.toLowerCase()) >= 0); });
      if (st2.sort) rows.sort(function (a, b) { return String(a[st2.sort]).localeCompare(String(b[st2.sort])) * st2.dir; });
      var pages = Math.max(1, Math.ceil(rows.length / 4)); st2.page = Math.min(st2.page, pages - 1);
      var table = el('table', undefined, 'h-table compact'), tr = el('tr'); cols.forEach(function (c) { var th = el('th'), b = el('button', c[1]); b.type = 'button'; b.addEventListener('click', function () { st2.dir = st2.sort === c[0] ? -st2.dir : 1; st2.sort = c[0]; draw(); }); th.appendChild(b); tr.appendChild(th); }); var hd = el('thead'); hd.appendChild(tr); table.appendChild(hd);
      var bd = el('tbody'); rows.slice(st2.page * 4, st2.page * 4 + 4).forEach(function (a) {
        var l = el('tr'); cols.forEach(function (c) { var td = cell({}, a, c); if (c[0] === 'patient') { var av = el('i', a.patient.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2), 'h-av'); av.setAttribute('aria-hidden', 'true'); td.insertBefore(av, td.firstChild); } l.appendChild(td); }); bd.appendChild(l); });
      table.appendChild(bd); wrap.textContent = ''; wrap.appendChild(table); if (!rows.length) wrap.appendChild(el('p', 'No appointment matches.', 'h-empty'));
      pager.textContent = ''; var p = button('Previous', function () { st2.page--; draw(); }, 'small'), n = button('Next', function () { st2.page++; draw(); }, 'small'); p.disabled = st2.page === 0; n.disabled = st2.page >= pages - 1; pager.appendChild(p); pager.appendChild(el('span', rows.length + ' today · page ' + (st2.page + 1) + ' of ' + pages)); pager.appendChild(n);
    }
    q.addEventListener('input', function () { st2.q = q.value; st2.page = 0; draw(); }); f.addEventListener('change', function () { st2.f = f.value; st2.page = 0; draw(); }); draw();
    grid.appendChild(t);
    var qa = card('Quick Actions', 'span4'), box = el('div', undefined, 'h-quick');
    [['Add Patient', 'plus', 'violet', function () { form('patients'); }], ['Book Appointment', 'calplus', 'sky', function () { form('appointments', null, { time: '12:00', status: 'Scheduled' }); }], ['Manage Beds', 'beds', 'green', function () { location.hash = 'beds'; }], ['Pharmacy Stock', 'pharmacy', 'pink', function () { location.hash = 'pharmacy'; }], ['Generate Reports', 'reports', 'violet', function () { location.hash = 'reports'; }]]
      .forEach(function (a) { var b = el('button', undefined, a[2]); b.type = 'button'; b.appendChild(icon(a[1])); b.appendChild(el('span', a[0])); b.addEventListener('click', a[3]); box.appendChild(b); });
    qa.appendChild(box); grid.appendChild(qa); averages(grid); root.appendChild(grid);
  }

  /* ---------- analytics pieces ---------- */
  function columnsChart(points, series, fmt, label) {
    var max = 1; points.forEach(function (p) { series.forEach(function (s) { max = Math.max(max, p[s[0]]); }); });
    var wrap = el('div'), box = el('div', undefined, 'h-cols'); box.setAttribute('role', 'img');
    box.setAttribute('aria-label', label + ': ' + points.map(function (p) { return p.label + ' ' + series.map(function (s) { return s[1] + ' ' + fmt(p[s[0]]); }).join(', '); }).join('; '));
    points.forEach(function (p) { var col = el('div'), bars = el('div'); series.forEach(function (s, i) { var b = el('i'); b.style.height = (p[s[0]] / max * 100) + '%'; b.style.background = COLORS[i]; b.title = p.label + ' · ' + s[1] + ': ' + fmt(p[s[0]]); bars.appendChild(b); }); col.appendChild(bars); col.appendChild(el('span', p.label)); box.appendChild(col); });
    var key = el('p', undefined, 'h-key'); series.forEach(function (s, i) { var k = el('span', s[1]), dot = el('i'); dot.style.background = COLORS[i]; k.insertBefore(dot, k.firstChild); key.appendChild(k); });
    var scroll = el('div', undefined, 'h-tablewrap'); scroll.appendChild(box); wrap.appendChild(scroll); wrap.appendChild(key); return wrap;
  }
  function plainTable(head, rows) {
    var w = el('div', undefined, 'h-tablewrap'), t = el('table', undefined, 'h-table compact'), hd = el('thead'), tr = el('tr'); head.forEach(function (h) { tr.appendChild(el('th', h, 'h-th')); }); hd.appendChild(tr); t.appendChild(hd);
    var b = el('tbody'); rows.forEach(function (r) { var l = el('tr'); r.forEach(function (v) { l.appendChild(el('td', v)); }); b.appendChild(l); }); t.appendChild(b); w.appendChild(t); if (!rows.length) w.appendChild(el('p', 'No records in this period.', 'h-empty')); return w;
  }
  var pct = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '-'; };
  function analytics(grid, ap, inv) {
    var months = card('Monthly patient visits (sample, 12 months)', 'span12'); months.appendChild(columnsChart(db.monthly.map(function (m) { var p = m.month.split('-'); return { label: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] + ' ' + p[0].slice(2), visits: m.visits }; }), [['visits', 'Visits']], num, 'Monthly patient visits')); grid.appendChild(months);
    var days = []; for (var k = 13; k >= 0; k--) { var day = HD.addDays(db.today, -k), on = db.stays.filter(function (x) { return x.date === day; }); days.push({ label: day.slice(8) + '/' + day.slice(5, 7), a: on.filter(function (x) { return x.type === 'Admission'; }).length, d: on.filter(function (x) { return x.type === 'Discharge'; }).length }); }
    var flow = card('Admissions and discharges (14 days)', 'span6'); flow.appendChild(columnsChart(days, [['a', 'Admissions'], ['d', 'Discharges']], num, 'Admissions and discharges')); grid.appendChild(flow);
    var weeks = []; for (var w = 3; w >= 0; w--) { var from = HD.addDays(db.today, -7 * w - 6), to = HD.addDays(db.today, -7 * w), list = db.invoices.filter(function (x) { return x.date >= from && x.date <= to; }); weeks.push({ label: from.slice(8) + '/' + from.slice(5, 7), billed: list.reduce(function (a, x) { return a + x.amount; }, 0), paid: list.filter(function (x) { return x.status === 'Paid'; }).reduce(function (a, x) { return a + x.amount; }, 0) }); }
    var rev = card('Revenue performance by week', 'span6'); rev.appendChild(columnsChart(weeks, [['billed', 'Billed'], ['paid', 'Fully paid']], money, 'Revenue by week')); grid.appendChild(rev);
    var wards = {}; db.beds.forEach(function (b) { var x = wards[b.ward] || (wards[b.ward] = [0, 0]); x[1]++; if (b.status === 'Occupied') x[0]++; });
    var occ = card('Bed occupancy by ward', 'span12'); occ.appendChild(plainTable(['Ward', 'Beds', 'Occupied', 'Occupancy'], Object.keys(wards).map(function (n) { return [n, num(wards[n][1]), num(wards[n][0]), pct(wards[n][0], wards[n][1])]; }))); grid.appendChild(occ);
    var docs = {}; ap.forEach(function (a) { var x = docs[a.doctor] || (docs[a.doctor] = [a.department, 0, 0]); x[1]++; if (a.status === 'Completed') x[2]++; });
    var dp = card('Doctor performance (top 10 by appointments)', 'span6'); dp.appendChild(plainTable(['Doctor', 'Department', 'Appts', 'Completed'], Object.keys(docs).sort(function (a, b) { return docs[b][1] - docs[a][1]; }).slice(0, 10).map(function (n) { return [n, docs[n][0], num(docs[n][1]), pct(docs[n][2], docs[n][1])]; }))); grid.appendChild(dp);
    var dept = {}; var get = function (n) { return dept[n] || (dept[n] = [0, 0, 0, 0]); };
    ap.forEach(function (a) { var x = get(a.department); x[0]++; if (a.status === 'Completed') x[1]++; }); inv.forEach(function (i) { get(i.department)[2] += i.amount; }); db.stays.forEach(function (s) { if (s.type === 'Admission') get(s.department)[3]++; });
    var de = card('Department performance', 'span6'); de.appendChild(plainTable(['Department', 'Appts', 'Completed', 'Admissions (30 d)', 'Billed'], Object.keys(dept).sort(function (a, b) { return dept[b][0] - dept[a][0]; }).slice(0, 10).map(function (n) { return [n, num(dept[n][0]), pct(dept[n][1], dept[n][0]), num(dept[n][3]), money(dept[n][2])]; }))); grid.appendChild(de);
  }

  /* ---------- reports and settings ---------- */
  function reports(root) {
    var s = st('reports'); if (!s.from) { s.from = HD.addDays(db.today, -29); s.to = db.today; }
    var tools = el('div', undefined, 'h-tools');
    [['from', 'From'], ['to', 'To']].forEach(function (d) { var l = el('label', d[1] + ' ', 'h-date'), i = el('input'); i.type = 'date'; i.value = s[d[0]]; i.addEventListener('change', function () { s[d[0]] = i.value; render(); }); l.appendChild(i); tools.appendChild(l); });
    tools.appendChild(el('span', undefined, 'h-grow'));
    tools.appendChild(button('Print report', function () { window.print(); }, ''));
    [['xlsx', 'Period report (Excel)'], ['pdf', 'Period report (PDF)']].forEach(function (f) { tools.appendChild(button(f[1], function () { exportReport('performance', f[0], { from: s.from, to: s.to }); }, 'excel', 'excel')); });
    root.appendChild(tools);
    var inR = function (x) { return x.date >= s.from && x.date <= s.to; };
    var ap = db.appointments.filter(inR), inv = db.invoices.filter(inR), billed = inv.reduce(function (a, x) { return a + x.amount; }, 0), paid = inv.filter(function (x) { return x.status === 'Paid'; }).reduce(function (a, x) { return a + x.amount; }, 0);
    var sum = HD.summary(db), grid = el('div', undefined, 'h-grid12');
    var a = card('Performance, ' + date(s.from) + ' to ' + date(s.to), 'span12'), dl = el('dl', undefined, 'h-figures');
    [['Appointments', num(ap.length)], ['Completed', num(ap.filter(function (x) { return x.status === 'Completed'; }).length)], ['Cancelled', num(ap.filter(function (x) { return x.status === 'Cancelled'; }).length)], ['Billed', money(billed)], ['Fully paid', money(paid)], ['Outstanding invoices', num(inv.filter(function (x) { return x.status !== 'Paid'; }).length)], ['Bed occupancy now', Math.round(sum.occupied / sum.beds * 100) + '%'], ['Medicines to reorder', num(db.pharmacy.filter(function (x) { return x.stock <= x.reorder; }).length)]]
      .forEach(function (f) { var d = el('div'); d.appendChild(el('dt', f[0])); d.appendChild(el('dd', f[1])); dl.appendChild(d); });
    a.appendChild(dl); grid.appendChild(a);
    var byDept = {}; ap.forEach(function (x) { byDept[x.department] = (byDept[x.department] || 0) + 1; });
    var b = card('Appointments by department', 'span6'); b.appendChild(hbars(Object.keys(byDept).map(function (n) { return { name: n, count: byDept[n] }; }).sort(function (x, y) { return y.count - x.count; }).slice(0, 8))); grid.appendChild(b);
    var bySvc = {}; inv.forEach(function (x) { bySvc[x.service] = (bySvc[x.service] || 0) + x.amount; });
    var c = card('Billing by service (' + settings.currency + ')', 'span6'); c.appendChild(hbars(Object.keys(bySvc).map(function (n) { return { name: n, count: bySvc[n] }; }).sort(function (x, y) { return y.count - x.count; }))); grid.appendChild(c);
    analytics(grid, ap, inv);
    var x = card('Full reports (Premium)', 'span12'), row = el('div', undefined, 'h-row');
    [['patients', 'Patient records'], ['appointments', 'Appointments'], ['doctors', 'Doctors'], ['departments', 'Departments'], ['beds', 'Bed occupancy'], ['billing', 'Billing summary'], ['inventory', 'Inventory'], ['pharmacy', 'Pharmacy'], ['consolidated', 'Consolidated']].forEach(function (r) { [['xlsx', 'Excel'], ['pdf', 'PDF']].forEach(function (f) { row.appendChild(button(r[1] + ' (' + f[1] + ')', function () { exportReport(r[0], f[0], {}); }, 'excel', 'excel')); }); });
    x.appendChild(row); grid.appendChild(x); root.appendChild(grid);
  }
  function settingsView(root) {
    var c = card('Hospital settings', 'span12'), f = el('form', undefined, 'h-settings');
    var field = function (key, label, options) { var l = el('label'); l.appendChild(el('span', label)); var i; if (options) { i = el('select'); options.forEach(function (o) { var op = el('option', o); op.value = o; i.appendChild(op); }); } else { i = el('input'); i.type = 'text'; i.maxLength = 120; } i.name = key; i.value = settings[key]; l.appendChild(i); f.appendChild(l); };
    field('hospital', 'Hospital name (used on screen and print)'); field('branches', 'Branches, separated by commas'); field('branch', 'Current branch');
    field('currency', 'Currency', ['PKR', 'SAR', 'AED', 'QAR', 'OMR', 'BHD', 'KWD', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'MYR', 'SGD']);
    field('locale', 'Date and number format', ['en-PK', 'en-SA', 'en-AE', 'en-GB', 'en-US', 'en-CA', 'en-AU', 'de-DE', 'fr-FR', 'en-MY', 'en-SG']);
    field('timezone', 'Time zone', ['Asia/Karachi', 'Asia/Riyadh', 'Asia/Dubai', 'Asia/Qatar', 'Asia/Muscat', 'Asia/Bahrain', 'Asia/Kuwait', 'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'America/New_York', 'America/Toronto', 'Australia/Sydney', 'Asia/Kuala_Lumpur', 'Asia/Singapore']);
    field('phonecode', 'Phone country code');
    var bar = el('div', undefined, 'h-row'); var ok = el('button', 'Save settings', 'h-btn primary'); ok.type = 'submit'; bar.appendChild(ok);
    bar.appendChild(button('Reset demo data', function () { if (window.confirm('Put the sample data back as it was? Your changes in this demo will be removed.')) { db = HD.build(todayInZone()); save(); render(); toast('Sample data restored.'); } }, 'danger'));
    f.appendChild(bar); c.appendChild(f);
    c.appendChild(el('p', 'Settings change how this demonstration is shown. Amounts are not converted between currencies; only the currency label and format change.', 'h-note'));
    f.addEventListener('submit', function (e) { e.preventDefault(); Array.from(f.elements).forEach(function (i) { if (i.name) settings[i.name] = i.value.trim() || DEFAULTS[i.name]; }); write(SKEY, settings); if (db.today !== todayInZone()) { db = HD.build(todayInZone()); save(); } render(); toast('Settings saved.'); });
    var grid = el('div', undefined, 'h-grid12'); grid.appendChild(c); root.appendChild(grid);
  }

  /* ---------- Excel and PDF: asks the server, which checks Premium before it builds anything ---------- */
  function upgrade(why) { $('#h-why').textContent = why; $('#h-upgrade').showModal(); }
  function exportReport(report, format, filters) {
    if (!api) return upgrade('Excel and PDF downloads are Premium features. Premium accounts are not switched on yet, so nobody can download from this public demo.');
    var query = new URLSearchParams({ report: report, format: format, currency: settings.currency });
    ['q', 'f', 'from', 'to'].forEach(function (k) { if (filters[k]) query.set(k, filters[k]); });
    toast('Preparing your report…');
    fetch(api + '/api/hospital/export?' + query, { credentials: 'include' }).then(function (r) {
      if (r.status === 401) return upgrade('Sign in with your Premium account to download reports.');
      if (r.status === 403) return upgrade('Your account is on the free demo. Reports need an approved Premium account.');
      if (!r.ok) return toast('The server could not make the report. Please try again.');
      return r.blob().then(function (b) { var a = el('a'); a.href = URL.createObjectURL(b); a.download = 'gm-hospital-' + report + '.' + format; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); toast('Report downloaded.'); });
    }).catch(function () { toast('The report server could not be reached.'); });
  }

  /* ---------- shell ---------- */
  function route() { var h = location.hash.slice(1); return NAV.some(function (n) { return n[0] === h; }) ? h : 'dashboard'; }
  function render() {
    var key = route(), root = $('#h-view'); root.textContent = '';
    [].forEach.call(document.querySelectorAll('#h-nav a'), function (a) { var on = a.getAttribute('href') === '#' + key; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#h-title').textContent = key === 'dashboard' ? settings.hospital : NAV.filter(function (n) { return n[0] === key; })[0][1];
    $('#h-sub').textContent = settings.branch + ' · ' + date(db.today) + ' · synthetic demonstration data';
    if (key === 'dashboard') dashboard(root); else if (key === 'reports') reports(root); else if (key === 'settings') settingsView(root); else module(key, root);
    var low = db.pharmacy.filter(function (x) { return x.stock <= x.reorder; }).length + db.inventory.filter(function (x) { return x.quantity <= x.reorder; }).length;
    var notes = [low + ' stock items are at or below reorder level', db.labs.filter(function (x) { return x.status === 'Ready'; }).length + ' lab reports are ready', db.invoices.filter(function (x) { return x.status === 'Unpaid'; }).length + ' invoices are unpaid'];
    var ul = $('#h-notes ul'); ul.textContent = ''; notes.forEach(function (t) { ul.appendChild(el('li', t)); });
  }
  function search(q) {
    var box = $('#h-found'); box.textContent = ''; q = q.trim().toLowerCase(); if (q.length < 2) { box.hidden = true; return; }
    var hits = [];
    [['patients', 'patients', function (p) { return p.name + ' ' + p.id; }, 'name'], ['doctors', 'doctors', function (d) { return d.name + ' ' + d.department; }, 'name'], ['appointments', 'appointments', function (a) { return a.patient + ' ' + a.id + ' ' + a.doctor; }, 'patient']].forEach(function (g) {
      db[g[1]].filter(function (r) { return g[2](r).toLowerCase().indexOf(q) >= 0; }).slice(0, 4).forEach(function (r) { hits.push([g[0], r[g[3]], g[2](r)]); });
    });
    if (!hits.length) box.appendChild(el('p', 'Nothing found.'));
    hits.forEach(function (h) { var b = el('button'); b.type = 'button'; b.appendChild(el('b', h[1])); b.appendChild(el('span', MODULES[h[0]].one + ' · ' + h[2])); b.addEventListener('click', function () { var s = st(h[0]); s.q = h[1]; s.f = ''; s.from = ''; s.to = ''; s.page = 0; box.hidden = true; $('#h-search').value = ''; if (route() === h[0]) render(); else location.hash = h[0]; }); box.appendChild(b); });
    box.hidden = false;
  }
  var art = $('#h-art'); if (art && window.GMScene) art.innerHTML = window.GMScene.banner('hospital');
  var nav = $('#h-nav');
  NAV.forEach(function (n) { var a = el('a'); a.href = '#' + n[0]; a.appendChild(icon(n[0])); a.appendChild(el('span', n[1])); nav.appendChild(a); });
  [].forEach.call(document.querySelectorAll('[data-icon]'), function (e) { e.insertBefore(icon(e.getAttribute('data-icon')), e.firstChild); });
  $('#h-search').addEventListener('input', function () { search(this.value); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.h-searchbox')) $('#h-found').hidden = true; if (!e.target.closest('.h-pop')) { $('#h-notes').hidden = true; $('#h-me').hidden = true; } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { $('#h-found').hidden = true; $('#h-notes').hidden = true; $('#h-me').hidden = true; document.body.classList.remove('menu-open'); } });
  $('#h-bell').addEventListener('click', function () { $('#h-notes').hidden = !$('#h-notes').hidden; $('#h-me').hidden = true; $('#h-dot').hidden = true; });
  $('#h-user').addEventListener('click', function () { $('#h-me').hidden = !$('#h-me').hidden; $('#h-notes').hidden = true; });
  $('#h-menu').addEventListener('click', function () { var o = document.body.classList.toggle('menu-open'); this.setAttribute('aria-expanded', o); });
  $('#h-refresh').addEventListener('click', function () { if (db.today !== todayInZone()) db = HD.build(todayInZone()); render(); toast('Dashboard refreshed.'); });
  var theme = $('#h-theme');
  function setTheme(t) { if (!/^(classic|dark|white|aurora)$/.test(t || '')) t = 'classic'; document.body.setAttribute('data-theme', t); theme.value = t; }
  theme.addEventListener('change', function () { setTheme(theme.value); try { localStorage.setItem('gm.hospital.theme', theme.value); } catch (e) { } });
  try { setTheme(localStorage.getItem('gm.hospital.theme')); } catch (e) { setTheme('classic'); }
  $('#h-close').addEventListener('click', function () { $('#h-upgrade').close(); });
  window.addEventListener('hashchange', function () { document.body.classList.remove('menu-open'); render(); window.scrollTo(0, 0); });
  render();
})();
