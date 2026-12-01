/**
 * Mutual NDA template filling.
 *
 * The Common Paper Mutual NDA ships as two Markdown files in ../templates:
 * a Cover Page holding the deal-specific terms, and the Standard Terms that
 * refer back to it. This module fills the Cover Page placeholders with the
 * user's answers and joins the two into one Markdown document, which drives
 * both the on-screen preview and the PDF.
 */

export type MndaTermType = "expires" | "continues";
export type ConfidentialityType = "years" | "perpetuity";

export interface NdaFields {
  purpose: string;
  /** ISO date (YYYY-MM-DD); empty until the client fills in today's date. */
  effectiveDate: string;
  mndaTermType: MndaTermType;
  mndaTermYears: string;
  confidentialityType: ConfidentialityType;
  confidentialityYears: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
}

export interface NdaTemplates {
  coverPage: string;
  standardTerms: string;
}

export const DEFAULT_FIELDS: NdaFields = {
  purpose:
    "Evaluating whether to enter into a business relationship with the other party.",
  effectiveDate: "",
  mndaTermType: "expires",
  mndaTermYears: "1",
  confidentialityType: "years",
  confidentialityYears: "1",
  governingLaw: "",
  jurisdiction: "",
  modifications: "",
};

/** Exact placeholder text in Mutual-NDA-coverpage.md. */
const PLACEHOLDER = {
  purpose:
    "[Evaluating whether to enter into a business relationship with the other party.]",
  effectiveDate: "[Today’s date]",
  mndaTermExpires: "- [x]     Expires [1 year(s)] from Effective Date.",
  mndaTermContinues:
    "- [ ]     Continues until terminated in accordance with the terms of the MNDA.",
  confidentialityYears:
    "- [x]     [1 year(s)] from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.",
  confidentialityPerpetuity: "- [ ]     In perpetuity.",
  governingLaw: "[Fill in state]",
  jurisdiction:
    "[Fill in city or county and state, i.e. “courts located in New Castle, DE”]",
  modifications: "List any modifications to the MNDA",
} as const;

/** Today's date as an ISO string in the user's local time zone. */
export function todayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Formats an ISO date as e.g. "December 1, 2026". */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "";
  // Date.UTC treats years 0-99 as 1900-1999, so set the full year explicitly.
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Backslash-escapes every ASCII punctuation character (all of which CommonMark
 * allows to be escaped), so user input always renders as literal text: no
 * emphasis, headings, entities or autolinks. Line breaks become hard breaks.
 */
export function escapeMarkdown(text: string): string {
  return text
    .trim()
    .replace(/[!-/:-@[-`{-~]/g, "\\$&")
    .replace(/\r?\n/g, "  \n");
}

/** Escaped user value, or the template's bracketed placeholder when blank. */
function valueOr(input: string, placeholder: string): string {
  return input.trim() ? escapeMarkdown(input) : placeholder;
}

function yearsText(input: string): string {
  const years = Number(input);
  if (!Number.isInteger(years) || years < 1) return "[1 year(s)]";
  return `${years} year${years === 1 ? "" : "s"}`;
}

function checkbox(checked: boolean): string {
  return checked ? "- [x]" : "- [ ]";
}

/** Replaces one exact occurrence, failing loudly if the template changed. */
function replaceExact(text: string, search: string, replacement: string): string {
  const index = text.indexOf(search);
  if (index === -1) {
    throw new Error(`Mutual NDA template is missing expected text: ${search}`);
  }
  return text.slice(0, index) + replacement + text.slice(index + search.length);
}

/**
 * Replaces the templates' inline HTML with plain Markdown: field hints in
 * <label> become italics and cross-references to Cover Page fields become
 * plain text. This keeps rendering free of raw HTML.
 */
export function stripTemplateHtml(markdown: string): string {
  return markdown
    .replace(/<label>(.*?)<\/label>/g, "*$1*")
    .replace(/<span class="coverpage_link">(.*?)<\/span>/g, "$1");
}

/**
 * Fills the Cover Page placeholders with the user's answers. Replacements are
 * listed in document order and applied last-to-first, so each search only
 * sees untouched template text before it, never earlier user input.
 */
export function fillCoverPage(template: string, fields: NdaFields): string {
  const expires = fields.mndaTermType === "expires";
  const forYears = fields.confidentialityType === "years";
  const replacements: [string, string][] = [
    [PLACEHOLDER.purpose, valueOr(fields.purpose, PLACEHOLDER.purpose)],
    [
      PLACEHOLDER.effectiveDate,
      formatDate(fields.effectiveDate) || PLACEHOLDER.effectiveDate,
    ],
    [
      PLACEHOLDER.mndaTermExpires,
      `${checkbox(expires)} Expires ${yearsText(fields.mndaTermYears)} from Effective Date.`,
    ],
    [
      PLACEHOLDER.mndaTermContinues,
      `${checkbox(!expires)} Continues until terminated in accordance with the terms of the MNDA.`,
    ],
    [
      PLACEHOLDER.confidentialityYears,
      `${checkbox(forYears)} ${yearsText(fields.confidentialityYears)} from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.`,
    ],
    [
      PLACEHOLDER.confidentialityPerpetuity,
      `${checkbox(!forYears)} In perpetuity.`,
    ],
    [PLACEHOLDER.governingLaw, valueOr(fields.governingLaw, PLACEHOLDER.governingLaw)],
    [PLACEHOLDER.jurisdiction, valueOr(fields.jurisdiction, PLACEHOLDER.jurisdiction)],
    [PLACEHOLDER.modifications, valueOr(fields.modifications, "None.")],
  ];
  return replacements.reduceRight(
    (text, [search, replacement]) => replaceExact(text, search, replacement),
    template,
  );
}

/** Builds the complete Mutual NDA (Cover Page + Standard Terms) as Markdown. */
export function buildNdaMarkdown(templates: NdaTemplates, fields: NdaFields): string {
  const coverPage = fillCoverPage(templates.coverPage, fields);
  return stripTemplateHtml(`${coverPage}\n\n${templates.standardTerms}`);
}

/** Download file name, e.g. "Mutual-NDA-2026-12-01.pdf". */
export function pdfFileName(fields: NdaFields): string {
  return fields.effectiveDate
    ? `Mutual-NDA-${fields.effectiveDate}.pdf`
    : "Mutual-NDA.pdf";
}
