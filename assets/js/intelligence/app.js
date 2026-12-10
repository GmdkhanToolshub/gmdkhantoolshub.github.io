/* GM Intelligence Hub dashboard engine. SAMPLE DATA only. Excel and PDF are produced by the server after a Premium check. */
(function () {
  'use strict';
  var C = window.IntelCatalog, rootEl = document.getElementById('gi');
  if (!C || !rootEl) return;
  var def = C.get(rootEl.getAttribute('data-dashboard')); if (!def) return;
  var api = ((window.GM_ACCOUNT && window.GM_ACCOUNT.apiBase) || '').replace(/\/+$/, '');
  var el = function (t, x, c) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  var svg = function (t, a) { var e = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) e.setAttribute(k, a[k]); return e; };
  var button = function (text, fn, cls) { var b = el('button', text, cls); b.type = 'button'; b.addEventListener('click', fn); return b; };
  var option = function (sel, value, text) { var o = el('option', text); o.value = value; sel.appendChild(o); return o; };
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var today = new Date().toISOString().slice(0, 10), data = C.build(def.slug, today), cols = C.columns(def);
  var halfYear = function () { var d = new Date(today + 'T00:00:00Z'); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 5); return d.toISOString().slice(0, 10); };
  var fresh = function () { return { from: halfYear(), to: today, filters: {}, q: '', sort: 'date', dir: -1, page: 0, view: 'overview', grain: 'month', compare: def.by, cols: cols.map(function (c) { return c[0]; }) }; };
  var state = fresh();
  var nf = new Intl.NumberFormat('en-US'), compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  var money = function (v) { return 'PKR ' + (v >= 1e6 ? compact.format(v) : nf.format(Math.round(v))); };
  var date = function (d) { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  var col = function (k) { return cols.filter(function (c) { return c[0] === k; })[0]; };
  var valueCol = col(def.value), isMoney = valueCol[2] === 'money';
  var fmtV = function (v) { return isMoney ? money(v) : nf.format(Math.round(v)); };
  var fmtCell = function (k, v) { return k[2] === 'money' ? money(v) : k[2] === 'date' ? date(v) : String(v); };
  var picks = def.cols.filter(function (c) { return c[2] === 'pick'; }), statusCol = def.cols.filter(function (c) { return c[2] === 'status'; })[0];
  var COLORS = [def.accent, '#1F8BFF', '#13CBE8', '#F5A623', '#F45B9A', '#22C55E', '#8B5CF6', '#64748B'];

  function rowsFor(from, to, noSearch) { return C.select(def, data, { from: from, to: to, filters: state.filters, q: noSearch ? '' : state.q, sort: state.sort, dir: state.dir }); }
  function span() { return Math.max(1, Math.round((Date.parse(state.to) - Date.parse(state.from)) / 864e5) + 1); }
  function previous() { var n = span(); return rowsFor(C.addDays(state.from, -n), C.addDays(state.from, -1), true); }
  function group(rows, key, value) { var m = {}; rows.forEach(function (r) { m[r[key]] = (m[r[key]] || 0) + (value ? +r[value] : 1); }); return Object.keys(m).map(function (k) { return { name: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; }); }
  function card(title, cls) { var s = el('section', undefined, 'gi-card' + (cls ? ' ' + cls : '')); s.appendChild(el('h2', title)); return s; }
  function empty(text) { var d = el('div', undefined, 'gi-empty'); d.appendChild(el('b', 'Nothing to show')); d.appendChild(el('p', text || 'No sample records match these filters.')); d.appendChild(button('Reset filters', resetAll)); return d; }
  function bars(list, fmt) {
    var max = Math.max.apply(null, list.map(function (x) { return x.v; }).concat(1)), ul = el('ul', undefined, 'gi-bars');
    list.forEach(function (x, i) { var li = el('li'), t = el('div'), b = el('i'); b.style.width = (x.v / max * 100) + '%'; b.style.background = COLORS[i % COLORS.length]; li.title = x.name + ': ' + fmt(x.v); li.appendChild(el('span', x.name)); t.appendChild(b); li.appendChild(t); li.appendChild(el('b', fmt(x.v))); ul.appendChild(li); });
    return ul;
  }
  function bucket(d) {
    if (state.grain === 'day') return d;
    if (state.grain === 'month') return d.slice(0, 7) + '-01';
    return C.addDays(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));
  }
  function trend(rows) {
    var m = {}, pts = [];
    for (var d = state.from, n = 0; d <= state.to && n < 400; d = C.addDays(d, 1), n++) m[bucket(d)] = 0;
    rows.forEach(function (r) { m[bucket(r.date)] += +r[def.value]; });
    Object.keys(m).sort().forEach(function (k) { pts.push({ from: k, v: m[k] }); });
    var label = function (d) { return state.grain === 'month' ? date(d).slice(3, 6) : date(d).slice(0, 6); };
    var W = 640, H = 350, L = 62, many = pts.length > 40, max = Math.max.apply(null, pts.map(function (p) { return p.v; }).concat(1));
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'gi-trend', role: 'img', 'aria-label': valueCol[1] + ' by ' + state.grain + ': ' + pts.map(function (p) { return label(p.from) + ' ' + fmtV(p.v); }).join(', ') });
    var x = function (i) { return L + 6 + (W - L - 24) * (pts.length > 1 ? i / (pts.length - 1) : .5); }, y = function (v) { return 12 + (H - 40) * (1 - v / max); };
    for (var g = 0; g <= 4; g++) { var v = max / 4 * g; s.appendChild(svg('line', { x1: L, x2: W - 8, y1: y(v), y2: y(v), class: 'gi-grid' })); var t = svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'gi-axis' }); t.textContent = compact.format(v); s.appendChild(t); }
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(p.v); }).join(' ');
    s.appendChild(svg('path', { d: path + ' L' + x(pts.length - 1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + 'Z', fill: def.accent, opacity: .14 }));
    s.appendChild(svg('path', { d: path, fill: 'none', stroke: def.accent, 'stroke-width': many ? 1.6 : 3, class: 'gi-line' }));
    pts.forEach(function (p, i) {
      var c = svg('circle', { cx: x(i), cy: y(p.v), r: many ? 2 : 4.5, class: 'gi-dot', stroke: def.accent, 'stroke-width': many ? 1 : 2.5 }), tt = svg('title', {}); tt.textContent = label(p.from) + ': ' + fmtV(p.v); c.appendChild(tt); s.appendChild(c);
      if (i % Math.ceil(pts.length / 7) === 0) { var l = svg('text', { x: x(i), y: H - 8, 'text-anchor': 'middle', class: 'gi-axis' }); l.textContent = label(p.from); s.appendChild(l); }
    });
    return s;
  }
  function donut(list) {
    var total = list.reduce(function (a, x) { return a + x.v; }, 0) || 1, C2 = 2 * Math.PI * 46, at = 0, wrap = el('div', undefined, 'gi-donut');
    var s = svg('svg', { viewBox: '0 0 120 120', role: 'img', 'aria-label': list.map(function (x) { return x.name + ' ' + x.v; }).join(', ') });
    list.forEach(function (x, i) { var len = x.v / total * C2, c = svg('circle', { cx: 60, cy: 60, r: 46, fill: 'none', stroke: COLORS[i % COLORS.length], 'stroke-width': 15, 'stroke-dasharray': len + ' ' + (C2 - len), 'stroke-dashoffset': -at, transform: 'rotate(-90 60 60)' }), tt = svg('title', {}); tt.textContent = x.name + ': ' + x.v; c.appendChild(tt); s.appendChild(c); at += len; });
    var t = svg('text', { x: 60, y: 66, 'text-anchor': 'middle', class: 'gi-big' }); t.textContent = nf.format(total); s.appendChild(t); wrap.appendChild(s);
    var ul = el('ul'); list.forEach(function (x, i) { var li = el('li'), dot = el('i'); dot.style.background = COLORS[i % COLORS.length]; li.appendChild(dot); li.appendChild(el('span', x.name)); li.appendChild(el('b', Math.round(x.v / total * 100) + '%')); ul.appendChild(li); }); wrap.appendChild(ul); return wrap;
  }
  function simpleTable(head, lines) {
    var wrap = el('div', undefined, 'gi-scroll'), t = el('table', undefined, 'gi-table'), hd = el('thead'), tr = el('tr');
    head.forEach(function (h) { tr.appendChild(el('th', h, 'gi-th')); }); hd.appendChild(tr); t.appendChild(hd);
    var body = el('tbody'); lines.forEach(function (l) { var r = el('tr'); l.forEach(function (v) { r.appendChild(el('td', v)); }); body.appendChild(r); }); t.appendChild(body); wrap.appendChild(t); return wrap;
  }
  function widget(w, rows) {
    var type = w[0], c = card(w[1], 'gi-w');
    if (type === 'rank') c.appendChild(bars(group(rows, w[2], w[3]).slice(0, 6), fmtV));
    else if (type === 'sum') c.appendChild(bars(group(rows, w[2], w[3]).slice(0, 8), function (v) { return nf.format(v); }));
    else if (type === 'rate' || type === 'avg') {
      var groups = {}; rows.forEach(function (r) { var g = groups[r[w[2]]] || (groups[r[w[2]]] = { n: 0, s: 0 }); g.n++; g.s += type === 'rate' ? (C.match(r, w[3]) ? 1 : 0) : +r[w[3]]; });
      var list = Object.keys(groups).map(function (k) { return { name: k, v: Math.round(groups[k].s / groups[k].n * (type === 'rate' ? 1000 : 10)) / 10 }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
      var k = col(w[3]); c.appendChild(bars(list, function (v) { return type === 'rate' ? v + '%' : k && k[2] === 'money' ? money(v) : nf.format(v); }));
    }
    else if (type === 'matrix') {
      var across = group(rows, w[3]).map(function (x) { return x.name; }).sort(), down = group(rows, w[2]).map(function (x) { return x.name; }).sort(), sums = {};
      rows.forEach(function (r) { var key = r[w[2]] + '|' + r[w[3]]; sums[key] = (sums[key] || 0) + +r[def.value]; });
      c.appendChild(simpleTable([col(w[2])[1]].concat(across), down.map(function (d) { return [d].concat(across.map(function (a) { return fmtV(sums[d + '|' + a] || 0); })); })));
    }
    else if (type === 'funnel') { var m = group(rows, w[2]), by = {}; m.forEach(function (x) { by[x.name] = x.v; }); var max = Math.max.apply(null, m.map(function (x) { return x.v; }).concat(1)), box = el('div', undefined, 'gi-funnel'); w[3].forEach(function (name, i) { var d = el('div'); d.style.width = (30 + 70 * (by[name] || 0) / max) + '%'; d.style.background = COLORS[i % COLORS.length]; d.appendChild(el('span', name)); d.appendChild(el('b', nf.format(by[name] || 0))); box.appendChild(d); }); c.appendChild(box); }
    else if (type === 'gauge') {
      var share = rows.length ? rows.filter(function (r) { return C.match(r, w[2]); }).length / rows.length : 0, gauge = el('div', undefined, 'gi-gauge'), s = svg('svg', { viewBox: '0 0 200 112', role: 'img', 'aria-label': Math.round(share * 100) + ' per cent' });
      var arc = function (f, cls, stroke) { var a = svg('path', { d: 'M20 100 A80 80 0 0 1 180 100', fill: 'none', 'stroke-width': 18, 'stroke-linecap': 'round', class: cls, 'stroke-dasharray': (251.3 * f) + ' 260' }); if (stroke) a.setAttribute('stroke', stroke); s.appendChild(a); };
      arc(1, 'gi-track'); arc(share, 'gi-arc', def.accent); var t = svg('text', { x: 100, y: 96, 'text-anchor': 'middle', class: 'gi-big' }); t.textContent = Math.round(share * 100) + '%'; s.appendChild(t); gauge.appendChild(s);
      if (def.target) gauge.appendChild(el('p', 'Sample target ' + Math.round(def.target * 100) + '% · ' + (share >= def.target ? 'on target' : 'below target'))); c.appendChild(gauge);
    }
    else {
      var names = group(rows, w[2]).map(function (x) { return x.name; }).sort(), days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hit = rows.filter(function (r) { return !w[3] || C.match(r, w[3]); }), heat = {}, topv = 1;
      hit.forEach(function (r) { var key2 = ((new Date(r.date + 'T00:00:00Z').getUTCDay() + 6) % 7) + '|' + r[w[2]]; heat[key2] = (heat[key2] || 0) + 1; topv = Math.max(topv, heat[key2]); });
      var t2 = el('table', undefined, 'gi-heat'), h = el('tr'); h.appendChild(el('th', '')); days.forEach(function (d) { h.appendChild(el('th', d)); }); t2.appendChild(h);
      names.forEach(function (name) { var tr = el('tr'); tr.appendChild(el('th', name)); days.forEach(function (d, i) { var v = heat[i + '|' + name] || 0, td = el('td', String(v)); td.title = name + ', ' + d + ': ' + v; td.style.setProperty('--heat', Math.round(8 + v / topv * 60) + '%'); tr.appendChild(td); }); t2.appendChild(tr); });
      var wr = el('div', undefined, 'gi-scroll'); wr.appendChild(t2); c.appendChild(wr);
    }
    return c;
  }
  function comparison(rows, prev) {
    var c = card('Performance against the previous period', 'gi-wide'), pick = el('select'); pick.setAttribute('aria-label', 'Compare by');
    picks.forEach(function (p) { option(pick, p[0], 'Compare by ' + p[1].toLowerCase()); }); pick.value = state.compare;
    pick.addEventListener('change', function () { state.compare = pick.value; render(); }); c.appendChild(pick);
    var now = group(rows, state.compare, def.value), was = {}; group(prev, state.compare, def.value).forEach(function (x) { was[x.name] = x.v; });
    c.appendChild(simpleTable([col(state.compare)[1], 'This period', 'Previous period', 'Change'], now.map(function (x) { var w = was[x.name]; return [x.name, fmtV(x.v), w ? fmtV(w) : 'No data', w ? (x.v >= w ? '▲ ' : '▼ ') + Math.abs(Math.round((x.v - w) / w * 100)) + '%' : '-']; })));
    return c;
  }
  function table(into) {
    var c = card(def.record, 'gi-wide'), search = el('input'); search.type = 'search'; search.placeholder = 'Search records'; search.value = state.q; search.setAttribute('aria-label', 'Search records'); c.appendChild(search);
    var wrap = el('div', undefined, 'gi-scroll'), pager = el('div', undefined, 'gi-pager'); c.appendChild(wrap); c.appendChild(pager); into.appendChild(c);
    function draw() {
      var rows = rowsFor(state.from, state.to), pages = Math.max(1, Math.ceil(rows.length / 10)); state.page = Math.min(state.page, pages - 1);
      wrap.textContent = ''; pager.textContent = '';
      if (!rows.length) { wrap.appendChild(empty()); return; }
      var t = el('table', undefined, 'gi-table'), hd = el('thead'), tr = el('tr');
      cols.forEach(function (k) { var th = el('th'), b = button(k[1] + (state.sort === k[0] ? (state.dir > 0 ? ' ↑' : ' ↓') : ''), function () { state.dir = state.sort === k[0] ? -state.dir : 1; state.sort = k[0]; draw(); }); th.setAttribute('aria-sort', state.sort === k[0] ? (state.dir > 0 ? 'ascending' : 'descending') : 'none'); th.appendChild(b); tr.appendChild(th); }); hd.appendChild(tr); t.appendChild(hd);
      var body = el('tbody'); rows.slice(state.page * 10, state.page * 10 + 10).forEach(function (r) { var line = el('tr'); cols.forEach(function (k) { var td = el('td'); if (k[2] === 'status') td.appendChild(el('span', r[k[0]], 'gi-badge')); else td.textContent = fmtCell(k, r[k[0]]); line.appendChild(td); }); body.appendChild(line); }); t.appendChild(body); wrap.appendChild(t);
      var p = button('Previous', function () { state.page--; draw(); }), n = button('Next', function () { state.page++; draw(); }); p.disabled = state.page === 0; n.disabled = state.page >= pages - 1; pager.appendChild(el('span', nf.format(rows.length) + ' records · page ' + (state.page + 1) + ' of ' + pages)); pager.appendChild(p); pager.appendChild(n);
    }
    search.addEventListener('input', function () { state.q = search.value; state.page = 0; draw(); }); draw();
  }

  /* ---------- shell ---------- */
  var shell = el('div', undefined, 'gi-shell gi-layout-' + def.layout); shell.style.setProperty('--gi', def.accent);
  var side = el('nav', undefined, 'gi-side'); side.setAttribute('aria-label', def.name + ' sections');
  var main = el('div', undefined, 'gi-main'), top = el('div', undefined, 'gi-top'), bar = el('div', undefined, 'gi-filters'), view = el('div', undefined, 'gi-view');
  var toastBox = el('div', undefined, 'gi-toast'); toastBox.setAttribute('role', 'status');
  var timer; function toast(t, bad) { toastBox.textContent = t; toastBox.className = 'gi-toast on' + (bad ? ' bad' : ''); clearTimeout(timer); timer = setTimeout(function () { toastBox.className = 'gi-toast'; }, 4000); }
  side.appendChild(el('b', def.name));
  [['overview', 'Dashboard', 'home'], ['records', def.record, 'list'], ['monthly', 'Monthly view', 'calendar'], ['reports', 'Reports and export', 'chart']].forEach(function (v) { var b = button('', function () { var jump = v[0] === 'monthly'; state.view = jump ? 'overview' : v[0]; render(); if (jump) { var m = shell.querySelector('.gi-months'); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }); b.appendChild(window.GMScene.icon(v[2])); b.appendChild(el('span', v[1])); b.setAttribute('data-view', v[0]); side.appendChild(b); });
  var others = el('select'); others.setAttribute('aria-label', 'Switch dashboard');
  option(others, 'hospital', 'Hospital Management');
  C.list.forEach(function (d) { option(others, d.slug, d.name); }); others.value = def.slug;
  others.addEventListener('change', function () { location.href = others.value === 'hospital' ? '../../hospital-management/demo/' : '../' + others.value + '/#gi'; }); side.appendChild(others);

  var theme = el('select'); theme.setAttribute('aria-label', 'Theme'); [['dark', 'Operations Navy'], ['white', 'Clinical White'], ['aurora', 'Premium Aurora']].forEach(function (t) { option(theme, t[0], t[1]); });
  function setTheme(t) { if (!/^(dark|white|aurora)$/.test(t || '')) t = 'dark'; shell.setAttribute('data-theme', t); theme.value = t; }
  theme.addEventListener('change', function () { setTheme(theme.value); store('gm.hub.theme', theme.value); });
  var panel = el('div', undefined, 'gi-alerts'); panel.hidden = true;
  var bell = button('Alerts', function () { panel.hidden = !panel.hidden; bell.setAttribute('aria-expanded', !panel.hidden); }, 'gi-tool'); bell.setAttribute('aria-expanded', 'false');
  var refresh = button('Refresh', function () { today = new Date().toISOString().slice(0, 10); data = C.build(def.slug, today); render(); toast('Sample data reloaded at ' + new Date().toLocaleTimeString('en-GB') + '.'); }, 'gi-tool');
  var collapse = button('Menu', function () { var off = shell.classList.toggle('gi-narrow'); collapse.setAttribute('aria-expanded', !off); }, 'gi-tool'); collapse.setAttribute('aria-expanded', 'true');
  top.appendChild(collapse); top.appendChild(el('p', 'SAMPLE DATA · every figure and name is made up', 'gi-flag')); top.appendChild(theme); top.appendChild(bell); top.appendChild(refresh);

  function field(label, input) { var l = el('label'); l.appendChild(el('span', label)); l.appendChild(input); bar.appendChild(l); return input; }
  var preset = el('select'); [['6m', 'Last 6 months'], ['365', 'Last 12 months'], ['90', 'Last 90 days'], ['30', 'Last 30 days'], ['7', 'Last 7 days'], ['', 'Custom']].forEach(function (p) { option(preset, p[0], p[1]); }); field('Period', preset);
  var from = el('input'), to = el('input'); from.type = to.type = 'date'; field('From', from); field('To', to);
  var grain = el('select'); [['day', 'Daily'], ['week', 'Weekly'], ['month', 'Monthly']].forEach(function (g) { option(grain, g[0], g[1]); }); field('Report by', grain);
  grain.addEventListener('change', function () { state.grain = grain.value; render(); });
  preset.addEventListener('change', function () { if (!preset.value) return; state.to = today; state.from = preset.value === '6m' ? halfYear() : C.addDays(today, 1 - +preset.value); from.value = state.from; to.value = state.to; state.page = 0; render(); });
  [from, to].forEach(function (i) { i.addEventListener('change', function () { var a = from.value || state.from, b = to.value || state.to; if (a > b) { toast('The start date must be before the end date.', true); from.value = state.from; to.value = state.to; return; } state.from = a; state.to = b; preset.value = ''; state.page = 0; render(); }); });
  var filterSelects = {};
  picks.concat([statusCol]).forEach(function (c) { var s = el('select'); option(s, '', 'All'); (c[2] === 'status' ? c[3].map(function (x) { return x[0]; }) : c[3]).forEach(function (v) { option(s, v, v); }); s.addEventListener('change', function () { state.filters[c[0]] = s.value; state.page = 0; render(); }); filterSelects[c[0]] = field(c[1], s); });
  function sync() { preset.value = '6m'; from.value = state.from; to.value = state.to; grain.value = state.grain; Object.keys(filterSelects).forEach(function (k) { filterSelects[k].value = ''; }); }
  function resetAll() { var v = state.view; state = fresh(); state.view = v; sync(); render(); toast('Filters reset.'); }
  bar.appendChild(button('Reset filters', resetAll, 'gi-reset'));

  /* ---------- Premium export: the server checks access and rebuilds the same selection ---------- */
  function query(format) {
    var p = new URLSearchParams({ dashboard: def.slug, format: format, from: state.from, to: state.to, sort: state.sort, dir: state.dir, cols: state.cols.join(',') });
    if (state.q) p.set('q', state.q);
    Object.keys(state.filters).forEach(function (k) { if (state.filters[k]) p.set('f_' + k, state.filters[k]); });
    return p.toString();
  }
  function exportFile(format, source) {
    var dlg = document.getElementById('gi-upgrade'), why = document.getElementById('gi-why'), label = source.textContent;
    function ask(t) { why.textContent = t; dlg.showModal(); }
    if (!state.cols.length) return toast('Choose at least one column.', true);
    if (!api) return ask('Excel and PDF downloads are Premium features. Premium accounts are not switched on yet, so nothing can be downloaded from this public demo.');
    var done = function () { source.disabled = false; source.textContent = label; };
    source.disabled = true; source.textContent = 'Preparing…';
    fetch(api + '/api/intelligence/export?' + query(format), { credentials: 'include' }).then(function (r) {
      if (r.status === 401) { done(); return ask('Sign in with your Premium account to download reports.'); }
      if (r.status === 403) { done(); return ask('Your account is on the free demo. Downloads need an approved Premium account.'); }
      if (r.status === 429) { done(); return toast('Too many downloads. Please wait a minute.', true); }
      if (!r.ok) { done(); return toast('The server could not make the report. Please try again.', true); }
      return r.blob().then(function (b) { done(); var a = el('a'); a.href = URL.createObjectURL(b); a.download = 'gm-' + def.slug + '.' + format; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); toast('Report downloaded.'); });
    }).catch(function () { done(); toast('The report server could not be reached.', true); });
  }
  function kpis(rows, prev) {
    var kp = el('div', undefined, 'gi-kpis');
    def.kpis.forEach(function (k, i) {
      var v = C.measure(rows, k), was = C.measure(prev, k), box = el('div', undefined, 'gi-kpi gi-k' + i); box.tabIndex = 0;
      var badge = el('i', undefined, 'gi-kico'); badge.appendChild(window.GMScene.icon(window.GMScene.iconFor(k[0]))); box.appendChild(badge); box.setAttribute('data-tip', def.help[i]); box.setAttribute('aria-label', k[0] + ': ' + def.help[i]);
      box.appendChild(el('span', k[0])); box.appendChild(el('strong', k[3] === 'money' ? money(v) : k[1] === 'share' ? v + '%' : nf.format(v)));
      if (was && prev.length > 5) { var d = k[1] === 'share' ? Math.abs(v - was).toFixed(1) + ' pts' : Math.abs(Math.round((v - was) / was * 100)) + '%'; var worse = /Late|Delayed|Overdue|Cancel|Return|Downtime|No-show|waiting|turnaround|days|Low|Overtime/i.test(k[0]) ? v > was : v < was; box.appendChild(el('small', (v >= was ? '↑ +' : '↓ −') + d + ' vs previous', worse ? 'bad' : 'good')); } else box.appendChild(el('small', 'No earlier period to compare'));
      kp.appendChild(box);
    });
    return kp;
  }
  function reportsView(rows) {
    var grid = el('div', undefined, 'gi-grid2');
    var x = card('Build your report', 'gi-wide'); x.appendChild(el('p', 'The report follows the period, filters, search and sorting you have set. Choose its columns, preview it free, then download with Premium.'));
    var picker = el('fieldset', undefined, 'gi-cols'); picker.appendChild(el('legend', 'Columns'));
    cols.forEach(function (k) { var l = el('label'), i = el('input'); i.type = 'checkbox'; i.checked = state.cols.indexOf(k[0]) >= 0; i.addEventListener('change', function () { state.cols = cols.map(function (c) { return c[0]; }).filter(function (key) { return key === k[0] ? i.checked : state.cols.indexOf(key) >= 0; }); render(); }); l.appendChild(i); l.appendChild(el('span', k[1])); picker.appendChild(l); }); x.appendChild(picker);
    var row = el('div', undefined, 'gi-actions'); [['xlsx', 'Download Excel'], ['pdf', 'Download PDF']].forEach(function (f) { var b = button(f[1] + ' (Premium)', function () { exportFile(f[0], b); }); row.appendChild(b); }); x.appendChild(row); grid.appendChild(x);
    var p = card('Sample report preview', 'gi-wide'); p.appendChild(el('p', date(state.from) + ' to ' + date(state.to) + ' · ' + nf.format(rows.length) + ' records · first 8 shown'));
    var shown = cols.filter(function (k) { return state.cols.indexOf(k[0]) >= 0; });
    if (rows.length && shown.length) p.appendChild(simpleTable(shown.map(function (k) { return k[1]; }), rows.slice(0, 8).map(function (r) { return shown.map(function (k) { return fmtCell(k, r[k[0]]); }); }))); else p.appendChild(empty(shown.length ? undefined : 'Choose at least one column.'));
    grid.appendChild(p);
    if (rows.length) { var s = card('Summary for this period', 'gi-wide'); s.appendChild(bars(group(rows, def.by, def.value), fmtV)); grid.appendChild(s); }
    return grid;
  }
  var DONE = { crm: 'Won', 'real-estate': 'Booked' };
  var doneName = DONE[def.slug] || statusCol[3][0][0];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function byMonth(rows) {
    var m = {}, out = [];
    for (var d = state.from.slice(0, 7); d <= state.to.slice(0, 7) && out.length < 14;) { m[d] = { key: d, name: MONTHS[+d.slice(5) - 1], n: 0, done: 0, v: 0 }; out.push(m[d]); var y = +d.slice(0, 4), mo = +d.slice(5); d = (mo === 12 ? y + 1 : y) + '-' + ('0' + (mo === 12 ? 1 : mo + 1)).slice(-2); }
    rows.forEach(function (r) { var x = m[r.date.slice(0, 7)]; if (!x) return; x.n++; x.v += +r[def.value]; if (r[statusCol[0]] === doneName) x.done++; });
    return out;
  }
  function pairChart(months) {
    var W = 640, H = 230, L = 40, max = Math.max.apply(null, months.map(function (m) { return m.n; }).concat(1)), s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'gi-pair', role: 'img', 'aria-label': 'Records and ' + doneName + ' by month: ' + months.map(function (m) { return m.name + ' ' + m.n + ' and ' + m.done; }).join(', ') });
    var y = function (v) { return 10 + (H - 38) * (1 - v / max); };
    for (var g = 0; g <= 4; g++) { var v = Math.round(max / 4 * g); s.appendChild(svg('line', { x1: L, x2: W - 4, y1: y(v), y2: y(v), class: 'gi-grid' })); var t = svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'gi-axis' }); t.textContent = nf.format(v); s.appendChild(t); }
    var slot = (W - L - 8) / months.length, w = Math.min(22, slot / 2.6);
    months.forEach(function (m, i) {
      var cx = L + slot * i + slot / 2;
      [[m.n, '#1E9BFF', 'Records', -w - 1], [m.done, '#22E36B', doneName, 1]].forEach(function (b) { var r = svg('rect', { x: cx + b[3], y: y(b[0]), width: w, height: Math.max(0, y(0) - y(b[0])), rx: 3, fill: b[1] }), tt = svg('title', {}); tt.textContent = m.name + ' · ' + b[2] + ': ' + b[0]; r.appendChild(tt); s.appendChild(r); });
      var l = svg('text', { x: cx, y: H - 8, 'text-anchor': 'middle', class: 'gi-axis' }); l.textContent = m.name.slice(0, 3); s.appendChild(l);
    });
    var wrap = el('div'), key = el('p', undefined, 'gi-key'); [['#1E9BFF', 'Records'], ['#22E36B', doneName]].forEach(function (k) { var span = el('span', k[1]), dot = el('i'); dot.style.background = k[0]; span.insertBefore(dot, span.firstChild); key.appendChild(span); });
    wrap.appendChild(key); wrap.appendChild(s); return wrap;
  }
  function monthTable(months) {
    var t = simpleTable(['Month', 'Records', valueCol[1], doneName, 'Other', doneName + ' %'], months.map(function (m) { return [m.name + (m.key === today.slice(0, 7) ? ' (to date)' : ''), nf.format(m.n), fmtV(m.v), nf.format(m.done), nf.format(m.n - m.done), m.n ? (m.done / m.n * 100).toFixed(1) + '%' : '-']; }));
    [].forEach.call(t.querySelectorAll('tbody tr td:last-child'), function (td) { var b = el('span', td.textContent, 'gi-pct'); td.textContent = ''; td.appendChild(b); });
    return t;
  }
  function statusTiles(list, total) {
    var box = el('div', undefined, 'gi-tiles'), styles = [['good', 'check'], ['info', 'refresh'], ['warn', 'alert']];
    var ordered = list.slice().sort(function (a, b) { return (a.name === doneName ? -1 : b.name === doneName ? 1 : b.v - a.v); }).slice(0, 3);
    ordered.forEach(function (x, i) { var d = el('div', undefined, styles[i][0]); var h = el('span'); h.appendChild(window.GMScene.icon(styles[i][1])); h.appendChild(el('em', x.name)); d.appendChild(h); d.appendChild(el('b', nf.format(x.v))); d.appendChild(el('small', '(' + (total ? (x.v / total * 100).toFixed(1) : 0) + '%)')); box.appendChild(d); });
    return box;
  }
  function insights(rows, months) {
    var c = card('Key insights (monthly average)', 'gi-wide gi-insights'), n = months.length || 1, row = el('div');
    [['box', 'Avg. records', nf.format(Math.round(rows.length / n)), '#38A5FF'], ['coin', 'Avg. ' + valueCol[1].toLowerCase(), fmtV(rows.reduce(function (a, r) { return a + +r[def.value]; }, 0) / n), '#34E58A'], ['check', 'Avg. ' + doneName.toLowerCase(), nf.format(Math.round(rows.filter(function (r) { return r[statusCol[0]] === doneName; }).length / n)), '#A98BFF']].forEach(function (x) {
      var d = el('div'), ic = window.GMScene.icon(x[0], 'gi-bigico'); ic.style.color = x[3]; d.appendChild(ic); var t = el('span'); t.appendChild(el('small', x[1])); var b = el('b', x[2]); b.appendChild(el('i', ' / month')); t.appendChild(b); d.appendChild(t); row.appendChild(d);
    });
    c.appendChild(row); return c;
  }
  function render() {
    var rows = rowsFor(state.from, state.to), prev = previous();
    [].forEach.call(side.querySelectorAll('[data-view]'), function (b) { var on = b.getAttribute('data-view') === state.view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var alerts = def.alerts.map(function (a) { return { text: a[0], n: rows.filter(function (r) { return C.match(r, a[1]); }).length, spec: a[1] }; });
    bell.textContent = 'Alerts ' + nf.format(alerts.reduce(function (s, a) { return s + a.n; }, 0));
    panel.textContent = ''; panel.appendChild(el('b', 'In the selected period'));
    alerts.forEach(function (a) { var parts = a.spec.split(':'); panel.appendChild(button(a.text + ': ' + nf.format(a.n), function () { state.filters[parts[0]] = parts[1]; filterSelects[parts[0]].value = parts[1]; state.view = 'records'; state.page = 0; panel.hidden = true; bell.setAttribute('aria-expanded', 'false'); render(); })); });
    view.textContent = '';
    if (state.view === 'records') return table(view);
    if (state.view === 'reports') return view.appendChild(reportsView(rows));
    if (!rows.length) return view.appendChild(empty());
    view.appendChild(kpis(rows, prev));
    var months = byMonth(rows), grid = el('div', undefined, 'gi-board');
    var a = card('Monthly records vs ' + doneName.toLowerCase(), 'gi-c7'); a.appendChild(pairChart(months)); grid.appendChild(a);
    var t = card(valueCol[1] + (state.grain === 'month' ? ': monthly trend' : state.grain === 'week' ? ': weekly trend' : ': daily trend'), 'gi-c5 gi-purple'); t.appendChild(trend(rows)); grid.appendChild(t);
    var mt = card('Month-wise ' + def.record.toLowerCase(), 'gi-c7 gi-months'); mt.appendChild(monthTable(months)); grid.appendChild(mt);
    var side2 = el('div', undefined, 'gi-c5 gi-stack'), list = group(rows, statusCol[0]);
    var d = card(statusCol[1] + ' distribution'); d.appendChild(donut(list)); side2.appendChild(d);
    var st = card(statusCol[1] + ' at a glance'); st.appendChild(statusTiles(list, rows.length)); side2.appendChild(st); grid.appendChild(side2);
    var b = card(valueCol[1] + ' by ' + col(def.by)[1].toLowerCase(), 'gi-c5'); b.appendChild(bars(group(rows, def.by, def.value).slice(0, 7), fmtV)); grid.appendChild(b);
    var w1 = widget(def.widget, rows); w1.classList.add('gi-c7'); grid.appendChild(w1);
    var w2 = widget(def.second, rows); w2.classList.add('gi-c5'); grid.appendChild(w2);
    var cmp = comparison(rows, prev); cmp.classList.add('gi-c7'); grid.appendChild(cmp);
    grid.appendChild(insights(rows, months)); view.appendChild(grid);
  }
  var titleRow = el('div', undefined, 'gi-title'), mark = el('i'); mark.appendChild(window.GMScene.icon('chart')); titleRow.appendChild(mark); titleRow.appendChild(el('h2', def.name + ' Dashboard'));
  var art = el('div', undefined, 'gi-art'); art.innerHTML = window.GMScene.banner(def.slug);
  main.appendChild(top); main.appendChild(titleRow); main.appendChild(panel); main.appendChild(bar); main.appendChild(view);
  shell.appendChild(art); shell.appendChild(side); shell.appendChild(main); shell.appendChild(toastBox); rootEl.textContent = ''; rootEl.appendChild(shell);
  var close = document.getElementById('gi-close'); if (close) close.addEventListener('click', function () { document.getElementById('gi-upgrade').close(); });
  setTheme(store('gm.hub.theme')); sync(); render();
})();
