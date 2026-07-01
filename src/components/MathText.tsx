import { useMemo, useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Copy, Check } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

interface RichTextProps {
  text: string;
  className?: string;
  as?: 'span' | 'p' | 'div';
}

// Match fenced code blocks: ```lang\ncode\n``` (lang is optional)
const CODE_BLOCK_REGEX = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
// Match inline code: `code` (single backticks, not triple)
const INLINE_CODE_REGEX = /`([^`\n]+)`/g;
const BLOCK_MATH_REGEX = /\$\$([\s\S]+?)\$\$/g;
const INLINE_MATH_REGEX = /\$([^$\n]+?)\$/g;

type Segment =
  | { kind: 'text'; value: string }
  | { kind: 'code'; lang: string; value: string }
  | { kind: 'inline-code'; value: string };

function splitCodeSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  const matches: Array<{ start: number; end: number; seg: Segment }> = [];

  // First pass: fenced blocks
  let m: RegExpExecArray | null;
  CODE_BLOCK_REGEX.lastIndex = 0;
  while ((m = CODE_BLOCK_REGEX.exec(text)) !== null) {
    matches.push({
      start: m.index,
      end: m.index + m[0].length,
      seg: { kind: 'code', lang: (m[1] || 'text').toLowerCase(), value: m[2].replace(/<<NL>>/g, '\n').replace(/\n$/, '') },
    });
  }

  // Build text + code segments first
  matches.sort((a, b) => a.start - b.start);
  const intermediate: Segment[] = [];
  for (const match of matches) {
    if (match.start > lastIndex) {
      intermediate.push({ kind: 'text', value: text.slice(lastIndex, match.start) });
    }
    intermediate.push(match.seg);
    lastIndex = match.end;
  }
  if (lastIndex < text.length) {
    intermediate.push({ kind: 'text', value: text.slice(lastIndex) });
  }
  if (intermediate.length === 0) {
    intermediate.push({ kind: 'text', value: text });
  }

  // Second pass: split inline code in text segments
  for (const seg of intermediate) {
    if (seg.kind !== 'text') {
      segments.push(seg);
      continue;
    }
    let inlineLastIndex = 0;
    let im: RegExpExecArray | null;
    INLINE_CODE_REGEX.lastIndex = 0;
    while ((im = INLINE_CODE_REGEX.exec(seg.value)) !== null) {
      if (im.index > inlineLastIndex) {
        segments.push({ kind: 'text', value: seg.value.slice(inlineLastIndex, im.index) });
      }
      segments.push({ kind: 'inline-code', value: im[1] });
      inlineLastIndex = im.index + im[0].length;
    }
    if (inlineLastIndex < seg.value.length) {
      segments.push({ kind: 'text', value: seg.value.slice(inlineLastIndex) });
    }
  }

  return segments;
}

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

function renderMathToHtml(text: string): string {
  if (!text.includes('$')) return applyBbcode(escapeHtml(text));
  // Process math, escape the rest
  const parts: string[] = [];
  let lastIndex = 0;
  const all: Array<{ start: number; end: number; html: string }> = [];

  let m: RegExpExecArray | null;
  BLOCK_MATH_REGEX.lastIndex = 0;
  while ((m = BLOCK_MATH_REGEX.exec(text)) !== null) {
    all.push({ start: m.index, end: m.index + m[0].length, html: renderKatex(m[1].trim(), true) });
  }
  // Avoid overlapping with block math
  INLINE_MATH_REGEX.lastIndex = 0;
  while ((m = INLINE_MATH_REGEX.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    const overlaps = all.some((a) => start < a.end && end > a.start);
    if (!overlaps) {
      all.push({ start, end, html: renderKatex(m[1].trim(), false) });
    }
  }
  all.sort((a, b) => a.start - b.start);

  for (const seg of all) {
    if (seg.start > lastIndex) {
      parts.push(applyBbcode(escapeHtml(text.slice(lastIndex, seg.start))));
    }
    parts.push(seg.html);
    lastIndex = seg.end;
  }
  if (lastIndex < text.length) parts.push(applyBbcode(escapeHtml(text.slice(lastIndex))));
  return parts.join('');
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ---------------------------------------------------------------------------
// Rich-text shortcodes (BBCode-style). Operates on already-escaped HTML so
// the tag values themselves can never inject markup.
//
//  [b] [i] [u] [s] [mark] [sup] [sub] [br]
//  [color=#hex|name]…[/color]     [bg=#hex|name]…[/bg]
//  [size=8-96]…[/size]            [font=Georgia|serif|…]…[/font]
//  [align=left|center|right|justify]…[/align]
//  [kbd]…[/kbd]                   [small]…[/small]  [big]…[/big]
//  [spoiler]…[/spoiler]           [quote]…[/quote]
// ---------------------------------------------------------------------------
const HEX_RE = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const NAMED_COLORS = new Set([
  'red','green','blue','yellow','orange','purple','pink','brown','black','white',
  'gray','grey','cyan','magenta','lime','teal','navy','maroon','olive','silver','gold',
]);
const SAFE_FONTS = new Set([
  'serif','sans-serif','monospace','cursive','fantasy','system-ui','ui-monospace',
  'georgia','arial','helvetica','times','times new roman','courier','courier new',
  'verdana','tahoma','trebuchet ms','palatino','garamond','impact','comic sans ms',
]);
const ALIGNS = new Set(['left','center','right','justify']);

function safeColor(raw: string): string | null {
  const v = raw.trim().toLowerCase();
  if (HEX_RE.test(v)) return v;
  if (NAMED_COLORS.has(v)) return v;
  const rgb = v.match(/^rgba?\(\s*[\d.\s,%/]+\)$/);
  return rgb ? v : null;
}
function safeFont(raw: string): string | null {
  const v = raw.trim().toLowerCase().replace(/^['"]|['"]$/g, '');
  if (!/^[a-z0-9 ,\-]+$/.test(v)) return null;
  // Accept any comma-separated list where each family is in SAFE_FONTS or a generic word.
  const families = v.split(',').map((f) => f.trim()).filter(Boolean);
  return families.every((f) => SAFE_FONTS.has(f)) ? families.map((f) => `'${f}'`).join(',') : null;
}
function safeSize(raw: string): string | null {
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n >= 8 && n <= 96 ? `${n}px` : null;
}

function applyBbcode(html: string): string {
  if (!html || html.indexOf('[') === -1) return html;
  let out = html;
  // Self-closing
  out = out.replace(/\[br\s*\/?\]/gi, '<br/>');
  // Simple pairs
  const pairs: Array<[RegExp, string]> = [
    [/\[b\]([\s\S]*?)\[\/b\]/gi, '<strong>$1</strong>'],
    [/\[i\]([\s\S]*?)\[\/i\]/gi, '<em>$1</em>'],
    [/\[u\]([\s\S]*?)\[\/u\]/gi, '<span style="text-decoration:underline">$1</span>'],
    [/\[s\]([\s\S]*?)\[\/s\]/gi, '<s>$1</s>'],
    [/\[mark\]([\s\S]*?)\[\/mark\]/gi, '<mark>$1</mark>'],
    [/\[sup\]([\s\S]*?)\[\/sup\]/gi, '<sup>$1</sup>'],
    [/\[sub\]([\s\S]*?)\[\/sub\]/gi, '<sub>$1</sub>'],
    [/\[kbd\]([\s\S]*?)\[\/kbd\]/gi, '<kbd class="px-1.5 py-0.5 rounded border bg-muted text-[0.85em] font-mono">$1</kbd>'],
    [/\[small\]([\s\S]*?)\[\/small\]/gi, '<span style="font-size:0.85em">$1</span>'],
    [/\[big\]([\s\S]*?)\[\/big\]/gi, '<span style="font-size:1.25em">$1</span>'],
    [/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi, '<span class="bg-foreground text-foreground rounded px-1 hover:bg-transparent transition-colors" title="Hover to reveal">$1</span>'],
    [/\[quote\]([\s\S]*?)\[\/quote\]/gi, '<blockquote class="border-l-4 border-primary/40 pl-3 my-2 italic text-muted-foreground">$1</blockquote>'],
  ];
  for (const [re, sub] of pairs) {
    // Run repeatedly to support nesting.
    let prev;
    do { prev = out; out = out.replace(re, sub); } while (out !== prev);
  }
  // Attribute tags — values validated to prevent CSS injection.
  out = out.replace(/\[color=([^\]]{1,40})\]([\s\S]*?)\[\/color\]/gi, (_m, c, inner) => {
    const col = safeColor(String(c));
    return col ? `<span style="color:${col}">${inner}</span>` : inner;
  });
  out = out.replace(/\[bg=([^\]]{1,40})\]([\s\S]*?)\[\/bg\]/gi, (_m, c, inner) => {
    const col = safeColor(String(c));
    return col ? `<span style="background-color:${col};padding:0 .2em;border-radius:.2em">${inner}</span>` : inner;
  });
  out = out.replace(/\[size=([^\]]{1,6})\]([\s\S]*?)\[\/size\]/gi, (_m, s, inner) => {
    const sz = safeSize(String(s));
    return sz ? `<span style="font-size:${sz}">${inner}</span>` : inner;
  });
  out = out.replace(/\[font=([^\]]{1,60})\]([\s\S]*?)\[\/font\]/gi, (_m, f, inner) => {
    const font = safeFont(String(f));
    return font ? `<span style="font-family:${font}">${inner}</span>` : inner;
  });
  out = out.replace(/\[align=([^\]]{1,10})\]([\s\S]*?)\[\/align\]/gi, (_m, a, inner) => {
    const v = String(a).trim().toLowerCase();
    return ALIGNS.has(v) ? `<div style="text-align:${v}">${inner}</div>` : inner;
  });
  return out;
}

function OutputBlock({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* ignore */ }
  };
  return (
    <div className="relative my-3 rounded-lg overflow-hidden border border-emerald-500/30 bg-zinc-950 group">
      <div className="flex items-center justify-between px-3 py-1 border-b border-emerald-500/20 bg-zinc-900 text-xs">
        <span className="font-mono text-emerald-400 uppercase tracking-wide flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-zinc-400 hover:text-zinc-100 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="Copy output"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 m-0 text-sm text-emerald-300 font-mono leading-relaxed whitespace-pre">
        {value}
      </pre>
    </div>
  );
}

function CodeBlock({ lang, value }: { lang: string; value: string }) {
  const { isDark } = useTheme();
  const [copied, setCopied] = useState(false);
  if (lang === 'output' || lang === 'stdout' || lang === 'console') {
    return <OutputBlock value={value} label={lang === 'console' ? 'CONSOLE' : 'OUTPUT'} />;
  }
  const displayLang = lang === 'text' ? 'plaintext' : lang;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="relative my-3 rounded-lg overflow-hidden border bg-muted/30 group">
      <div className="flex items-center justify-between px-3 py-1 border-b bg-muted/50 text-xs">
        <span className="font-mono text-muted-foreground uppercase tracking-wide">{displayLang}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto text-sm">
        <SyntaxHighlighter
          language={displayLang}
          style={isDark ? oneDark : oneLight}
          showLineNumbers
          lineNumberStyle={{
            minWidth: '2.25em',
            paddingRight: '0.85em',
            textAlign: 'right',
            color: isDark ? 'hsl(220 10% 45%)' : 'hsl(220 10% 60%)',
            borderRight: '1px solid hsl(var(--border))',
            marginRight: '0.85em',
            userSelect: 'none',
          }}
          customStyle={{
            margin: 0,
            padding: '0.75rem 1rem',
            background: 'transparent',
            fontSize: '0.85rem',
          }}
          codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}
          PreTag="div"
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

function MathSpan({ text }: { text: string }) {
  const html = useMemo(() => renderMathToHtml(text), [text]);
  if (!text.includes('$') && !text.includes('[')) {
    return <>{text}</>;
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function RichText({ text: rawText, className, as: Tag = 'span' }: RichTextProps) {
  // Universal newline token: <<NL>> → real newline. Safe across all programming languages.
  const text = useMemo(() => (rawText ? rawText.replace(/<<NL>>/g, '\n') : rawText), [rawText]);
  const segments = useMemo(() => {
    if (!text) return [];
    const hasCode = text.includes('```') || text.includes('`');
    const hasMath = text.includes('$');
    const hasBb = text.includes('[');
    if (!hasCode && !hasMath && !hasBb) return null;
    return splitCodeSegments(text);
  }, [text]);

  if (!text) return null;

  // Plain text fast path
  if (segments === null) {
    return <Tag className={className}>{text}</Tag>;
  }

  // If no fenced code block, render as inline (use span)
  const hasBlockCode = segments.some((s) => s.kind === 'code');
  const Wrapper = hasBlockCode ? ('div' as const) : Tag;
  const wrapperClass = cn(
    'min-w-0 max-w-full break-words',
    hasBlockCode && 'block w-full',
    className,
  );

  return (
    <Wrapper className={wrapperClass}>
      {segments.map((seg, i) => {
        if (seg.kind === 'code') {
          return <CodeBlock key={i} lang={seg.lang} value={seg.value} />;
        }
        if (seg.kind === 'inline-code') {
          return (
            <code
              key={i}
              className="px-1.5 py-0.5 mx-0.5 rounded bg-muted text-foreground font-mono text-[0.85em] border break-all"
            >
              {seg.value}
            </code>
          );
        }
        return <MathSpan key={i} text={seg.value} />;
      })}
    </Wrapper>
  );
}

// Backward-compatible alias — every existing <MathText> now also handles code.
export const MathText = RichText;
