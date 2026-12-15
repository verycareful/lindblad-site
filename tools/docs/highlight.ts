// Code highlighting for the docs, in the site's own code colours. Shiki gives
// each token kind a placeholder colour from the theme below, and the
// transformer swaps that colour for the class the site's .code-block styles
// already colour (styles/tokens.css), so code in the docs reads like the code
// on the other pages and follows the light and dark themes.
import type { Element } from 'hast';
import { createHighlighterCoreSync, type ShikiTransformer, type ThemeRegistration } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import bash from 'shiki/langs/bash.mjs';
import cmake from 'shiki/langs/cmake.mjs';
import cpp from 'shiki/langs/cpp.mjs';
import json from 'shiki/langs/json.mjs';
import powershell from 'shiki/langs/powershell.mjs';
import python from 'shiki/langs/python.mjs';

// Placeholder colour -> the class that colours it on the site. Plain text
// gets no class.
const CLASS_BY_COLOUR: Record<string, string> = {
  '#000001': 'cm',
  '#000002': 'kw',
  '#000003': 'st',
  '#000004': 'nu',
  '#000005': 'fn',
  '#000006': 'ty',
};
const TEXT = '#000000';

const THEME: ThemeRegistration = {
  name: 'lindblad-site',
  type: 'dark',
  fg: TEXT,
  bg: '#00000000',
  settings: [
    { settings: { foreground: TEXT } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#000001' } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control'],
      settings: { foreground: '#000002' },
    },
    { scope: ['string', 'string.quoted'], settings: { foreground: '#000003' } },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.character'],
      settings: { foreground: '#000004' },
    },
    { scope: ['entity.name.function', 'support.function'], settings: { foreground: '#000005' } },
    {
      scope: ['entity.name.type', 'support.type', 'entity.name.class', 'entity.name.namespace'],
      settings: { foreground: '#000006' },
    },
  ],
};

const LANGUAGE_ALIASES: Record<string, string> = { 'c++': 'cpp', sh: 'bash', shell: 'bash' };

const highlighter = createHighlighterCoreSync({
  themes: [THEME],
  langs: [bash, cmake, cpp, json, powershell, python],
  engine: createJavaScriptRegexEngine(),
});

const toSiteClasses: ShikiTransformer = {
  pre(node) {
    delete node.properties.style;
    delete node.properties.tabindex;
    delete node.properties.class;
    node.properties.className = ['code-block'];
  },
  span(node) {
    const style = String(node.properties.style ?? '');
    delete node.properties.style;
    delete node.properties.class;
    const colour = style.match(/color:\s*(#[0-9a-fA-F]{6})/)?.[1]?.toLowerCase();
    const className = colour ? CLASS_BY_COLOUR[colour] : undefined;
    if (className) node.properties.className = [className];
  },
};

// The highlighted <pre> for a fence, or null for a language not loaded here
// (the caller keeps the plain block).
export function highlight(code: string, lang: string): Element | null {
  const name = LANGUAGE_ALIASES[lang] ?? lang;
  if (!highlighter.getLoadedLanguages().includes(name)) return null;
  const root = highlighter.codeToHast(code, {
    lang: name,
    theme: THEME.name!,
    transformers: [toSiteClasses],
  });
  const pre = root.children[0];
  return pre && pre.type === 'element' ? pre : null;
}
