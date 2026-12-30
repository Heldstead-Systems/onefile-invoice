// Tests for the core logic inside index.html.
// Run with: node --test test/invoice-core.test.mjs
// No browser and no extra packages are needed.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const htmlPath = join(here, '..', 'index.html');
const html = readFileSync(htmlPath, 'utf8');

const block = /<script id="invoice-core">([\s\S]*?)<\/script>/.exec(html);
assert.ok(block, 'index.html must contain the <script id="invoice-core"> block');

const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(block[1], sandbox, { filename: 'invoice-core.js' });
const core = sandbox.OneFileCore;

test('core logic is exposed by the page', () => {
  assert.equal(typeof core.lineTotal, 'function');
  assert.equal(typeof core.calculateTotals, 'function');
  assert.equal(typeof core.formatInvoiceNumber, 'function');
  assert.equal(typeof core.nextInvoiceNumber, 'function');
});

test('lineTotal multiplies quantity by unit price', () => {
  assert.equal(core.lineTotal(2, 450), 900);
  assert.equal(core.lineTotal(1.5, 200), 300);
  assert.equal(core.lineTotal('3', '0.1'), 0.3);
  assert.equal(core.lineTotal(0, 500), 0);
});

test('lineTotal rounds to cents and ignores bad input', () => {
  assert.equal(core.lineTotal(1, 1.005), 1.01);
  assert.equal(core.lineTotal(3, 0.335), 1.01);
  assert.equal(core.lineTotal('abc', 100), 0);
  assert.equal(core.lineTotal(1, undefined), 0);
  assert.equal(core.lineTotal(1, Infinity), 0);
});

test('roundMoney works for negative values', () => {
  assert.equal(core.roundMoney(-1.005), -1.01);
  assert.equal(core.roundMoney(-2.5), -2.5);
  assert.equal(core.roundMoney(0), 0);
});

test('calculateTotals adds the line totals of the sample invoice', () => {
  const totals = core.calculateTotals([
    { description: 'Website design', quantity: 1, unitPrice: 4500 },
    { description: 'Monthly support', quantity: 2, unitPrice: 600 }
  ]);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.subtotal, 5700);
});

test('calculateTotals handles cents without floating point drift', () => {
  const totals = core.calculateTotals([
    { quantity: 1, unitPrice: 0.1 },
    { quantity: 1, unitPrice: 0.2 }
  ]);
  assert.equal(totals.subtotal, 0.3);
});

test('calculateTotals accepts string input from form fields', () => {
  const totals = core.calculateTotals([
    { quantity: '2', unitPrice: '19.99' },
    { quantity: '', unitPrice: '' },
    { quantity: '1.25', unitPrice: '80' }
  ]);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 139.98);
});

test('calculateTotals returns zero for an empty or bad list', () => {
  assert.equal(core.calculateTotals([]).itemCount, 0);
  assert.equal(core.calculateTotals([]).subtotal, 0);
  assert.equal(core.calculateTotals(null).subtotal, 0);
  assert.equal(core.calculateTotals([null, {}]).itemCount, 2);
  assert.equal(core.calculateTotals([null, {}]).subtotal, 0);
});

test('calculateTotals rounds each line before adding', () => {
  // 3 x 0.333 = 0.999 -> 1.00 on the line. Two lines give 2.00, not 1.998.
  const totals = core.calculateTotals([
    { quantity: 3, unitPrice: 0.333 },
    { quantity: 3, unitPrice: 0.333 }
  ]);
  assert.equal(totals.subtotal, 2);
});

test('formatInvoiceNumber builds a padded invoice number', () => {
  assert.equal(core.formatInvoiceNumber(2026, 1), 'INV-2026-001');
  assert.equal(core.formatInvoiceNumber(2026, 42), 'INV-2026-042');
  assert.equal(core.formatInvoiceNumber(2026, 100), 'INV-2026-100');
  assert.equal(core.formatInvoiceNumber(2026, 1234), 'INV-2026-1234');
  assert.equal(core.formatInvoiceNumber('2027', '7'), 'INV-2027-007');
});

