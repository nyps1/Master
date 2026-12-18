/**
 * Math-safe Markdown + KaTeX rendering utility.
 *
 * Strategy:
 * 1. Extract display ($$...$$) and inline ($...$) LaTeX spans into unique tokens
 *    BEFORE Markdown parsing so underscores/asterisks inside formulas are never
 *    converted to <em>/<strong> tags by marked.
 * 2. Parse Markdown into HTML via marked.
 * 3. Restore tokens by rendering each formula via katex.renderToString (with
 *    throwOnError: false so malformed handwritten expressions degrade cleanly).
 * 4. Sanitize the final HTML with DOMPurify using a KaTeX-safe allowlist.
 */

import katex from 'katex';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  gfm: true,
  breaks: true,
});

const KATEX_MACROS = {
  '\\R': '\\mathbb{R}',
  '\\Z': '\\mathbb{Z}',
  '\\N': '\\mathbb{N}',
  '\\Q': '\\mathbb{Q}',
  '\\C': '\\mathbb{C}',
};

const PURIFY_CONFIG = {
  ADD_TAGS: [
    'math',
    'semantics',
    'mrow',
    'mi',
    'mo',
    'mn',
    'msup',
    'msub',
    'msubsup',
    'mfrac',
    'msqrt',
    'mroot',
    'mtable',
    'mtr',
    'mtd',
    'mtext',
    'mspace',
    'mover',
    'munder',
    'munderover',
    'annotation',
    'svg',
    'path',
    'line',
    'rect',
  ],
  ADD_ATTR: [
    'style',
    'aria-hidden',
    'encoding',
    'xmlns',
    'mathvariant',
    'stretchy',
    'fence',
    'separator',
    'lspace',
    'rspace',
    'accent',
    'columnalign',
    'rowspacing',
    'columnspacing',
    'viewBox',
    'width',
    'height',
    'd',
    'preserveAspectRatio',
  ],
};

function renderLatex(expression, displayMode) {
  try {
    return katex.renderToString(expression.trim(), {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      macros: KATEX_MACROS,
    });
  } catch {
    return `<code>${expression}</code>`;
  }
}

function protectMath(source) {
  const placeholders = [];
  const store = (expr, displayMode) => {
    const idx = placeholders.length;
    placeholders.push({ expr, displayMode });
    return `@@KATEX_TOKEN_${idx}@@`;
  };

  // Preserve fenced code blocks so dollar signs inside code are untouched
  const codeBlocks = [];
  let text = source.replace(/```[\s\S]*?```/g, (block) => {
    const idx = codeBlocks.length;
    codeBlocks.push(block);
    return `@@CODE_BLOCK_${idx}@@`;
  });

  // Display math $$ ... $$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => store(expr, true));

  // Inline math $ ... $ (avoiding escaped \$ and empty $$)
  text = text.replace(/(?<!\\)\$(?!\$)([^\n$]+?)(?<!\\)\$/g, (_, expr) => store(expr, false));

  // Restore fenced code blocks
  text = text.replace(/@@CODE_BLOCK_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)]);

  return { text, placeholders };
}

function restoreMath(html, placeholders) {
  return html.replace(/@@KATEX_TOKEN_(\d+)@@/g, (_, idx) => {
    const entry = placeholders[Number(idx)];
    if (!entry) return '';
    return renderLatex(entry.expr, entry.displayMode);
  });
}

const ALERT_META = {
  IMPORTANT: { cls: 'md-alert--important', label: '重點提示' },
  NOTE: { cls: 'md-alert--note', label: '補充筆記' },
  WARNING: { cls: 'md-alert--warning', label: '考點警示' },
  TIP: { cls: 'md-alert--tip', label: '解題技巧' },
};

function transformAlerts(html) {
  return html.replace(
    /<blockquote>\s*<p>\[!(IMPORTANT|NOTE|WARNING|TIP)\](?:<br\s*\/?>|\s*)([\s\S]*?)<\/blockquote>/g,
    (_, kind, inner) => {
      const meta = ALERT_META[kind] || ALERT_META.NOTE;
      return `<div class="md-alert ${meta.cls}"><div class="md-alert__title">${meta.label}</div><div class="md-alert__body"><p>${inner}</div></div>`;
    }
  );
}

export function renderMarkdownWithMath(markdownText) {
  if (!markdownText) return '';
  const { text, placeholders } = protectMath(markdownText);
  const rawHtml = marked.parse(text);
  const hydrated = restoreMath(String(rawHtml), placeholders);
  const withAlerts = transformAlerts(hydrated);
  return DOMPurify.sanitize(withAlerts, PURIFY_CONFIG);
}

export function renderInlineMath(text) {
  if (!text) return '';
  const { text: protectedText, placeholders } = protectMath(text);
  const escaped = protectedText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const hydrated = restoreMath(escaped, placeholders);
  return DOMPurify.sanitize(hydrated, PURIFY_CONFIG);
}
