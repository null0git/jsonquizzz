import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  text: string;
  className?: string;
  as?: 'span' | 'p' | 'div';
}

// Regex to match $$...$$ (block) and $...$ (inline) math
const BLOCK_MATH_REGEX = /\$\$([\s\S]+?)\$\$/g;
const INLINE_MATH_REGEX = /\$([^\$\n]+?)\$/g;

function renderKatex(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      errorColor: 'hsl(var(--destructive))',
      trust: true,
    });
  } catch {
    return latex;
  }
}

function containsMath(text: string): boolean {
  return text.includes('$');
}

function processText(text: string): string {
  if (!containsMath(text)) return '';

  // Replace block math first, then inline
  let result = text.replace(BLOCK_MATH_REGEX, (_, latex) => {
    return renderKatex(latex.trim(), true);
  });

  result = result.replace(INLINE_MATH_REGEX, (_, latex) => {
    return renderKatex(latex.trim(), false);
  });

  return result;
}

export function MathText({ text, className, as: Tag = 'span' }: MathTextProps) {
  const processed = useMemo(() => {
    if (!text) return null;
    if (!containsMath(text)) return null;
    return processText(text);
  }, [text]);

  if (!text) return null;

  // No math detected, render plain text
  if (processed === null) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag
      className={className}
      dangerouslySetInnerHTML={{ __html: processed }}
    />
  );
}
