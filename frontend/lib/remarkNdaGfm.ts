/**
 * A narrow alternative to remark-gfm that enables only the GitHub Flavored
 * Markdown the NDA templates use: tables (signature block) and task-list
 * checkboxes (term options).
 *
 * remark-gfm also turns bare URLs, "www." addresses and emails into links.
 * That runs after Markdown escapes are resolved, so escaping user input can't
 * stop it, and a URL typed into a form field would become a live link in the
 * agreement. The templates only use explicit [text](url) links, so autolink
 * literals are left out entirely.
 */
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import { gfmTaskListItemFromMarkdown } from "mdast-util-gfm-task-list-item";
import { gfmTable } from "micromark-extension-gfm-table";
import { gfmTaskListItem } from "micromark-extension-gfm-task-list-item";
import type { Processor } from "unified";

export default function remarkNdaGfm(this: Processor): void {
  const data = this.data();
  (data.micromarkExtensions ??= []).push(gfmTable(), gfmTaskListItem());
  (data.fromMarkdownExtensions ??= []).push(
    gfmTableFromMarkdown(),
    gfmTaskListItemFromMarkdown(),
  );
}
