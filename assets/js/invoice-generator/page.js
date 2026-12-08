/* Page behaviour. Everything typed is written with textContent, never as HTML, and stays in the browser. */
(function () {
  'use strict';
  var KEY = 'niazi.invoice.seller', SELLER = ['from-name', 'from-details', 'currency', 'pay'];
  function $(id) { return document.getElementById(id); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  var logo = '';

  function plain(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function money(n) { return $('currency').value + ' ' + plain(n); }
  function niceDate(v) { if (!v) return ''; var d = new Date(v + 'T00:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }

  function addItem(desc, qty, rate) {
    var row = el('div', undefined, 'ig-item');
    [['desc', 'Description', desc || '', 'text'], ['qty', 'Qty', qty === undefined ? '1' : qty, 'decimal'], ['rate', 'Rate', rate || '', 'decimal']].forEach(function (f) {
      var label = el('label', f[1], 'ig-f ig-' + f[0]), input = el('input');
      input.value = f[2]; input.dataset.k = f[0]; input.autocomplete = 'off'; input.maxLength = f[0] === 'desc' ? 200 : 15;
      if (f[3] === 'decimal') input.inputMode = 'decimal';
      label.appendChild(input); row.appendChild(label);
    });
    var del = el('button', 'Remove', 'btn btn-ghost btn-sm'); del.type = 'button';
    del.addEventListener('click', function () { if ($('items').children.length > 1) row.remove(); else [].forEach.call(row.querySelectorAll('input'), function (i) { i.value = ''; }); draw(); });
    row.appendChild(del);
    $('items').appendChild(row);
  }

  function values() {
    return {
      items: [].map.call($('items').children, function (row) { var o = {}; [].forEach.call(row.querySelectorAll('input'), function (i) { o[i.dataset.k] = i.value; }); return o; }),
      discount: $('discount').value, tax: $('tax').value, other: $('other').value, paid: $('paid').value
    };
  }

  function block(target, name, details) {
    target.textContent = '';
    if (name) target.appendChild(el('strong', name));
    if (details) target.appendChild(el('div', details, 'ig-pre'));
  }

  function draw() {
    var r = Invoice.totals(values());
    $('err').textContent = r.errors.join(' ');
    block($('p-from'), $('from-name').value.trim() || 'Your business name', $('from-details').value.trim());
    block($('p-to'), $('to-name').value.trim() || 'Customer name', $('to-details').value.trim());
    $('p-logo').hidden = !logo; if (logo) $('p-logo').src = logo;
    $('p-meta').textContent = '';
    [['Invoice no.', $('number').value.trim()], ['Date', niceDate($('date').value)], ['Due date', niceDate($('due').value)]].forEach(function (m) {
      if (!m[1]) return;
      var line = el('div'); line.appendChild(el('span', m[0] + ': ')); line.appendChild(el('strong', m[1])); $('p-meta').appendChild(line);
    });
    $('p-cur').textContent = 'Rates and amounts in ' + $('currency').value;
    $('p-items').textContent = '';
    r.lines.filter(function (l) { return l.desc || l.amount; }).forEach(function (l) {
      var tr = el('tr');
      [l.desc, String(l.qty), plain(l.rate), plain(l.amount)].forEach(function (v, i) { tr.appendChild(el('td', v, i ? 'num' : undefined)); });
      $('p-items').appendChild(tr);
    });
    $('p-totals').textContent = '';
    var rows = [['Subtotal', r.subtotal]];
    if (r.discount) rows.push(['Discount (' + r.discountPercent + '%)', -r.discount]);
    if (r.taxPercent) rows.push(['Tax (' + r.taxPercent + '%)', r.tax]);
    if (r.other) rows.push(['Delivery or other', r.other]);
    rows.push(['Total', r.total, 'ig-total']);
    if (r.paid) rows.push(['Paid', -r.paid], [r.balance < 0 ? 'Overpaid' : 'Balance due', Math.abs(r.balance), 'ig-total']);
    rows.forEach(function (x) {
      var line = el('div', undefined, x[2]); line.appendChild(el('span', x[0])); line.appendChild(el('span', (x[1] < 0 ? '- ' : '') + money(Math.abs(x[1])))); $('p-totals').appendChild(line);
    });
    block($('p-pay'), $('pay').value.trim() ? 'Payment details' : '', $('pay').value.trim());
    block($('p-notes'), $('notes').value.trim() ? 'Notes' : '', $('notes').value.trim());
    $('print').disabled = !!r.errors.length;
    remember();
  }

  function remember() {
    try {
      if (!$('keep').checked) return localStorage.removeItem(KEY);
      var o = {}; SELLER.forEach(function (id) { o[id] = $(id).value; });
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) { /* private window or storage blocked: the page still works */ }
  }
  function restore() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY));
      if (!o) return;
      SELLER.forEach(function (id) { if (typeof o[id] === 'string') $(id).value = o[id]; });
      $('keep').checked = true;
    } catch (e) { /* ignore damaged or blocked storage */ }
  }

  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

  function sample() {
    var set = { 'from-name': 'Sample Traders (made-up)', 'from-details': '12 Example Road, Lahore\n0300 0000000', 'to-name': 'Example Store (made-up)', 'to-details': 'Main Bazaar, Multan', number: 'INV-001', discount: '5', tax: '', other: '300', paid: '2000', pay: 'Bank transfer: add your account details here', notes: 'Thank you for your business.' };
    Object.keys(set).forEach(function (id) { $(id).value = set[id]; });
    $('keep').checked = false; $('date').value = today(); $('items').textContent = '';
    addItem('Tea 200g (carton)', '4', '2500'); addItem('Sugar 1kg (bag)', '10', '180');
    draw();
  }

  $('add').addEventListener('click', function () { addItem(); draw(); });
  $('sample').addEventListener('click', sample);
  $('print').addEventListener('click', function () { window.print(); });
  $('clear').addEventListener('click', function () {
    $('keep').checked = false; $('form').reset(); logo = ''; $('items').textContent = ''; $('date').value = today(); addItem(); draw();
  });
  $('logo').addEventListener('change', function () {
    var f = this.files[0];
    if (!f) { logo = ''; return draw(); }
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 1048576) { this.value = ''; $('err').textContent = 'Choose a PNG, JPG or WebP logo up to 1 MB.'; return; }
    var reader = new FileReader();
    reader.onload = function () { logo = String(reader.result); draw(); };
    reader.readAsDataURL(f);
  });
  $('form').addEventListener('input', function (e) { if (e.target.id !== 'logo') draw(); });
  $('form').addEventListener('change', function (e) { if (e.target.id !== 'logo') draw(); });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });

  restore(); $('date').value = today(); addItem(); draw();
})();
