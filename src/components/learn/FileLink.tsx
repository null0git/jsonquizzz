import { Button } from "@/components/ui/button";
import { Download, FileText, ExternalLink } from "lucide-react";

interface Props {
  props: Record<string, string>;
}

/**
 * Inline document/material link.
 * [[file title="Worksheet" url="https://..." as="button|link|card" icon="pdf|doc|link"]]
 */
export function FileLink({ props }: Props) {
  const url = props.url || props.href || "#";
  const title = props.title || props.label || url;
  const as = (props.as || "button").toLowerCase();
  const desc = props.desc || props.description || "";

  if (as === "link") {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-primary hover:underline">
        <ExternalLink className="h-3.5 w-3.5" /> {title}
      </a>
    );
  }

  if (as === "card") {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="my-3 flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted transition-colors no-underline">
        <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
          <FileText className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate">{title}</div>
          {desc && <div className="text-xs text-muted-foreground truncate">{desc}</div>}
        </div>
        <Download className="h-4 w-4 text-muted-foreground" />
      </a>
    );
  }

  return (
    <Button asChild size="sm" variant="outline" className="my-2 no-underline">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Download className="h-4 w-4 mr-2" /> {title}
      </a>
    </Button>
  );
}
