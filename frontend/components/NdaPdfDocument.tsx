/**
 * Renders the filled Mutual NDA Markdown as a PDF with @react-pdf/renderer.
 *
 * The Markdown is parsed into an mdast tree (with GFM tables and task lists,
 * but no bare-URL autolinks), and each node type is mapped to react-pdf primitives. This gives a
 * PDF with real, selectable text built from the same source as the preview.
 */
import { Document, Font, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { List, ListItem, PhrasingContent, RootContent, Table } from "mdast";
import remarkNdaGfm from "@/lib/remarkNdaGfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

// Legal text should never be hyphenated mid-word.
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    paddingVertical: 56,
    paddingHorizontal: 64,
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.5,
    color: "#18181b",
  },
  h1: { fontSize: 18, fontFamily: "Helvetica-Bold", marginTop: 8, marginBottom: 10 },
  h2: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 12, marginBottom: 6 },
  h3: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 10, marginBottom: 2 },
  paragraph: { marginBottom: 6 },
  bold: { fontFamily: "Helvetica-Bold" },
  hint: { fontSize: 9, color: "#71717a" },
  link: { color: "#1d4ed8" },
  list: { marginBottom: 6 },
  listItem: { flexDirection: "row", marginBottom: 4 },
  listMarker: { width: 22 },
  listBody: { flex: 1 },
  table: { marginVertical: 10, borderTopWidth: 1, borderLeftWidth: 1, borderColor: "#a1a1aa" },
  tableRow: { flexDirection: "row" },
  tableCell: {
    flex: 1,
    minHeight: 28,
    padding: 4,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#a1a1aa",
  },
  tableHeader: { fontFamily: "Helvetica-Bold", backgroundColor: "#f4f4f5" },
});

const markdownParser = unified().use(remarkParse).use(remarkNdaGfm);

/** Flags Markdown the PDF can't render, so template changes don't silently lose text. */
function warnUnsupported(type: string): null {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`NDA PDF: unsupported Markdown node "${type}" was skipped`);
  }
  return null;
}

function renderInline(nodes: PhrasingContent[]): ReactNode[] {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "text":
      case "inlineCode":
        return node.value;
      case "strong":
        return (
          <Text key={i} style={styles.bold}>
            {renderInline(node.children)}
          </Text>
        );
      case "emphasis":
        return (
          <Text key={i} style={styles.hint}>
            {renderInline(node.children)}
          </Text>
        );
      case "link":
        return (
          <Link key={i} src={node.url} style={styles.link}>
            {renderInline(node.children)}
          </Link>
        );
      case "break":
        return "\n";
      default:
        return "children" in node
          ? renderInline(node.children as PhrasingContent[])
          : warnUnsupported(node.type);
    }
  });
}

function listMarker(list: List, item: ListItem, index: number): string {
  // Standard 14 PDF fonts have no ballot-box glyphs, so draw checkboxes in text.
  if (typeof item.checked === "boolean") return item.checked ? "[X]" : "[  ]";
  return list.ordered ? `${(list.start ?? 1) + index}.` : "•";
}

function renderList(list: List, key: number): ReactNode {
  return (
    <View key={key} style={styles.list}>
      {list.children.map((item, i) => (
        <View key={i} style={styles.listItem}>
          <Text style={styles.listMarker}>{listMarker(list, item, i)}</Text>
          <View style={styles.listBody}>{renderBlocks(item.children)}</View>
        </View>
      ))}
    </View>
  );
}

function renderTable(table: Table, key: number): ReactNode {
  const columns = Math.max(...table.children.map((row) => row.children.length));
  return (
    <View key={key} style={styles.table} wrap={false}>
      {table.children.map((row, r) => (
        <View key={r} style={styles.tableRow}>
          {Array.from({ length: columns }, (_, c) => (
            <View key={c} style={[styles.tableCell, r === 0 ? styles.tableHeader : {}]}>
              <Text>{renderInline(row.children[c]?.children ?? [])}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function renderBlocks(nodes: RootContent[]): ReactNode[] {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "heading": {
        const style = node.depth === 1 ? styles.h1 : node.depth === 2 ? styles.h2 : styles.h3;
        return (
          <Text key={i} style={style} minPresenceAhead={40} break={node.depth === 1 && i > 0}>
            {renderInline(node.children)}
          </Text>
        );
      }
      case "paragraph":
        return (
          <Text key={i} style={styles.paragraph}>
            {renderInline(node.children)}
          </Text>
        );
      case "list":
        return renderList(node, i);
      case "table":
        return renderTable(node, i);
      default:
        return warnUnsupported(node.type);
    }
  });
}

export default function NdaPdfDocument({ markdown }: { markdown: string }) {
  const tree = markdownParser.parse(markdown);
  return (
    <Document title="Mutual Non-Disclosure Agreement" creator="Prelegal">
      <Page size="LETTER" style={styles.page}>
        {renderBlocks(tree.children)}
      </Page>
    </Document>
  );
}
