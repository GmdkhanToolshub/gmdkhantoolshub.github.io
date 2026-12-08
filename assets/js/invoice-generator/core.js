/* Invoice arithmetic. Fixed rules, no network, no storage. Money is rounded to 2 decimal places at each step shown. */
(function (g) {
  'use strict';
  function round(n) { return Math.round((n + (n < 0 ? -1 : 1) * 1e-9) * 100) / 100; }

  /** Empty means 0. Returns null when the text is not a number of zero or more. */
  function parse(s) {
    var t = String(s === undefined || s === null ? '' : s).trim().replace(/,/g, '');
    if (t === '') return 0;
    if (!/^(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
    return Number(t);
  }

  /** input: {items:[{desc, qty, rate}], discount (%), tax (%), other, paid} */
  function totals(input) {
    var errors = [], lines = [], subtotal = 0;
    (input.items || []).forEach(function (it, i) {
      var q = parse(it.qty), r = parse(it.rate);
      if (q === null) errors.push('Item ' + (i + 1) + ': the quantity is not a number of zero or more.');
      if (r === null) errors.push('Item ' + (i + 1) + ': the rate is not a number of zero or more.');
      var amount = round((q || 0) * (r || 0));
      lines.push({ desc: String(it.desc || '').trim(), qty: q || 0, rate: r || 0, amount: amount });
      subtotal = round(subtotal + amount);
    });
    function field(name, label, max) {
      var v = parse(input[name]);
      if (v === null || (max !== undefined && v > max)) { errors.push(label + (max !== undefined ? ' must be from 0 to ' + max + '.' : ' is not a number of zero or more.')); return 0; }
      return v;
    }
    var dp = field('discount', 'Discount %', 100), tp = field('tax', 'Tax %', 100), other = round(field('other', 'Delivery or other charges')), paid = round(field('paid', 'Amount paid'));
    var discount = round(subtotal * dp / 100), taxable = round(subtotal - discount), tax = round(taxable * tp / 100), total = round(taxable + tax + other);
    return { lines: lines, subtotal: subtotal, discountPercent: dp, discount: discount, taxPercent: tp, tax: tax, other: other, total: total, paid: paid, balance: round(total - paid), errors: errors };
  }

  var api = { totals: totals, parse: parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.Invoice = api;
})(typeof window !== 'undefined' ? window : globalThis);
