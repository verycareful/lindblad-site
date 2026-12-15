// Turns one Markdown file from the Lindblad repository into the HTML the docs
// page shows. Raw HTML in the file is sanitised to GitHub's rules; math is
// typeset with KaTeX, and TeX that KaTeX cannot parse stays as its source
// text in the text colour; code is highlighted in the site's colours. A link to a
// file the page carries points into the page, any other link into the
// repository points at GitHub at the tag the docs come from, and an image
// becomes a link to it, so the page loads nothing from another site.
import type { Element, ElementContent, Root as HastRoot } from 'hast';
import { toString as hastText } from 'hast-util-to-string';
import type { Root as MdastRoot } from 'mdast';
import { posix } from 'node:path';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
import { CHANGELOG_SLUG, SECTION_SEPARATOR } from '../../src/docs/paths.ts';
import type { TocEntry } from '../../src/docs/types.ts';
import { REPO_URL } from './config.ts';
import { highlight } from './highlight.ts';

export type RenderedDoc = {
  // The text of the first H1, or "" when there is none.
  title: string;
  html: string;
  toc: TocEntry[];
  // Plain text, for search.
  text: string;
  // Every heading id rehype-slug gave, before the slug prefix.
  anchors: string[];
};

export type RenderContext = {
  // The tag the file was taken from.
  ref: string;
  // The file's path in the repository.
  path: string;
  // The slug the rendering is shown under. A heading's id becomes the slug
  // joined to its own id by SECTION_SEPARATOR, so ids never clash across
  // docs or with the page's own elements. "" leaves heading ids as they are.
  slug: string;
  // Files the page carries: repository path -> slug.
  onSite: ReadonlyMap<string, string>;
  // Heading levels to lift, for a fragment that starts below H1.
  promote?: number;
};

const BADGE = /^\s*\[!\[[^\]]*\]\([^)\s]*\)\]\([^)\s]*\)\s*$/;
const FENCE = /^\s*(```|~~~)/;

// Drops the run of linked badges that follows a README's H1.
export function stripBadgeBlock(md: string): string {
  const lines = md.split('\n');
  let inFence = false;
  let h1 = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (FENCE.test(line)) inFence = !inFence;
    if (!inFence && /^#\s/.test(line)) {
      h1 = i;
      break;
    }
  }
  if (h1 < 0) return md;
  let end = h1 + 1;
  let badges = 0;
  while (end < lines.length) {
    const line = lines[end] ?? '';
    if (BADGE.test(line)) badges++;
    else if (line.trim() !== '') break;
    end++;
  }
  if (badges === 0) return md;
  return [...lines.slice(0, h1 + 1), '', ...lines.slice(end)].join('\n');
}

// Puts display math in the form remark-math reads as a block. GitHub also
// typesets $$ that shares a line with the TeX: "$$x$$" alone on a line, and a
// block whose first or last line carries TeX beside its $$. remark-math reads
// the first as inline math and takes the TeX after an opening $$ for an info
// string, then looks for a closing $$ on a line of its own, so a block written
// that way would run on to the end of the file. Each $$ gets its own line, at
// the line's indent so a block inside a list stays in it. Code fences are left
// alone.
export function normalizeDisplayMath(md: string): string {
  const out: string[] = [];
  let fence: string | null = null;
  let inMath = false;
  for (const line of md.split('\n')) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (!inMath && fenceMatch) {
      const marker = fenceMatch[1]!;
      if (fence === null) fence = marker;
      else if (marker.startsWith(fence)) fence = null;
      out.push(line);
      continue;
    }
    if (fence !== null) {
      out.push(line);
      continue;
    }
    const indent = line.match(/^\s*/)![0];
    const body = line.slice(indent.length);
    if (!inMath) {
      const oneLine = body.match(/^\$\$(.*\S.*?)\$\$\s*$/);
      const opening = body.match(/^\$\$(.*\S.*)$/);
      if (oneLine) {
        out.push(`${indent}$$`, `${indent}${oneLine[1]!.trim()}`, `${indent}$$`);
      } else if (opening && !opening[1]!.includes('$$')) {
        out.push(`${indent}$$`, `${indent}${opening[1]!.trim()}`);
        inMath = true;
      } else {
        if (/^\$\$\s*$/.test(body)) inMath = true;
        out.push(line);
      }
      continue;
    }
    if (/^\$\$\s*$/.test(body)) {
      inMath = false;
      out.push(line);
      continue;
    }
    const closing = body.match(/^(.*\S)\s*\$\$\s*$/);
    if (closing) {
      out.push(`${indent}${closing[1]!}`, `${indent}$$`);
      inMath = false;
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}

// Links

function isExternal(url: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//');
}

function splitFragment(url: string): [string, string] {
  const hash = url.indexOf('#');
  return hash < 0 ? [url, ''] : [url.slice(0, hash), url.slice(hash + 1)];
}

// The repository path a link written in the file at `from` points at, or
// null when it leaves the repository.
function repoPath(target: string, from: string): string | null {
  const joined = target.startsWith('/')
    ? posix.normalize(target.slice(1))
    : posix.normalize(posix.join(posix.dirname(from), target));
  if (joined === '..' || joined.startsWith('../')) return null;
  return joined === '.' ? '' : joined.replace(/\/$/, '');
}

function onSiteHref(ctx: RenderContext, path: string, fragment: string): string | null {
  const slug = ctx.onSite.get(path);
  if (!slug) return null;
  // The changelog shows one release at a time, so a link into it opens the
  // newest release rather than a heading that may not be on screen.
  if (slug === CHANGELOG_SLUG || !fragment) return `#${slug}`;
  return `#${slug}${SECTION_SEPARATOR}${fragment}`;
}

