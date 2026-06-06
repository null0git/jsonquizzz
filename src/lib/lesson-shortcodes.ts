// Parses [[question ...]] and [[file ...]] shortcodes inside lesson content.
// Attributes use key="value" or key='value'. Values can include escaped quotes.

export type ShortcodeNode =
  | { kind: "html"; html: string }
  | { kind: "question"; props: Record<string, string> }
  | { kind: "file"; props: Record<string, string> };

const SHORTCODE_RE = /\[\[(question|file)\s+([^\]]+?)\]\]/gi;
const ATTR_RE = /(\w[\w-]*)\s*=\s*"([^"]*)"|(\w[\w-]*)\s*=\s*'([^']*)'/g;

export function parseAttrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  let m: RegExpExecArray | null;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(raw))) {
    const k = (m[1] || m[3] || "").toLowerCase();
    const v = m[2] ?? m[4] ?? "";
    if (k) out[k] = v;
  }
  return out;
}

/** Split content into ordered nodes (raw text segments + parsed shortcodes). */
export function splitShortcodes(content: string): ShortcodeNode[] {
  const nodes: ShortcodeNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  SHORTCODE_RE.lastIndex = 0;
  while ((m = SHORTCODE_RE.exec(content))) {
    if (m.index > last) {
      nodes.push({ kind: "html", html: content.slice(last, m.index) });
    }
    const kind = m[1].toLowerCase() as "question" | "file";
    nodes.push({ kind, props: parseAttrs(m[2]) });
    last = m.index + m[0].length;
  }
  if (last < content.length) nodes.push({ kind: "html", html: content.slice(last) });
  return nodes;
}
