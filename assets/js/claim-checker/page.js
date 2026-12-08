/* Page behaviour. All file content is written with textContent, never as HTML. Files stay in the browser. */
(function () {
  'use strict';
  var LIMITS = { mb: 5, rows: 20000, cols: 60 }, SHOW = 300;
  var TYPES = [['duplicate', 'Possible repeat claims'], ['notfound', 'Invoice not in sales'], ['noitem', 'Item not on invoice'], ['qty', 'Quantity above sold'], ['value', 'Amount above allowed'], ['noinvoice', 'No invoice number'], ['amount', 'Empty or unreadable values']];
  var NAME = {}; TYPES.forEach(function (t) { NAME[t[0]] = t[1]; });
  var SIDES = ['claims', 'sales'], ROLES = ['invoice', 'item', 'qty', 'amount'];
  var SAMPLE = {
    claims: 'Claim Ref,Invoice No,Item,Qty,Claim Amount\nC-01,INV-1001,Tea 200g,2,400\nC-02,INV-1002,Sugar 1kg,5,250\nC-03,INV-1001,Tea 200g,2,400\nC-04,INV-1009,Rice 5kg,1,300\nC-05,INV-1003,Rice 5kg,8,900\nC-06,INV-1002,Tea 200g,1,100\nC-07,,Sugar 1kg,1,50\nC-08,INV-1004,Oil 1L,1,2600\n',
    sales: 'Invoice No,Date,Item,Qty,Amount\nINV-1001,2026-11-02,Tea 200g,10,5000\nINV-1002,2026-11-03,Sugar 1kg,20,3000\nINV-1003,2026-11-05,Rice 5kg,5,6000\nINV-1004,2026-11-07,Oil 1L,4,2200\n'
  };
  function $(id) { return document.getElementById(id); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function option(select, value, text) { var o = el('option', text); o.value = value; select.appendChild(o); }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  var data = { claims: null, sales: null }, job = { claims: 0, sales: 0 }, result = null, sample = false;

  function fail(message) { $('status').textContent = ''; $('results').hidden = true; $('err').textContent = message; }
  function csvSheet(name, text) {
    var rows = SheetCheck.parseCsv(text).filter(function (r) { return r.c.some(function (c) { return c.v.trim() !== ''; }); });
    return [{ name: name, rows: rows, tooBig: rows.length > LIMITS.rows + 1 || rows.some(function (r) { return r.c.length > LIMITS.cols; }) }];
  }

  function use(side, list, label) {
    var sheets = list.filter(function (s) { return s.rows.length; });
    if (!sheets.length) throw new Error('No data was found in the ' + side + ' file.');
    data[side] = sheets;
    var pick = $(side + '-sheet'), widest = 0;
    pick.textContent = '';
    sheets.forEach(function (s, i) { option(pick, i, s.name); if (s.rows.length > sheets[widest].rows.length) widest = i; });
    pick.value = widest;
    $(side + '-name').textContent = label;
  }

  function load(side, file) {
    if (!file) return;
    if (sample) clear();
    var mine = ++job[side], ext = (/\.([a-z0-9]+)$/i.exec(file.name) || ['', ''])[1].toLowerCase();
    data[side] = null; $(side + '-name').textContent = ''; $('err').textContent = ''; $('results').hidden = true;
    if (ext === 'xls') return fail('Old .xls files are not supported. In Excel, use Save As and choose Excel Workbook (.xlsx).');
    if (ext !== 'xlsx' && ext !== 'csv') return fail('Please choose an .xlsx or .csv file.');
    if (!file.size) return fail('That file is empty.');
    if (file.size > LIMITS.mb * 1048576) return fail('That file is over ' + LIMITS.mb + ' MB.');
    $('status').textContent = 'Reading...';
    var reading = ext === 'csv' ? file.text().then(function (t) { return csvSheet('CSV file', t); }) : file.arrayBuffer().then(function (b) { return readXlsx(b, LIMITS); });
    reading.then(function (list) {
      if (mine !== job[side]) return;
      use(side, list, 'Loaded: ' + file.name);
      run(true);
    }).catch(function (e) { if (mine === job[side]) fail(e.message || 'This file could not be read.'); });
  }

  function clear() {
    sample = false; result = null;
    SIDES.forEach(function (s) { job[s]++; data[s] = null; $(s + '-name').textContent = ''; });
    $('setup').hidden = true; $('results').hidden = true; $('err').textContent = ''; $('status').textContent = ''; $('sample-note').hidden = true;
  }

  /* fresh = pick columns again from the headings; otherwise keep the visitor's choices */
  function run(fresh) {
    $('err').textContent = '';
    if (!data.claims || !data.sales) { $('setup').hidden = true; $('results').hidden = true; $('status').textContent = 'Now choose the ' + (data.claims ? 'sales' : 'claims') + ' file.'; return; }
    var sheets = {}, options = { limit: $('limit').value === '' ? 100 : $('limit').value };
    try {
      SIDES.forEach(function (side) {
        sheets[side] = data[side][+$(side + '-sheet').value];
        if (sheets[side].tooBig) throw new Error('The ' + side + ' sheet is over ' + LIMITS.rows.toLocaleString('en') + ' rows or ' + LIMITS.cols + ' columns. Check a smaller part of it.');
      });
      if (!fresh) SIDES.forEach(function (side) {
        var chosen = {};
        ROLES.forEach(function (r) { chosen[r] = +$(side + '-' + r).value; });
        options[side === 'claims' ? 'claimRoles' : 'salesRoles'] = chosen;
      });
      result = ClaimCheck.analyse(sheets.claims.rows, sheets.sales.rows, options);
    } catch (e) { result = null; $('setup').hidden = false; return fail(e.message); }
    SIDES.forEach(function (side) {
      var heads = side === 'claims' ? result.claimHeads : result.salesHeads, roles = side === 'claims' ? result.claimRoles : result.salesRoles;
      ROLES.forEach(function (r) {
        var s = $(side + '-' + r); s.textContent = ''; option(s, -1, 'Not chosen');
        heads.forEach(function (h, i) { option(s, i, h); });
        s.value = roles[r];
      });
    });
    $('setup').hidden = false;
    render();
  }

  function render() {
    var f = result.findings, counts = {};
    f.forEach(function (x) { counts[x.type] = (counts[x.type] || 0) + 1; });
    $('headline').textContent = !result.ready ? 'Choose the columns to run the check' : result.flaggedRows ? result.flaggedRows + (result.flaggedRows === 1 ? ' claim row to check' : ' claim rows to check') : 'These checks found nothing to flag';
    $('summary').textContent = result.claimCount + ' claim rows compared with ' + result.salesCount + ' sales rows.' + (result.ready ? ' Total claimed: ' + money(result.claimed) + '. Claimed on rows with a flag: ' + money(result.flaggedAmount) + '. One row can have more than one flag.' : '');
    $('tiles').textContent = ''; $('filter').textContent = '';
    option($('filter'), '', 'All flags (' + f.length + ')');
    if (result.ready) TYPES.forEach(function (t) {
      var n = counts[t[0]] || 0, tile = el('div', undefined, n ? 'sc-tile found' : 'sc-tile');
      tile.appendChild(el('b', String(n))); tile.appendChild(el('span', t[1])); $('tiles').appendChild(tile);
      if (n) option($('filter'), t[0], t[1] + ' (' + n + ')');
    });
    $('notes').textContent = '';
    result.notes.forEach(function (n) { $('notes').appendChild(el('li', n)); });
    $('listcard').hidden = !f.length;
    drawList();
    $('results').hidden = false;
    $('status').textContent = $('headline').textContent + '.';
  }

  function drawList() {
    var type = $('filter').value;
    var items = result.findings.filter(function (x) { return !type || x.type === type; });
    $('list').textContent = '';
    items.slice(0, SHOW).forEach(function (x) {
      var tr = el('tr');
      [String(x.row), NAME[x.type], x.invoice, x.item, x.amount, x.note].forEach(function (v, i) {
        var td = el('td', v, i === 3 || i === 4 ? 'val' : undefined);
        if (i === 2) td.style.whiteSpace = 'nowrap'; /* keep invoice numbers on one line */
        tr.appendChild(td);
      });
      $('list').appendChild(tr);
    });
    $('more').textContent = items.length > SHOW ? 'Showing the first ' + SHOW + ' of ' + items.length + '. The CSV download has them all.' : '';
  }

  SIDES.forEach(function (side) {
    $(side + '-file').addEventListener('change', function () { load(side, this.files[0]); this.value = ''; });
    var drop = $(side + '-drop');
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.toggle('drag', ev === 'dragenter' || ev === 'dragover'); if (ev === 'drop') load(side, e.dataTransfer.files[0]); });
    });
    $(side + '-sheet').addEventListener('change', function () { run(true); });
    ROLES.forEach(function (r) { $(side + '-' + r).addEventListener('change', function () { run(false); }); });
  });
  ['dragover', 'drop'].forEach(function (ev) { window.addEventListener(ev, function (e) { e.preventDefault(); }); });
  $('limit').addEventListener('change', function () { run(false); });
  $('filter').addEventListener('change', drawList);
  $('sample').addEventListener('click', function () {
    clear();
    use('claims', csvSheet('Sample claims', SAMPLE.claims), 'Loaded: made-up sample claims');
    use('sales', csvSheet('Sample sales', SAMPLE.sales), 'Loaded: made-up sample sales');
    sample = true; $('limit').value = 100; $('sample-note').hidden = false;
    run(true);
  });
  $('reset').addEventListener('click', function () { clear(); $('limit').value = 100; });
  $('download').addEventListener('click', function () {
    var lines = [['Claim row', 'Flag', 'Invoice', 'Item', 'Claim amount', 'Why it was flagged']].concat(result.findings.map(function (x) { return [x.row, NAME[x.type], x.invoice, x.item, x.amount, x.note]; }));
    var blob = new Blob(['﻿' + lines.map(function (l) { return l.map(SheetCheck.csvSafe).join(','); }).join('\r\n')], { type: 'text/csv' });
    var a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'claim-check-list.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
})();