test('formatInvoiceNumber rejects bad values', () => {
  const isRangeError = { name: 'RangeError' };
  assert.throws(() => core.formatInvoiceNumber(2026, 0), isRangeError);
  assert.throws(() => core.formatInvoiceNumber(2026, -1), isRangeError);
  assert.throws(() => core.formatInvoiceNumber(2026, 1.5), isRangeError);
  assert.throws(() => core.formatInvoiceNumber(26, 1), isRangeError);
  assert.throws(() => core.formatInvoiceNumber('abcd', 1), isRangeError);
});

test('parseInvoiceNumber reads numbers made by formatInvoiceNumber', () => {
  const first = core.parseInvoiceNumber('INV-2026-001');
  assert.equal(first.year, 2026);
  assert.equal(first.sequence, 1);
  const padded = core.parseInvoiceNumber('  INV-2026-1234 ');
  assert.equal(padded.year, 2026);
  assert.equal(padded.sequence, 1234);
  assert.equal(core.parseInvoiceNumber('2026-001'), null);
  assert.equal(core.parseInvoiceNumber('INV-26-001'), null);
  assert.equal(core.parseInvoiceNumber(''), null);
  assert.equal(core.parseInvoiceNumber(null), null);
});

test('nextInvoiceNumber starts at 001 for a year with no invoices', () => {
  assert.equal(core.nextInvoiceNumber([], 2026), 'INV-2026-001');
  assert.equal(core.nextInvoiceNumber(null, 2026), 'INV-2026-001');
});

test('nextInvoiceNumber continues after the highest number in that year', () => {
  const saved = [
    { number: 'INV-2026-003' },
    { number: 'INV-2026-007' },
    { number: 'INV-2026-002' }
  ];
  assert.equal(core.nextInvoiceNumber(saved, 2026), 'INV-2026-008');
});

test('nextInvoiceNumber ignores other years and other formats', () => {
  const saved = [
    { number: 'INV-2025-050' },
    { number: 'INV-2026-004' },
    { number: 'DRAFT-99' },
    { number: '' },
    null,
    'INV-2026-009'
  ];
  assert.equal(core.nextInvoiceNumber(saved, 2026), 'INV-2026-010');
  assert.equal(core.nextInvoiceNumber(saved, 2025), 'INV-2025-051');
  assert.equal(core.nextInvoiceNumber(saved, 2027), 'INV-2027-001');
});

test('nextInvoiceNumber jumps past 999 without breaking the pattern', () => {
  const saved = [{ number: 'INV-2026-999' }];
  assert.equal(core.nextInvoiceNumber(saved, 2026), 'INV-2026-1000');
});

test('formatMoney adds thousands separators and two decimals', () => {
  assert.equal(core.formatMoney(1234.5, 'R'), 'R 1,234.50');
  assert.equal(core.formatMoney(1234567.891, 'R'), 'R 1,234,567.89');
  assert.equal(core.formatMoney(0, 'R'), 'R 0.00');
  assert.equal(core.formatMoney(-50, 'R'), '-R 50.00');
  assert.equal(core.formatMoney(99.9, ''), '99.90');
  assert.equal(core.formatMoney('bad', 'R'), 'R 0.00');
});

test('toISODate gives a YYYY-MM-DD string', () => {
  assert.equal(core.toISODate(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(core.toISODate(new Date(2026, 11, 28)), '2026-12-28');
  assert.match(core.toISODate(), /^\d{4}-\d{2}-\d{2}$/);
});

test('addDays moves across month and year ends', () => {
  assert.equal(core.addDays('2026-01-31', 30), '2026-03-02');
  assert.equal(core.addDays('2026-12-20', 30), '2027-01-19');
  assert.equal(core.addDays('2026-03-01', 0), '2026-03-01');
  assert.equal(core.addDays('', 30), '');
  assert.equal(core.addDays('not-a-date', 30), '');
});
