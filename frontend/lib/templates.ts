import { readFile } from "node:fs/promises";
import path from "node:path";

import { cacheLife } from "next/cache";

import type { NdaTemplates } from "./nda";

/** The repository's shared templates directory, next to this app. */
const TEMPLATES_DIR = path.join(process.cwd(), "..", "templates");

/**
 * Reads the Common Paper Mutual NDA templates. Server-only and cached, so the
 * files are read once when the page is prerendered at build time.
 */
export async function loadNdaTemplates(): Promise<NdaTemplates> {
  "use cache";
  // Templates only change with a new build; never re-read them at runtime.
  cacheLife("max");
  const [coverPage, standardTerms] = await Promise.all([
    readFile(path.join(TEMPLATES_DIR, "Mutual-NDA-coverpage.md"), "utf8"),
    readFile(path.join(TEMPLATES_DIR, "Mutual-NDA.md"), "utf8"),
  ]);
  return { coverPage, standardTerms };
}
