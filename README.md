# OneFile Invoice

OneFile Invoice is a free invoice tool for freelancers and small shops. It runs as one HTML file that you open in a browser.

**No install. No account. No server. No internet needed after download.**

**Live demo:** https://heldstead-systems.github.io/onefile-invoice/

Open the live demo to see the tool with sample data.

## How to use it

1. Download `index.html`, or open the live demo above.
2. Open the file in any modern browser. Double-click it, or drag it into a browser window.
3. Fill in your business details, the client name and your line items.
4. Press **Print / Save PDF** to print the invoice or save it as a PDF. The invoice preview is the only thing that prints.
5. Press **Save invoice** to keep a copy in the browser. Press **Load** on a saved invoice to open it again.

Your business details and saved invoices are stored in your browser with `localStorage`. They stay between visits on the same browser and device. Nothing is sent to a server.

Press **Fill with sample data** to see a full example. All sample data is fake.

## Features

- One HTML file. Copy it, email it or keep it on a USB drive.
- Invoice form: business name, client name, invoice number, date, due date, line items, notes and bank details.
- Invoice number is suggested for you, starting at `INV-2026-001` and going up for each saved invoice in that year.
- Live invoice preview while you type.
- Print, or save as PDF, with the browser print dialog.
- Business details and past invoices are saved in the browser.
- Works on phones, tablets and computers.
- Works offline. No tracking, no analytics, no paid libraries.
- Plain HTML, CSS and JavaScript. No framework and no build step.

## Example data

The sample data in the tool and in the tests is fake on purpose:

- Business: Sample Studio (Pty) Ltd
- Client: Sample Client (Pty) Ltd
- Bank: Sample Bank, account number `0000000000`, branch code `000000`

Never save real client details or banking details into an example or a test.

## Put it online

The whole app is in `index.html` at the root of this repository. Any static site host can serve it as is.

This repository uses GitHub Pages. Pages serves `index.html` from the `main` branch, so the live demo is at https://heldstead-systems.github.io/onefile-invoice/ .

To use it on your own website, copy `index.html` to your site, or link to the live demo. No build step is needed.

## Run the tests

You need Node.js 18 or newer. There are no packages to install.

```sh
node --test test/invoice-core.test.mjs
```

The tests read the `<script id="invoice-core">` block out of `index.html` and run it in Node. They check invoice totals and invoice numbering. The calculation and numbering logic sits in that block, with no browser code, so it can be tested on its own.

## How it is built

- `index.html` holds everything: page markup, styles, the core logic and the app script.
- The `<script id="invoice-core">` block has pure functions only: `lineTotal`, `calculateTotals`, `formatInvoiceNumber`, `parseInvoiceNumber`, `nextInvoiceNumber`, `formatMoney`, `toISODate` and `addDays`.
- The app script uses those functions and connects them to the form, the preview and the browser storage.
- `test/invoice-core.test.mjs` tests the core block.

## Contribute

Fixes and small improvements are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the steps.

## Licence

MIT. See [LICENSE](LICENSE). Copyright Yasheel Naidoo, 2026.
