// Cuts the changelog into one part per release, so the docs page can show
// one release at a time.
import type { Root as MdastRoot } from 'mdast';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import type { ChangelogVersion } from '../../src/docs/types.ts';

export type ChangelogPart = ChangelogVersion & { markdown: string };

// "## [1.1.31.3] - 2026-10-04", with the brackets and the date optional.
const RELEASE_HEADING = /^##\s+\[?([^\]]+?)\]?(?:\s+-\s+(.+?))?\s*$/;

// A version label made safe for a file name and an address: every run of
// characters other than letters, digits, dots, underscores and hyphens
// becomes one hyphen.
export function versionId(label: string): string {
  return label.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
}

// The releases in the changelog's order, each with its own Markdown from its
// heading to the next. Text before the first release is left out.
export function splitChangelog(md: string): ChangelogPart[] {
  const tree: MdastRoot = unified().use(remarkParse).parse(md);
  const starts = tree.children
    .filter((node) => node.type === 'heading' && node.depth === 2)
    .map((node) => node.position?.start.offset ?? 0);
  const used = new Set<string>();
  const parts: ChangelogPart[] = [];
  starts.forEach((start, i) => {
    const markdown = md.slice(start, starts[i + 1]).trimEnd() + '\n';
    const heading = markdown.slice(0, markdown.indexOf('\n'));
    const match = heading.match(RELEASE_HEADING);
    if (!match) return;
    const label = match[1]!.trim();
    let id = versionId(label);
    for (let n = 2; used.has(id); n++) id = `${versionId(label)}-${n}`;
    used.add(id);
    parts.push({ id, label, date: match[2]?.trim() ?? '', markdown });
  });
  return parts;
}
