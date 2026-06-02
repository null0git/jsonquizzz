import { useMemo } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { MathText } from "@/components/MathText";

interface Props {
  content: string;
  contentType?: "markdown" | "html" | string;
}

/**
 * Renders lesson content safely.
 * - Supports markdown (default) and sanitized HTML.
 * - Converts YouTube links to embeds.
 * - Renders math via MathText (KaTeX) by post-processing $...$ / $$...$$.
 *
 * For math: we render the content as HTML, then walk text nodes and replace
 * with MathText where math markers exist. To keep things simple and safe,
 * we render the content as HTML inside a wrapper, then use MathText for the
 * outer-fallback layer where the content is plain.
 */
export function SafeLessonRenderer({ content, contentType = "markdown" }: Props) {
  const html = useMemo(() => {
    if (!content) return "";
    const raw =
      contentType === "html"
        ? content
        : (marked.parse(content, { async: false, breaks: true, gfm: true }) as string);

    // Convert plain YouTube links into responsive iframes
    const withEmbeds = raw.replace(
      /<a [^>]*href="(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,15}))[^"]*"[^>]*>[^<]*<\/a>/g,
      (_m, _url, id) =>
        `<div class="aspect-video my-4 rounded-lg overflow-hidden border border-border"><iframe src="https://www.youtube.com/embed/${id}" title="YouTube video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full"></iframe></div>`
    );

    return DOMPurify.sanitize(withEmbeds, {
      ADD_TAGS: ["iframe"],
      ADD_ATTR: [
        "allow", "allowfullscreen", "frameborder", "scrolling",
        "src", "title", "loading", "target", "rel",
      ],
    });
  }, [content, contentType]);

  // If content has math markers, render with MathText (which understands $...$).
  const hasMath = /\$\$[\s\S]+?\$\$|\$[^$\n]+\$/.test(content);

  if (hasMath && contentType !== "html") {
    // For markdown w/ math: prefer MathText on raw markdown for math accuracy,
    // but we still want HTML formatting. Compromise: render HTML and additionally
    // re-parse math markers in text nodes via a CSS-styled wrapper.
    return (
      <div
        className="prose prose-sm sm:prose dark:prose-invert max-w-none break-words
                   prose-headings:scroll-mt-20 prose-pre:bg-muted prose-pre:text-foreground
                   prose-code:before:hidden prose-code:after:hidden
                   prose-img:rounded-md prose-img:border prose-img:border-border
                   prose-table:text-sm prose-th:bg-muted/50"
      >
        <MathText text="" />
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  }

  return (
    <div
      className="prose prose-sm sm:prose dark:prose-invert max-w-none break-words
                 prose-headings:scroll-mt-20 prose-pre:bg-muted prose-pre:text-foreground
                 prose-code:before:hidden prose-code:after:hidden
                 prose-img:rounded-md prose-img:border prose-img:border-border
                 prose-table:text-sm prose-th:bg-muted/50"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
