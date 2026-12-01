# Prelegal frontend: Mutual NDA Creator

A Next.js prototype (KAN-6) for creating a Mutual Non-Disclosure Agreement. Enter
the key terms in the form, watch the agreement update beside it, and download the
completed NDA as a PDF.

## Getting started

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## How it works

- **Templates.** The NDA text comes from the Common Paper templates in the
  repository's `../templates` directory (`Mutual-NDA-coverpage.md` and
  `Mutual-NDA.md`). `lib/templates.ts` reads them when the page is prerendered,
  so the app and the dataset share one source of truth. Run the app from
  `frontend/` so that relative path resolves.
- **Filling.** `lib/nda.ts` replaces the cover-page placeholders with the
  form values (user input is escaped so it renders literally) and joins the
  cover page with the standard terms into one Markdown document. If a
  template's placeholder text changes, filling fails loudly instead of
  silently leaving a blank.
- **Preview.** `components/NdaPreview.tsx` renders that Markdown with
  `react-markdown` and `remark-gfm`.
- **PDF.** `components/NdaPdfDocument.tsx` maps the same Markdown, parsed
  with remark, to `@react-pdf/renderer` primitives. The result has real,
  selectable text. The renderer is loaded only when the user clicks
  **Download PDF**.

Templates are © Common Paper, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/);
the generated document keeps the attribution.
