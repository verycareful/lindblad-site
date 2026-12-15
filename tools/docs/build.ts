// Builds the docs page's content from the Lindblad repository at its newest
// release tag (source.ts): one HTML file per doc and per changelog release,
// the tree the page lists them in, and the search index. Everything goes to
// public/docs-content/, which Vite serves and copies into the build.
//
// Usage: node tools/docs/build.ts
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import MiniSearch from 'minisearch';
import { CHANGELOG_SLUG, INDEX_FILE, SEARCH_FILE, SECTION_SEPARATOR } from '../../src/docs/paths.ts';
import { SEARCH_OPTIONS, type DocsIndex, type SearchDoc } from '../../src/docs/types.ts';
import { splitChangelog } from './changelog.ts';
import { CHANGELOG, DOCS, GROUPS, REPO, REPO_URL } from './config.ts';
import { renderMarkdown, stripBadgeBlock } from './markdown.ts';
import { resolveSource, type Source } from './source.ts';

export const ROOT = resolve(import.meta.dirname, '../..');
export const OUT_DIR = resolve(ROOT, 'public', 'docs-content');

const CHANGELOG_GROUP = 'Changelog';

export type BuiltDocs = { index: DocsIndex; files: Map<string, string>; search: SearchDoc[] };

function readSourceFile(source: Source, path: string): string {
  const file = resolve(source.dir, path);
  if (!existsSync(file)) throw new Error(`${path} is listed in the docs but missing at ${source.ref}`);
  return readFileSync(file, 'utf8');
}

function blobUrl(ref: string, path: string): string {
  return `${REPO_URL}/blob/${ref}/${path}`;
}

// A link to a heading that no doc has (a heading renamed upstream, or an
// anchor misspelt) opens the doc it names at the top instead of the default
// doc. Only links to known doc slugs are touched.
export function retargetDeadAnchors(files: Map<string, string>, slugs: ReadonlySet<string>): void {
  const ids = new Set<string>();
  for (const html of files.values()) for (const m of html.matchAll(/ id="([^"]+)"/g)) ids.add(m[1]!);
  for (const [path, html] of files) {
    const fixed = html.replace(/ href="#([^"]+)"/g, (whole, target: string) => {
      const cut = target.indexOf(SECTION_SEPARATOR);
      if (cut <= 0 || ids.has(target)) return whole;
      const slug = target.slice(0, cut);
      return slugs.has(slug) ? ` href="#${slug}"` : whole;
    });
    files.set(path, fixed);
  }
}

// The page's content, by file path under docs-content/.
export function buildDocs(source: Source): BuiltDocs {
  const onSite = new Map<string, string>(DOCS.map((d) => [d.path, d.slug]));
  onSite.set(CHANGELOG.path, CHANGELOG_SLUG);
  const files = new Map<string, string>();
  const search: SearchDoc[] = [];

  const groups: DocsIndex['groups'] = GROUPS.map((g) => ({ ...g, docs: [] }));
  for (const doc of DOCS) {
    const md = stripBadgeBlock(readSourceFile(source, doc.path));
    const rendered = renderMarkdown(md, { ref: source.ref, path: doc.path, slug: doc.slug, onSite });
    const group = groups.find((g) => g.id === doc.group);
    if (!group) throw new Error(`${doc.path} names group ${doc.group}, which config.ts does not list`);
    group.docs.push({
      slug: doc.slug,
      title: doc.title,
      path: doc.path,
      githubUrl: blobUrl(source.ref, doc.path),
      toc: rendered.toc,
    });
    files.set(`doc/${doc.slug}.html`, rendered.html);
    search.push({ id: doc.slug, title: doc.title, group: group.title, text: rendered.text });
  }

  retargetDeadAnchors(files, new Set(DOCS.map((d) => d.slug)));

  const releases = splitChangelog(readSourceFile(source, CHANGELOG.path));
  if (releases.length === 0) throw new Error(`${CHANGELOG.path} at ${source.ref} lists no release`);
  for (const release of releases) {
    const rendered = renderMarkdown(release.markdown, {
      ref: source.ref,
      path: CHANGELOG.path,
      slug: `${CHANGELOG_SLUG}-${release.id}`,
      onSite,
      promote: 1,
    });
    files.set(`changelog/${release.id}.html`, rendered.html);
    search.push({
      id: `${CHANGELOG_SLUG}/${release.id}`,
      title: `${CHANGELOG.title} ${release.label}`,
      group: CHANGELOG_GROUP,
      text: rendered.text,
    });
  }

  const index: DocsIndex = {
    repo: REPO,
    ref: source.ref,
    groups,
    changelog: {
      title: CHANGELOG.title,
      path: CHANGELOG.path,
      githubUrl: blobUrl(source.ref, CHANGELOG.path),
      versions: releases.map(({ id, label, date }) => ({ id, label, date })),
    },
  };
  return { index, files, search };
}

export function writeDocs(built: BuiltDocs, dir = OUT_DIR): void {
  rmSync(dir, { recursive: true, force: true });
  const write = (path: string, body: string) => {
    const file = resolve(dir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
  };
  for (const [path, html] of built.files) write(path, html);
  write(INDEX_FILE, JSON.stringify(built.index) + '\n');
  const searchIndex = new MiniSearch<SearchDoc>(SEARCH_OPTIONS);
  searchIndex.addAll(built.search);
  write(SEARCH_FILE, JSON.stringify(searchIndex.toJSON()) + '\n');
}

function main(): void {
  const source = resolveSource(ROOT);
  const built = buildDocs(source);
  writeDocs(built);
  const docs = built.index.groups.reduce((n, g) => n + g.docs.length, 0);
  console.log(
    `docs: ${REPO} at ${source.ref}; ${docs} docs, ${built.index.changelog.versions.length} changelog releases`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main();
  } catch (error) {
    console.error(`error: ${(error as Error).message}`);
    process.exit(1);
  }
}
