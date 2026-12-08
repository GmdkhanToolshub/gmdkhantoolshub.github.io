/* node build/test-invoice.js : invoice arithmetic checks. */
const I = require('../assets/js/invoice-generator/core.js');
let pass = 0, fail = 0;
function eq(name, got, want) { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log('FAIL', name, 'got', JSON.stringify(got), 'want', JSON.stringify(want)); } }
const pick = r => [r.subtotal, r.discount, r.tax, r.total, r.balance];
eq('plain', pick(I.totals({ items: [{ qty: '2', rate: '500' }, { qty: '1', rate: '250' }] })), [1250, 0, 0, 1250, 1250]);
eq('discount, tax, charges, paid', pick(I.totals({ items: [{ qty: 10, rate: 100 }], discount: 10, tax: 18, other: 50, paid: 500 })), [1000, 100, 162, 1112, 612]);
eq('tax is on the amount after discount', I.totals({ items: [{ qty: 1, rate: 200 }], discount: 50, tax: 10 }).tax, 10);
eq('decimals do not drift', pick(I.totals({ items: [{ qty: 3, rate: 0.1 }, { qty: 1, rate: 0.2 }] })), [0.5, 0, 0, 0.5, 0.5]);
eq('line rounds to 2 places', I.totals({ items: [{ qty: 3, rate: 33.335 }] }).lines[0].amount, 100.01);
eq('half rounds up', I.totals({ items: [{ qty: 1, rate: 1.005 }] }).subtotal, 1.01);
eq('commas accepted', I.totals({ items: [{ qty: '1', rate: '12,500' }] }).subtotal, 12500);
eq('empty is zero', pick(I.totals({ items: [{ qty: '', rate: '' }] })), [0, 0, 0, 0, 0]);
eq('overpaid shows negative balance', I.totals({ items: [{ qty: 1, rate: 100 }], paid: 150 }).balance, -50);
eq('negative quantity refused', I.totals({ items: [{ qty: '-1', rate: '5' }] }).errors.length, 1);
eq('words refused', I.totals({ items: [{ qty: 'two', rate: 'x' }] }).errors.length, 2);
eq('discount over 100 refused', I.totals({ items: [], discount: 101 }).errors.length, 1);
eq('no items', pick(I.totals({})), [0, 0, 0, 0, 0]);
console.log(`passed ${pass}, failed ${fail}`);
process.exit(fail ? 1 : 0);
