import { cacheLife } from 'next/cache';
import { createCssVariablesTheme } from '@shikijs/core';
import {
  bundledLanguages,
  bundledLanguagesInfo,
  createHighlighter,
  createJavaScriptRegexEngine,
  type BundledLanguage,
  type Highlighter,
} from 'shiki';
import type { PostCodeSource } from '@/features/blog/category/post/post.schema';

const postCodeTheme = createCssVariablesTheme({
  name: 'post-code',
  variablePrefix: '--post-code-',
});

let highlighterPromise: Promise<Highlighter> | undefined;

const postCodeHighlighter = () => {
  highlighterPromise ??= createHighlighter({
    themes: [postCodeTheme],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighterPromise;
};

const isBundledLanguage = (language: string): language is BundledLanguage =>
  Object.prototype.hasOwnProperty.call(bundledLanguages, language);

const languageFor = (language?: string | null) => {
  const normalized = language?.toLowerCase() ?? '';
  if (isBundledLanguage(normalized)) return normalized;
  const alias = bundledLanguagesInfo.find((languageInfo) => languageInfo.aliases?.includes(normalized));
  if (alias && isBundledLanguage(alias.id)) return alias.id;
  return 'text' as const;
};

const codeMarkup = (html: string) => {
  const codeOpen = html.indexOf('<code');
  const codeOpenEnd = html.indexOf('>', codeOpen);
  const codeClose = html.lastIndexOf('</code>');
  if (codeOpen === -1 || codeOpenEnd === -1 || codeClose === -1) return '';
  return html.slice(codeOpenEnd + 1, codeClose);
};

// Shiki's tokenizer reads the clock. Cache Components allow that only inside a cache scope.
export const highlightPostCode = async (code: PostCodeSource) => {
  'use cache';
  cacheLife('max');

  const source = code.code ?? '';
  const language = languageFor(code.language);
  const highlightedLines = new Set(code.highlightedLines ?? []);
  const highlighter = await postCodeHighlighter();
  if (language !== 'text') await highlighter.loadLanguage(language);

  const html = highlighter.codeToHtml(source, {
    lang: language,
    theme: 'post-code',
    transformers: [
      {
        name: 'post-highlighted-lines',
        line(node, line) {
          if (highlightedLines.has(line)) this.addClassToHast(node, 'highlighted');
        },
      },
    ],
  });

  return codeMarkup(html);
};