function githubHref(ref: string, path: string, isDir: boolean, fragment: string): string {
  const kind = isDir || path === '' ? 'tree' : 'blob';
  return `${REPO_URL}/${kind}/${ref}/${path}${fragment ? `#${fragment}` : ''}`;
}

const REPO_BLOB = new RegExp(`^${REPO_URL.replace(/[.]/g, '\\.')}/blob/[^/]+/([^#?]+)(?:#(.*))?$`);

// The href a link in the doc gets, or null to drop the link and keep its text.
export function rewriteHref(href: string, ctx: RenderContext): string | null {
  if (href === '#' || href === '') return null;
  if (isExternal(href)) {
    const match = href.match(REPO_BLOB);
    if (match) {
      const [, path, fragment] = match as unknown as [string, string, string?];
      return onSiteHref(ctx, decodeURIComponent(path), fragment ?? '') ?? href;
    }
    return href;
  }
  const [target, fragment] = splitFragment(href);
  if (target === '') {
    return ctx.slug ? `#${ctx.slug}${SECTION_SEPARATOR}${fragment}` : `#${fragment}`;
  }
  const path = repoPath(decodeURIComponent(target.split('?')[0] ?? ''), ctx.path);
  if (path === null) return REPO_URL;
  return (
    onSiteHref(ctx, path, fragment) ??
    githubHref(ctx.ref, path, target.endsWith('/') || target === '.', fragment)
  );
}

function textNode(value: string): ElementContent {
  return { type: 'text', value };
}

function imageAlt(img: Element): string {
  const alt = img.properties.alt;
  return typeof alt === 'string' && alt.trim() ? alt : 'image';
}

