/* Distributor Claim Checker rules. Compares a claims sheet with a sales sheet. Fixed rules, no AI, no network, no storage.
   A sheet is [{n: spreadsheetRowNumber, c: [{v: 'text', t: 'text'|'num'|'date'|'nores'}]}]. */
(function (g) {
  'use strict';
  var Sheet = (typeof module !== 'undefined' && module.exports) ? require('../sheet-checker/core.js') : g.SheetCheck;
  var CLAIM_ROLES = ['invoice', 'item', 'qty', 'amount'], SALES_ROLES = ['invoice', 'item', 'qty', 'amount'];

  function text(row, i) { var x = i >= 0 ? row.c[i] : null; return x ? String(x.v).trim().replace(/\s+/g, ' ') : ''; }
  function invoiceKey(s) { return String(s).toUpperCase().replace(/\s+/g, ''); }
  function itemKey(s) { return String(s).toLowerCase().replace(/[^\p{L}\p{M}\p{N}.]+/gu, '').replace(/\.(?!\d)/g, ''); }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }

  /** Splits a sheet into headings and data rows. The heading row is the one with the most words among the first 15. */
  function table(rows, label) {
    var best = -1, most = 1;
    for (var i = 0; i < Math.min(rows.length, 15); i++) {
      var k = rows[i].c.filter(function (x) { return x && x.t === 'text' && String(x.v).trim() !== '' && Sheet.parseNumber(x.v) === null; }).length;
      if (k > most) { best = i; most = k; }
    }
    if (best < 0) throw new Error('No heading row was found in the ' + label + ' sheet. Put column names in one row above the data.');
    var width = rows.reduce(function (w, r) { return Math.max(w, r.c.length); }, 0), heads = [];
    for (var j = 0; j < width; j++) heads.push(text(rows[best], j) || 'Column ' + (j + 1));
    var body = rows.slice(best + 1).filter(function (r) { return r.c.some(function (x) { return x && String(x.v).trim() !== ''; }); });
    return { heads: heads, body: body };
  }

  /** Picks columns from the headings. -1 means not found. */
  function guess(heads) {
    function find(list) {
      for (var p = 0; p < list.length; p++) for (var i = 0; i < heads.length; i++) if (list[p].test(heads[i].toLowerCase())) return i;
      return -1;
    }
    return {
      invoice: find([/^(invoice|inv|bill)\s*(no|number|#)?\.?$/, /\b(invoice|inv|bill)\b.*(no|number|#)/, /\b(invoice|bill)\b/]),
      item: find([/^(item|product|sku)$/, /\b(item|product|sku)\b.*(name|description|code)?/]),
      qty: find([/^(qty|quantity)\.?$/, /\b(qty|quantity)\b/, /^(units|pcs|cartons|ctn)$/]),
      amount: find([/^(claim amount|amount|net amount|value)$/, /\bclaim(ed)? (amount|value)\b/, /\b(amount|value|total)\b/])
    };
  }

  function number(row, i) {
    var s = text(row, i);
    if (i < 0 || s === '') return { empty: true, n: 0 };
    var n = Sheet.parseNumber(s);
    return n === null ? { bad: s, n: 0 } : { n: n };
  }

  /** options: {claimRoles, salesRoles, limit} where limit is the highest claim allowed as a percentage of the invoice value. */
  function analyse(claimRows, salesRows, options) {
    options = options || {};
    var claims = table(claimRows, 'claims'), sales = table(salesRows, 'sales');
    var cr = options.claimRoles || guess(claims.heads), sr = options.salesRoles || guess(sales.heads);
    var limit = options.limit === undefined ? 100 : Number(options.limit);
    if (!isFinite(limit) || limit <= 0 || limit > 100) throw new Error('The claim limit must be more than 0 and not more than 100 percent.');
    var out = { claimHeads: claims.heads, salesHeads: sales.heads, claimRoles: cr, salesRoles: sr, limit: limit,
      claimCount: claims.body.length, salesCount: sales.body.length, findings: [], notes: [], claimed: 0, flaggedAmount: 0, flaggedRows: 0, ready: false };
    if (cr.invoice < 0 || cr.amount < 0 || sr.invoice < 0) { out.notes.push('Choose the invoice number column in both sheets and the claim amount column to run the check.'); return out; }
    out.ready = true;

    var useItem = cr.item >= 0 && sr.item >= 0, useQty = cr.qty >= 0 && sr.qty >= 0, useValue = sr.amount >= 0;
    if (!useItem) out.notes.push('Items were not compared: choose an item column in both sheets.');
    if (!useQty) out.notes.push('Quantities were not compared: choose a quantity column in both sheets.');
    if (!useValue) out.notes.push('Claim amounts were not compared with invoice values: choose the amount column in the sales sheet.');

    /* what was sold, per invoice and per invoice + item */
    var inv = new Map(), line = new Map(), unreadableSales = 0;
    sales.body.forEach(function (r) {
      var k = invoiceKey(text(r, sr.invoice));
      if (!k) return;
      var a = number(r, sr.amount), q = number(r, sr.qty);
      if ((useValue && a.bad !== undefined) || (useQty && q.bad !== undefined)) unreadableSales++;
      var v = inv.get(k) || { value: 0, qty: 0, valueKnown: true, qtyKnown: true };
      v.value += a.n; v.qty += q.n;
      if (useValue && (a.empty || a.bad !== undefined)) v.valueKnown = false;
      if (useQty && (q.empty || q.bad !== undefined)) v.qtyKnown = false;
      inv.set(k, v);
      if (useItem) {
        var lk = k + '|' + itemKey(text(r, sr.item)), l = line.get(lk) || { qty: 0, qtyKnown: true };
        l.qty += q.n; if (useQty && (q.empty || q.bad !== undefined)) l.qtyKnown = false;
        line.set(lk, l);
      }
    });
    if (unreadableSales) out.notes.push(unreadableSales + ' sales row(s) have a number that could not be read, so some comparisons were skipped for those invoices.');

    var seen = new Map(), claimedByInvoice = new Map(), claimedQty = new Map(), flagged = new Set();
    var amounts = new Map();
    function add(type, r, note) {
      out.findings.push({ type: type, row: r.n, invoice: text(r, cr.invoice), item: text(r, cr.item), amount: text(r, cr.amount), note: note });
      flagged.add(r.n);
    }
    claims.body.forEach(function (r) {
      var raw = text(r, cr.invoice), k = invoiceKey(raw), a = number(r, cr.amount), q = number(r, cr.qty), item = itemKey(text(r, cr.item));
      amounts.set(r.n, a.n);
      out.claimed += a.n;
      if (!k) return add('noinvoice', r, 'The claim has no invoice number.');
      if (a.empty || a.bad !== undefined) add('amount', r, a.empty ? 'The claim amount is empty.' : 'The claim amount "' + a.bad + '" could not be read.');
      else if (a.n <= 0) add('amount', r, 'The claim amount is zero or negative.');
      var same = [k, useItem ? item : '', cr.qty >= 0 ? q.n : '', a.n].join('|');
      if (seen.has(same)) add('duplicate', r, 'Same invoice' + (useItem ? ', item' : '') + (cr.qty >= 0 ? ', quantity' : '') + ' and amount as claim row ' + seen.get(same) + '.');
      else seen.set(same, r.n);
      var sold = inv.get(k);
      if (!sold) return add('notfound', r, 'This invoice number is not in the sales sheet.');
      var lineKey = k + '|' + item, found = !useItem || line.has(lineKey);
      if (!found) add('noitem', r, 'This item is not on that invoice in the sales sheet.');

      if (useQty && found) {
        var base = useItem ? line.get(lineKey) : sold, qk = useItem ? lineKey : k;
        if (q.bad !== undefined) add('amount', r, 'The claim quantity "' + q.bad + '" could not be read.');
        else if (base.qtyKnown) {
          var total = (claimedQty.get(qk) || 0) + q.n;
          claimedQty.set(qk, total);
          if (total > base.qty + 1e-9) add('qty', r, 'Claims so far add to ' + money(total) + ' units, but ' + money(base.qty) + ' were sold.');
        }
      }
      if (useValue && sold.valueKnown && a.n > 0) {
        var sum = (claimedByInvoice.get(k) || 0) + a.n, allowed = sold.value * limit / 100;
        claimedByInvoice.set(k, sum);
        if (sum > allowed + 0.005) add('value', r, 'Claims on this invoice add to ' + money(sum) + ', which is ' + money(sum - allowed) + ' over the allowed ' + money(allowed) + '.');
      }
    });
    out.flaggedRows = flagged.size;
    flagged.forEach(function (n) { out.flaggedAmount += amounts.get(n) || 0; });
    return out;
  }

  var api = { analyse: analyse, guess: guess, CLAIM_ROLES: CLAIM_ROLES, SALES_ROLES: SALES_ROLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.ClaimCheck = api;
})(this);
