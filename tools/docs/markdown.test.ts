import { describe, expect, test } from 'vitest';
import { REPO_URL } from './config.ts';
import {
  normalizeDisplayMath,
  renderMarkdown,
  rewriteHref,
  stripBadgeBlock,
  type RenderContext,
} from './markdown.ts';

const onSite = new Map([
  ['README.md', 'overview'],
  ['docs/api/gates.md', 'api-gates'],
  ['docs/api/failures.md', 'api-failures'],
  ['CHANGELOG.md', 'changelog'],
]);
const ctx: RenderContext = { ref: '9.9.9.9', path: 'docs/api/gates.md', slug: 'api-gates', onSite };

describe('rewriteHref', () => {
  test('a link to a doc the page carries opens it on the page', () => {
    expect(rewriteHref('failures.md', ctx)).toBe('#api-failures');
    expect(rewriteHref('failures.md#limits', ctx)).toBe('#api-failures--limits');
    expect(rewriteHref('../../README.md', ctx)).toBe('#overview');
  });

  test('a link to a heading in the same doc stays on the page', () => {
    expect(rewriteHref('#x-gate', ctx)).toBe('#api-gates--x-gate');
  });

  test('a link into the changelog opens the changelog', () => {
    expect(rewriteHref('../../CHANGELOG.md#1131', ctx)).toBe('#changelog');
  });

  test('any other file in the repository links to GitHub at the tag', () => {
    expect(rewriteHref('../../include/lindblad/gates.hpp', ctx)).toBe(
      `${REPO_URL}/blob/9.9.9.9/include/lindblad/gates.hpp`,
    );
    expect(rewriteHref('../../tests/', ctx)).toBe(`${REPO_URL}/tree/9.9.9.9/tests`);
  });

  test('a GitHub link to a carried doc opens it on the page', () => {
    expect(rewriteHref(`${REPO_URL}/blob/main/docs/api/failures.md`, ctx)).toBe('#api-failures');
  });

  test('a link out of the repository goes to the repository, an empty one is dropped', () => {
    expect(rewriteHref('../../../elsewhere.md', ctx)).toBe(REPO_URL);
    expect(rewriteHref('#', ctx)).toBeNull();
    expect(rewriteHref('https://example.org/x', ctx)).toBe('https://example.org/x');
  });
});

describe('renderMarkdown', () => {
  test('prefixes heading ids with the slug and lists H2 and H3 as contents', () => {
    const out = renderMarkdown('# Gates\n\n## X gate\n\n### Detail\n\n#### Deeper\n', ctx);
    expect(out.title).toBe('Gates');
    expect(out.html).toContain('<h2 id="api-gates--x-gate">');
    expect(out.toc).toEqual([
      { id: 'api-gates--x-gate', text: 'X gate', depth: 2 },
      { id: 'api-gates--detail', text: 'Detail', depth: 3 },
    ]);
  });

  test('removes scripts and event handlers from raw HTML', () => {
    const out = renderMarkdown('<script>alert(1)</script>\n\n<p onclick="x()">hi</p>\n', ctx);
    expect(out.html).not.toContain('<script');
    expect(out.html).not.toContain('onclick');
    expect(out.html).toContain('hi');
  });

  test('typesets inline and display math, and search sees the TeX once', () => {
    const out = renderMarkdown('Cost $O(2^n)$.\n\n$$\nH = X\n$$\n', ctx);
    expect(out.html).toContain('class="katex"');
    expect(out.html).toContain('class="katex-display"');
    expect(out.text).toContain('O(2^n)');
    expect(out.text.match(/O\(2\^n\)/g)).toHaveLength(1);
  });

  test("colours C++ with the site's code classes", () => {
    const out = renderMarkdown('```cpp\n// note\nint main() { return 0; }\n```\n', ctx);
    expect(out.html).toMatch(/^<pre class="code-block">/);
    expect(out.html).toContain('<span class="cm">// note</span>');
    expect(out.html).toContain('class="kw"');
    expect(out.html).not.toContain('style=');
  });

  test('a fence in a language without highlighting keeps the site code block', () => {
    const out = renderMarkdown('```text\nplain\n```\n', ctx);
    expect(out.html).toContain('<pre class="code-block"><code class="language-text">plain');
  });

  test('an image becomes a link to it, so the page loads nothing from elsewhere', () => {
    const out = renderMarkdown('![chart](../img/chart.png) and ![b](https://img.example/b.svg)\n', ctx);
    expect(out.html).not.toContain('<img');
    expect(out.html).toContain(`<a href="${REPO_URL}/blob/9.9.9.9/docs/img/chart.png">chart</a>`);
    expect(out.html).toContain('<a href="https://img.example/b.svg">b</a>');
  });
});

test("stripBadgeBlock drops the badges under a README's title and keeps the rest", () => {
  const md = '# Lindblad\n[![CI](https://x/ci.svg)](https://x/ci)\n[![V](https://x/v.svg)](CHANGELOG.md)\n\nText.\n';
  expect(stripBadgeBlock(md)).toBe('# Lindblad\n\nText.\n');
  expect(stripBadgeBlock('# Title\n\nText.\n')).toBe('# Title\n\nText.\n');
});

describe('normalizeDisplayMath', () => {
  test('gives each $$ of a block its own line', () => {
    expect(normalizeDisplayMath('$$\\begin{pmatrix}\na & b\n\\end{pmatrix}$$\n\nAfter.')).toBe(
      '$$\n\\begin{pmatrix}\na & b\n\\end{pmatrix}\n$$\n\nAfter.',
    );
  });

  test('turns $$x$$ alone on a line into a block, at its indent', () => {
    expect(normalizeDisplayMath('1. Step\n   $$H = X$$\n')).toBe('1. Step\n   $$\n   H = X\n   $$\n');
  });

  test('leaves blocks already on their own lines, inline math and code fences alone', () => {
    const md = '$$\nH\n$$\n\nCost $$x$$ here.\n\n```text\n$$not math\n```\n';
    expect(normalizeDisplayMath(md)).toBe(md);
  });

  test('a block with TeX beside its opening $$ no longer swallows the rest of the doc', () => {
    const out = renderMarkdown('$$\\begin{pmatrix}\na \\\\\nb\n\\end{pmatrix}$$\n\n### Next\n', ctx);
    expect(out.html).toContain('class="katex-display"');
    expect(out.html).toContain('<h3 id="api-gates--next">Next</h3>');
  });
});