function imageHref(src: string, ctx: RenderContext): string | null {
  if (!src) return null;
  if (isExternal(src)) return src;
  const path = repoPath(src.split(/[?#]/)[0] ?? '', ctx.path);
  return path ? githubHref(ctx.ref, path, false, '') : null;
}

function rehypeLinks(ctx: RenderContext) {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'img') {
        if (!parent || index === undefined) return undefined;
        const href = imageHref(String(node.properties.src ?? ''), ctx);
        const insideLink = parent.type === 'element' && parent.tagName === 'a';
        const replacement: ElementContent =
          href && !insideLink
            ? { type: 'element', tagName: 'a', properties: { href }, children: [textNode(imageAlt(node))] }
            : textNode(imageAlt(node));
        parent.children.splice(index, 1, replacement);
        return [SKIP, index];
      }
      if (node.tagName === 'a' && typeof node.properties.href === 'string') {
        const href = rewriteHref(node.properties.href, ctx);
        if (href === null && parent && index !== undefined) {
          parent.children.splice(index, 1, ...node.children);
          return [SKIP, index];
        }
        if (href !== null) node.properties.href = href;
      }
      return undefined;
    });
  };
}

// Headings, text and code

function remarkPromote(options: { levels: number }) {
  return (tree: MdastRoot) => {
    if (!options.levels) return;
    visit(tree, 'heading', (node) => {
      node.depth = Math.max(1, node.depth - options.levels) as typeof node.depth;
    });
  };
}

function headingDepth(tag: string): number {
  const match = tag.match(/^h([1-6])$/);
  return match ? Number(match[1]) : 0;
}

// Collects the title, the anchors and the table of contents, and prefixes
// every heading id with the slug.
function rehypeHeadings(ctx: RenderContext, out: RenderedDoc) {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node) => {
      const depth = headingDepth(node.tagName);
      if (!depth) return;
      const text = hastText(node).trim();
      if (depth === 1 && !out.title) out.title = text;
      const id = node.properties.id;
      if (typeof id !== 'string') return;
      out.anchors.push(id);
      if (ctx.slug) {
        node.properties.id = `${ctx.slug}${SECTION_SEPARATOR}${id}`;
        if (depth === 2 || depth === 3) out.toc.push({ id: node.properties.id, text, depth });
      }
    });
  };
}

// Takes the plain text before KaTeX adds its markup, so search sees the TeX
// source once rather than KaTeX's rendering of it.
function rehypeText(out: RenderedDoc) {
  return (tree: HastRoot) => {
    out.text = hastText(tree).replace(/\s+/g, ' ').trim();
  };
}

function fenceLanguage(code: Element): string | undefined {
  const classes = code.properties.className;
  return (Array.isArray(classes) ? classes : [])
    .map(String)
    .find((c) => c.startsWith('language-'))
    ?.slice('language-'.length)
    .toLowerCase();
}

function rehypeHighlight() {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'pre' || !parent || index === undefined) return undefined;
      const code = node.children.find((c): c is Element => c.type === 'element' && c.tagName === 'code');
      if (!code) return undefined;
      const lang = fenceLanguage(code);
      const pre = lang && lang !== 'math' ? highlight(hastText(code).replace(/\n$/, ''), lang) : null;
      if (pre) parent.children.splice(index, 1, pre);
      else node.properties.className = ['code-block'];
      return SKIP;
    });
  };
}

// GitHub's rules for the HTML a README may carry. Math keeps its class so
// KaTeX finds it after sanitising.
const SCHEMA: SanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [['className', /^language-./]],
  },
};

export function renderMarkdown(md: string, ctx: RenderContext): RenderedDoc {
  const out: RenderedDoc = { title: '', html: '', toc: [], text: '', anchors: [] };
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkPromote, { levels: ctx.promote ?? 0 })
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, SCHEMA)
    .use(rehypeSlug)
    .use(rehypeHeadings, ctx, out)
    .use(rehypeLinks, ctx)
    .use(rehypeText, out)
    .use(rehypeHighlight)
    .use(rehypeKatex, { errorColor: 'currentColor' })
    .use(rehypeStringify);
  const tree = processor.runSync(processor.parse(normalizeDisplayMath(md))) as HastRoot;
  out.html = processor.stringify(tree);
  return out;
}
