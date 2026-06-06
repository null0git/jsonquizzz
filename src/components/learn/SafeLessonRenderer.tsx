import { Fragment, useMemo } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { InlineQuestion } from "./InlineQuestion";
import { FileLink } from "./FileLink";
import { splitShortcodes, type ShortcodeNode } from "@/lib/lesson-shortcodes";

interface Props {
  content: string;
  contentType?: "markdown" | "html" | "html_full" | string;
}

const PROSE_CLASSES =
  "prose prose-sm sm:prose dark:prose-invert max-w-none break-words " +
  "prose-headings:scroll-mt-20 prose-pre:bg-muted prose-pre:text-foreground " +
  "prose-code:before:hidden prose-code:after:hidden " +
  "prose-img:rounded-md prose-img:border prose-img:border-border " +
  "prose-table:text-sm prose-th:bg-muted/50";

function youtubeEmbed(html: string): string {
  return html.replace(
    /<a [^>]*href="(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,15}))[^"]*"[^>]*>[^<]*<\/a>/g,
    (_m, _url, id) =>
      `<div class="aspect-video my-4 rounded-lg overflow-hidden border border-border"><iframe src="https://www.youtube.com/embed/${id}" title="YouTube video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full"></iframe></div>`
  );
}

function renderHtmlSegment(raw: string, contentType: string): string {
  if (!raw.trim()) return "";
  const html =
    contentType === "html"
      ? raw
      : (marked.parse(raw, { async: false, breaks: true, gfm: true }) as string);
  const withEmbeds = youtubeEmbed(html);
  return DOMPurify.sanitize(withEmbeds, {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: [
      "allow", "allowfullscreen", "frameborder", "scrolling",
      "src", "title", "loading", "target", "rel",
    ],
  });
}

export function SafeLessonRenderer({ content, contentType = "markdown" }: Props) {
  const nodes = useMemo<ShortcodeNode[]>(
    () => (contentType === "html_full" ? [] : splitShortcodes(content || "")),
    [content, contentType],
  );

  // Full HTML mode: render the entire content in a sandboxed iframe so it
  // supports complete HTML, CSS, and JavaScript (admin-controlled content).
  if (contentType === "html_full") {
    return (
      <iframe
        title="lesson-content"
        srcDoc={content}
        sandbox="allow-scripts allow-popups allow-forms allow-modals"
        className="w-full min-h-[600px] rounded-lg border bg-white"
        style={{ minHeight: "70vh" }}
      />
    );
  }


  return (
    <div className={PROSE_CLASSES}>
      {nodes.map((n, i) => {
        if (n.kind === "html") {
          const html = renderHtmlSegment(n.html, contentType);
          if (!html) return null;
          return <div key={i} dangerouslySetInnerHTML={{ __html: html }} />;
        }
        if (n.kind === "question") {
          return (
            <div key={i} className="not-prose">
              <InlineQuestion props={n.props} />
            </div>
          );
        }
        if (n.kind === "file") {
          return (
            <span key={i} className="not-prose">
              <FileLink props={n.props} />
            </span>
          );
        }
        return <Fragment key={i} />;
      })}
    </div>
  );
}
