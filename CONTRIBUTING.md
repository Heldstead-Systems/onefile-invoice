# Contributing to OneFile Invoice

Thanks for your help. Small, focused fixes are welcome.

## Steps to add a fix

1. Fork this repository on GitHub.
2. Make a new branch for your fix.

   ```sh
   git checkout -b fix-short-description
   ```

3. Make your change in `index.html`, or in the tests.
4. Run the tests.

   ```sh
   node --test test/invoice-core.test.mjs
   ```

5. Check the page in a browser. Open `index.html`, fill the form, and try the print preview.
6. Commit your change with a short message.

   ```sh
   git add index.html test/invoice-core.test.mjs
   git commit -m "Fix: describe the change in one line"
   ```

7. Push your branch and open a pull request on GitHub. Say what you changed and how you tested it.

## Rules

- Keep it one HTML file. Do not add a build step, a framework or a paid library.
- Keep the core logic in the `<script id="invoice-core">` block free of browser code, so the tests can run in Node.
- Do not use real client names, personal details or real bank details in code, examples or tests. Use clearly fake data.
- Add or update a test when you change totals or invoice numbering.
- Use plain English in the README and the notes for the user.
- By contributing, you agree that your work is released under the MIT licence.
