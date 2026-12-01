"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkNdaGfm from "@/lib/remarkNdaGfm";

/** Drops react-markdown's `node` prop so it isn't forwarded to the DOM. */
function domProps<P extends { node?: unknown }>(props: P): Omit<P, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

/** Tailwind styling for each Markdown element, so the preview reads like a document. */
const components: Components = {
  h1: (props) => <h1 className="mb-4 mt-10 text-2xl font-bold first:mt-0" {...domProps(props)} />,
  h2: (props) => (
    <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide" {...domProps(props)} />
  ),
  h3: (props) => <h3 className="mb-1 mt-6 text-base font-semibold" {...domProps(props)} />,
  p: (props) => <p className="my-3" {...domProps(props)} />,
  em: (props) => <em className="text-sm not-italic text-zinc-500" {...domProps(props)} />,
  a: (props) => (
    <a
      className="text-blue-700 underline"
      target="_blank"
      rel="noopener noreferrer"
      {...domProps(props)}
    />
  ),
  ul: (props) => <ul className="my-2 space-y-1" {...domProps(props)} />,
  ol: (props) => <ol className="my-3 list-decimal space-y-3 pl-6" {...domProps(props)} />,
  li: ({ className, ...props }) => (
    <li
      className={className?.includes("task-list-item") ? "list-none pl-6 -indent-6" : undefined}
      {...domProps(props)}
    />
  ),
  // Task-list checkboxes are disabled, which browsers draw too faintly to tell
  // ticked from unticked. Keep the real input for screen readers, but draw the
  // box and tick ourselves.
  input: (props) =>
    props.type === "checkbox" ? (
      <span className="relative mr-2 inline-flex size-3.5 align-middle">
        <input
          {...domProps(props)}
          className="peer size-3.5 appearance-none rounded-sm border border-zinc-500 bg-white checked:border-zinc-800 checked:bg-zinc-800"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="pointer-events-none absolute inset-0 hidden size-3.5 text-white peer-checked:block"
        >
          <path
            d="M4 8.5l2.5 2.5L12 5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    ) : (
      <input {...domProps(props)} />
    ),
  table: (props) => (
    <table className="my-6 w-full table-fixed border-collapse text-sm" {...domProps(props)} />
  ),
  th: (props) => (
    <th className="border border-zinc-300 bg-zinc-50 p-2 text-left" {...domProps(props)} />
  ),
  td: (props) => <td className="h-10 border border-zinc-300 p-2 align-top" {...domProps(props)} />,
};

export default function NdaPreview({ markdown }: { markdown: string }) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white px-8 py-10 font-serif leading-relaxed text-zinc-800 shadow-sm sm:px-12">
      <ReactMarkdown remarkPlugins={[remarkNdaGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
