# Changelog

All notable changes to OneFile Invoice are listed in this file.

## [1.0.0] - 2026-12-28

First release.

### Added

- One-file invoice tool in `index.html`. Opens in a browser. Works offline.
- Invoice form with business name, client name, invoice number, date, due date, line items, notes and bank details.
- Automatic invoice number suggestion, for example `INV-2026-001`.
- Live invoice preview.
- Print and save as PDF with the browser print dialog.
- Saved business details and past invoices in the browser with `localStorage`.
- Load and delete saved invoices.
- Mobile-friendly layout.
- Sample data button with clearly fake details.
- Tests for invoice totals and invoice numbering in `test/invoice-core.test.mjs`. Runs in Node with no extra packages.
- README, CONTRIBUTING, LICENSE (MIT) and this changelog.
