"use client";

import { useEffect, useMemo, useState } from "react";

import NdaForm from "@/components/NdaForm";
import NdaPreview from "@/components/NdaPreview";
import {
  buildNdaMarkdown,
  DEFAULT_FIELDS,
  pdfFileName,
  todayIso,
  type NdaFields,
  type NdaTemplates,
} from "@/lib/nda";

/** Renders the Markdown to a PDF and saves it via a temporary link. */
async function downloadPdf(markdown: string, fileName: string): Promise<void> {
  // Loaded on demand: the PDF renderer is large and only needed on download.
  const [{ pdf }, { default: NdaPdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/NdaPdfDocument"),
  ]);
  const blob = await pdf(<NdaPdfDocument markdown={markdown} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Some browsers start the download asynchronously; revoking at once can cancel it.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function NdaCreator({ templates }: { templates: NdaTemplates }) {
  const [fields, setFields] = useState<NdaFields>(DEFAULT_FIELDS);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The page is prerendered at build time, so the default Effective Date
  // ("today") must be filled in on the client after hydration.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFields((f) => (f.effectiveDate ? f : { ...f, effectiveDate: todayIso() }));
  }, []);

  const markdown = useMemo(() => buildNdaMarkdown(templates, fields), [templates, fields]);

  async function handleDownload() {
    setDownloading(true);
    setError(null);
    try {
      await downloadPdf(markdown, pdfFileName(fields));
    } catch (err) {
      console.error(err);
      setError("Could not generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Mutual NDA Creator</h1>
            <p className="text-sm text-zinc-500">
              Fill in the key terms and the agreement updates as you type.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-wait disabled:opacity-60"
          >
            {downloading ? "Preparing PDF…" : "Download PDF"}
          </button>
        </div>
        {error && (
          <p role="alert" className="mx-auto max-w-7xl px-6 pb-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-6 py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="form-heading" className="lg:sticky lg:top-8 lg:self-start">
          <h2 id="form-heading" className="sr-only">
            Agreement details
          </h2>
          <NdaForm fields={fields} onChange={setFields} />
        </section>
        <section aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="sr-only">
            Agreement preview
          </h2>
          <NdaPreview markdown={markdown} />
        </section>
      </main>
    </div>
  );
}
